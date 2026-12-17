import React from 'react';

export default function ProcessSteps({ steps }) {
  const colsClass = steps.length === 3 ? 'jl-steps-grid--3' : 'jl-steps-grid--4';

  return (
    <ol
      className={`jl-steps-grid ${colsClass}`}
      style={{ listStyle: 'none', margin: 0, padding: 0 }}
    >
      {steps.map((step, index) => (
        <li key={step.title} className="jl-step">
          <span className="jl-step__num" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="jl-step__title">{step.title}</h3>
          <p className="jl-step__desc">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
