package com.outlay.dto.request;

import com.outlay.model.enums.RecurringFrequency;
import com.outlay.model.enums.TransactionType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionRequest {

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private BigDecimal amount;

    @NotNull(message = "Transaction type is required")
    private TransactionType type;

    private Long categoryId;

    @Size(max = 500, message = "Description cannot exceed 500 characters")
    private String description;

    @Size(max = 255, message = "Merchant name cannot exceed 255 characters")
    private String merchantName;

    private String notes;

    @NotNull(message = "Transaction date is required")
    private LocalDate transactionDate;

    private Boolean isRecurring;

    private RecurringFrequency recurringFrequency;
}
