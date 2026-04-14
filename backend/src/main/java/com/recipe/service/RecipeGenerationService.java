package com.recipe.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.recipe.config.OpenAIConfig;
import com.recipe.dto.RecipeDto;
import okhttp3.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.*;

@Service
public class RecipeGenerationService {

    private static final Logger log = LoggerFactory.getLogger(RecipeGenerationService.class);

    private final OkHttpClient httpClient;
    private final OpenAIConfig openAIConfig;
    private final ObjectMapper objectMapper;

    public RecipeGenerationService(OkHttpClient httpClient, OpenAIConfig openAIConfig, ObjectMapper objectMapper) {
        this.httpClient = httpClient;
        this.openAIConfig = openAIConfig;
        this.objectMapper = objectMapper;
    }

    public List<RecipeDto> generateRecipes(List<String> ingredients) throws IOException {
        return generateRecipes(ingredients, List.of());
    }

    public List<RecipeDto> generateRecipes(List<String> ingredients, List<String> cuisines) throws IOException {
        String prompt = buildRecipePrompt(ingredients, cuisines);

        Map<String, Object> message = new LinkedHashMap<>();
        message.put("role", "user");
        message.put("content", prompt);

        Map<String, Object> systemMessage = new LinkedHashMap<>();
        systemMessage.put("role", "system");
        systemMessage.put("content",
                "You are a professional chef and recipe generator. Generate creative, practical recipes based on available ingredients. " +
                "Always return valid JSON following the exact schema requested. Never include markdown code blocks in your response.");

        Map<String, Object> requestBody = new LinkedHashMap<>();
        requestBody.put("model", openAIConfig.getChatModel());
        requestBody.put("messages", List.of(systemMessage, message));
        requestBody.put("max_tokens", 3000);
        requestBody.put("temperature", 0.7);

        String jsonBody = objectMapper.writeValueAsString(requestBody);

        Request request = new Request.Builder()
                .url(openAIConfig.getBaseUrl() + "/chat/completions")
                .post(RequestBody.create(jsonBody, MediaType.parse("application/json")))
                .header("Authorization", "Bearer " + openAIConfig.getApiKey())
                .header("Content-Type", "application/json")
                .build();

        log.debug("Sending recipe generation request to OpenAI API with {} ingredients", ingredients.size());

        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                String errorBody = response.body() != null ? response.body().string() : "No response body";
                log.error("OpenAI API error: {} - {}", response.code(), errorBody);
                throw new IOException("OpenAI API request failed with status: " + response.code() + " - " + errorBody);
            }

            String responseBody = response.body().string();
            return parseRecipesFromResponse(responseBody);
        }
    }

    private String buildRecipePrompt(List<String> ingredients, List<String> cuisines) {
        String ingredientList = String.join(", ", ingredients);

        String cuisineInstruction;
        if (cuisines == null || cuisines.isEmpty()) {
            cuisineInstruction = "Make recipes varied across different meal types (e.g., breakfast, lunch, dinner, snack) and world cuisines.";
        } else if (cuisines.size() == 1) {
            cuisineInstruction = String.format(
                "All recipes MUST be from %s cuisine specifically. Incorporate authentic %s flavors, techniques, and spices.",
                cuisines.get(0), cuisines.get(0)
            );
        } else {
            String cuisineList = String.join(", ", cuisines);
            cuisineInstruction = String.format(
                "Generate recipes inspired by these cuisines: %s. " +
                "Distribute the 4 recipes across these cuisine styles — ideally one recipe per cuisine if counts allow. " +
                "Each recipe must authentically represent its cuisine with appropriate flavors and techniques.",
                cuisineList
            );
        }

        return String.format(
                "I have these ingredients available: %s\n\n" +
                "Generate exactly 4 different recipes using primarily these ingredients " +
                "(you may assume basic pantry staples like salt, pepper, oil, flour, sugar, common spices are available).\n\n" +
                "%s\n\n" +
                "Return ONLY a valid JSON array with this exact structure (no markdown, no explanation):\n" +
                "[\n" +
                "  {\n" +
                "    \"name\": \"Recipe Name\",\n" +
                "    \"description\": \"A brief appetizing description of the dish\",\n" +
                "    \"cuisine\": \"Italian\",\n" +
                "    \"ingredients\": [\"ingredient 1 with amount\", \"ingredient 2 with amount\"],\n" +
                "    \"steps\": [\"Step 1: ...\", \"Step 2: ...\", \"Step 3: ...\"],\n" +
                "    \"prepTime\": \"10 mins\",\n" +
                "    \"cookTime\": \"20 mins\",\n" +
                "    \"difficulty\": \"Easy\",\n" +
                "    \"servings\": 2\n" +
                "  }\n" +
                "]\n\n" +
                "Difficulty must be Easy, Medium, or Hard. The cuisine field must match the actual cuisine style of the dish.",
                ingredientList, cuisineInstruction
        );
    }

    private List<RecipeDto> parseRecipesFromResponse(String responseBody) throws IOException {
        JsonNode root = objectMapper.readTree(responseBody);
        String content = root.path("choices").get(0).path("message").path("content").asText();

        log.debug("Raw OpenAI recipe response: {}", content);

        // Strip any markdown code blocks if present
        content = content.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();

        int startIdx = content.indexOf('[');
        int endIdx = content.lastIndexOf(']');

        if (startIdx == -1 || endIdx == -1) {
            throw new IOException("Could not find JSON array in recipe response");
        }

        String jsonArray = content.substring(startIdx, endIdx + 1);

        List<Map<String, Object>> rawRecipes = objectMapper.readValue(
                jsonArray, new TypeReference<List<Map<String, Object>>>() {}
        );

        List<RecipeDto> recipes = new ArrayList<>();
        for (int i = 0; i < rawRecipes.size(); i++) {
            Map<String, Object> raw = rawRecipes.get(i);
            RecipeDto dto = RecipeDto.builder()
                    .id((long) (i + 1))
                    .name((String) raw.getOrDefault("name", "Unknown Recipe"))
                    .description((String) raw.getOrDefault("description", ""))
                    .ingredients(toStringList(raw.get("ingredients")))
                    .steps(toStringList(raw.get("steps")))
                    .prepTime((String) raw.getOrDefault("prepTime", "N/A"))
                    .cookTime((String) raw.getOrDefault("cookTime", "N/A"))
                    .difficulty((String) raw.getOrDefault("difficulty", "Medium"))
                    .servings(raw.get("servings") instanceof Number n ? n.intValue() : 2)
                    .cuisine((String) raw.getOrDefault("cuisine", ""))
                    .build();
            recipes.add(dto);
        }

        return recipes;
    }

    @SuppressWarnings("unchecked")
    private List<String> toStringList(Object obj) {
        if (obj instanceof List<?> list) {
            return list.stream().map(Object::toString).toList();
        }
        return new ArrayList<>();
    }
}
