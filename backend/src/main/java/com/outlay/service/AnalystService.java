package com.outlay.service;

import com.outlay.dto.response.AnalystResponse;
import com.outlay.dto.response.DashboardResponse;
import com.outlay.model.enums.TransactionType;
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
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class AnalystService {

    private final TransactionRepository transactionRepository;

    public AnalystResponse chat(Long userId, String message) {
        String lowerMessage = message.toLowerCase();

        if (lowerMessage.contains("top expense") || lowerMessage.contains("biggest expense")
                || lowerMessage.contains("most spent")) {
            return getTopExpensesResponse(userId);
        }

        if (lowerMessage.contains("budget") && lowerMessage.contains("trend")) {
            return getBudgetTrendResponse(userId);
        }

        if (lowerMessage.contains("save more") || lowerMessage.contains("saving")) {
            return getSavingsAdvice(userId);
        }

        if (lowerMessage.contains("compare") || lowerMessage.contains("vs") || lowerMessage.contains("versus")) {
            return getComparisonResponse(userId);
        }

        if (lowerMessage.contains("income") && lowerMessage.contains("expense")) {
            return getIncomeExpenseBreakdown(userId);
        }

        if (lowerMessage.contains("summary") || lowerMessage.contains("overview")) {
            return getOverviewResponse(userId);
        }

        return getDefaultResponse(userId);
    }

    public List<String> getSuggestedQuestions() {
        return List.of(
                "What were my top expenses last month?",
                "How is my budget trending?",
                "Where can I save more?",
                "Compare this month to last month",
                "Break down my income vs expenses"
        );
    }

    private AnalystResponse getTopExpensesResponse(Long userId) {
        YearMonth lastMonth = YearMonth.now().minusMonths(1);
        LocalDate start = lastMonth.atDay(1);
        LocalDate end = lastMonth.atEndOfMonth();

        List<Object[]> categoryData = transactionRepository.sumByCategoryForUser(userId, start, end);
        BigDecimal totalExpense = transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, start, end);

        StringBuilder response = new StringBuilder();
        response.append("Here are your top expenses for ").append(lastMonth.getMonth().name()).append(":\n\n");

        if (categoryData.isEmpty()) {
            response.append("No expenses recorded for this period.");
        } else {
            for (int i = 0; i < Math.min(5, categoryData.size()); i++) {
                Object[] row = categoryData.get(i);
                String name = (String) row[1];
                String emoji = (String) row[2];
                BigDecimal amount = (BigDecimal) row[4];
                BigDecimal pct = totalExpense != null && totalExpense.compareTo(BigDecimal.ZERO) > 0
                        ? amount.divide(totalExpense, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100))
                        : BigDecimal.ZERO;
                response.append(String.format("%d. %s %s: $%,.2f (%.1f%%)\n", i + 1, emoji, name, amount, pct));
            }
        }

        return AnalystResponse.builder()
                .response(response.toString())
                .suggestedFollowUps(List.of(
                        "How can I reduce spending in these categories?",
                        "Compare to the month before",
                        "Show my spending trends"
                ))
                .build();
    }

    private AnalystResponse getBudgetTrendResponse(Long userId) {
        YearMonth current = YearMonth.now();
        LocalDate start = current.atDay(1);
        LocalDate end = current.atEndOfMonth();

        BigDecimal income = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, start, end));
        BigDecimal expense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, start, end));

        String response = String.format(
                "This month's budget trend:\n\n" +
                "Income: $%,.2f\nExpenses: $%,.2f\nNet: $%,.2f\n\n" +
                "You're %s this month.",
                income, expense, income.subtract(expense),
                income.compareTo(expense) > 0 ? "on track with positive cash flow" : "spending more than you earn"
        );

        return AnalystResponse.builder()
                .response(response)
                .suggestedFollowUps(List.of(
                        "What are my top expenses?",
                        "Where can I cut back?",
                        "Show monthly comparison"
                ))
                .build();
    }

    private AnalystResponse getSavingsAdvice(Long userId) {
        YearMonth current = YearMonth.now();
        LocalDate start = current.atDay(1);
        LocalDate end = current.atEndOfMonth();

        List<Object[]> categoryData = transactionRepository.sumByCategoryForUser(userId, start, end);
        BigDecimal totalExpense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, start, end));
        BigDecimal income = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, start, end));

        BigDecimal savingsRate = BigDecimal.ZERO;
        if (income.compareTo(BigDecimal.ZERO) > 0) {
            savingsRate = income.subtract(totalExpense).divide(income, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
        }

        StringBuilder response = new StringBuilder();
        response.append(String.format("Your current savings rate is %.1f%%.\n\n", savingsRate));

        if (savingsRate.compareTo(BigDecimal.valueOf(20)) < 0) {
            response.append("The recommended savings rate is 20%. Here are areas to consider:\n\n");
        } else {
            response.append("Great job! You're saving above the recommended 20%. Here's your spending breakdown:\n\n");
        }

        for (int i = 0; i < Math.min(3, categoryData.size()); i++) {
            Object[] row = categoryData.get(i);
            String name = (String) row[1];
            BigDecimal amount = (BigDecimal) row[4];
            response.append(String.format("- %s: $%,.2f\n", name, amount));
        }

        return AnalystResponse.builder()
                .response(response.toString())
                .suggestedFollowUps(List.of(
                        "Set up a budget for my top categories",
                        "Compare my savings to last month",
                        "What's my projected year-end savings?"
                ))
                .build();
    }

    private AnalystResponse getComparisonResponse(Long userId) {
        YearMonth current = YearMonth.now();
        YearMonth previous = current.minusMonths(1);

        BigDecimal curIncome = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, current.atDay(1), current.atEndOfMonth()));
        BigDecimal curExpense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, current.atDay(1), current.atEndOfMonth()));

        BigDecimal prevIncome = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, previous.atDay(1), previous.atEndOfMonth()));
        BigDecimal prevExpense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, previous.atDay(1), previous.atEndOfMonth()));

        String response = String.format(
                "Month-over-month comparison:\n\n" +
                "%s:\n  Income: $%,.2f | Expenses: $%,.2f\n\n" +
                "%s:\n  Income: $%,.2f | Expenses: $%,.2f\n\n" +
                "Income change: %s%.1f%%\nExpense change: %s%.1f%%",
                previous.getMonth().name(), prevIncome, prevExpense,
                current.getMonth().name(), curIncome, curExpense,
                curIncome.compareTo(prevIncome) >= 0 ? "+" : "",
                calculatePctChange(prevIncome, curIncome),
                curExpense.compareTo(prevExpense) >= 0 ? "+" : "",
                calculatePctChange(prevExpense, curExpense)
        );

        return AnalystResponse.builder()
                .response(response)
                .suggestedFollowUps(List.of(
                        "Why did my expenses change?",
                        "Show category breakdown",
                        "What's my savings trend?"
                ))
                .build();
    }

    private AnalystResponse getIncomeExpenseBreakdown(Long userId) {
        YearMonth current = YearMonth.now();
        LocalDate start = current.atDay(1);
        LocalDate end = current.atEndOfMonth();

        BigDecimal income = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, start, end));
        BigDecimal expense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, start, end));
        BigDecimal net = income.subtract(expense);

        String response = String.format(
                "Income vs Expenses for %s:\n\n" +
                "Total Income:   $%,.2f\nTotal Expenses: $%,.2f\n" +
                "Net:            $%,.2f\n\n" +
                "Status: %s",
                current.getMonth().name(),
                income, expense, net,
                net.compareTo(BigDecimal.ZERO) >= 0
                        ? "Positive cash flow - you're earning more than spending."
                        : "Negative cash flow - expenses exceed income."
        );

        return AnalystResponse.builder()
                .response(response)
                .suggestedFollowUps(List.of(
                        "Show my top expense categories",
                        "Where does my income come from?",
                        "How can I improve?"
                ))
                .build();
    }

    private AnalystResponse getOverviewResponse(Long userId) {
        BigDecimal balance = transactionRepository.calculateBalanceForUser(userId);
        long totalTransactions = transactionRepository.countByUserId(userId);

        YearMonth current = YearMonth.now();
        BigDecimal monthIncome = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, current.atDay(1), current.atEndOfMonth()));
        BigDecimal monthExpense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, current.atDay(1), current.atEndOfMonth()));

        String response = String.format(
                "Account Overview:\n\n" +
                "Balance: $%,.2f\nTotal Transactions: %d\n\n" +
                "This Month:\n  Income: $%,.2f\n  Expenses: $%,.2f\n  Net: $%,.2f",
                balance != null ? balance : BigDecimal.ZERO,
                totalTransactions,
                monthIncome, monthExpense, monthIncome.subtract(monthExpense)
        );

        return AnalystResponse.builder()
                .response(response)
                .suggestedFollowUps(getSuggestedQuestions())
                .build();
    }

    private AnalystResponse getDefaultResponse(Long userId) {
        return AnalystResponse.builder()
                .response("I can help you analyze your finances. Try asking about your expenses, " +
                        "budget trends, savings opportunities, or month-over-month comparisons.")
                .suggestedFollowUps(getSuggestedQuestions())
                .build();
    }

    private BigDecimal safeSum(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }

    private double calculatePctChange(BigDecimal previous, BigDecimal current) {
        if (previous.compareTo(BigDecimal.ZERO) == 0) {
            return current.compareTo(BigDecimal.ZERO) > 0 ? 100.0 : 0.0;
        }
        return current.subtract(previous)
                .divide(previous.abs(), 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100))
                .doubleValue();
    }
}
