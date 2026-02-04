package com.outlay.service;

import com.outlay.dto.request.CategoryRequest;
import com.outlay.dto.response.CategoryResponse;
import com.outlay.exception.BadRequestException;
import com.outlay.exception.ResourceNotFoundException;
import com.outlay.mapper.CategoryMapper;
import com.outlay.model.Category;
import com.outlay.model.User;
import com.outlay.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;
    private final UserService userService;

    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories(Long userId) {
        List<Category> categories = categoryRepository.findAllForUser(userId);
        return categoryMapper.toResponseList(categories);
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategory(Long userId, Long categoryId) {
        Category category = categoryRepository.findByIdForUser(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category", categoryId));
        return categoryMapper.toResponse(category);
    }

    public CategoryResponse createCategory(Long userId, CategoryRequest request) {
        if (categoryRepository.existsByNameAndUserId(request.getName(), userId)) {
            throw new BadRequestException("Category with this name already exists");
        }

        User user = userService.getUserById(userId);

        Category category = Category.builder()
                .user(user)
                .name(request.getName())
                .emoji(request.getEmoji() != null ? request.getEmoji() : "\uD83D\uDCE6")
                .color(request.getColor() != null ? request.getColor() : "#6B7280")
                .type(request.getType())
                .isSystem(false)
                .build();

        Category saved = categoryRepository.save(category);
        return categoryMapper.toResponse(saved);
    }

    public CategoryResponse updateCategory(Long userId, Long categoryId, CategoryRequest request) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category", categoryId));

        if (category.getIsSystem()) {
            throw new BadRequestException("Cannot modify system categories");
        }

        category.setName(request.getName());
        if (request.getEmoji() != null) {
            category.setEmoji(request.getEmoji());
        }
        if (request.getColor() != null) {
            category.setColor(request.getColor());
        }
        if (request.getType() != null) {
            category.setType(request.getType());
        }

        Category updated = categoryRepository.save(category);
        return categoryMapper.toResponse(updated);
    }

    public void deleteCategory(Long userId, Long categoryId) {
        Category category = categoryRepository.findByIdAndUserId(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category", categoryId));

        if (category.getIsSystem()) {
            throw new BadRequestException("Cannot delete system categories");
        }

        categoryRepository.delete(category);
    }

    @Transactional(readOnly = true)
    public Category getCategoryEntity(Long categoryId, Long userId) {
        return categoryRepository.findByIdForUser(categoryId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Category", categoryId));
    }
}
