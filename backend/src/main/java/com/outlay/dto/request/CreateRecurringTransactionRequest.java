package com.outlay.dto.request;

import com.outlay.model.enums.RecurringFrequency;
import com.outlay.model.enums.RecurringType;
import com.outlay.model.enums.TransactionType;
import jakarta.validation.constraints.NotBlank;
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
public class CreateRecurringTransactionRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private BigDecimal amount;

    @NotNull(message = "Type is required")
    private RecurringType type;

    @NotNull(message = "Transaction type is required")
    private TransactionType transactionType;

    @NotNull(message = "Frequency is required")
    private RecurringFrequency frequency;

    private LocalDate nextDate;

    private Long categoryId;

    @Size(max = 500, message = "Description cannot exceed 500 characters")
    private String description;
}
