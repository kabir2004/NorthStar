package com.outlay.repository;

import com.outlay.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {

    List<Budget> findByUserIdAndMonthAndYear(Long userId, Integer month, Integer year);

    Optional<Budget> findByUserIdAndCategoryIdAndMonthAndYear(
        Long userId, Long categoryId, Integer month, Integer year
    );

    Optional<Budget> findByIdAndUserId(Long id, Long userId);

    @Query("SELECT b FROM Budget b WHERE b.user.id = :userId AND b.month = :month AND b.year = :year " +
           "ORDER BY b.category.name ASC")
    List<Budget> findAllForUserAndMonth(
        @Param("userId") Long userId,
        @Param("month") Integer month,
        @Param("year") Integer year
    );

    boolean existsByUserIdAndCategoryIdAndMonthAndYear(
        Long userId, Long categoryId, Integer month, Integer year
    );

    void deleteByUserIdAndCategoryIdAndMonthAndYear(
        Long userId, Long categoryId, Integer month, Integer year
    );
}
