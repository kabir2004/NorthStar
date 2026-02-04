package com.outlay.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class YearOverYearResponse {
    private int currentYear;
    private int previousYear;
    private BigDecimal currentYearIncome;
    private BigDecimal currentYearExpense;
    private BigDecimal previousYearIncome;
    private BigDecimal previousYearExpense;
    private BigDecimal incomeChangePercent;
    private BigDecimal expenseChangePercent;
    private BigDecimal savingsChangePercent;
    private List<MonthlyComparison> monthlyComparison;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyComparison {
        private int month;
        private String monthName;
        private BigDecimal currentIncome;
        private BigDecimal currentExpense;
        private BigDecimal previousIncome;
        private BigDecimal previousExpense;
    }
}
