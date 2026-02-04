package com.outlay.repository;

import com.outlay.model.AllocationRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AllocationRuleRepository extends JpaRepository<AllocationRule, Long> {

    List<AllocationRule> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<AllocationRule> findByIdAndUserId(Long id, Long userId);
}
