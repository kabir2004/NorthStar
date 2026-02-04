package com.outlay.dto.response;

import com.outlay.model.Document;
import com.outlay.model.enums.DocumentStatus;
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
public class DocumentResponse {

    private Long id;
    private String filename;
    private String originalFilename;
    private String vendorName;
    private BigDecimal extractedAmount;
    private LocalDate extractedDate;
    private BigDecimal confidenceScore;
    private DocumentStatus status;
    private Long linkedTransactionId;
    private Long fileSize;
    private String mimeType;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static DocumentResponse fromDocument(Document doc) {
        return DocumentResponse.builder()
                .id(doc.getId())
                .filename(doc.getFilename())
                .originalFilename(doc.getOriginalFilename())
                .vendorName(doc.getVendorName())
                .extractedAmount(doc.getExtractedAmount())
                .extractedDate(doc.getExtractedDate())
                .confidenceScore(doc.getConfidenceScore())
                .status(doc.getStatus())
                .linkedTransactionId(doc.getLinkedTransaction() != null ? doc.getLinkedTransaction().getId() : null)
                .fileSize(doc.getFileSize())
                .mimeType(doc.getMimeType())
                .createdAt(doc.getCreatedAt())
                .updatedAt(doc.getUpdatedAt())
                .build();
    }
}
