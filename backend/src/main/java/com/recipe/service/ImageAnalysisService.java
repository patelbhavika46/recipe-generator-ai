package com.recipe.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.recipe.config.OpenAIConfig;
import okhttp3.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;

@Service
public class ImageAnalysisService {

    private static final Logger log = LoggerFactory.getLogger(ImageAnalysisService.class);

    private final OkHttpClient httpClient;
    private final OpenAIConfig openAIConfig;
    private final ObjectMapper objectMapper;

    public ImageAnalysisService(OkHttpClient httpClient, OpenAIConfig openAIConfig, ObjectMapper objectMapper) {
        this.httpClient = httpClient;
        this.openAIConfig = openAIConfig;
        this.objectMapper = objectMapper;
    }

    public List<String> detectIngredients(MultipartFile imageFile) throws IOException {
        String base64Image = encodeImageToBase64(imageFile);
        String mimeType = imageFile.getContentType() != null ? imageFile.getContentType() : "image/jpeg";

        Map<String, Object> requestBody = buildVisionRequest(base64Image, mimeType);
        String jsonBody = objectMapper.writeValueAsString(requestBody);

        Request request = new Request.Builder()
                .url(openAIConfig.getBaseUrl() + "/chat/completions")
                .post(RequestBody.create(jsonBody, MediaType.parse("application/json")))
                .header("Authorization", "Bearer " + openAIConfig.getApiKey())
                .header("Content-Type", "application/json")
                .build();

        log.debug("Sending image analysis request to OpenAI Vision API");

        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                String errorBody = response.body() != null ? response.body().string() : "No response body";
                log.error("OpenAI API error: {} - {}", response.code(), errorBody);
                throw new IOException("OpenAI API request failed with status: " + response.code() + " - " + errorBody);
            }

            String responseBody = response.body().string();
            return parseIngredientsFromResponse(responseBody);
        }
    }

    private String encodeImageToBase64(MultipartFile imageFile) throws IOException {
        byte[] imageBytes = imageFile.getBytes();
        return Base64.getEncoder().encodeToString(imageBytes);
    }

    private Map<String, Object> buildVisionRequest(String base64Image, String mimeType) {
        Map<String, Object> imageUrl = new LinkedHashMap<>();
        imageUrl.put("url", "data:" + mimeType + ";base64," + base64Image);

        Map<String, Object> imageContent = new LinkedHashMap<>();
        imageContent.put("type", "image_url");
        imageContent.put("image_url", imageUrl);

        Map<String, Object> textContent = new LinkedHashMap<>();
        textContent.put("type", "text");
        textContent.put("text",
                "You are a food ingredient detector. Analyze this refrigerator or food image and list ALL visible food ingredients. " +
                "Return ONLY a JSON array of ingredient names, nothing else. " +
                "Example: [\"eggs\", \"milk\", \"tomatoes\", \"cheese\", \"butter\"] " +
                "Be specific but concise with ingredient names. List every visible ingredient.");

        Map<String, Object> message = new LinkedHashMap<>();
        message.put("role", "user");
        message.put("content", List.of(textContent, imageContent));

        Map<String, Object> requestBody = new LinkedHashMap<>();
        requestBody.put("model", openAIConfig.getVisionModel());
        requestBody.put("messages", List.of(message));
        requestBody.put("max_tokens", 500);
        requestBody.put("temperature", 0.1);

        return requestBody;
    }

    private List<String> parseIngredientsFromResponse(String responseBody) throws IOException {
        JsonNode root = objectMapper.readTree(responseBody);
        String content = root.path("choices").get(0).path("message").path("content").asText();

        log.debug("Raw OpenAI vision response: {}", content);

        // Extract JSON array from the response
        int startIdx = content.indexOf('[');
        int endIdx = content.lastIndexOf(']');

        if (startIdx == -1 || endIdx == -1) {
            log.warn("Could not find JSON array in response, attempting line-by-line parse");
            return parseIngredientsLineByLine(content);
        }

        String jsonArray = content.substring(startIdx, endIdx + 1);
        JsonNode arrayNode = objectMapper.readTree(jsonArray);

        List<String> ingredients = new ArrayList<>();
        arrayNode.forEach(node -> ingredients.add(node.asText().trim().toLowerCase()));

        return ingredients;
    }

    private List<String> parseIngredientsLineByLine(String content) {
        List<String> ingredients = new ArrayList<>();
        String[] lines = content.split("\n");
        for (String line : lines) {
            String cleaned = line.replaceAll("^[-*•\\d.\\s]+", "").trim();
            if (!cleaned.isEmpty() && cleaned.length() < 50) {
                ingredients.add(cleaned.toLowerCase());
            }
        }
        return ingredients;
    }
}
