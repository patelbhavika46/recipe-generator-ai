# Smart Recipe Generator

An AI-powered full-stack web application that detects food ingredients from a fridge photo and generates personalised recipes using OpenAI GPT-4o Vision.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 17, Spring Boot 3.2.3 |
| Frontend | React 18, react-dropzone, Axios |
| Database | MySQL 8 (Docker) |
| AI | OpenAI GPT-4o (Vision + Chat) |
| Build | Maven 3.9, npm |

---

## Features

- **Fridge image upload** — drag-and-drop or click to select (JPG / PNG / WebP, up to 10 MB)
- **AI ingredient detection** — GPT-4o Vision analyses the image and returns a list of detected ingredients
- **Editable ingredient list** — add missing items or remove false detections before generating
- **Recipe generation** — GPT-4o produces 4 varied recipes (breakfast / lunch / dinner / snack) in structured JSON
- **Recipe cards** — expandable cards showing name, description, difficulty, prep/cook time, servings, ingredients, and step-by-step instructions
- **History persistence** — every generation is stored in MySQL for future reference

---

## Project Structure

```
recipe-generator-ai/
├── backend/                          # Spring Boot REST API
│   ├── pom.xml
│   └── src/main/java/com/recipe/
│       ├── RecipeGeneratorApplication.java
│       ├── config/
│       │   ├── CorsConfig.java
│       │   └── OpenAIConfig.java
│       ├── controller/
│       │   └── RecipeController.java
│       ├── service/
│       │   ├── ImageAnalysisService.java    # GPT-4o Vision
│       │   ├── RecipeGenerationService.java # GPT-4o Chat
│       │   └── RecipeHistoryService.java
│       ├── dto/
│       ├── entity/
│       └── repository/
└── frontend/                         # React SPA
    └── src/
        ├── api/recipeApi.js
        ├── hooks/useRecipeGenerator.js
        ├── components/
        │   ├── ImageUpload.jsx
        │   ├── IngredientList.jsx
        │   ├── RecipeCard.jsx
        │   └── LoadingOverlay.jsx
        └── styles/
```

---

## REST API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/recipes/generate` | Upload image → get ingredients + recipes |
| `POST` | `/api/recipes/detect-ingredients` | Upload image → get ingredient list only |
| `POST` | `/api/recipes/generate-from-ingredients` | Send JSON ingredient list → get recipes |
| `GET`  | `/api/recipes/health` | Health check |

---

## Prerequisites

- Java 17+
- Maven 3.9+ (or use the included `mvnw` wrapper)
- Node.js 18+
- Docker (for MySQL)
- OpenAI API key

---

## Quick Start

### 1. Start MySQL via Docker

```bash
docker run -d \
  --name recipe-mysql \
  -e MYSQL_DATABASE=recipedb \
  -e MYSQL_USER=recipe_user \
  -e MYSQL_PASSWORD=recipe_pass \
  -e MYSQL_ROOT_PASSWORD=rootpass \
  -p 3306:3306 \
  mysql:8.3
```

### 2. Configure OpenAI Key

Edit `backend/src/main/resources/application.properties`:

```properties
openai.api.key=sk-your-key-here
```

Or set the environment variable (recommended):

```bash
export OPENAI_API_KEY=sk-your-key-here
```

### 3. Start the Backend

```bash
cd backend
mvn spring-boot:run
# API available at http://localhost:8080
```

### 4. Start the Frontend

```bash
cd frontend
npm install
npm start
# App available at http://localhost:3000
```

---

## Configuration Reference

`backend/src/main/resources/application.properties`

```properties
# MySQL
spring.datasource.url=jdbc:mysql://localhost:3306/recipedb?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
spring.datasource.username=recipe_user
spring.datasource.password=recipe_pass

# OpenAI
openai.api.key=your-key
openai.vision.model=gpt-4o
openai.chat.model=gpt-4o

# File upload limit
spring.servlet.multipart.max-file-size=10MB
```

---

## How It Works

```
User uploads fridge photo
        │
        ▼
Spring Boot receives multipart file
        │
        ▼
ImageAnalysisService → OpenAI GPT-4o Vision
   "List all food ingredients as JSON array"
        │
        ▼
Ingredient list returned to frontend
        │
        ▼
RecipeGenerationService → OpenAI GPT-4o Chat
   "Generate 4 recipes using these ingredients"
        │
        ▼
Structured JSON recipes saved to MySQL
        │
        ▼
React renders expandable recipe cards
```

---

## Docker Management

```bash
# Stop MySQL container
docker stop recipe-mysql

# Start again
docker start recipe-mysql

# Remove container (data lost)
docker rm -f recipe-mysql
```

---

## License

MIT
