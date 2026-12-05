package com.fusioninnovation.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "enquiries")
public class Enquiry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String name;
    private String email;
    private String service;
    private String message;
    @Column(name = "created_at", insertable = false, updatable = false) private Instant createdAt;

    protected Enquiry() {}
    public Enquiry(String name, String email, String service, String message) {
        this.name = name; this.email = email; this.service = service; this.message = message;
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getService() { return service; }
    public String getMessage() { return message; }
    public Instant getCreatedAt() { return createdAt; }
}
