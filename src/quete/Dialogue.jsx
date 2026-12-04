import { PortraitAda } from './Visuels.jsx'
import { GUIDE } from './oeuvres.js'

/** Bulle de dialogue d'Ada, avec ses choix sous forme de boutons. */
export default function Dialogue({ texte, choix = [], indice }) {
  return (
    <section className="dialogue" aria-live="polite">
      <PortraitAda parle />
      <div className="dialogue__bulle">
        <p className="dialogue__nom">
          {GUIDE.nom} <span>· {GUIDE.role}</span>
        </p>
        <p key={texte} className="dialogue__texte">{texte}</p>
        {indice && <p className="dialogue__indice">{indice}</p>}
        {choix.length > 0 && (
          <div className="dialogue__choix">
            {choix.map((c, i) => (
              <button key={c.label} type="button" className={`btn ${i === 0 ? 'btn--plein' : 'btn--lien'}`} onClick={c.action}>
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
