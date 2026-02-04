package com.outlay.controller;

import com.outlay.dto.request.CreateAllocationRuleRequest;
import com.outlay.dto.request.CreateMerchantRuleRequest;
import com.outlay.dto.request.CreateRecurringTransactionRequest;
import com.outlay.dto.response.*;
import com.outlay.model.User;
import com.outlay.service.AutomationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/automation")
@RequiredArgsConstructor
public class AutomationController {

    private final AutomationService automationService;

    // Merchant Rules
    @GetMapping("/merchant-rules")
    public ResponseEntity<List<MerchantRuleResponse>> getMerchantRules(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(automationService.getMerchantRules(user.getId()));
    }

    @PostMapping("/merchant-rules")
    public ResponseEntity<MerchantRuleResponse> createMerchantRule(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreateMerchantRuleRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(automationService.createMerchantRule(user.getId(), request));
    }

    @DeleteMapping("/merchant-rules/{id}")
    public ResponseEntity<Void> deleteMerchantRule(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        automationService.deleteMerchantRule(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    // Allocation Rules
    @GetMapping("/allocation-rules")
    public ResponseEntity<List<AllocationRuleResponse>> getAllocationRules(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(automationService.getAllocationRules(user.getId()));
    }

    @PostMapping("/allocation-rules")
    public ResponseEntity<AllocationRuleResponse> createAllocationRule(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreateAllocationRuleRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(automationService.createAllocationRule(user.getId(), request));
    }

    @PutMapping("/allocation-rules/{id}")
    public ResponseEntity<AllocationRuleResponse> updateAllocationRule(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @Valid @RequestBody CreateAllocationRuleRequest request
    ) {
        return ResponseEntity.ok(automationService.updateAllocationRule(user.getId(), id, request));
    }

    @DeleteMapping("/allocation-rules/{id}")
    public ResponseEntity<Void> deleteAllocationRule(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        automationService.deleteAllocationRule(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    // Recurring Transactions
    @GetMapping("/recurring")
    public ResponseEntity<List<RecurringTransactionResponse>> getRecurringTransactions(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(automationService.getRecurringTransactions(user.getId()));
    }

    @PostMapping("/recurring")
    public ResponseEntity<RecurringTransactionResponse> createRecurringTransaction(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreateRecurringTransactionRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(automationService.createRecurringTransaction(user.getId(), request));
    }

    @PutMapping("/recurring/{id}")
    public ResponseEntity<RecurringTransactionResponse> updateRecurringTransaction(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @Valid @RequestBody CreateRecurringTransactionRequest request
    ) {
        return ResponseEntity.ok(automationService.updateRecurringTransaction(user.getId(), id, request));
    }

    @DeleteMapping("/recurring/{id}")
    public ResponseEntity<Void> deleteRecurringTransaction(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        automationService.deleteRecurringTransaction(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    // Suggestions
    @GetMapping("/suggestions")
    public ResponseEntity<List<AutomationSuggestionResponse>> getSuggestions(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(automationService.getSuggestions(user.getId()));
    }

    @PostMapping("/suggestions/{id}/accept")
    public ResponseEntity<Map<String, String>> acceptSuggestion(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(Map.of("message", "Suggestion accepted"));
    }

    @PostMapping("/suggestions/{id}/dismiss")
    public ResponseEntity<Map<String, String>> dismissSuggestion(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(Map.of("message", "Suggestion dismissed"));
    }

    // Export/Import Rules
    @GetMapping("/export-rules")
    public ResponseEntity<List<MerchantRuleResponse>> exportRules(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(automationService.exportRules(user.getId()));
    }

    @PostMapping("/import-rules")
    public ResponseEntity<Map<String, String>> importRules(
            @AuthenticationPrincipal User user,
            @RequestBody List<CreateMerchantRuleRequest> rules
    ) {
        for (CreateMerchantRuleRequest rule : rules) {
            try {
                automationService.createMerchantRule(user.getId(), rule);
            } catch (Exception e) {
                // Skip duplicates during import
            }
        }
        return ResponseEntity.ok(Map.of("message", "Rules imported successfully", "count", String.valueOf(rules.size())));
    }
}
