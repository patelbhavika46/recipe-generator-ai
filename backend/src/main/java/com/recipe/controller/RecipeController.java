package com.recipe.controller;

import com.recipe.dto.IngredientResponse;
import com.recipe.dto.RecipeDto;
import com.recipe.dto.RecipeGenerationResponse;
import com.recipe.dto.RecipeRequest;
import com.recipe.service.ImageAnalysisService;
import com.recipe.service.RecipeGenerationService;
import com.recipe.service.RecipeHistoryService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/recipes")
public class RecipeController {

    private static final Logger log = LoggerFactory.getLogger(RecipeController.class);

    private final ImageAnalysisService imageAnalysisService;
    private final RecipeGenerationService recipeGenerationService;
    private final RecipeHistoryService recipeHistoryService;

    public RecipeController(ImageAnalysisService imageAnalysisService,
                            RecipeGenerationService recipeGenerationService,
                            RecipeHistoryService recipeHistoryService) {
        this.imageAnalysisService = imageAnalysisService;
        this.recipeGenerationService = recipeGenerationService;
        this.recipeHistoryService = recipeHistoryService;
    }

    /**
     * Full pipeline: upload image -> detect ingredients -> generate recipes
     */
    @PostMapping(value = "/generate", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<RecipeGenerationResponse> generateFromImage(
            @RequestParam("image") MultipartFile image,
            @RequestParam(value = "cuisines", required = false) List<String> cuisines) {
        log.info("Received image upload: {} ({} bytes), cuisines: {}", image.getOriginalFilename(), image.getSize(), cuisines);

        try {
            // Step 1: Detect ingredients from image
            List<String> ingredients = imageAnalysisService.detectIngredients(image);
            log.info("Detected {} ingredients: {}", ingredients.size(), ingredients);

            if (ingredients.isEmpty()) {
                return ResponseEntity.ok(RecipeGenerationResponse.builder()
                        .detectedIngredients(List.of())
                        .recipes(List.of())
                        .success(false)
                        .error("No ingredients could be detected in the image. Please upload a clearer image of your fridge or ingredients.")
                        .build());
            }

            // Step 2: Generate recipes from ingredients + cuisine preferences
            List<RecipeDto> recipes = recipeGenerationService.generateRecipes(ingredients, cuisines != null ? cuisines : List.of());
            log.info("Generated {} recipes", recipes.size());

            // Step 3: Save to history
            recipeHistoryService.saveHistory(ingredients, recipes);

            return ResponseEntity.ok(RecipeGenerationResponse.builder()
                    .detectedIngredients(ingredients)
                    .recipes(recipes)
                    .success(true)
                    .build());

        } catch (Exception e) {
            log.error("Error processing recipe generation", e);
            return ResponseEntity.internalServerError().body(RecipeGenerationResponse.builder()
                    .success(false)
                    .error("Failed to process request: " + e.getMessage())
                    .build());
        }
    }

    /**
     * Detect ingredients only (without generating recipes)
     */
    @PostMapping(value = "/detect-ingredients", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<IngredientResponse> detectIngredients(
            @RequestParam("image") MultipartFile image) {
        log.info("Detecting ingredients from image: {}", image.getOriginalFilename());

        try {
            List<String> ingredients = imageAnalysisService.detectIngredients(image);
            return ResponseEntity.ok(IngredientResponse.builder()
                    .ingredients(ingredients)
                    .success(true)
                    .build());
        } catch (Exception e) {
            log.error("Error detecting ingredients", e);
            return ResponseEntity.internalServerError().body(IngredientResponse.builder()
                    .success(false)
                    .error("Failed to detect ingredients: " + e.getMessage())
                    .build());
        }
    }

    /**
     * Generate recipes from a manually provided ingredient list
     */
    @PostMapping("/generate-from-ingredients")
    public ResponseEntity<RecipeGenerationResponse> generateFromIngredients(
            @RequestBody RecipeRequest recipeRequest) {
        List<String> ingredients = recipeRequest.getIngredients();
        List<String> cuisines = recipeRequest.getCuisines() != null ? recipeRequest.getCuisines() : List.of();
        log.info("Generating recipes from {} ingredients, cuisines: {}", ingredients.size(), cuisines);

        try {
            List<RecipeDto> recipes = recipeGenerationService.generateRecipes(ingredients, cuisines);
            recipeHistoryService.saveHistory(ingredients, recipes);

            return ResponseEntity.ok(RecipeGenerationResponse.builder()
                    .detectedIngredients(ingredients)
                    .recipes(recipes)
                    .success(true)
                    .build());
        } catch (Exception e) {
            log.error("Error generating recipes from ingredients", e);
            return ResponseEntity.internalServerError().body(RecipeGenerationResponse.builder()
                    .success(false)
                    .error("Failed to generate recipes: " + e.getMessage())
                    .build());
        }
    }

    /**
     * Health check
     */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Smart Recipe Generator API is running!");
    }
}
