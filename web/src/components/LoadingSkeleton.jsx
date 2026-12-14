import React from 'react';

export default function LoadingSkeleton({ message = 'Cargando información del sistema...', cards = 6 }) {
  return (
    <div className="card skeleton-wrap" role="status" aria-live="polite">
      <div className="skeleton-status">
        <span className="spinner-ring" />
        <span>{message}</span>
      </div>
      <div className="skeleton-grid">
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} className="skeleton-box" />
        ))}
      </div>
    </div>
  );
}
