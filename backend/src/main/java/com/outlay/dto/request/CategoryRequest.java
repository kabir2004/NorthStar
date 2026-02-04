package com.outlay.dto.request;

import com.outlay.model.enums.TransactionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryRequest {

    @NotBlank(message = "Category name is required")
    @Size(max = 100, message = "Category name cannot exceed 100 characters")
    private String name;

    @Size(max = 10, message = "Emoji cannot exceed 10 characters")
    private String emoji;

    @Size(max = 20, message = "Color must be a valid color code")
    private String color;

    private TransactionType type;
}
