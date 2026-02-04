package com.outlay.service;

import com.outlay.dto.response.DashboardResponse;
import com.outlay.dto.response.TransactionResponse;
import com.outlay.model.enums.TransactionType;
import com.outlay.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Month;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final TransactionRepository transactionRepository;
    private final TransactionService transactionService;

    public DashboardResponse getDashboardData(Long userId) {
        LocalDate today = LocalDate.now();
        YearMonth currentMonth = YearMonth.from(today);
        LocalDate monthStart = currentMonth.atDay(1);
        LocalDate monthEnd = currentMonth.atEndOfMonth();

        // Calculate balance
        BigDecimal balance = transactionRepository.calculateBalanceForUser(userId);

        // Calculate monthly income and expense
        BigDecimal monthlyIncome = transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, monthStart, monthEnd
        );
        BigDecimal monthlyExpense = transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, monthStart, monthEnd
        );

        // Get category breakdown
        List<Object[]> categoryData = transactionRepository.sumByCategoryForUser(userId, monthStart, monthEnd);
        List<DashboardResponse.CategoryBreakdown> categoryBreakdown = buildCategoryBreakdown(categoryData, monthlyExpense);

        // Get monthly trend for current year
        int currentYear = today.getYear();
        List<Object[]> trendData = transactionRepository.getMonthlyTrendForYear(userId, currentYear);
        List<DashboardResponse.MonthlyTrend> monthlyTrend = buildMonthlyTrend(trendData);

        // Get recent transactions
        List<TransactionResponse> recentTransactions = transactionService.getRecentTransactions(userId);

        return DashboardResponse.builder()
                .balance(balance != null ? balance : BigDecimal.ZERO)
                .monthlyIncome(monthlyIncome != null ? monthlyIncome : BigDecimal.ZERO)
                .monthlyExpense(monthlyExpense != null ? monthlyExpense : BigDecimal.ZERO)
                .categoryBreakdown(categoryBreakdown)
                .monthlyTrend(monthlyTrend)
                .recentTransactions(recentTransactions)
                .build();
    }

    private List<DashboardResponse.CategoryBreakdown> buildCategoryBreakdown(
            List<Object[]> categoryData, BigDecimal totalExpense
    ) {
        List<DashboardResponse.CategoryBreakdown> breakdown = new ArrayList<>();

        for (Object[] row : categoryData) {
            Long categoryId = (Long) row[0];
            String categoryName = (String) row[1];
            String emoji = (String) row[2];
            String color = (String) row[3];
            BigDecimal amount = (BigDecimal) row[4];

            double percentage = 0.0;
            if (totalExpense != null && totalExpense.compareTo(BigDecimal.ZERO) > 0) {
                percentage = amount.divide(totalExpense, 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100))
                        .doubleValue();
            }

            breakdown.add(DashboardResponse.CategoryBreakdown.builder()
                    .categoryId(categoryId)
                    .categoryName(categoryName)
                    .emoji(emoji)
                    .color(color)
                    .amount(amount)
                    .percentage(percentage)
                    .build());
        }

        return breakdown;
    }

    private List<DashboardResponse.MonthlyTrend> buildMonthlyTrend(List<Object[]> trendData) {
        List<DashboardResponse.MonthlyTrend> trend = new ArrayList<>();

        for (Object[] row : trendData) {
            Integer month = (Integer) row[0];
            BigDecimal income = (BigDecimal) row[1];
            BigDecimal expense = (BigDecimal) row[2];

            trend.add(DashboardResponse.MonthlyTrend.builder()
                    .month(month)
                    .monthName(Month.of(month).name().substring(0, 3))
                    .income(income != null ? income : BigDecimal.ZERO)
                    .expense(expense != null ? expense : BigDecimal.ZERO)
                    .build());
        }

        return trend;
    }
}
