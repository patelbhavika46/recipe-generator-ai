import axios from 'axios';

const API_BASE = '/api/recipes';

export const generateRecipesFromImage = async (imageFile, cuisines = []) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  cuisines.forEach((c) => formData.append('cuisines', c));

  const response = await axios.post(`${API_BASE}/generate`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const detectIngredients = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);

  const response = await axios.post(`${API_BASE}/detect-ingredients`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const generateRecipesFromIngredients = async (ingredients, cuisines = []) => {
  const response = await axios.post(
    `${API_BASE}/generate-from-ingredients`,
    { ingredients, cuisines },
    { headers: { 'Content-Type': 'application/json' } }
  );
  return response.data;
};
