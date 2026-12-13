package com.fusioninnovation.service;

import com.fusioninnovation.model.Enquiry;
import com.fusioninnovation.model.EnquiryWorkflow.NotificationStatus;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EnquiryNotifier {
    private final ObjectProvider<JavaMailSender> senders;
    private final boolean enabled;
    private final String from;
    private final String team;
    public EnquiryNotifier(ObjectProvider<JavaMailSender> senders,
        @Value("${app.enquiry-mail.enabled:false}") boolean enabled,
        @Value("${app.enquiry-mail.from:}") String from,
        @Value("${app.enquiry-mail.team:}") String team) {
        this.senders = senders; this.enabled = enabled; this.from = from; this.team = team;
    }
    public NotificationStatus notify(Enquiry enquiry) {
        if (!enabled) return NotificationStatus.DISABLED;
        boolean admin = send(team, "New website enquiry",
            "A new enquiry was received. Reference: " + enquiry.getId() + ". Sign in to the admin dashboard to review it.");
        boolean customer = send(enquiry.getEmail(), "We received your enquiry",
            "Thank you for contacting us. Your enquiry has been received and our team will review it.");
        return admin && customer ? NotificationStatus.SENT : NotificationStatus.FAILED;
    }
    private boolean send(String to, String subject, String text) {
        try {
            JavaMailSender sender = senders.getIfAvailable();
            if (sender == null || from.isBlank() || to.isBlank() || from.contains("\r") || from.contains("\n")
                || to.contains("\r") || to.contains("\n")) return false;
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom(from); mail.setTo(to); mail.setSubject(subject); mail.setText(text);
            sender.send(mail);
            return true;
        } catch (Exception ignored) {
            // SMTP errors may contain credentials or message content. Never log them.
            return false;
        }
    }
}
