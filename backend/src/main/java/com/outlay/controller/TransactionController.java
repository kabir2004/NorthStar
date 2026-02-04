package com.outlay.controller;

import com.outlay.dto.request.SplitTransactionRequest;
import com.outlay.dto.request.TransactionRequest;
import com.outlay.dto.response.CsvImportResponse;
import com.outlay.dto.response.TransactionResponse;
import com.outlay.dto.response.TransactionSplitResponse;
import com.outlay.dto.response.TransactionSummaryResponse;
import com.outlay.model.User;
import com.outlay.model.enums.TransactionType;
import com.outlay.service.TransactionImportService;
import com.outlay.service.TransactionService;
import com.outlay.service.TransactionSplitService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;
    private final TransactionImportService transactionImportService;
    private final TransactionSplitService transactionSplitService;

    @GetMapping
    public ResponseEntity<Page<TransactionResponse>> getTransactions(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) TransactionType type,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) BigDecimal minAmount,
            @RequestParam(required = false) BigDecimal maxAmount,
            @PageableDefault(size = 20, sort = "transactionDate") Pageable pageable
    ) {
        return ResponseEntity.ok(transactionService.getTransactions(
                user.getId(), type, categoryId, startDate, endDate, search, minAmount, maxAmount, pageable
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponse> getTransaction(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(transactionService.getTransaction(user.getId(), id));
    }

    @PostMapping
    public ResponseEntity<TransactionResponse> createTransaction(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody TransactionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(transactionService.createTransaction(user.getId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransactionResponse> updateTransaction(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @Valid @RequestBody TransactionRequest request
    ) {
        return ResponseEntity.ok(transactionService.updateTransaction(user.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        transactionService.deleteTransaction(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/split")
    public ResponseEntity<List<TransactionSplitResponse>> splitTransaction(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @Valid @RequestBody SplitTransactionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(transactionSplitService.splitTransaction(user.getId(), id, request));
    }

    @GetMapping("/{id}/splits")
    public ResponseEntity<List<TransactionSplitResponse>> getSplits(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(transactionSplitService.getSplits(user.getId(), id));
    }

    @DeleteMapping("/{id}/splits")
    public ResponseEntity<Void> deleteSplits(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        transactionSplitService.deleteSplits(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/summary")
    public ResponseEntity<TransactionSummaryResponse> getSummary(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(transactionService.getSummary(user.getId()));
    }

    @PostMapping("/import")
    public ResponseEntity<CsvImportResponse> importCsv(
            @AuthenticationPrincipal User user,
            @RequestParam("file") MultipartFile file,
            @RequestParam(defaultValue = "yyyy-MM-dd") String dateFormat,
            @RequestParam(defaultValue = "true") boolean skipFirstRow
    ) {
        return ResponseEntity.ok(transactionImportService.importCsv(
                user.getId(), file, dateFormat, skipFirstRow));
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportCsv(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        String csv = transactionService.exportCsv(user.getId(), startDate, endDate);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("text/csv"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"transactions.csv\"")
                .body(csv.getBytes());
    }
}
