package com.outlay.service;

import com.outlay.dto.request.CreateAllocationRuleRequest;
import com.outlay.dto.request.CreateMerchantRuleRequest;
import com.outlay.dto.request.CreateRecurringTransactionRequest;
import com.outlay.dto.response.*;
import com.outlay.exception.DuplicateResourceException;
import com.outlay.exception.ResourceNotFoundException;
import com.outlay.mapper.CategoryMapper;
import com.outlay.model.*;
import com.outlay.model.enums.RecurringFrequency;
import com.outlay.model.enums.RecurringType;
import com.outlay.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AutomationService {

    private final MerchantRuleRepository merchantRuleRepository;
    private final AllocationRuleRepository allocationRuleRepository;
    private final RecurringTransactionRepository recurringTransactionRepository;
    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;
    private final UserService userService;
    private final CategoryService categoryService;

    // Merchant Rules
    @Transactional(readOnly = true)
    public List<MerchantRuleResponse> getMerchantRules(Long userId) {
        return merchantRuleRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toMerchantRuleResponse)
                .toList();
    }

    public MerchantRuleResponse createMerchantRule(Long userId, CreateMerchantRuleRequest request) {
        if (merchantRuleRepository.existsByUserIdAndMerchantPattern(userId, request.getMerchantPattern())) {
            throw new DuplicateResourceException("Merchant rule already exists for pattern: " + request.getMerchantPattern());
        }

        User user = userService.getUserById(userId);
        Category category = categoryService.getCategoryEntity(request.getCategoryId(), userId);

        MerchantRule rule = MerchantRule.builder()
                .user(user)
                .merchantPattern(request.getMerchantPattern())
                .category(category)
                .build();

        MerchantRule saved = merchantRuleRepository.save(rule);
        return toMerchantRuleResponse(saved);
    }

    public void deleteMerchantRule(Long userId, Long ruleId) {
        MerchantRule rule = merchantRuleRepository.findByIdAndUserId(ruleId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Merchant rule", ruleId));
        merchantRuleRepository.delete(rule);
    }

    // Allocation Rules
    @Transactional(readOnly = true)
    public List<AllocationRuleResponse> getAllocationRules(Long userId) {
        return allocationRuleRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toAllocationRuleResponse)
                .toList();
    }

    public AllocationRuleResponse createAllocationRule(Long userId, CreateAllocationRuleRequest request) {
        User user = userService.getUserById(userId);

        AllocationRule rule = AllocationRule.builder()
                .user(user)
                .name(request.getName())
                .businessPercentage(request.getBusinessPercentage())
                .personalPercentage(request.getPersonalPercentage())
                .build();

        AllocationRule saved = allocationRuleRepository.save(rule);
        return toAllocationRuleResponse(saved);
    }

    public AllocationRuleResponse updateAllocationRule(Long userId, Long ruleId, CreateAllocationRuleRequest request) {
        AllocationRule rule = allocationRuleRepository.findByIdAndUserId(ruleId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Allocation rule", ruleId));

        rule.setName(request.getName());
        rule.setBusinessPercentage(request.getBusinessPercentage());
        rule.setPersonalPercentage(request.getPersonalPercentage());

        AllocationRule saved = allocationRuleRepository.save(rule);
        return toAllocationRuleResponse(saved);
    }

    public void deleteAllocationRule(Long userId, Long ruleId) {
        AllocationRule rule = allocationRuleRepository.findByIdAndUserId(ruleId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Allocation rule", ruleId));
        allocationRuleRepository.delete(rule);
    }

    // Recurring Transactions
    @Transactional(readOnly = true)
    public List<RecurringTransactionResponse> getRecurringTransactions(Long userId) {
        return recurringTransactionRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toRecurringTransactionResponse)
                .toList();
    }

    public RecurringTransactionResponse createRecurringTransaction(Long userId, CreateRecurringTransactionRequest request) {
        User user = userService.getUserById(userId);
        Category category = request.getCategoryId() != null
                ? categoryService.getCategoryEntity(request.getCategoryId(), userId)
                : null;

        RecurringTransaction recurring = RecurringTransaction.builder()
                .user(user)
                .category(category)
                .name(request.getName())
                .amount(request.getAmount())
                .type(request.getType())
                .transactionType(request.getTransactionType())
                .frequency(request.getFrequency())
                .nextDate(request.getNextDate())
                .description(request.getDescription())
                .isActive(true)
                .build();

        RecurringTransaction saved = recurringTransactionRepository.save(recurring);
        return toRecurringTransactionResponse(saved);
    }

    public RecurringTransactionResponse updateRecurringTransaction(Long userId, Long recurringId,
                                                                    CreateRecurringTransactionRequest request) {
        RecurringTransaction recurring = recurringTransactionRepository.findByIdAndUserId(recurringId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recurring transaction", recurringId));

        recurring.setName(request.getName());
        recurring.setAmount(request.getAmount());
        recurring.setType(request.getType());
        recurring.setTransactionType(request.getTransactionType());
        recurring.setFrequency(request.getFrequency());
        recurring.setDescription(request.getDescription());
        if (request.getNextDate() != null) {
            recurring.setNextDate(request.getNextDate());
        }
        if (request.getCategoryId() != null) {
            Category category = categoryService.getCategoryEntity(request.getCategoryId(), userId);
            recurring.setCategory(category);
        }

        RecurringTransaction saved = recurringTransactionRepository.save(recurring);
        return toRecurringTransactionResponse(saved);
    }

    public void deleteRecurringTransaction(Long userId, Long recurringId) {
        RecurringTransaction recurring = recurringTransactionRepository.findByIdAndUserId(recurringId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recurring transaction", recurringId));
        recurringTransactionRepository.delete(recurring);
    }

    // Suggestions
    @Transactional(readOnly = true)
    public List<AutomationSuggestionResponse> getSuggestions(Long userId) {
        List<Object[]> patterns = transactionRepository.findUncategorizedMerchantPatterns(userId);
        List<AutomationSuggestionResponse> suggestions = new ArrayList<>();
        AtomicLong idCounter = new AtomicLong(1);

        for (Object[] row : patterns) {
            String merchantName = (String) row[0];
            Long count = (Long) row[1];

            if (!merchantRuleRepository.existsByUserIdAndMerchantPattern(userId, merchantName)) {
                suggestions.add(AutomationSuggestionResponse.builder()
                        .id(idCounter.getAndIncrement())
                        .message("Auto-categorize \"" + merchantName + "\" transactions")
                        .merchantPattern(merchantName)
                        .suggestedCategory("Other Expense")
                        .correctionCount(count.intValue())
                        .build());
            }
        }

        return suggestions;
    }

    // Export/Import
    @Transactional(readOnly = true)
    public List<MerchantRuleResponse> exportRules(Long userId) {
        return getMerchantRules(userId);
    }

    private MerchantRuleResponse toMerchantRuleResponse(MerchantRule rule) {
        return MerchantRuleResponse.builder()
                .id(rule.getId())
                .merchantPattern(rule.getMerchantPattern())
                .category(categoryMapper.toResponse(rule.getCategory()))
                .build();
    }

    private AllocationRuleResponse toAllocationRuleResponse(AllocationRule rule) {
        return AllocationRuleResponse.builder()
                .id(rule.getId())
                .name(rule.getName())
                .businessPercentage(rule.getBusinessPercentage())
                .personalPercentage(rule.getPersonalPercentage())
                .build();
    }

    private RecurringTransactionResponse toRecurringTransactionResponse(RecurringTransaction recurring) {
        return RecurringTransactionResponse.builder()
                .id(recurring.getId())
                .name(recurring.getName())
                .amount(recurring.getAmount())
                .type(recurring.getType())
                .transactionType(recurring.getTransactionType())
                .frequency(recurring.getFrequency())
                .nextDate(recurring.getNextDate())
                .isActive(recurring.getIsActive())
                .categoryName(recurring.getCategory() != null ? recurring.getCategory().getName() : null)
                .description(recurring.getDescription())
                .lastProcessedDate(recurring.getLastProcessedDate())
                .build();
    }
}
