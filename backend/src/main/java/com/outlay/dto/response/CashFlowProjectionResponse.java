package com.outlay.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CashFlowProjectionResponse {
    private BigDecimal currentBalance;
    private List<ProjectionPoint> projections;
    private List<UpcomingRecurring> upcomingRecurring;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectionPoint {
        private int days;
        private LocalDate date;
        private BigDecimal projectedBalance;
        private BigDecimal projectedIncome;
        private BigDecimal projectedExpense;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpcomingRecurring {
        private Long id;
        private String name;
        private BigDecimal amount;
        private String type;
        private LocalDate nextDate;
        private String frequency;
    }
}
