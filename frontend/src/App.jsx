import React from 'react';
import ImageUpload from './components/ImageUpload';
import IngredientList from './components/IngredientList';
import CuisineSelector from './components/CuisineSelector';
import RecipeCard from './components/RecipeCard';
import LoadingOverlay from './components/LoadingOverlay';
import { useRecipeGenerator } from './hooks/useRecipeGenerator';
import './styles/App.css';

function App() {
  const {
    imagePreview,
    ingredients,
    selectedCuisines,
    recipes,
    loading,
    loadingStep,
    error,
    handleImageSelect,
    handleGenerate,
    handleRegenerateFromIngredients,
    handleToggleCuisine,
    handleRemoveIngredient,
    handleAddIngredient,
    handleReset,
  } = useRecipeGenerator();

  const hasImage = !!imagePreview;
  const hasIngredients = ingredients.length > 0;
  const hasRecipes = recipes.length > 0;

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">🥗</span>
            <div>
              <h1 className="logo-title">Smart Recipe Generator</h1>
              <p className="logo-tagline">AI-powered cooking inspiration</p>
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        {/* Hero section - only shown before upload */}
        {!hasImage && (
          <section className="hero">
            <h2 className="hero-title">What's in your fridge?</h2>
            <p className="hero-subtitle">
              Take a photo of your fridge and our AI will detect your ingredients
              and suggest delicious recipes you can make right now.
            </p>
            <div className="hero-steps">
              {[
                { icon: '📸', label: 'Upload fridge photo' },
                { icon: '🌍', label: 'Pick cuisines' },
                { icon: '🔍', label: 'AI detects ingredients' },
                { icon: '👨‍🍳', label: 'Get recipe ideas' },
              ].map((step, i) => (
                <div key={i} className="hero-step">
                  <span className="hero-step-icon">{step.icon}</span>
                  <span className="hero-step-label">{step.label}</span>
                  {i < 3 && <span className="hero-step-arrow">→</span>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Step 1 — Upload */}
        <section className="upload-card card">
          <div className="card-header">
            <div className="card-title-group">
              <span className="card-step-badge">1</span>
              <h2 className="card-title">Upload Fridge Photo</h2>
            </div>
          </div>
          <ImageUpload
            onImageSelect={handleImageSelect}
            imagePreview={imagePreview}
            onReset={handleReset}
          />
        </section>

        {/* Step 2 — Cuisine Selector (shown once image is uploaded, before recipes exist) */}
        {hasImage && !hasRecipes && (
          <section className="card cuisine-card">
            <div className="card-header">
              <div className="card-title-group">
                <span className="card-step-badge">2</span>
                <h2 className="card-title">Choose Cuisine Style</h2>
              </div>
              <p className="card-subtitle">
                Optional — pick one or more cuisines to tailor your recipes
              </p>
            </div>
            <CuisineSelector selected={selectedCuisines} onToggle={handleToggleCuisine} />

            {!hasIngredients && (
              <div className="generate-action">
                <button
                  className="btn-primary btn-generate"
                  onClick={handleGenerate}
                  disabled={loading}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                  Detect Ingredients & Generate Recipes
                  {selectedCuisines.length > 0 && (
                    <span className="btn-cuisine-count">
                      {selectedCuisines.length} cuisine{selectedCuisines.length > 1 ? 's' : ''}
                    </span>
                  )}
                </button>
              </div>
            )}
          </section>
        )}

        {/* Step 3 — Review Ingredients (shown after AI detects them) */}
        {hasIngredients && !hasRecipes && (
          <section className="card ingredients-card">
            <div className="card-header">
              <div className="card-title-group">
                <span className="card-step-badge">3</span>
                <h2 className="card-title">Review Ingredients</h2>
              </div>
              <p className="card-subtitle">
                Add or remove ingredients, then generate recipes
              </p>
            </div>
            <IngredientList
              ingredients={ingredients}
              onRemove={handleRemoveIngredient}
              onAdd={handleAddIngredient}
              onRegenerate={handleRegenerateFromIngredients}
              loading={loading}
              selectedCuisines={selectedCuisines}
            />
          </section>
        )}

        {/* Step 3 (post-recipes) — Ingredient + Cuisine controls for regeneration */}
        {hasRecipes && (
          <section className="card ingredients-card">
            <div className="card-header">
              <div className="card-title-group">
                <span className="card-step-badge">3</span>
                <h2 className="card-title">Refine & Regenerate</h2>
              </div>
              <p className="card-subtitle">
                Tweak ingredients or cuisines, then regenerate
              </p>
            </div>
            <CuisineSelector selected={selectedCuisines} onToggle={handleToggleCuisine} />
            <IngredientList
              ingredients={ingredients}
              onRemove={handleRemoveIngredient}
              onAdd={handleAddIngredient}
              onRegenerate={handleRegenerateFromIngredients}
              loading={loading}
              selectedCuisines={selectedCuisines}
            />
          </section>
        )}

        {/* Step 4 — Recipes */}
        {hasRecipes && (
          <section className="card recipes-card">
            <div className="card-header">
              <div className="card-title-group">
                <span className="card-step-badge">4</span>
                <h2 className="card-title">Your Recipes</h2>
              </div>
              <p className="card-subtitle">
                {recipes.length} recipes
                {selectedCuisines.length > 0 && ` · ${selectedCuisines.join(', ')}`}
                {' '}— click any card to expand
              </p>
            </div>
            <div className="recipes-grid">
              {recipes.map((recipe, index) => (
                <RecipeCard key={recipe.id || index} recipe={recipe} index={index} />
              ))}
            </div>
          </section>
        )}

        {/* Error */}
        {error && (
          <div className="error-banner">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div>
              <strong>Error</strong>
              <p>{error}</p>
            </div>
          </div>
        )}
      </main>

      {loading && <LoadingOverlay message={loadingStep || 'Processing...'} />}

      <footer className="app-footer">
        <p>Smart Recipe Generator &bull; Powered by OpenAI GPT-4o Vision</p>
      </footer>
    </div>
  );
}

export default App;
