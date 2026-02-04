package com.outlay.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateAllocationRuleRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @NotNull(message = "Business percentage is required")
    @DecimalMin(value = "0", message = "Business percentage must be at least 0")
    @DecimalMax(value = "100", message = "Business percentage must be at most 100")
    private BigDecimal businessPercentage;

    @NotNull(message = "Personal percentage is required")
    @DecimalMin(value = "0", message = "Personal percentage must be at least 0")
    @DecimalMax(value = "100", message = "Personal percentage must be at most 100")
    private BigDecimal personalPercentage;
}
