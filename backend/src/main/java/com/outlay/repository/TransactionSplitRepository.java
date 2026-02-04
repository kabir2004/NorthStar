package com.outlay.repository;

import com.outlay.model.TransactionSplit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionSplitRepository extends JpaRepository<TransactionSplit, Long> {

    List<TransactionSplit> findByTransactionIdOrderByCreatedAtAsc(Long transactionId);

    void deleteByTransactionId(Long transactionId);
}
