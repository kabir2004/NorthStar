package com.outlay.service;

import com.outlay.dto.response.CashFlowProjectionResponse;
import com.outlay.dto.response.DashboardResponse;
import com.outlay.dto.response.ReportResponse;
import com.outlay.dto.response.YearOverYearResponse;
import com.outlay.model.RecurringTransaction;
import com.outlay.model.enums.TransactionType;
import com.outlay.repository.RecurringTransactionRepository;
import com.outlay.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Month;
import java.time.YearMonth;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@Slf4j
public class ReportService {

    private final TransactionRepository transactionRepository;
    private final RecurringTransactionRepository recurringTransactionRepository;

    public ReportResponse getSummaryReport(Long userId, LocalDate startDate, LocalDate endDate) {
        BigDecimal totalIncome = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, startDate, endDate));
        BigDecimal totalExpense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, startDate, endDate));
        BigDecimal netSavings = totalIncome.subtract(totalExpense);

        Double savingsRate = 0.0;
        if (totalIncome.compareTo(BigDecimal.ZERO) > 0) {
            savingsRate = netSavings.divide(totalIncome, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue();
        }

        List<Object[]> categoryData = transactionRepository.sumByCategoryForUser(userId, startDate, endDate);
        List<DashboardResponse.CategoryBreakdown> categoryBreakdown = buildCategoryBreakdown(categoryData, totalExpense);

        return ReportResponse.builder()
                .startDate(startDate)
                .endDate(endDate)
                .totalIncome(totalIncome)
                .totalExpense(totalExpense)
                .netSavings(netSavings)
                .savingsRate(savingsRate)
                .categoryBreakdown(categoryBreakdown)
                .build();
    }

    public ReportResponse getMonthlyTrendReport(Long userId, int year) {
        LocalDate startDate = LocalDate.of(year, 1, 1);
        LocalDate endDate = LocalDate.of(year, 12, 31);

        BigDecimal totalIncome = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, startDate, endDate));
        BigDecimal totalExpense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, startDate, endDate));

        List<Object[]> trendData = transactionRepository.getMonthlyTrendForYear(userId, year);
        List<DashboardResponse.MonthlyTrend> monthlyTrend = new ArrayList<>();

        for (Object[] row : trendData) {
            Integer month = (Integer) row[0];
            BigDecimal income = (BigDecimal) row[1];
            BigDecimal expense = (BigDecimal) row[2];

            monthlyTrend.add(DashboardResponse.MonthlyTrend.builder()
                    .month(month)
                    .monthName(Month.of(month).name().substring(0, 3))
                    .income(income != null ? income : BigDecimal.ZERO)
                    .expense(expense != null ? expense : BigDecimal.ZERO)
                    .build());
        }

        return ReportResponse.builder()
                .startDate(startDate)
                .endDate(endDate)
                .totalIncome(totalIncome)
                .totalExpense(totalExpense)
                .netSavings(totalIncome.subtract(totalExpense))
                .monthlyTrend(monthlyTrend)
                .build();
    }

    public Map<String, Object> getDashboardReport(Long userId) {
        LocalDate now = LocalDate.now();
        YearMonth currentMonth = YearMonth.from(now);
        LocalDate monthStart = currentMonth.atDay(1);
        LocalDate monthEnd = currentMonth.atEndOfMonth();

        BigDecimal balance = transactionRepository.calculateBalanceForUser(userId);
        BigDecimal income = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, monthStart, monthEnd));
        BigDecimal expense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, monthStart, monthEnd));

        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("balance", balance != null ? balance : BigDecimal.ZERO);
        dashboard.put("monthlyIncome", income);
        dashboard.put("monthlyExpense", expense);
        dashboard.put("netSavings", income.subtract(expense));

        return dashboard;
    }

    public List<Map<String, Object>> getMoneyFlow(Long userId) {
        int year = LocalDate.now().getYear();
        List<Object[]> trendData = transactionRepository.getMonthlyTrendForYear(userId, year);
        List<Map<String, Object>> moneyFlow = new ArrayList<>();

        for (Object[] row : trendData) {
            Integer month = (Integer) row[0];
            BigDecimal income = safeSum((BigDecimal) row[1]);
            BigDecimal expense = safeSum((BigDecimal) row[2]);

            Map<String, Object> dataPoint = new LinkedHashMap<>();
            dataPoint.put("month", Month.of(month).name().substring(0, 3));
            dataPoint.put("income", income);
            dataPoint.put("expense", expense);
            dataPoint.put("space", income.subtract(expense));
            moneyFlow.add(dataPoint);
        }

        return moneyFlow;
    }

    public List<DashboardResponse.CategoryBreakdown> getCategoryBreakdown(Long userId, LocalDate start, LocalDate end) {
        BigDecimal totalExpense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, start, end));
        List<Object[]> categoryData = transactionRepository.sumByCategoryForUser(userId, start, end);
        return buildCategoryBreakdown(categoryData, totalExpense);
    }

    public Map<String, Object> getFiscalHealth(Long userId) {
        BigDecimal balance = safeSum(transactionRepository.calculateBalanceForUser(userId));

        YearMonth current = YearMonth.now();
        BigDecimal monthlyExpense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, current.atDay(1), current.atEndOfMonth()));
        BigDecimal monthlyIncome = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, current.atDay(1), current.atEndOfMonth()));

        BigDecimal monthsCovered = BigDecimal.ZERO;
        if (monthlyExpense.compareTo(BigDecimal.ZERO) > 0) {
            monthsCovered = balance.divide(monthlyExpense, 1, RoundingMode.HALF_UP);
        }

        String status;
        if (monthsCovered.compareTo(BigDecimal.valueOf(6)) >= 0) {
            status = "EXCELLENT";
        } else if (monthsCovered.compareTo(BigDecimal.valueOf(3)) >= 0) {
            status = "GOOD";
        } else if (monthsCovered.compareTo(BigDecimal.ONE) >= 0) {
            status = "FAIR";
        } else {
            status = "NEEDS_ATTENTION";
        }

        BigDecimal savingsProtocol = BigDecimal.ZERO;
        if (monthlyIncome.compareTo(BigDecimal.ZERO) > 0) {
            savingsProtocol = monthlyIncome.subtract(monthlyExpense)
                    .divide(monthlyIncome, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
        }

        Map<String, Object> fiscalHealth = new LinkedHashMap<>();
        fiscalHealth.put("status", status);
        fiscalHealth.put("monthsCovered", monthsCovered);
        fiscalHealth.put("inflowIntensity", monthlyIncome);
        fiscalHealth.put("expenseVelocity", monthlyExpense);
        fiscalHealth.put("liquidRetained", balance);
        fiscalHealth.put("savingsProtocol", savingsProtocol);

        return fiscalHealth;
    }

    public Map<String, Object> getStrategicOutlook(Long userId) {
        YearMonth current = YearMonth.now();
        BigDecimal ytdIncome = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.INCOME, LocalDate.of(current.getYear(), 1, 1), current.atEndOfMonth()));
        BigDecimal ytdExpense = safeSum(transactionRepository.sumByUserIdAndTypeAndDateRange(
                userId, TransactionType.EXPENSE, LocalDate.of(current.getYear(), 1, 1), current.atEndOfMonth()));

        int monthsPassed = current.getMonthValue();
        int remainingMonths = 12 - monthsPassed;

        BigDecimal avgMonthlySurplus = BigDecimal.ZERO;
        if (monthsPassed > 0) {
            avgMonthlySurplus = ytdIncome.subtract(ytdExpense)
                    .divide(BigDecimal.valueOf(monthsPassed), 2, RoundingMode.HALF_UP);
        }

        BigDecimal projectedYearEndSurplus = ytdIncome.subtract(ytdExpense)
                .add(avgMonthlySurplus.multiply(BigDecimal.valueOf(remainingMonths)));

        BigDecimal efficiencyDelta = BigDecimal.ZERO;
        if (ytdIncome.compareTo(BigDecimal.ZERO) > 0) {
            efficiencyDelta = ytdIncome.subtract(ytdExpense)
                    .divide(ytdIncome, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
        }

        String riskExposure;
        if (efficiencyDelta.compareTo(BigDecimal.valueOf(20)) >= 0) {
            riskExposure = "LOW";
        } else if (efficiencyDelta.compareTo(BigDecimal.valueOf(10)) >= 0) {
            riskExposure = "MODERATE";
        } else {
            riskExposure = "HIGH";
        }

        Map<String, Object> outlook = new LinkedHashMap<>();
        outlook.put("projectedYearEndSurplus", projectedYearEndSurplus.setScale(2, RoundingMode.HALF_UP));
        outlook.put("efficiencyDelta", efficiencyDelta.setScale(1, RoundingMode.HALF_UP));
        outlook.put("riskExposure", riskExposure);
        outlook.put("advisorNote", generateAdvisorNote(efficiencyDelta, riskExposure));

        return outlook;
    }

    private String generateAdvisorNote(BigDecimal efficiencyDelta, String riskExposure) {
        if ("LOW".equals(riskExposure)) {
            return "Your financial position is strong. Consider increasing investments or building an emergency fund.";
        } else if ("MODERATE".equals(riskExposure)) {
            return "Your spending is manageable but could be optimized. Review discretionary expenses for savings opportunities.";
        } else {
            return "Your expenses are close to or exceeding income. Prioritize reducing non-essential spending and building a buffer.";
        }
    }

    private List<DashboardResponse.CategoryBreakdown> buildCategoryBreakdown(
            List<Object[]> categoryData, BigDecimal totalExpense) {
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

    private BigDecimal safeSum(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }
}
