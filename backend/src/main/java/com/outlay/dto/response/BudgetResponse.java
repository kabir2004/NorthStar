package com.outlay.dto.response;

import com.outlay.model.enums.BudgetPeriod;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BudgetResponse {

    private Long id;
    private String name;
    private CategoryResponse category;
    private BigDecimal amount;
    private BigDecimal carryoverAmount;
    private BigDecimal effectiveBudget;
    private BigDecimal spent;
    private BigDecimal remaining;
    private Double percentUsed;
    private BudgetPeriod period;
    private Integer transactionCount;
    private Boolean isSystem;
    private Boolean enableCarryover;
    private Integer month;
    private Integer year;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
