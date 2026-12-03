import { CAPSULES } from '../config/capsules.js'

/**
 * Capsule temporelle TCG, dessinée comme un objet de vitrine : flacon au trait fin,
 * bouchons pleins, noyau de laiton. Sous l'objet, un cartel (titre à gauche, période à droite).
 * type : 'archives' (2006–2026) | 'horizon' (2026–2046) | 'serendipite' (exclusive casino)
 */
export default function Capsule({ type = 'archives', showLabel = true }) {
  const info = CAPSULES[type]
  return (
    <figure className="capsule-vitrine">
      <div className={`capsule capsule--${type}`} role="img" aria-label={info.nom}>
        <div className="capsule__bouchon" />
        <div className="capsule__verre">
          <div className="capsule__noyau" />
        </div>
        <div className="capsule__bouchon capsule__bouchon--bas" />
      </div>
      {showLabel && (
        <figcaption className="cartel">
          <span className="cartel__titre">{info.nom}</span>
          <span className="cartel__meta">{info.periode}</span>
        </figcaption>
      )}
    </figure>
  )
}
