import { useState, useCallback } from 'react';
import { generateRecipesFromImage, generateRecipesFromIngredients } from '../api/recipeApi';

export const useRecipeGenerator = () => {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [selectedCuisines, setSelectedCuisines] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState(null);

  const handleImageSelect = useCallback((file) => {
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setIngredients([]);
    setRecipes([]);
    setError(null);
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!imageFile) return;

    setLoading(true);
    setError(null);
    setIngredients([]);
    setRecipes([]);

    try {
      setLoadingStep('Analyzing your fridge image...');
      const result = await generateRecipesFromImage(imageFile, selectedCuisines);

      if (!result.success) {
        setError(result.error || 'Failed to process image');
        return;
      }

      setIngredients(result.detectedIngredients || []);
      setLoadingStep('Crafting delicious recipes...');
      await new Promise((r) => setTimeout(r, 400));
      setRecipes(result.recipes || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Something went wrong');
    } finally {
      setLoading(false);
      setLoadingStep('');
    }
  }, [imageFile, selectedCuisines]);

  const handleRegenerateFromIngredients = useCallback(async () => {
    if (ingredients.length === 0) return;

    setLoading(true);
    setLoadingStep('Generating new recipe ideas...');
    setError(null);
    setRecipes([]);

    try {
      const result = await generateRecipesFromIngredients(ingredients, selectedCuisines);
      if (!result.success) {
        setError(result.error || 'Failed to generate recipes');
        return;
      }
      setRecipes(result.recipes || []);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Something went wrong');
    } finally {
      setLoading(false);
      setLoadingStep('');
    }
  }, [ingredients, selectedCuisines]);

  const handleToggleCuisine = useCallback((cuisine) => {
    setSelectedCuisines((prev) =>
      prev.includes(cuisine) ? prev.filter((c) => c !== cuisine) : [...prev, cuisine]
    );
  }, []);

  const handleRemoveIngredient = useCallback((ingredient) => {
    setIngredients((prev) => prev.filter((i) => i !== ingredient));
  }, []);

  const handleAddIngredient = useCallback((ingredient) => {
    const trimmed = ingredient.trim().toLowerCase();
    if (trimmed && !ingredients.includes(trimmed)) {
      setIngredients((prev) => [...prev, trimmed]);
    }
  }, [ingredients]);

  const handleReset = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
    setIngredients([]);
    setSelectedCuisines([]);
    setRecipes([]);
    setError(null);
    setLoading(false);
    setLoadingStep('');
  }, []);

  return {
    imageFile,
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
  };
};
