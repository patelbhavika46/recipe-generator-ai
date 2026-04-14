import React from 'react';

const steps = [
  { key: 'analyze', label: 'Analyzing fridge image' },
  { key: 'detect', label: 'Detecting ingredients' },
  { key: 'generate', label: 'Crafting recipes' },
];

const LoadingOverlay = ({ message }) => {
  const currentStepIndex = message.includes('Analyzing')
    ? 0
    : message.includes('ingredient') || message.includes('Detecting')
    ? 1
    : 2;

  return (
    <div className="loading-overlay">
      <div className="loading-card">
        <div className="loading-animation">
          <div className="pulse-ring" />
          <div className="pulse-ring pulse-ring--delay" />
          <div className="loading-chef-icon">
            <svg viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="28" fill="#f0fdf4" />
              <text x="32" y="42" textAnchor="middle" fontSize="28">
                🍳
              </text>
            </svg>
          </div>
        </div>

        <p className="loading-message">{message}</p>

        <div className="loading-steps">
          {steps.map((step, i) => (
            <div
              key={step.key}
              className={`loading-step ${
                i < currentStepIndex
                  ? 'loading-step--done'
                  : i === currentStepIndex
                  ? 'loading-step--active'
                  : 'loading-step--pending'
              }`}
            >
              <div className="loading-step-dot">
                {i < currentStepIndex ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : i === currentStepIndex ? (
                  <div className="dot-spinner" />
                ) : null}
              </div>
              <span>{step.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingOverlay;
