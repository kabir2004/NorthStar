package com.outlay.service;

import com.outlay.dto.response.NotificationResponse;
import com.outlay.exception.ResourceNotFoundException;
import com.outlay.model.Notification;
import com.outlay.model.User;
import com.outlay.model.enums.NotificationType;
import com.outlay.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserService userService;
    private final EmailService emailService;

    /** Notification types that trigger email delivery. */
    private static final Set<NotificationType> EMAIL_TYPES = Set.of(
            NotificationType.BUDGET_EXCEEDED,
            NotificationType.UNUSUAL_SPENDING
    );

    @Transactional(readOnly = true)
    public Page<NotificationResponse> getNotifications(Long userId, Pageable pageable) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getUnreadNotifications(Long userId) {
        return notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    public void markAsRead(Long userId, Long notificationId) {
        Notification notification = notificationRepository.findByIdAndUserId(notificationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", notificationId));
        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsReadForUser(userId);
    }

    /**
     * Creates a notification. Deduplicates by checking if an identical notification
     * (same type and related entity) was created within the last 24 hours.
     * Sends email for critical notification types.
     */
    public void createNotification(Long userId, String title, String message,
                                    NotificationType type,
                                    String relatedEntityType, Long relatedEntityId) {
        // Deduplicate: skip if same notification exists within 24 hours
        if (relatedEntityId != null) {
            boolean exists = notificationRepository.existsByUserIdAndTypeAndRelatedEntityIdAndCreatedAtAfter(
                    userId, type, relatedEntityId, LocalDateTime.now().minusHours(24));
            if (exists) {
                log.debug("Skipping duplicate notification for user {} type={} entity={}",
                        userId, type, relatedEntityId);
                return;
            }
        }

        User user = userService.getUserById(userId);

        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .relatedEntityType(relatedEntityType)
                .relatedEntityId(relatedEntityId)
                .build();

        Notification saved = notificationRepository.save(notification);
        log.debug("Created notification id={} type={} for user {}", saved.getId(), type, userId);

        // Send email for critical types
        if (EMAIL_TYPES.contains(type) && user.getEmail() != null) {
            emailService.sendNotificationEmail(user.getEmail(), title, message);
            saved.setEmailSent(true);
            notificationRepository.save(saved);
        }
    }

    public void deleteNotification(Long userId, Long notificationId) {
        Notification notification = notificationRepository.findByIdAndUserId(notificationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", notificationId));
        notificationRepository.delete(notification);
    }

    private NotificationResponse toResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getType())
                .isRead(notification.getIsRead())
                .relatedEntityType(notification.getRelatedEntityType())
                .relatedEntityId(notification.getRelatedEntityId())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
