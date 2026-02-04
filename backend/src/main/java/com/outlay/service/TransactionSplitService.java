package com.outlay.service;

import com.outlay.dto.request.SplitTransactionRequest;
import com.outlay.dto.response.TransactionSplitResponse;
import com.outlay.exception.BadRequestException;
import com.outlay.exception.ResourceNotFoundException;
import com.outlay.model.Transaction;
import com.outlay.model.TransactionSplit;
import com.outlay.repository.TransactionRepository;
import com.outlay.repository.TransactionSplitRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class TransactionSplitService {

    private final TransactionSplitRepository splitRepository;
    private final TransactionRepository transactionRepository;

    /**
     * Splits a transaction into multiple parts. Validates that split amounts
     * sum to the transaction total.
     */
    public List<TransactionSplitResponse> splitTransaction(Long userId, Long transactionId,
                                                            SplitTransactionRequest request) {
        Transaction transaction = transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", transactionId));

        BigDecimal totalSplitAmount = request.getSplits().stream()
                .map(SplitTransactionRequest.SplitItem::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (totalSplitAmount.compareTo(transaction.getAmount()) != 0) {
            throw new BadRequestException(String.format(
                    "Split amounts total $%s but transaction amount is $%s",
                    totalSplitAmount.setScale(2, RoundingMode.HALF_UP),
                    transaction.getAmount().setScale(2, RoundingMode.HALF_UP)));
        }

        // Remove existing splits
        splitRepository.deleteByTransactionId(transactionId);

        List<TransactionSplit> splits = request.getSplits().stream()
                .map(item -> {
                    BigDecimal percentage = item.getPercentage();
                    if (percentage == null) {
                        percentage = item.getAmount()
                                .divide(transaction.getAmount(), 4, RoundingMode.HALF_UP)
                                .multiply(BigDecimal.valueOf(100))
                                .setScale(2, RoundingMode.HALF_UP);
                    }

                    return TransactionSplit.builder()
                            .transaction(transaction)
                            .label(item.getLabel())
                            .amount(item.getAmount())
                            .percentage(percentage)
                            .notes(item.getNotes())
                            .build();
                })
                .toList();

        List<TransactionSplit> saved = splitRepository.saveAll(splits);
        log.debug("Split transaction {} into {} parts for user {}", transactionId, saved.size(), userId);

        return saved.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<TransactionSplitResponse> getSplits(Long userId, Long transactionId) {
        transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", transactionId));

        return splitRepository.findByTransactionIdOrderByCreatedAtAsc(transactionId)
                .stream().map(this::toResponse).toList();
    }

    public void deleteSplits(Long userId, Long transactionId) {
        transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", transactionId));

        splitRepository.deleteByTransactionId(transactionId);
        log.debug("Deleted all splits for transaction {} (user {})", transactionId, userId);
    }

    private TransactionSplitResponse toResponse(TransactionSplit split) {
        return TransactionSplitResponse.builder()
                .id(split.getId())
                .label(split.getLabel())
                .amount(split.getAmount())
                .percentage(split.getPercentage())
                .notes(split.getNotes())
                .createdAt(split.getCreatedAt())
                .build();
    }
}
