package com.outlay.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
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
public class SplitTransactionRequest {

    @NotEmpty(message = "At least one split is required")
    @Valid
    private List<SplitItem> splits;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SplitItem {

        @NotNull(message = "Label is required")
        @Size(min = 1, max = 255, message = "Label must be between 1 and 255 characters")
        private String label;

        @NotNull(message = "Amount is required")
        @Positive(message = "Amount must be positive")
        private BigDecimal amount;

        private BigDecimal percentage;

        @Size(max = 500, message = "Notes cannot exceed 500 characters")
        private String notes;
    }
}
