package com.outlay.service;

import com.outlay.dto.request.BudgetRequest;
import com.outlay.dto.response.BudgetResponse;
import com.outlay.dto.response.BudgetSuggestionResponse;
import com.outlay.dto.response.BudgetSummaryResponse;
import com.outlay.exception.ResourceNotFoundException;
import com.outlay.mapper.BudgetMapper;
import com.outlay.model.Budget;
import com.outlay.model.Category;
import com.outlay.model.User;
import com.outlay.repository.BudgetRepository;
import com.outlay.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetMapper budgetMapper;
    private final UserService userService;
    private final CategoryService categoryService;

    @Transactional(readOnly = true)
    public List<BudgetResponse> getBudgets(Long userId, Integer month, Integer year) {
        List<Budget> budgets = budgetRepository.findAllForUserAndMonth(userId, month, year);

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        return budgets.stream()
                .map(budget -> {
                    BigDecimal spent = transactionRepository.sumExpensesByCategoryAndDateRange(
                            userId, budget.getCategory().getId(), startDate, endDate
                    );
                    int txCount = transactionRepository.countExpensesByCategoryAndDateRange(
                            userId, budget.getCategory().getId(), startDate, endDate
                    );
                    return budgetMapper.toResponseWithSpending(budget, spent, txCount);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public BudgetResponse getBudget(Long userId, Long budgetId) {
        Budget budget = budgetRepository.findByIdAndUserId(budgetId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", budgetId));

        YearMonth yearMonth = YearMonth.of(budget.getYear(), budget.getMonth());
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        BigDecimal spent = transactionRepository.sumExpensesByCategoryAndDateRange(
                userId, budget.getCategory().getId(), startDate, endDate
        );
        int txCount = transactionRepository.countExpensesByCategoryAndDateRange(
                userId, budget.getCategory().getId(), startDate, endDate
        );

        return budgetMapper.toResponseWithSpending(budget, spent, txCount);
    }

    public BudgetResponse createOrUpdateBudget(Long userId, BudgetRequest request) {
        User user = userService.getUserById(userId);
        Category category = categoryService.getCategoryEntity(request.getCategoryId(), userId);

        Budget budget = budgetRepository.findByUserIdAndCategoryIdAndMonthAndYear(
                userId, request.getCategoryId(), request.getMonth(), request.getYear()
        ).orElse(null);

        if (budget != null) {
            budget.setAmount(request.getAmount());
            if (request.getEnableCarryover() != null) {
                budget.setEnableCarryover(request.getEnableCarryover());
            }
        } else {
            budget = Budget.builder()
                    .user(user)
                    .category(category)
                    .amount(request.getAmount())
                    .month(request.getMonth())
                    .year(request.getYear())
                    .enableCarryover(request.getEnableCarryover() != null ? request.getEnableCarryover() : false)
                    .build();
        }

        Budget saved = budgetRepository.save(budget);

        YearMonth yearMonth = YearMonth.of(saved.getYear(), saved.getMonth());
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        BigDecimal spent = transactionRepository.sumExpensesByCategoryAndDateRange(
                userId, saved.getCategory().getId(), startDate, endDate
        );
        int txCount = transactionRepository.countExpensesByCategoryAndDateRange(
                userId, saved.getCategory().getId(), startDate, endDate
        );

        return budgetMapper.toResponseWithSpending(saved, spent, txCount);
    }

    public void deleteBudget(Long userId, Long budgetId) {
        Budget budget = budgetRepository.findByIdAndUserId(budgetId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", budgetId));
        budgetRepository.delete(budget);
    }

    @Transactional(readOnly = true)
    public BudgetSummaryResponse getBudgetSummary(Long userId) {
        LocalDate now = LocalDate.now();
        int month = now.getMonthValue();
        int year = now.getYear();

        List<BudgetResponse> budgets = getBudgets(userId, month, year);

        BigDecimal totalBudget = budgets.stream()
                .map(BudgetResponse::getEffectiveBudget)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalSpent = budgets.stream()
                .map(BudgetResponse::getSpent)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal coreUtilization = BigDecimal.ZERO;
        if (totalBudget.compareTo(BigDecimal.ZERO) > 0) {
            coreUtilization = totalSpent.divide(totalBudget, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .setScale(1, RoundingMode.HALF_UP);
        }

        String peakCategory = budgets.stream()
                .max(Comparator.comparing(b -> b.getPercentUsed() != null ? b.getPercentUsed() : 0.0))
                .map(b -> b.getCategory() != null ? b.getCategory().getName() : "None")
                .orElse("None");

        return BudgetSummaryResponse.builder()
                .totalBudgets(budgets.size())
                .coreUtilization(coreUtilization)
                .peakCategory(peakCategory)
                .newTagsThisMonth(0)
                .build();
    }

    /**
     * Calculates and applies carryover from previous month's budgets.
     * For budgets with enableCarryover=true, unused amount carries forward.
     */
    public void applyCarryover(Long userId, Integer month, Integer year) {
        YearMonth current = YearMonth.of(year, month);
        YearMonth previous = current.minusMonths(1);

        List<Budget> prevBudgets = budgetRepository.findByUserIdAndMonthAndYear(
                userId, previous.getMonthValue(), previous.getYear());

        for (Budget prevBudget : prevBudgets) {
            if (!Boolean.TRUE.equals(prevBudget.getEnableCarryover())) {
                continue;
            }

            LocalDate prevStart = previous.atDay(1);
            LocalDate prevEnd = previous.atEndOfMonth();
            BigDecimal spent = transactionRepository.sumExpensesByCategoryAndDateRange(
                    userId, prevBudget.getCategory().getId(), prevStart, prevEnd);

            BigDecimal effectiveBudget = prevBudget.getAmount()
                    .add(prevBudget.getCarryoverAmount() != null ? prevBudget.getCarryoverAmount() : BigDecimal.ZERO);
            BigDecimal remaining = effectiveBudget.subtract(spent != null ? spent : BigDecimal.ZERO);

            if (remaining.compareTo(BigDecimal.ZERO) <= 0) {
                continue;
            }

            Budget currentBudget = budgetRepository.findByUserIdAndCategoryIdAndMonthAndYear(
                    userId, prevBudget.getCategory().getId(), month, year
            ).orElse(null);

            if (currentBudget != null) {
                currentBudget.setCarryoverAmount(remaining);
                budgetRepository.save(currentBudget);
            } else {
                User user = userService.getUserById(userId);
                Budget newBudget = Budget.builder()
                        .user(user)
                        .category(prevBudget.getCategory())
                        .amount(prevBudget.getAmount())
                        .carryoverAmount(remaining)
                        .month(month)
                        .year(year)
                        .enableCarryover(true)
                        .build();
                budgetRepository.save(newBudget);
            }

            log.debug("Applied carryover of ${} from {}/{} to {}/{} for category {}",
                    remaining, previous.getMonthValue(), previous.getYear(),
                    month, year, prevBudget.getCategory().getName());
        }
    }

    /**
     * Suggests budgets based on 3-month average spending for categories
     * that don't have a budget set for the current month.
     */
    @Transactional(readOnly = true)
    public List<BudgetSuggestionResponse> getBudgetSuggestions(Long userId) {
        LocalDate now = LocalDate.now();
        YearMonth currentMonth = YearMonth.from(now);
        YearMonth threeMonthsAgo = currentMonth.minusMonths(3);
        YearMonth lastMonth = currentMonth.minusMonths(1);

        List<Object[]> averageSpending = transactionRepository.calculateAverageSpendingByCategory(
                userId,
                threeMonthsAgo.atDay(1),
                lastMonth.getMonthValue(),
                lastMonth.getYear());

        Set<Long> existingBudgetCategoryIds = budgetRepository
                .findByUserIdAndMonthAndYear(userId, currentMonth.getMonthValue(), currentMonth.getYear())
                .stream()
                .map(b -> b.getCategory().getId())
                .collect(Collectors.toSet());

        List<BudgetSuggestionResponse> suggestions = new ArrayList<>();

        for (Object[] row : averageSpending) {
            Long categoryId = ((Number) row[0]).longValue();

            if (existingBudgetCategoryIds.contains(categoryId)) {
                continue;
            }

            String categoryName = (String) row[1];
            String emoji = (String) row[2];
            BigDecimal avgSpending = row[3] != null ? new BigDecimal(row[3].toString()) : BigDecimal.ZERO;
            BigDecimal lastMonthSpending = row[4] != null ? new BigDecimal(row[4].toString()) : BigDecimal.ZERO;

            if (avgSpending.compareTo(BigDecimal.ZERO) <= 0) {
                continue;
            }

            // Suggest 110% of average, rounded up to nearest $5
            BigDecimal suggested = avgSpending.multiply(BigDecimal.valueOf(1.1));
            suggested = suggested.divide(BigDecimal.valueOf(5), 0, RoundingMode.CEILING)
                    .multiply(BigDecimal.valueOf(5));

            suggestions.add(BudgetSuggestionResponse.builder()
                    .categoryId(categoryId)
                    .categoryName(categoryName)
                    .emoji(emoji)
                    .suggestedAmount(suggested)
                    .averageSpending(avgSpending.setScale(2, RoundingMode.HALF_UP))
                    .lastMonthSpending(lastMonthSpending.setScale(2, RoundingMode.HALF_UP))
                    .reasoning(String.format("Based on your 3-month average of $%,.2f in %s",
                            avgSpending, categoryName))
                    .build());
        }

        return suggestions;
    }
}
