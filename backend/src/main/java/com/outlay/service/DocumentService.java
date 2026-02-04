package com.outlay.service;

import com.outlay.dto.request.UpdateDocumentRequest;
import com.outlay.dto.response.DocumentResponse;
import com.outlay.dto.response.TransactionResponse;
import com.outlay.exception.BadRequestException;
import com.outlay.exception.ResourceNotFoundException;
import com.outlay.model.Document;
import com.outlay.model.Transaction;
import com.outlay.model.User;
import com.outlay.model.enums.DocumentStatus;
import com.outlay.model.enums.TransactionType;
import com.outlay.repository.DocumentRepository;
import com.outlay.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final TransactionRepository transactionRepository;
    private final UserService userService;

    @Value("${northstar.upload.dir:./uploads}")
    private String uploadDir;

    @Transactional(readOnly = true)
    public Page<DocumentResponse> getDocuments(Long userId, DocumentStatus status, Pageable pageable) {
        Page<Document> documents;
        if (status != null) {
            documents = documentRepository.findByUserIdAndStatusOrderByCreatedAtDesc(userId, status, pageable);
        } else {
            documents = documentRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        }
        return documents.map(DocumentResponse::fromDocument);
    }

    @Transactional(readOnly = true)
    public DocumentResponse getDocument(Long userId, Long documentId) {
        Document document = documentRepository.findByIdAndUserId(documentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Document", documentId));
        return DocumentResponse.fromDocument(document);
    }

    public DocumentResponse uploadDocument(Long userId, MultipartFile file) {
        User user = userService.getUserById(userId);

        validateFile(file);

        String originalFilename = file.getOriginalFilename();
        String extension = getFileExtension(originalFilename);
        String filename = UUID.randomUUID() + extension;

        Path uploadPath = Paths.get(uploadDir, userId.toString());
        try {
            Files.createDirectories(uploadPath);
            Path filePath = uploadPath.resolve(filename);
            file.transferTo(filePath.toFile());

            Document document = Document.builder()
                    .user(user)
                    .filename(filename)
                    .originalFilename(originalFilename)
                    .filePath(filePath.toString())
                    .fileSize(file.getSize())
                    .mimeType(file.getContentType())
                    .status(DocumentStatus.NEEDS_INFO)
                    .build();

            Document saved = documentRepository.save(document);
            log.info("Document uploaded: {} for user {}", filename, userId);
            return DocumentResponse.fromDocument(saved);
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file", e);
        }
    }

    public DocumentResponse updateDocument(Long userId, Long documentId, UpdateDocumentRequest request) {
        Document document = documentRepository.findByIdAndUserId(documentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Document", documentId));

        if (request.getVendorName() != null) {
            document.setVendorName(request.getVendorName());
        }
        if (request.getExtractedAmount() != null) {
            document.setExtractedAmount(request.getExtractedAmount());
        }
        if (request.getExtractedDate() != null) {
            document.setExtractedDate(request.getExtractedDate());
        }

        if (document.getVendorName() != null && document.getExtractedAmount() != null
                && document.getExtractedDate() != null) {
            document.setStatus(DocumentStatus.READY);
            document.setConfidenceScore(BigDecimal.valueOf(100));
        }

        Document saved = documentRepository.save(document);
        return DocumentResponse.fromDocument(saved);
    }

    public void deleteDocument(Long userId, Long documentId) {
        Document document = documentRepository.findByIdAndUserId(documentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Document", documentId));

        try {
            Path filePath = Paths.get(document.getFilePath());
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            log.warn("Failed to delete file: {}", document.getFilePath(), e);
        }

        documentRepository.delete(document);
    }

    public TransactionResponse postDocument(Long userId, Long documentId) {
        Document document = documentRepository.findByIdAndUserId(documentId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Document", documentId));

        if (document.getStatus() == DocumentStatus.POSTED) {
            throw new BadRequestException("Document already posted");
        }
        if (document.getExtractedAmount() == null || document.getExtractedDate() == null) {
            throw new BadRequestException("Document missing required fields (amount, date)");
        }

        User user = userService.getUserById(userId);

        Transaction transaction = Transaction.builder()
                .user(user)
                .amount(document.getExtractedAmount())
                .type(TransactionType.EXPENSE)
                .description(document.getVendorName() != null
                        ? "Receipt: " + document.getVendorName()
                        : "Receipt: " + document.getOriginalFilename())
                .merchantName(document.getVendorName())
                .transactionDate(document.getExtractedDate())
                .build();

        Transaction savedTx = transactionRepository.save(transaction);

        document.setLinkedTransaction(savedTx);
        document.setStatus(DocumentStatus.POSTED);
        documentRepository.save(document);

        return TransactionResponse.builder()
                .id(savedTx.getId())
                .amount(savedTx.getAmount())
                .type(savedTx.getType())
                .description(savedTx.getDescription())
                .merchantName(savedTx.getMerchantName())
                .transactionDate(savedTx.getTransactionDate())
                .createdAt(savedTx.getCreatedAt())
                .build();
    }

    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }
        String contentType = file.getContentType();
        if (contentType == null || (!contentType.equals("application/pdf")
                && !contentType.startsWith("image/"))) {
            throw new BadRequestException("Only PDF and image files are supported");
        }
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new BadRequestException("File size exceeds 10MB limit");
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null) return "";
        int lastDot = filename.lastIndexOf('.');
        return lastDot >= 0 ? filename.substring(lastDot) : "";
    }
}
