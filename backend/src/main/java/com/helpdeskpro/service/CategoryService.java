package com.helpdeskpro.service;

import com.helpdeskpro.dto.Dtos.CategoryDto;
import com.helpdeskpro.dto.Dtos.CategoryRequest;
import com.helpdeskpro.entity.Category;
import com.helpdeskpro.exception.ConflictException;
import com.helpdeskpro.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {
    private final CategoryRepository categories;

    @Transactional(readOnly = true)
    public List<CategoryDto> list() {
        return categories.findAllByOrderByNameAsc().stream()
                .map(c -> new CategoryDto(c.getId(), c.getName(), c.getDescription())).toList();
    }

    @Transactional
    public CategoryDto create(CategoryRequest req) {
        if (categories.existsByNameIgnoreCase(req.name().trim())) {
            throw new ConflictException("Category already exists");
        }
        Category c = new Category();
        c.setName(req.name().trim());
        c.setDescription(req.description());
        Category saved = categories.save(c);
        return new CategoryDto(saved.getId(), saved.getName(), saved.getDescription());
    }
}
