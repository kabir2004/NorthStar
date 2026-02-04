package com.outlay.dto.response;

import com.outlay.model.enums.RecurringFrequency;
import com.outlay.model.enums.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionResponse {

    private Long id;
    private BigDecimal amount;
    private TransactionType type;
    private String description;
    private String merchantName;
    private String notes;
    private LocalDate transactionDate;
    private Boolean isRecurring;
    private RecurringFrequency recurringFrequency;
    private CategoryResponse category;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
