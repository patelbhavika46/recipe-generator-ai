package com.recipe.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecipeGenerationResponse {
    private List<String> detectedIngredients;
    private List<RecipeDto> recipes;
    private boolean success;
    private String error;
}
