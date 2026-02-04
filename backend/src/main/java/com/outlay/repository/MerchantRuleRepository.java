package com.outlay.repository;

import com.outlay.model.MerchantRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MerchantRuleRepository extends JpaRepository<MerchantRule, Long> {

    List<MerchantRule> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<MerchantRule> findByIdAndUserId(Long id, Long userId);

    Optional<MerchantRule> findByUserIdAndMerchantPattern(Long userId, String merchantPattern);

    boolean existsByUserIdAndMerchantPattern(Long userId, String merchantPattern);
}
