package com.outlay.controller;

import com.outlay.dto.request.BudgetRequest;
import com.outlay.dto.response.BudgetResponse;
import com.outlay.dto.response.BudgetSuggestionResponse;
import com.outlay.dto.response.BudgetSummaryResponse;
import com.outlay.model.User;
import com.outlay.service.BudgetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @GetMapping
    public ResponseEntity<List<BudgetResponse>> getBudgets(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year
    ) {
        LocalDate now = LocalDate.now();
        int targetMonth = month != null ? month : now.getMonthValue();
        int targetYear = year != null ? year : now.getYear();

        return ResponseEntity.ok(budgetService.getBudgets(user.getId(), targetMonth, targetYear));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BudgetResponse> getBudget(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(budgetService.getBudget(user.getId(), id));
    }

    @PostMapping
    public ResponseEntity<BudgetResponse> createOrUpdateBudget(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody BudgetRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(budgetService.createOrUpdateBudget(user.getId(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        budgetService.deleteBudget(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/summary")
    public ResponseEntity<BudgetSummaryResponse> getBudgetSummary(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(budgetService.getBudgetSummary(user.getId()));
    }

    @GetMapping("/suggestions")
    public ResponseEntity<List<BudgetSuggestionResponse>> getBudgetSuggestions(
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(budgetService.getBudgetSuggestions(user.getId()));
    }
}
