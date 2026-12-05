package com.fusioninnovation.model;

import jakarta.persistence.*;

@Entity
@Table(name = "admin_users")
public class AdminUser {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String username;
    @Column(name = "password_hash") private String passwordHash;

    protected AdminUser() {}
    public AdminUser(String username, String passwordHash) { this.username = username; this.passwordHash = passwordHash; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
}
