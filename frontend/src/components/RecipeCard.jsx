import React, { useState } from 'react';

const DIFFICULTY_COLORS = {
  Easy: 'difficulty--easy',
  Medium: 'difficulty--medium',
  Hard: 'difficulty--hard',
};

const RecipeCard = ({ recipe, index }) => {
  const [expanded, setExpanded] = useState(false);

  const difficultyClass = DIFFICULTY_COLORS[recipe.difficulty] || 'difficulty--medium';

  return (
    <div className={`recipe-card ${expanded ? 'recipe-card--expanded' : ''}`}>
      <div className="recipe-card-header" onClick={() => setExpanded(!expanded)}>
        <div className="recipe-number">
          <span>{String(index + 1).padStart(2, '0')}</span>
        </div>
        <div className="recipe-info">
          <h3 className="recipe-name">{recipe.name}</h3>
          <p className="recipe-description">{recipe.description}</p>
          <div className="recipe-meta">
            {recipe.cuisine && (
              <span className="cuisine-badge">
                {recipe.cuisine}
              </span>
            )}
            <span className="meta-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {recipe.prepTime} prep
            </span>
            <span className="meta-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
              </svg>
              {recipe.cookTime} cook
            </span>
            <span className="meta-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
              </svg>
              Serves {recipe.servings}
            </span>
            <span className={`difficulty-badge ${difficultyClass}`}>
              {recipe.difficulty}
            </span>
          </div>
        </div>
        <button className="expand-btn" aria-label={expanded ? 'Collapse' : 'Expand'}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={expanded ? 'chevron--up' : ''}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>

      {expanded && (
        <div className="recipe-details">
          <div className="recipe-columns">
            <div className="recipe-ingredients-list">
              <h4 className="detail-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                </svg>
                Ingredients
              </h4>
              <ul className="ingredient-list">
                {recipe.ingredients.map((ing, i) => (
                  <li key={i} className="ingredient-item">
                    <span className="ingredient-dot" />
                    {ing}
                  </li>
                ))}
              </ul>
            </div>

            <div className="recipe-steps-list">
              <h4 className="detail-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <line x1="3" y1="6" x2="3.01" y2="6" />
                  <line x1="3" y1="12" x2="3.01" y2="12" />
                  <line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
                Instructions
              </h4>
              <ol className="steps-list">
                {recipe.steps.map((step, i) => {
                  const stepText = step.replace(/^Step\s+\d+[:.]\s*/i, '');
                  return (
                    <li key={i} className="step-item">
                      <span className="step-number">{i + 1}</span>
                      <span className="step-text">{stepText}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeCard;
