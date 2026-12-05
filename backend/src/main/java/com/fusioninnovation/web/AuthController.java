package com.fusioninnovation.web;

import com.fusioninnovation.repo.AdminUserRepository;
import com.fusioninnovation.security.JwtService;
import com.fusioninnovation.web.Dto.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AdminUserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final String dummyHash;

    public AuthController(AdminUserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users; this.encoder = encoder; this.jwt = jwt;
        this.dummyHash = encoder.encode("not-a-real-password");   // keeps timing similar for unknown users
    }

    @PostMapping("/login")
    public ResponseEntity<TokenResponse> login(@Valid @RequestBody LoginRequest r) {
        var user = users.findByUsername(r.username());
        boolean ok = encoder.matches(r.password(), user.map(u -> u.getPasswordHash()).orElse(dummyHash)) && user.isPresent();
        if (!ok) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();   // same answer for wrong user or password
        return ResponseEntity.ok(new TokenResponse(jwt.create(r.username())));
    }
}
