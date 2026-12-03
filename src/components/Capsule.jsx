/**
 * Capsule temporelle TCG (remplace les boosters classiques).
 * type : 'archives' (Cyan, 2006–2026) | 'horizon' (Violet Plasma, 2026–2046)
 *        | 'serendipite' (Or & Émeraude, exclusive au casino)
 */
export const CAPSULES = {
  archives: { nom: 'Capsule Archives', periode: '2006–2026' },
  horizon: { nom: 'Capsule Horizon', periode: '2026–2046' },
  serendipite: { nom: 'Capsule Sérendipité', periode: 'Exclusive casino' },
}

export default function Capsule({ type = 'archives', showLabel = true }) {
  const info = CAPSULES[type]
  return (
    <figure style={{ margin: 0, display: 'grid', justifyItems: 'center' }}>
      <div className={`capsule capsule--${type}`} role="img" aria-label={info.nom}>
        <div className="capsule__bouchon" />
        <div className="capsule__verre">
          <div className="capsule__noyau" />
        </div>
        <div className="capsule__bouchon capsule__bouchon--bas" />
      </div>
      {showLabel && (
        <figcaption className="capsule__legende">
          <strong>{info.nom}</strong>
          <span>{info.periode}</span>
        </figcaption>
      )}
    </figure>
  )
}
