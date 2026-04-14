package com.recipe.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.recipe.dto.RecipeDto;
import com.recipe.entity.RecipeHistory;
import com.recipe.repository.RecipeHistoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RecipeHistoryService {

    private static final Logger log = LoggerFactory.getLogger(RecipeHistoryService.class);

    private final RecipeHistoryRepository repository;
    private final ObjectMapper objectMapper;

    public RecipeHistoryService(RecipeHistoryRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    public void saveHistory(List<String> ingredients, List<RecipeDto> recipes) {
        try {
            RecipeHistory history = RecipeHistory.builder()
                    .detectedIngredients(objectMapper.writeValueAsString(ingredients))
                    .generatedRecipes(objectMapper.writeValueAsString(recipes))
                    .build();
            repository.save(history);
            log.debug("Saved recipe history with {} ingredients and {} recipes", ingredients.size(), recipes.size());
        } catch (JsonProcessingException e) {
            log.error("Failed to save recipe history", e);
        }
    }

    public List<RecipeHistory> getRecentHistory() {
        return repository.findTop10ByOrderByCreatedAtDesc();
    }
}
