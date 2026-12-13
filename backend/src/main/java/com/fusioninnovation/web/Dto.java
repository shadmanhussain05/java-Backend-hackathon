package com.fusioninnovation.web;

import jakarta.validation.constraints.*;
import java.time.Instant;
import com.fusioninnovation.model.EnquiryWorkflow.*;

public final class Dto {
    private Dto() {}
    public record EnquiryRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Email @Size(max = 150) String email,
        @NotBlank @Size(max = 60) String service,
        @NotBlank @Size(min = 5, max = 2000) String message,
        Kind kind) {}
    public record LoginRequest(@NotBlank @Size(max = 60) String username, @NotBlank @Size(max = 100) String password) {}
    public record TokenResponse(String token) {}
    public record EnquiryView(Long id, String name, String email, String service, String message, Instant createdAt,
        Kind kind, Status status, Instant followUpAt, String notes, NotificationStatus notificationStatus) {}
}
