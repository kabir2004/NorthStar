package com.outlay.dto.response;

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
public class TransactionSplitResponse {

    private Long id;
    private String label;
    private BigDecimal amount;
    private BigDecimal percentage;
    private String notes;
    private LocalDateTime createdAt;
}
