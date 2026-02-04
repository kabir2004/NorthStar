package com.outlay.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:noreply@northstar.app}")
    private String fromAddress;

    /**
     * Sends a notification email asynchronously. Failures are logged
     * but do not propagate — email delivery is best-effort.
     */
    @Async
    public void sendNotificationEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(to);
            message.setSubject("[NorthStar] " + subject);
            message.setText(body);
            mailSender.send(message);
            log.debug("Notification email sent to {} - subject: {}", to, subject);
        } catch (Exception e) {
            log.warn("Failed to send notification email to {}: {}", to, e.getMessage());
        }
    }
}
