package com.outlay.repository;

import com.outlay.model.RecurringTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface RecurringTransactionRepository extends JpaRepository<RecurringTransaction, Long> {

    List<RecurringTransaction> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<RecurringTransaction> findByUserIdAndIsActiveTrueOrderByNextDateAsc(Long userId);

    Optional<RecurringTransaction> findByIdAndUserId(Long id, Long userId);

    @Query("SELECT r FROM RecurringTransaction r WHERE r.isActive = true AND r.nextDate <= :date")
    List<RecurringTransaction> findDueRecurringTransactions(@Param("date") LocalDate date);

    @Query("SELECT r FROM RecurringTransaction r WHERE r.isActive = true " +
           "AND r.nextDate BETWEEN :start AND :end")
    List<RecurringTransaction> findByIsActiveTrueAndNextDateBetween(
            @Param("start") LocalDate start, @Param("end") LocalDate end);
}
