import React from 'react';
import { ChevronDown } from 'lucide-react';

export default function FaqAccordion({ items, headingId }) {
  return (
    <div className="jl-faq" aria-labelledby={headingId}>
      {items.map((item) => (
        <details key={item.question} className="jl-faq__item">
          <summary className="jl-faq__summary">
            <ChevronDown className="jl-faq__chevron" aria-hidden="true" />
            <span>{item.question}</span>
          </summary>
          <div className="jl-faq__content">
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
