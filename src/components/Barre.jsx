/** Barre de progression accessible (ex. fiches lues dans une salle). */
export default function Barre({ valeur, total, label }) {
  return (
    <div
      className="barre"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={valeur}
    >
      <div className="barre__remplie" style={{ width: `${(valeur / total) * 100}%` }} />
    </div>
  )
}
