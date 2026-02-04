package com.outlay.repository;

import com.outlay.model.Transaction;
import com.outlay.model.enums.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Page<Transaction> findByUserIdOrderByTransactionDateDescCreatedAtDesc(Long userId, Pageable pageable);

    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId " +
           "AND (:type IS NULL OR t.type = :type) " +
           "AND (:categoryId IS NULL OR t.category.id = :categoryId) " +
           "AND (:startDate IS NULL OR t.transactionDate >= :startDate) " +
           "AND (:endDate IS NULL OR t.transactionDate <= :endDate) " +
           "AND (:search IS NULL OR LOWER(t.description) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "     OR LOWER(t.merchantName) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "AND (:minAmount IS NULL OR t.amount >= :minAmount) " +
           "AND (:maxAmount IS NULL OR t.amount <= :maxAmount) " +
           "ORDER BY t.transactionDate DESC, t.createdAt DESC")
    Page<Transaction> findByUserIdWithFilters(
        @Param("userId") Long userId,
        @Param("type") TransactionType type,
        @Param("categoryId") Long categoryId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate,
        @Param("search") String search,
        @Param("minAmount") BigDecimal minAmount,
        @Param("maxAmount") BigDecimal maxAmount,
        Pageable pageable
    );

    @Query("SELECT t FROM Transaction t WHERE t.user.id = :userId " +
           "AND t.transactionDate BETWEEN :startDate AND :endDate " +
           "ORDER BY t.transactionDate DESC")
    List<Transaction> findByUserIdAndDateRange(
        @Param("userId") Long userId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.user.id = :userId " +
           "AND t.type = :type AND t.transactionDate BETWEEN :startDate AND :endDate")
    BigDecimal sumByUserIdAndTypeAndDateRange(
        @Param("userId") Long userId,
        @Param("type") TransactionType type,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    @Query("SELECT t.category.id, t.category.name, t.category.emoji, t.category.color, COALESCE(SUM(t.amount), 0) " +
           "FROM Transaction t WHERE t.user.id = :userId " +
           "AND t.type = 'EXPENSE' AND t.transactionDate BETWEEN :startDate AND :endDate " +
           "AND t.category IS NOT NULL " +
           "GROUP BY t.category.id, t.category.name, t.category.emoji, t.category.color " +
           "ORDER BY SUM(t.amount) DESC")
    List<Object[]> sumByCategoryForUser(
        @Param("userId") Long userId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    @Query("SELECT t.category.id, t.category.name, t.category.emoji, t.category.color, COALESCE(SUM(t.amount), 0) " +
           "FROM Transaction t WHERE t.user.id = :userId " +
           "AND t.type = 'INCOME' AND t.transactionDate BETWEEN :startDate AND :endDate " +
           "AND t.category IS NOT NULL " +
           "GROUP BY t.category.id, t.category.name, t.category.emoji, t.category.color " +
           "ORDER BY SUM(t.amount) DESC")
    List<Object[]> sumIncomeByCategoryForUser(
        @Param("userId") Long userId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    List<Transaction> findTop5ByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT MONTH(t.transactionDate) as month, " +
           "COALESCE(SUM(CASE WHEN t.type = 'INCOME' THEN t.amount ELSE 0 END), 0) as income, " +
           "COALESCE(SUM(CASE WHEN t.type = 'EXPENSE' THEN t.amount ELSE 0 END), 0) as expense " +
           "FROM Transaction t WHERE t.user.id = :userId AND YEAR(t.transactionDate) = :year " +
           "GROUP BY MONTH(t.transactionDate) ORDER BY month")
    List<Object[]> getMonthlyTrendForYear(@Param("userId") Long userId, @Param("year") int year);

    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    @Query("SELECT COALESCE(SUM(CASE WHEN t.type = 'INCOME' THEN t.amount ELSE 0 END), 0) - " +
           "COALESCE(SUM(CASE WHEN t.type = 'EXPENSE' THEN t.amount ELSE 0 END), 0) " +
           "FROM Transaction t WHERE t.user.id = :userId")
    BigDecimal calculateBalanceForUser(@Param("userId") Long userId);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.user.id = :userId " +
           "AND t.type = 'EXPENSE' AND t.category.id = :categoryId " +
           "AND t.transactionDate BETWEEN :startDate AND :endDate")
    BigDecimal sumExpensesByCategoryAndDateRange(
        @Param("userId") Long userId,
        @Param("categoryId") Long categoryId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.user.id = :userId " +
           "AND t.type = 'EXPENSE' AND t.category.id = :categoryId " +
           "AND t.transactionDate BETWEEN :startDate AND :endDate")
    int countExpensesByCategoryAndDateRange(
        @Param("userId") Long userId,
        @Param("categoryId") Long categoryId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    @Query("SELECT t.merchantName, COUNT(t) as cnt FROM Transaction t " +
           "WHERE t.user.id = :userId AND t.merchantName IS NOT NULL " +
           "AND t.category IS NULL " +
           "GROUP BY t.merchantName HAVING cnt >= 2 ORDER BY cnt DESC")
    List<Object[]> findUncategorizedMerchantPatterns(@Param("userId") Long userId);

    long countByUserId(Long userId);

    @Query("SELECT t.category.id, t.category.name, COALESCE(SUM(t.amount), 0) " +
           "FROM Transaction t WHERE t.user.id = :userId AND t.type = 'EXPENSE' " +
           "AND t.transactionDate = :date AND t.category IS NOT NULL " +
           "GROUP BY t.category.id, t.category.name")
    List<Object[]> sumExpensesByCategoryForDate(
            @Param("userId") Long userId,
            @Param("date") LocalDate date);

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.user.id = :userId " +
           "AND t.type = 'EXPENSE' AND t.category.id = :categoryId " +
           "AND t.transactionDate BETWEEN :startDate AND :endDate")
    BigDecimal sumExpensesByCategoryForPeriod(
            @Param("userId") Long userId,
            @Param("categoryId") Long categoryId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query(value = "SELECT c.id, c.name, c.emoji, AVG(monthly_sum) as avg_spending, " +
            "MAX(CASE WHEN mo = :lastMonth AND yr = :lastMonthYear THEN monthly_sum ELSE 0 END) as last_month " +
            "FROM (SELECT category_id, YEAR(transaction_date) as yr, MONTH(transaction_date) as mo, " +
            "      SUM(amount) as monthly_sum " +
            "      FROM transactions WHERE user_id = :userId AND type = 'EXPENSE' " +
            "      AND transaction_date >= :sinceDate AND category_id IS NOT NULL " +
            "      GROUP BY category_id, yr, mo) as monthly " +
            "JOIN categories c ON c.id = monthly.category_id " +
            "GROUP BY c.id, c.name, c.emoji ORDER BY avg_spending DESC",
            nativeQuery = true)
    List<Object[]> calculateAverageSpendingByCategory(
            @Param("userId") Long userId,
            @Param("sinceDate") LocalDate sinceDate,
            @Param("lastMonth") int lastMonth,
            @Param("lastMonthYear") int lastMonthYear);
}
