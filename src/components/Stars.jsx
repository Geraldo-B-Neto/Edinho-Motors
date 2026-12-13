/** Nota de 1 a 5 em estrelas. */
export default function Stars({ value = 5 }) {
  return (
    <span className="stars" role="img" aria-label={`Nota ${value} de 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < value ? 'is-on' : undefined} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  )
}
