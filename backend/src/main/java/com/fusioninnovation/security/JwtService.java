package com.fusioninnovation.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private final SecretKey key;
    public JwtService(@Value("${app.jwt-secret}") String secret) {
        if (secret == null || secret.length() < 32) throw new IllegalStateException("JWT_SECRET must be at least 32 characters");
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }
    public String create(String username) {
        long now = System.currentTimeMillis();
        return Jwts.builder().subject(username).issuedAt(new Date(now)).expiration(new Date(now + 30 * 60 * 1000)).signWith(key).compact();
    }
    /** Returns the username, or null if the token is invalid or expired. */
    public String verify(String token) {
        try { return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getSubject(); }
        catch (Exception e) { return null; }
    }
}
