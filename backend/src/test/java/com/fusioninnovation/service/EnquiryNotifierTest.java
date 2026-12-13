package com.fusioninnovation.service;

import com.fusioninnovation.model.Enquiry;
import com.fusioninnovation.model.EnquiryWorkflow.NotificationStatus;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.any;
import static org.assertj.core.api.Assertions.assertThat;

class EnquiryNotifierTest {
    @SuppressWarnings("unchecked")
    private final ObjectProvider<JavaMailSender> provider = mock(ObjectProvider.class);
    private final JavaMailSender sender = mock(JavaMailSender.class);
    private final Enquiry enquiry = new Enquiry("UNTRUSTED NAME", "customer@example.com", "Support", "PRIVATE SUBMITTED MESSAGE");
    private EnquiryNotifier notifier(boolean enabled) {
        when(provider.getIfAvailable()).thenReturn(sender);
        return new EnquiryNotifier(provider, enabled, "from@example.com", "team@example.com");
    }
    @Test void disabledNeverTouchesSmtp() {
        assertThat(notifier(false).notify(enquiry)).isEqualTo(NotificationStatus.DISABLED);
        verifyNoInteractions(sender);
        verify(provider, never()).getIfAvailable();
    }
    @Test void bothMessagesAreFixedTextAndAccepted() {
        assertThat(notifier(true).notify(enquiry)).isEqualTo(NotificationStatus.SENT);
        var messages = org.mockito.ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(sender, times(2)).send(messages.capture());
        assertThat(messages.getAllValues().get(0).getTo()).containsExactly("team@example.com");
        assertThat(messages.getAllValues().get(1).getTo()).containsExactly("customer@example.com");
        for (var message : messages.getAllValues()) {
            assertThat(message.getText()).doesNotContain("PRIVATE SUBMITTED MESSAGE", "UNTRUSTED NAME");
        }
    }
    @Test void teamFailureStillAttemptsAcknowledgement() {
        var notifier = notifier(true);
        doThrow(new MailSendException("secret should never be logged")).doNothing().when(sender).send(any(SimpleMailMessage.class));
        assertThat(notifier.notify(enquiry)).isEqualTo(NotificationStatus.FAILED);
        verify(sender, times(2)).send(any(SimpleMailMessage.class));
    }
    @Test void customerFailureAlsoFailsAggregate() {
        var notifier = notifier(true);
        doNothing().doThrow(new MailSendException("private details")).when(sender).send(any(SimpleMailMessage.class));
        assertThat(notifier.notify(enquiry)).isEqualTo(NotificationStatus.FAILED);
    }
    @Test void missingSenderFailsWithoutThrowing() {
        assertThat(new EnquiryNotifier(provider, true, "from@example.com", "team@example.com").notify(enquiry))
            .isEqualTo(NotificationStatus.FAILED);
    }
}
