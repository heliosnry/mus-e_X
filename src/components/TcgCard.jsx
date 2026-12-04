import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { RARETES } from '../config/rarities.js'
import { imageOeuvre } from '../oeuvres/illustrations.js'

/**
 * Carte TCG (ratio 2.5 : 3.5) — anatomie du cahier des charges §1.B :
 * bandeau (année + titre), fenêtre = le tableau du musée (illustration générée), jauges Impact / Sérendipité,
 * anecdote historique et lien vers l'archive secrète du musée.
 *
 * `card` suit le format de museum_data.json (étape 2).
 */
export default function TcgCard({ card, numero, locked = false }) {
  const ref = useRef(null)
  const rarete = RARETES[card.rarity] ?? RARETES.Standard
  const estHolo = rarete.classe === 'holo'

  // Reflet prisme : la position de la souris pilote les variables CSS --mx / --my
  function onMove(e) {
    if (!estHolo || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 100
    const y = ((e.clientY - r.top) / r.height) * 100
    ref.current.style.setProperty('--mx', `${x}%`)
    ref.current.style.setProperty('--my', `${y}%`)
    ref.current.style.setProperty('--angle', `${90 + x * 0.6}deg`)
  }
  function onLeave() {
    if (!estHolo || !ref.current) return
    ref.current.style.setProperty('--mx', '50%')
    ref.current.style.setProperty('--my', '50%')
  }

  return (
    <article
      ref={ref}
      className={`carte carte--${rarete.classe}${locked ? ' carte--verrouillee' : ''}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      aria-label={`${card.title}, ${card.year}, rareté ${card.rarity}`}
    >
      <div className="carte__interieur">
        <header className="carte__bandeau">
          <span className="carte__titre">{card.title}</span>
          <span className="carte__annee">{card.year}</span>
        </header>

        {card.id.startsWith('inv_') ? (
          <div className="carte__fenetre carte__fenetre--tableau" aria-hidden="true">
            <img src={imageOeuvre(card)} alt="" loading="lazy" decoding="async" />
          </div>
        ) : (
          <div className="carte__fenetre blueprint" aria-hidden="true">
            <BlueprintSchema seed={card.id} />
          </div>
        )}

        <div className="carte__jauges">
          <Jauge type="impact" label="Impact Humain" valeur={card.stats.impact} />
          <Jauge type="serendipite" label="Indice de Sérendipité" valeur={card.stats.serendipity} />
        </div>

        <p className="carte__anecdote">{card.public_summary}</p>

        <footer className="carte__pied">
          <span className="carte__numero">{numero}</span>
          <Link to={card.id.startsWith('inv_') ? `/?oeuvre=${card.id}` : '/'}>Voir le tableau →</Link>
        </footer>
      </div>
    </article>
  )
}

function Jauge({ type, label, valeur }) {
  return (
    <div className={`jauge jauge--${type}`}>
      <span className="jauge__label">{label}</span>
      <span className="jauge__valeur">{valeur}</span>
      <div className="jauge__piste">
        <div className="jauge__barre" style={{ width: `${valeur}%` }} />
      </div>
    </div>
  )
}

/** Petit schéma technique générique façon brevet (varie selon l'id). */
function BlueprintSchema({ seed = '' }) {
  const n = [...seed].reduce((a, c) => a + c.charCodeAt(0), 0)
  const dents = 6 + (n % 5)
  const rayon = 22 + (n % 7)
  return (
    <svg viewBox="0 0 120 90" fill="none" stroke="#B9A4FF" strokeWidth="0.9">
      <circle cx="60" cy="45" r={rayon} />
      <circle cx="60" cy="45" r={rayon / 2.4} strokeDasharray="2 2" />
      {Array.from({ length: dents }).map((_, i) => {
        const a = (i / dents) * Math.PI * 2
        return (
          <line
            key={i}
            x1={60 + Math.cos(a) * rayon}
            y1={45 + Math.sin(a) * rayon}
            x2={60 + Math.cos(a) * (rayon + 6)}
            y2={45 + Math.sin(a) * (rayon + 6)}
          />
        )
      })}
      <path d="M8 80h30M8 76v8M38 76v8" opacity="0.7" />
      <path d="M90 12h22v14H90z" opacity="0.7" />
      <path d="M60 45L101 19" strokeDasharray="3 2" opacity="0.6" />
    </svg>
  )
}
