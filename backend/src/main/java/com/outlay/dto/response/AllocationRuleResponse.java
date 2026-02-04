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
public class AllocationRuleResponse {

    private Long id;
    private String name;
    private BigDecimal businessPercentage;
    private BigDecimal personalPercentage;
}
