function Arrow({ dir }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
      {dir === 'prev' ? (
        <path d="M25 14H4M12 5.5 3.5 14l8.5 8.5" stroke="currentColor" strokeWidth="1.8" />
      ) : (
        <path d="M3 14h21M16 5.5l8.5 8.5-8.5 8.5" stroke="currentColor" strokeWidth="1.8" />
      )}
    </svg>
  )
}

export default function CarouselArrows({ onPrev, onNext, label, controls, className = '' }) {
  return (
    <div className={`arrows ${className}`.trim()} role="group" aria-label={label}>
      <button type="button" className="arrow-btn" data-dir="prev" onClick={onPrev} aria-controls={controls} aria-label="Anterior">
        <Arrow dir="prev" />
      </button>
      <button type="button" className="arrow-btn" data-dir="next" onClick={onNext} aria-controls={controls} aria-label="Próximo">
        <Arrow dir="next" />
      </button>
    </div>
  )
}
