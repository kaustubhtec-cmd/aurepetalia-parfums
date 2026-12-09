import React from 'react';

export default function SectionHeading({ title, subtitle }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      <div className="section-divider" aria-hidden="true">
        <span className="section-divider-diamond" />
      </div>
      {subtitle && (
        <p style={{ marginTop: 10, fontSize: '0.88rem', color: 'var(--brown-muted)' }}>{subtitle}</p>
      )}
    </div>
  );
}
