package com.outlay.repository;

import com.outlay.model.Document;
import com.outlay.model.enums.DocumentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {

    Page<Document> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    Page<Document> findByUserIdAndStatusOrderByCreatedAtDesc(Long userId, DocumentStatus status, Pageable pageable);

    Optional<Document> findByIdAndUserId(Long id, Long userId);

    long countByUserIdAndStatus(Long userId, DocumentStatus status);
}
