package com.fusioninnovation.security;

import jakarta.servlet.FilterChain;
import java.util.Deque;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.util.ReflectionTestUtils;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class RateLimitFilterTest {
    private final RateLimitFilter filter = new RateLimitFilter();
    private final FilterChain chain = mock(FilterChain.class);

    private int request(String method, String path, String ip) throws Exception {
        var req = new MockHttpServletRequest(method, path);
        req.setRemoteAddr(ip);
        var res = new MockHttpServletResponse();
        filter.doFilter(req, res, chain);
        return res.getStatus();
    }

    @ParameterizedTest @ValueSource(strings = {"/api/auth/login", "/api/enquiries"})
    void allowsFiveThenBlocksAndIsolatesClients(String path) throws Exception {
        for (int i = 0; i < 5; i++) assertThat(request("POST", path, "192.0.2.1")).isEqualTo(200);
        assertThat(request("POST", path, "192.0.2.1")).isEqualTo(429);
        verify(chain, times(5)).doFilter(any(), any());
        assertThat(request("POST", path, "192.0.2.2")).isEqualTo(200);
    }

    @Test void endpointsHaveIndependentBucketsAndOtherRequestsAreUnlimited() throws Exception {
        for (int i = 0; i < 5; i++) request("POST", "/api/auth/login", "192.0.2.1");
        assertThat(request("POST", "/api/enquiries", "192.0.2.1")).isEqualTo(200);
        for (int i = 0; i < 10; i++) {
            assertThat(request("GET", "/api/auth/login", "192.0.2.1")).isEqualTo(200);
            assertThat(request("OPTIONS", "/api/enquiries", "192.0.2.1")).isEqualTo(200);
            assertThat(request("DELETE", "/api/admin/enquiries/1", "192.0.2.1")).isEqualTo(200);
        }
    }

    @SuppressWarnings("unchecked")
    @ParameterizedTest @ValueSource(strings = {"/api/auth/login", "/api/enquiries"})
    void expiredHitsAreEvictedWithoutWaiting(String path) throws Exception {
        for (int i = 0; i < 5; i++) request("POST", path, "192.0.2.1");
        // Seed old timestamps to exercise eviction without sleeping or changing production code.
        var hits = (Map<String, Deque<Long>>) ReflectionTestUtils.getField(filter, "hits");
        var queue = hits.get(path + "|192.0.2.1");
        queue.clear();
        long window = path.endsWith("login") ? 300_000L : 600_000L;
        for (int i = 0; i < 5; i++) queue.add(System.currentTimeMillis() - window - 60_000L);
        assertThat(request("POST", path, "192.0.2.1")).isEqualTo(200);
        assertThat(queue).hasSize(1);
    }
}
