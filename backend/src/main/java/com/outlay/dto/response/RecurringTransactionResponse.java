package com.outlay.dto.response;

import com.outlay.model.enums.RecurringFrequency;
import com.outlay.model.enums.RecurringType;
import com.outlay.model.enums.TransactionType;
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
public class RecurringTransactionResponse {

    private Long id;
    private String name;
    private BigDecimal amount;
    private RecurringType type;
    private TransactionType transactionType;
    private RecurringFrequency frequency;
    private LocalDate nextDate;
    private Boolean isActive;
    private String categoryName;
    private String description;
    private LocalDate lastProcessedDate;
}
