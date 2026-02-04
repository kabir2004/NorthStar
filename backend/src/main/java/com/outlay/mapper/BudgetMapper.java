package com.outlay.mapper;

import com.outlay.dto.response.BudgetResponse;
import com.outlay.model.Budget;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingConstants;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, uses = {CategoryMapper.class})
public interface BudgetMapper {

    @Mapping(target = "spent", ignore = true)
    @Mapping(target = "remaining", ignore = true)
    @Mapping(target = "percentUsed", ignore = true)
    @Mapping(target = "transactionCount", ignore = true)
    @Mapping(target = "effectiveBudget", ignore = true)
    BudgetResponse toResponse(Budget budget);

    List<BudgetResponse> toResponseList(List<Budget> budgets);

    default BudgetResponse toResponseWithSpending(Budget budget, BigDecimal spent, int transactionCount) {
        BudgetResponse response = toResponse(budget);
        response.setSpent(spent != null ? spent : BigDecimal.ZERO);

        BigDecimal carryover = budget.getCarryoverAmount() != null ? budget.getCarryoverAmount() : BigDecimal.ZERO;
        response.setCarryoverAmount(carryover);

        BigDecimal effectiveBudget = budget.getAmount().add(carryover);
        response.setEffectiveBudget(effectiveBudget);
        response.setRemaining(effectiveBudget.subtract(response.getSpent()));
        response.setTransactionCount(transactionCount);
        response.setEnableCarryover(budget.getEnableCarryover() != null ? budget.getEnableCarryover() : false);

        if (effectiveBudget.compareTo(BigDecimal.ZERO) > 0) {
            response.setPercentUsed(response.getSpent()
                    .divide(effectiveBudget, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue());
        } else {
            response.setPercentUsed(0.0);
        }
        return response;
    }
}
