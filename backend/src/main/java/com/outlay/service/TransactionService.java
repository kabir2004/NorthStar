package com.outlay.service;

import com.outlay.dto.request.TransactionRequest;
import com.outlay.dto.response.TransactionResponse;
import com.outlay.dto.response.TransactionSummaryResponse;
import com.outlay.exception.ResourceNotFoundException;
import com.outlay.mapper.TransactionMapper;
import com.outlay.model.Category;
import com.outlay.model.Transaction;
import com.outlay.model.User;
import com.outlay.model.enums.TransactionType;
import com.outlay.model.MerchantRule;
import com.outlay.model.Budget;
import com.outlay.model.enums.NotificationType;
import com.outlay.repository.BudgetRepository;
import com.outlay.repository.MerchantRuleRepository;
import com.outlay.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final TransactionMapper transactionMapper;
    private final UserService userService;
    private final CategoryService categoryService;
    private final MerchantRuleRepository merchantRuleRepository;
    private final BudgetRepository budgetRepository;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public Page<TransactionResponse> getTransactions(Long userId, TransactionType type, Long categoryId,
                                                     LocalDate startDate, LocalDate endDate, String search,
                                                     BigDecimal minAmount, BigDecimal maxAmount, Pageable pageable) {
        return transactionRepository.findByUserIdWithFilters(
                userId, type, categoryId, startDate, endDate, search, minAmount, maxAmount, pageable
        ).map(transactionMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public TransactionResponse getTransaction(Long userId, Long transactionId) {
        Transaction transaction = transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", transactionId));
        return transactionMapper.toResponse(transaction);
    }

    public TransactionResponse createTransaction(Long userId, TransactionRequest request) {
        User user = userService.getUserById(userId);
        Category category = resolveCategory(userId, request);

        Transaction transaction = Transaction.builder()
                .user(user)
                .category(category)
                .amount(request.getAmount())
                .type(request.getType())
                .description(request.getDescription())
                .merchantName(request.getMerchantName())
                .notes(request.getNotes())
                .transactionDate(request.getTransactionDate())
                .isRecurring(request.getIsRecurring() != null ? request.getIsRecurring() : false)
                .recurringFrequency(request.getRecurringFrequency())
                .build();

        Transaction saved = transactionRepository.save(transaction);

        // Check budget thresholds for expense transactions with a category
        if (saved.getType() == TransactionType.EXPENSE && saved.getCategory() != null) {
            checkBudgetThresholds(userId, saved);
        }

        return transactionMapper.toResponse(saved);
    }

    public TransactionResponse updateTransaction(Long userId, Long transactionId, TransactionRequest request) {
        Transaction transaction = transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", transactionId));

        Category category = resolveCategory(userId, request);
        transaction.setCategory(category);

        transaction.setAmount(request.getAmount());
        transaction.setType(request.getType());
        transaction.setDescription(request.getDescription());
        transaction.setMerchantName(request.getMerchantName());
        transaction.setNotes(request.getNotes());
        transaction.setTransactionDate(request.getTransactionDate());
        transaction.setIsRecurring(request.getIsRecurring() != null ? request.getIsRecurring() : false);
        transaction.setRecurringFrequency(request.getRecurringFrequency());

        Transaction updated = transactionRepository.save(transaction);
        return transactionMapper.toResponse(updated);
    }

    public void deleteTransaction(Long userId, Long transactionId) {
        Transaction transaction = transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", transactionId));
        transactionRepository.delete(transaction);
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getRecentTransactions(Long userId) {
        return transactionMapper.toResponseList(
                transactionRepository.findTop5ByUserIdOrderByCreatedAtDesc(userId)
        );
    }

    @Transactional(readOnly = true)
    public TransactionSummaryResponse getSummary(Long userId) {
        LocalDate now = LocalDate.now();
        YearMonth currentMonth = YearMonth.from(now);
        LocalDate monthStart = currentMonth.atDay(1);
        LocalDate monthEnd = currentMonth.atEndOfMonth();

        YearMonth prevMonth = currentMonth.minusMonths(1);
        LocalDate prevStart = prevMonth.atDay(1);
        LocalDate prevEnd = prevMonth.atEndOfMonth();

        BigDecimal currentIncome = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, monthStart, monthEnd));
        BigDecimal currentExpense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, monthStart, monthEnd));
        BigDecimal currentSavings = currentIncome.subtract(currentExpense);

        BigDecimal prevIncome = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, prevStart, prevEnd));
        BigDecimal prevExpense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, prevStart, prevEnd));
        BigDecimal prevSavings = prevIncome.subtract(prevExpense);

        return TransactionSummaryResponse.builder()
                .totalIncome(currentIncome)
                .totalExpense(currentExpense)
                .netSavings(currentSavings)
                .incomeChangePercent(calculateChangePercent(prevIncome, currentIncome))
                .expenseChangePercent(calculateChangePercent(prevExpense, currentExpense))
                .savingsChangePercent(calculateChangePercent(prevSavings, currentSavings))
                .build();
    }

    @Transactional(readOnly = true)
    public String exportCsv(Long userId, LocalDate startDate, LocalDate endDate) {
        List<Transaction> transactions = transactionRepository.findByUserIdAndDateRange(
                userId,
                startDate != null ? startDate : LocalDate.of(2020, 1, 1),
                endDate != null ? endDate : LocalDate.now()
        );

        StringBuilder csv = new StringBuilder();
        csv.append("Date,Type,Amount,Category,Description,Merchant\n");

        for (Transaction t : transactions) {
            csv.append(t.getTransactionDate()).append(",");
            csv.append(t.getType()).append(",");
            csv.append(t.getAmount()).append(",");
            csv.append(t.getCategory() != null ? escapeCsv(t.getCategory().getName()) : "").append(",");
            csv.append(t.getDescription() != null ? escapeCsv(t.getDescription()) : "").append(",");
            csv.append(t.getMerchantName() != null ? escapeCsv(t.getMerchantName()) : "").append("\n");
        }

        return csv.toString();
    }

    private String escapeCsv(String value) {
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    private BigDecimal safeSum(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }

    private BigDecimal calculateChangePercent(BigDecimal previous, BigDecimal current) {
        if (previous.compareTo(BigDecimal.ZERO) == 0) {
            return current.compareTo(BigDecimal.ZERO) > 0 ? BigDecimal.valueOf(100) : BigDecimal.ZERO;
        }
        return current.subtract(previous)
                .divide(previous.abs(), 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100))
                .setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * Checks budget thresholds after an expense is recorded. Finds the budget for the
     * transaction's category in the current month and fires a notification for the highest
     * breached threshold (100% > 90% > 75% > 50%). Deduplication is handled by
     * NotificationService (same type + entity within 24 hours).
     */
    private void checkBudgetThresholds(Long userId, Transaction transaction) {
        try {
            LocalDate txDate = transaction.getTransactionDate();
            int month = txDate.getMonthValue();
            int year = txDate.getYear();

            Optional<Budget> budgetOpt = budgetRepository.findByUserIdAndCategoryIdAndMonthAndYear(
                    userId, transaction.getCategory().getId(), month, year);
            if (budgetOpt.isEmpty()) {
                return;
            }

            Budget budget = budgetOpt.get();
            BigDecimal limit = budget.getAmount();
            if (budget.getEnableCarryover() != null && budget.getEnableCarryover()) {
                limit = limit.add(budget.getCarryoverAmount() != null ? budget.getCarryoverAmount() : BigDecimal.ZERO);
            }

            if (limit.compareTo(BigDecimal.ZERO) <= 0) {
                return;
            }

            // Sum expenses for this category in the budget period
            LocalDate periodStart = LocalDate.of(year, month, 1);
            LocalDate periodEnd = YearMonth.of(year, month).atEndOfMonth();
            BigDecimal spent = transactionRepository.sumExpensesByCategoryAndDateRange(
                    userId, transaction.getCategory().getId(), periodStart, periodEnd);
            spent = spent != null ? spent : BigDecimal.ZERO;

            BigDecimal percentUsed = spent.divide(limit, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
            int pct = percentUsed.intValue();

            String categoryName = transaction.getCategory().getName();
            NotificationType type;
            String title;
            String message;

            if (pct >= 100) {
                type = NotificationType.BUDGET_EXCEEDED;
                title = "Budget Exceeded: " + categoryName;
                message = String.format("You've spent $%s of your $%s %s budget (%d%%). Consider adjusting your spending.",
                        spent.setScale(2, RoundingMode.HALF_UP), limit.setScale(2, RoundingMode.HALF_UP), categoryName, pct);
            } else if (pct >= 90) {
                type = NotificationType.BUDGET_WARNING;
                title = "Budget Alert: " + categoryName + " at 90%";
                message = String.format("You've used %d%% of your %s budget ($%s of $%s).",
                        pct, categoryName, spent.setScale(2, RoundingMode.HALF_UP), limit.setScale(2, RoundingMode.HALF_UP));
            } else if (pct >= 75) {
                type = NotificationType.BUDGET_WARNING;
                title = "Budget Warning: " + categoryName + " at 75%";
                message = String.format("You've used %d%% of your %s budget ($%s of $%s).",
                        pct, categoryName, spent.setScale(2, RoundingMode.HALF_UP), limit.setScale(2, RoundingMode.HALF_UP));
            } else if (pct >= 50) {
                type = NotificationType.BUDGET_WARNING;
                title = "Budget Notice: " + categoryName + " at 50%";
                message = String.format("You've used %d%% of your %s budget ($%s of $%s). You're halfway through.",
                        pct, categoryName, spent.setScale(2, RoundingMode.HALF_UP), limit.setScale(2, RoundingMode.HALF_UP));
            } else {
                return;
            }

            notificationService.createNotification(userId, title, message, type, "Budget", budget.getId());
        } catch (Exception e) {
            log.warn("Failed to check budget thresholds for user {}: {}", userId, e.getMessage());
        }
    }

    /**
     * Resolves the category for a transaction. Uses the explicit categoryId if provided,
     * otherwise attempts auto-categorization via merchant rules.
     */
    private Category resolveCategory(Long userId, TransactionRequest request) {
        if (request.getCategoryId() != null) {
            return categoryService.getCategoryEntity(request.getCategoryId(), userId);
        }

        if (request.getMerchantName() != null && !request.getMerchantName().isBlank()) {
            String merchantLower = request.getMerchantName().trim().toLowerCase();
            List<MerchantRule> rules = merchantRuleRepository.findByUserIdOrderByCreatedAtDesc(userId);
            for (MerchantRule rule : rules) {
                if (merchantLower.contains(rule.getMerchantPattern().toLowerCase())) {
                    log.debug("Auto-categorized merchant '{}' to category '{}' via rule {}",
                            request.getMerchantName(), rule.getCategory().getName(), rule.getId());
                    return rule.getCategory();
                }
            }
        }

        return null;
    }
}
