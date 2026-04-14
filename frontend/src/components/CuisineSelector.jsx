import React from 'react';

const CUISINES = [
  { name: 'Italian',       flag: '🇮🇹' },
  { name: 'Mexican',       flag: '🇲🇽' },
  { name: 'Indian',        flag: '🇮🇳' },
  { name: 'Chinese',       flag: '🇨🇳' },
  { name: 'Japanese',      flag: '🇯🇵' },
  { name: 'Thai',          flag: '🇹🇭' },
  { name: 'French',        flag: '🇫🇷' },
  { name: 'Mediterranean', flag: '🫒' },
  { name: 'American',      flag: '🇺🇸' },
  { name: 'Greek',         flag: '🇬🇷' },
  { name: 'Korean',        flag: '🇰🇷' },
  { name: 'Middle Eastern',flag: '🌙' },
  { name: 'Spanish',       flag: '🇪🇸' },
  { name: 'Vietnamese',    flag: '🇻🇳' },
  { name: 'Caribbean',     flag: '🌴' },
];

const CuisineSelector = ({ selected, onToggle }) => {
  return (
    <div className="cuisine-selector">
      <div className="cuisine-header">
        <div className="cuisine-title-group">
          <span className="cuisine-icon">🍽️</span>
          <div>
            <h3 className="cuisine-title">Cuisine Preferences</h3>
            <p className="cuisine-subtitle">
              {selected.length === 0
                ? 'Select cuisines to filter recipes — or leave blank for any style'
                : `${selected.length} selected · recipes will match these styles`}
            </p>
          </div>
        </div>
        {selected.length > 0 && (
          <button
            className="cuisine-clear"
            onClick={() => selected.forEach(onToggle)}
            title="Clear all"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="cuisine-grid">
        {CUISINES.map(({ name, flag }) => {
          const isSelected = selected.includes(name);
          return (
            <button
              key={name}
              className={`cuisine-chip ${isSelected ? 'cuisine-chip--selected' : ''}`}
              onClick={() => onToggle(name)}
              type="button"
            >
              <span className="cuisine-flag">{flag}</span>
              <span className="cuisine-name">{name}</span>
              {isSelected && (
                <span className="cuisine-check">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CuisineSelector;
