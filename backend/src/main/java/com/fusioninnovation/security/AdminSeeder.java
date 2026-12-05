package com.fusioninnovation.security;

import com.fusioninnovation.model.AdminUser;
import com.fusioninnovation.repo.AdminUserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Creates the first admin from ADMIN_USERNAME / ADMIN_PASSWORD. No default password exists. */
@Component
public class AdminSeeder implements CommandLineRunner {
    private final AdminUserRepository users;
    private final PasswordEncoder encoder;
    private final String username, password;

    public AdminSeeder(AdminUserRepository users, PasswordEncoder encoder,
                       @Value("${app.admin-username}") String username, @Value("${app.admin-password}") String password) {
        this.users = users; this.encoder = encoder; this.username = username; this.password = password;
    }

    @Override
    public void run(String... args) {
        if (username.isBlank() || password.isBlank() || users.findByUsername(username).isPresent()) return;
        if (password.length() < 12) throw new IllegalStateException("ADMIN_PASSWORD must be at least 12 characters");
        users.save(new AdminUser(username, encoder.encode(password)));
    }
}
