import React from 'react';

export default function SectionHeader({
  eyebrow,
  eyebrowVariant = 'default',
  title,
  lead,
  align = 'left',
  headingId,
  action = null,
}) {
  const headerClass = [
    'jl-section-header',
    align === 'center' ? 'jl-section-header--center' : '',
    action ? 'jl-section-header--split' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={headerClass}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: align === 'center' ? 'center' : 'flex-start' }}>
        {eyebrow && (
          <p className={`jl-eyebrow ${eyebrowVariant === 'verified' ? 'jl-eyebrow--verified' : ''}`}>
            <span className="jl-eyebrow__dot" aria-hidden="true" />
            {eyebrow}
          </p>
        )}
        <h2 id={headingId} className="jl-h2">
          {title}
        </h2>
        {lead && <p className="jl-lead">{lead}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
