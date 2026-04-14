import React, { useState } from 'react';

const IngredientList = ({ ingredients, onRemove, onAdd, onRegenerate, loading }) => {
  const [newIngredient, setNewIngredient] = useState('');

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (newIngredient.trim()) {
      onAdd(newIngredient.trim());
      setNewIngredient('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSubmit(e);
    }
  };

  return (
    <div className="ingredient-section">
      <div className="section-header">
        <div className="section-title-group">
          <div className="section-icon ingredient-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18" />
            </svg>
          </div>
          <div>
            <h2 className="section-title">Detected Ingredients</h2>
            <p className="section-subtitle">{ingredients.length} items found</p>
          </div>
        </div>
      </div>

      <div className="ingredient-tags">
        {ingredients.map((ingredient) => (
          <span key={ingredient} className="ingredient-tag">
            {ingredient}
            <button
              className="tag-remove"
              onClick={() => onRemove(ingredient)}
              aria-label={`Remove ${ingredient}`}
              title="Remove ingredient"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </span>
        ))}
      </div>

      <form className="add-ingredient-form" onSubmit={handleAddSubmit}>
        <input
          type="text"
          className="ingredient-input"
          placeholder="Add missing ingredient..."
          value={newIngredient}
          onChange={(e) => setNewIngredient(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button type="submit" className="btn-add" disabled={!newIngredient.trim()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add
        </button>
      </form>

      <button
        className="btn-regenerate"
        onClick={onRegenerate}
        disabled={loading || ingredients.length === 0}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M23 4v6h-6M1 20v-6h6" />
          <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
        </svg>
        Regenerate Recipes
      </button>
    </div>
  );
};

export default IngredientList;
