package com.outlay.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateMerchantRuleRequest {

    @NotBlank(message = "Merchant pattern is required")
    private String merchantPattern;

    @NotNull(message = "Category ID is required")
    private Long categoryId;
}
