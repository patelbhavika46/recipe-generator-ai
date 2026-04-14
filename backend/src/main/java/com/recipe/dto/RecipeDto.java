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
public class RecipeDto {
    private Long id;
    private String name;
    private String description;
    private List<String> ingredients;
    private List<String> steps;
    private String prepTime;
    private String cookTime;
    private String difficulty;
    private int servings;
    private String cuisine;
}
