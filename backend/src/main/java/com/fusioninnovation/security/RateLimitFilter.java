package com.fusioninnovation.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.web.filter.OncePerRequestFilter;

/** Per-IP limiter for the two public POST endpoints (slows spam and password guessing). */
public class RateLimitFilter extends OncePerRequestFilter {
    private final ConcurrentHashMap<String, Deque<Long>> hits = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws ServletException, IOException {
        String path = req.getRequestURI();
        int max = 0; long windowMs = 0;
        if ("POST".equals(req.getMethod()) && path.equals("/api/auth/login")) { max = 5; windowMs = 5 * 60_000L; }
        else if ("POST".equals(req.getMethod()) && path.equals("/api/enquiries")) { max = 5; windowMs = 10 * 60_000L; }
        if (max > 0 && !allow(path + "|" + req.getRemoteAddr(), max, windowMs)) {
            res.setStatus(429);
            return;
        }
        chain.doFilter(req, res);
    }

    private boolean allow(String key, int max, long windowMs) {
        long now = System.currentTimeMillis();
        Deque<Long> q = hits.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (q) {
            while (!q.isEmpty() && now - q.peekFirst() > windowMs) q.pollFirst();
            if (q.size() >= max) return false;
            q.addLast(now);
            return true;
        }
    }
}
