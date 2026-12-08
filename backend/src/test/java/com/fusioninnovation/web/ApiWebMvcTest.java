package com.fusioninnovation.web;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fusioninnovation.model.AdminUser;
import com.fusioninnovation.model.Enquiry;
import com.fusioninnovation.repo.AdminUserRepository;
import com.fusioninnovation.repo.EnquiryRepository;
import com.fusioninnovation.security.JwtService;
import com.fusioninnovation.security.SecurityConfig;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Stream;
import javax.sql.DataSource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Import;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = {EnquiryController.class, AuthController.class},
    properties = "spring.config.location=classpath:/application-test.yml")
@Import({SecurityConfig.class, JwtService.class})
class ApiWebMvcTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JwtService jwt;
    @Autowired PasswordEncoder encoder;
    @Autowired ApplicationContext context;
    @MockBean EnquiryRepository enquiries;
    @MockBean AdminUserRepository users;
    private static final AtomicInteger CLIENTS = new AtomicInteger();
    private String ip;

    @BeforeEach void freshClient() { ip = "192.0.2." + CLIENTS.incrementAndGet(); }

    private MockHttpServletRequestBuilder submit(String path, Object body) throws Exception {
        return post(path).with(r -> { r.setRemoteAddr(ip); return r; })
            .contentType("application/json").content(json.writeValueAsString(body));
    }

    private static Map<String, String> validEnquiry() {
        return new java.util.HashMap<>(Map.of("name", " Alice ", "email", "Alice@EXAMPLE.com",
            "service", " Design ", "message", " Please contact me. "));
    }

    @Test void contextHasNoDatabaseOrSeeder() {
        assertThat(context.getBeansOfType(DataSource.class)).isEmpty();
        assertThat(context.getBeansOfType(jakarta.persistence.EntityManagerFactory.class)).isEmpty();
        assertThat(context.getBeansOfType(com.fusioninnovation.security.AdminSeeder.class)).isEmpty();
    }

    @Test void publicEnquiryIsValidatedAndNormalized() throws Exception {
        mvc.perform(submit("/api/enquiries", validEnquiry()))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("received"));
        var saved = org.mockito.ArgumentCaptor.forClass(Enquiry.class);
        verify(enquiries).save(saved.capture());
        assertThat(saved.getValue().getName()).isEqualTo("Alice");
        assertThat(saved.getValue().getEmail()).isEqualTo("alice@example.com");
        assertThat(saved.getValue().getService()).isEqualTo("Design");
        assertThat(saved.getValue().getMessage()).isEqualTo("Please contact me.");
    }

    static Stream<Map<String, String>> invalidEnquiries() {
        return Stream.of(new String[]{"name", " "}, new String[]{"name", "x".repeat(101)},
            new String[]{"email", "bad-email"}, new String[]{"email", ""},
            new String[]{"email", "x".repeat(140) + "@example.com"},
            new String[]{"service", ""}, new String[]{"service", "x".repeat(61)},
            new String[]{"message", "abcd"}, new String[]{"message", "x".repeat(2001)},
            new String[]{"message", "     "}).map(pair -> {
                var body = validEnquiry(); body.put(pair[0], pair[1]); return body;
            });
    }

    @ParameterizedTest @MethodSource("invalidEnquiries")
    void invalidEnquiryNeverReachesRepository(Map<String, String> body) throws Exception {
        mvc.perform(submit("/api/enquiries", body)).andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Please check the details you entered."));
        verifyNoInteractions(enquiries);
    }

    @Test void malformedJsonIsRejected() throws Exception {
        mvc.perform(post("/api/enquiries").contentType("application/json").content("{"))
            .andExpect(status().isBadRequest());
        verifyNoInteractions(enquiries);
    }

    @Test void repositoryFailureDoesNotLeakDetails() throws Exception {
        when(enquiries.save(any())).thenThrow(new IllegalStateException("private database details"));
        mvc.perform(submit("/api/enquiries", validEnquiry())).andExpect(status().isInternalServerError())
            .andExpect(content().json("{\"error\":\"Something went wrong. Please try again.\"}"));
    }

    @Test void anonymousAndInvalidTokensCannotReadOrDelete() throws Exception {
        for (String token : List.of("", "Bearer invalid", "Bearer " + new JwtService("different-secret-012345678901234567890").create("admin"))) {
            mvc.perform(get("/api/admin/enquiries").header("Authorization", token)).andExpect(status().isForbidden());
            mvc.perform(delete("/api/admin/enquiries/1").header("Authorization", token)).andExpect(status().isForbidden());
        }
        verifyNoInteractions(enquiries);
    }

    @Test void nonAdminCannotRead() throws Exception {
        mvc.perform(get("/api/admin/enquiries").with(user("reader").roles("USER")))
            .andExpect(status().isForbidden());
        verifyNoInteractions(enquiries);
    }

    @Test void validJwtCanReadAndDeleteExistingOrMissingEnquiry() throws Exception {
        String bearer = "Bearer " + jwt.create("admin");
        when(enquiries.findTop500ByOrderByIdDesc()).thenReturn(List.of(new Enquiry("Alice", "a@example.com", "Design", "Hello there")));
        mvc.perform(get("/api/admin/enquiries").header("Authorization", bearer)).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].name").value("Alice"));
        when(enquiries.existsById(1L)).thenReturn(true);
        mvc.perform(delete("/api/admin/enquiries/1").header("Authorization", bearer)).andExpect(status().isNoContent());
        mvc.perform(delete("/api/admin/enquiries/2").header("Authorization", bearer)).andExpect(status().isNoContent());
        verify(enquiries).deleteById(1L);
        verify(enquiries, never()).deleteById(2L);
    }

    @Test void otherRoutesAreDeniedEvenToAdmin() throws Exception {
        mvc.perform(get("/api/enquiries").header("Authorization", "Bearer " + jwt.create("admin")))
            .andExpect(status().isForbidden());
    }

    @Test void allowedPreflightNeedsNoAuthentication() throws Exception {
        mvc.perform(options("/api/admin/enquiries").header("Origin", "https://client.example")
            .header("Access-Control-Request-Method", "DELETE").header("Access-Control-Request-Headers", "Authorization"))
            .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin", "https://client.example"));
        verifyNoInteractions(enquiries);
    }

    @Test void disallowedCorsOriginMethodAndHeaderAreRejected() throws Exception {
        mvc.perform(options("/api/enquiries").header("Origin", "https://evil.example")
            .header("Access-Control-Request-Method", "POST")).andExpect(status().isForbidden())
            .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
        mvc.perform(options("/api/enquiries").header("Origin", "https://client.example")
            .header("Access-Control-Request-Method", "PUT")).andExpect(status().isForbidden());
        mvc.perform(options("/api/enquiries").header("Origin", "https://client.example")
            .header("Access-Control-Request-Method", "POST").header("Access-Control-Request-Headers", "X-Unsupported"))
            .andExpect(status().isForbidden());
    }

    @Test void actualCorsPostReturnsOriginHeader() throws Exception {
        mvc.perform(submit("/api/enquiries", validEnquiry()).header("Origin", "https://client.example"))
            .andExpect(status().isCreated()).andExpect(header().string("Access-Control-Allow-Origin", "https://client.example"));
    }

    @Test void successfulLoginReturnsUsableJwt() throws Exception {
        when(users.findByUsername("admin")).thenReturn(Optional.of(new AdminUser("admin", encoder.encode("correct-password"))));
        var result = mvc.perform(submit("/api/auth/login", Map.of("username", "admin", "password", "correct-password")))
            .andExpect(status().isOk()).andReturn();
        String token = json.readTree(result.getResponse().getContentAsString()).get("token").asText();
        assertThat(jwt.verify(token)).isEqualTo("admin");
        mvc.perform(get("/api/admin/enquiries").header("Authorization", "Bearer " + token)).andExpect(status().isOk());
    }

    @ParameterizedTest @ValueSource(booleans = {true, false})
    void wrongPasswordAndUnknownUserReturnSameEmptyUnauthorizedResponse(boolean exists) throws Exception {
        when(users.findByUsername("admin")).thenReturn(exists
            ? Optional.of(new AdminUser("admin", encoder.encode("correct-password"))) : Optional.empty());
        mvc.perform(submit("/api/auth/login", Map.of("username", "admin", "password", "wrong")))
            .andExpect(status().isUnauthorized()).andExpect(content().string(""));
    }

    @ParameterizedTest @ValueSource(strings = {"{}", "{\"username\":\"admin\",\"password\":\"\"}", "{\"username\":\" \",\"password\":\"password\"}"})
    void invalidLoginNeverQueriesUsers(String body) throws Exception {
        mvc.perform(post("/api/auth/login").with(r -> { r.setRemoteAddr(ip); return r; })
            .contentType("application/json").content(body)).andExpect(status().isBadRequest());
        verifyNoInteractions(users);
    }

    @Test void securityChainLimitsPublicPosts() throws Exception {
        for (int i = 0; i < 5; i++) mvc.perform(submit("/api/enquiries", validEnquiry())).andExpect(status().isCreated());
        mvc.perform(submit("/api/enquiries", validEnquiry())).andExpect(status().isTooManyRequests());
        verify(enquiries, times(5)).save(any());
        for (int i = 0; i < 5; i++) mvc.perform(submit("/api/auth/login", Map.of("username", "unknown", "password", "wrong")))
            .andExpect(status().isUnauthorized());
        mvc.perform(submit("/api/auth/login", Map.of("username", "unknown", "password", "wrong")))
            .andExpect(status().isTooManyRequests());
        verify(users, times(5)).findByUsername("unknown");
    }
}
