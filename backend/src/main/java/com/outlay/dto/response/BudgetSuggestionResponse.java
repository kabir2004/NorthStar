package com.outlay.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetSuggestionResponse {

    private Long categoryId;
    private String categoryName;
    private String emoji;
    private BigDecimal suggestedAmount;
    private BigDecimal averageSpending;
    private BigDecimal lastMonthSpending;
    private String reasoning;
}
