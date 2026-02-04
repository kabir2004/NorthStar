package com.outlay.service;

import com.outlay.model.RecurringTransaction;
import com.outlay.model.Transaction;
import com.outlay.model.enums.NotificationType;
import com.outlay.model.enums.RecurringFrequency;
import com.outlay.repository.RecurringTransactionRepository;
import com.outlay.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ScheduledJobService {

    private final RecurringTransactionRepository recurringTransactionRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetService budgetService;
    private final UserService userService;
    private final NotificationService notificationService;

    /**
     * Runs daily at 1:00 AM. Finds all active recurring transactions
     * where nextDate <= today, creates a real Transaction for each,
     * and advances nextDate based on frequency.
     */
    @Scheduled(cron = "0 0 1 * * *")
    @Transactional
    public void processRecurringTransactions() {
        LocalDate today = LocalDate.now();
        List<RecurringTransaction> dueTransactions =
                recurringTransactionRepository.findDueRecurringTransactions(today);

        if (dueTransactions.isEmpty()) {
            log.debug("No recurring transactions due for processing");
            return;
        }

        log.info("Processing {} due recurring transactions", dueTransactions.size());
        int successCount = 0;
        int failCount = 0;

        for (RecurringTransaction recurring : dueTransactions) {
            try {
                processOneRecurring(recurring, today);
                successCount++;
            } catch (Exception e) {
                failCount++;
                log.error("Failed to process recurring transaction id={}: {}",
                        recurring.getId(), e.getMessage());
            }
        }

        log.info("Recurring transaction processing complete: {} succeeded, {} failed",
                successCount, failCount);
    }

    private void processOneRecurring(RecurringTransaction recurring, LocalDate today) {
        Transaction transaction = Transaction.builder()
                .user(recurring.getUser())
                .category(recurring.getCategory())
                .amount(recurring.getAmount())
                .type(recurring.getTransactionType())
                .description(recurring.getDescription() != null
                        ? recurring.getDescription()
                        : "Auto: " + recurring.getName())
                .merchantName(recurring.getName())
                .transactionDate(recurring.getNextDate())
                .isRecurring(true)
                .recurringFrequency(recurring.getFrequency())
                .build();

        transactionRepository.save(transaction);

        recurring.setLastProcessedDate(today);
        recurring.setNextDate(calculateNextDate(recurring.getNextDate(), recurring.getFrequency()));
        recurringTransactionRepository.save(recurring);

        log.debug("Created transaction from recurring id={}, next date={}",
                recurring.getId(), recurring.getNextDate());
    }

    private LocalDate calculateNextDate(LocalDate current, RecurringFrequency frequency) {
        return switch (frequency) {
            case DAILY -> current.plusDays(1);
            case WEEKLY -> current.plusWeeks(1);
            case BI_WEEKLY -> current.plusWeeks(2);
            case MONTHLY -> current.plusMonths(1);
            case YEARLY -> current.plusYears(1);
        };
    }

    /**
     * Runs at 12:30 AM on the 1st of each month. Applies budget carryover
     * from previous month for all users with carryover-enabled budgets.
     */
    @Scheduled(cron = "0 30 0 1 * *")
    @Transactional
    public void processMonthlyBudgetCarryover() {
        LocalDate now = LocalDate.now();
        int month = now.getMonthValue();
        int year = now.getYear();
        log.info("Processing monthly budget carryover for {}/{}", month, year);

        List<Long> userIds = userService.getAllActiveUserIds();
        int processed = 0;

        for (Long userId : userIds) {
            try {
                budgetService.applyCarryover(userId, month, year);
                processed++;
            } catch (Exception e) {
                log.error("Failed to apply carryover for user {}: {}", userId, e.getMessage());
            }
        }

        log.info("Budget carryover complete: processed {} users", processed);
    }

    /**
     * Runs daily at 10:00 PM. Compares today's spending per category against
     * the 30-day daily average. Alerts if any category exceeds 2x the average.
     */
    @Scheduled(cron = "0 0 22 * * *")
    @Transactional
    public void detectUnusualSpending() {
        log.info("Running unusual spending detection");
        LocalDate today = LocalDate.now();
        LocalDate thirtyDaysAgo = today.minusDays(30);
        List<Long> userIds = userService.getAllActiveUserIds();
        int alertCount = 0;

        for (Long userId : userIds) {
            try {
                List<Object[]> todaySpending = transactionRepository.sumExpensesByCategoryForDate(userId, today);
                for (Object[] row : todaySpending) {
                    Long categoryId = ((Number) row[0]).longValue();
                    String categoryName = (String) row[1];
                    BigDecimal todayAmount = (BigDecimal) row[2];

                    BigDecimal periodTotal = transactionRepository.sumExpensesByCategoryForPeriod(
                            userId, categoryId, thirtyDaysAgo, today.minusDays(1));
                    periodTotal = periodTotal != null ? periodTotal : BigDecimal.ZERO;

                    BigDecimal dailyAverage = periodTotal.divide(BigDecimal.valueOf(30), 2, RoundingMode.HALF_UP);

                    if (dailyAverage.compareTo(BigDecimal.ZERO) > 0
                            && todayAmount.compareTo(dailyAverage.multiply(BigDecimal.valueOf(2))) > 0) {
                        String title = "Unusual Spending: " + categoryName;
                        String message = String.format(
                                "You spent $%s on %s today, which is more than 2x your daily average of $%s.",
                                todayAmount.setScale(2, RoundingMode.HALF_UP),
                                categoryName,
                                dailyAverage.setScale(2, RoundingMode.HALF_UP));
                        notificationService.createNotification(userId, title, message,
                                NotificationType.UNUSUAL_SPENDING, "Category", categoryId);
                        alertCount++;
                    }
                }
            } catch (Exception e) {
                log.error("Failed unusual spending detection for user {}: {}", userId, e.getMessage());
            }
        }

        log.info("Unusual spending detection complete: {} alerts sent", alertCount);
    }

    /**
     * Runs daily at 9:00 AM. Finds recurring transactions due within 3 days
     * and sends bill reminder notifications.
     */
    @Scheduled(cron = "0 0 9 * * *")
    @Transactional
    public void sendBillReminders() {
        log.info("Running bill reminder checks");
        LocalDate today = LocalDate.now();
        LocalDate threeDaysFromNow = today.plusDays(3);

        List<RecurringTransaction> upcomingBills =
                recurringTransactionRepository.findByIsActiveTrueAndNextDateBetween(today, threeDaysFromNow);

        if (upcomingBills.isEmpty()) {
            log.debug("No upcoming bills to remind about");
            return;
        }

        int sentCount = 0;
        for (RecurringTransaction bill : upcomingBills) {
            try {
                long daysUntil = java.time.temporal.ChronoUnit.DAYS.between(today, bill.getNextDate());
                String dueText = daysUntil == 0 ? "today" :
                        daysUntil == 1 ? "tomorrow" : "in " + daysUntil + " days";

                String title = "Bill Reminder: " + bill.getName();
                String message = String.format("Your recurring payment of $%s for %s is due %s (%s).",
                        bill.getAmount().setScale(2, RoundingMode.HALF_UP),
                        bill.getName(),
                        dueText,
                        bill.getNextDate());

                notificationService.createNotification(
                        bill.getUser().getId(), title, message,
                        NotificationType.BILL_REMINDER, "RecurringTransaction", bill.getId());
                sentCount++;
            } catch (Exception e) {
                log.error("Failed to send bill reminder for recurring id={}: {}",
                        bill.getId(), e.getMessage());
            }
        }

        log.info("Bill reminders complete: {} reminders sent", sentCount);
    }

    /**
     * Runs weekly on Sunday at 3:00 AM. Cleans up stale data.
     */
    @Scheduled(cron = "0 0 3 * * SUN")
    @Transactional
    public void cleanupStaleData() {
        log.info("Running weekly stale data cleanup");
        // Future: clean up orphaned documents with PROCESSING status older than 90 days
    }
}
