package com.outlay.repository;

import com.outlay.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    @Query("SELECT c FROM Category c WHERE c.isSystem = true OR c.user.id = :userId ORDER BY c.isSystem DESC, c.name ASC")
    List<Category> findAllForUser(@Param("userId") Long userId);

    List<Category> findByUserIdOrderByNameAsc(Long userId);

    List<Category> findByIsSystemTrue();

    Optional<Category> findByIdAndUserId(Long id, Long userId);

    @Query("SELECT c FROM Category c WHERE c.id = :id AND (c.isSystem = true OR c.user.id = :userId)")
    Optional<Category> findByIdForUser(@Param("id") Long id, @Param("userId") Long userId);

    boolean existsByNameAndUserId(String name, Long userId);

    @Query("SELECT c FROM Category c WHERE LOWER(c.name) = LOWER(:name) AND (c.isSystem = true OR c.user.id = :userId)")
    Optional<Category> findByNameForUser(@Param("name") String name, @Param("userId") Long userId);
}
