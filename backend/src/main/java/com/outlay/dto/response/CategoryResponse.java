package com.outlay.dto.response;

import com.outlay.model.enums.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryResponse {

    private Long id;
    private String name;
    private String emoji;
    private String color;
    private TransactionType type;
    private Boolean isSystem;
    private LocalDateTime createdAt;
}
