import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { CAPSULES } from '../config/capsules.js'
import { RARETES } from '../config/rarities.js'
import { tauxCapsule } from '../casino/moteur.js'
import Capsule from '../components/Capsule.jsx'
import CarteRetournee from '../components/CarteRetournee.jsx'
import BonusQuotidien from '../components/BonusQuotidien.jsx'

/** Boutique des Capsules : achat, ouverture et révélation des cartes. */
export default function Boutique() {
  const banque = useBanque()
  const [revelation, setRevelation] = useState(null)
  const zoneRevelation = useRef(null)

  // À chaque ouverture, on fait défiler jusqu'à la carte révélée.
  useEffect(() => {
    if (revelation) zoneRevelation.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [revelation])

  function ouvrir(type) {
    const carte = type === 'serendipite' ? banque.ouvrirCapsuleGagnee(type) : banque.acheterCapsule(type)
    if (!carte) return
    // `banque` est l'état d'avant l'achat : on sait donc si la carte était déjà dans l'album.
    setRevelation({ carte, type, nouvelle: !banque.possede(carte.id), cle: Date.now() })
  }

  return (
    <div className="conteneur section boutique">
      <header className="entete-page">
        <div>
          <p className="surtitre">TCG · Capsules temporelles</p>
          <h1 style={{ fontSize: 'var(--fs-2xl)' }}>Boutique des Capsules</h1>
          <p className="doux">
            Chaque capsule contient une carte. Sa rareté est tirée selon les taux affichés, puis la carte au hasard
            parmi celles de cette rareté.
          </p>
        </div>
        <BonusQuotidien />
      </header>

      <div className="capsules-boutique">
        {Object.entries(CAPSULES).map(([type, c]) => {
          const stock = banque.capsules[type] ?? 0
          const achetable = c.prix !== null
          const possible = achetable ? banque.solde >= c.prix : stock > 0
          return (
            <article key={type} className={`verre offre offre--${type}`}>
              <Capsule type={type} />
              <ul className="offre__taux mono" aria-label="Taux de rareté">
                {Object.entries(tauxCapsule(c)).map(([r, t]) => (
                  <li key={r}>
                    <span style={{ color: RARETES[r].couleur }}>{r}</span>
                    <span>{Math.round(t * 100)} %</span>
                  </li>
                ))}
              </ul>
              {achetable ? (
                <button type="button" className="btn btn--or" disabled={!possible} onClick={() => ouvrir(type)}>
                  Acheter et ouvrir · {c.prix} Éclats
                </button>
              ) : (
                <>
                  <button type="button" className="btn btn--emeraude" disabled={!possible} onClick={() => ouvrir(type)}>
                    Ouvrir ({stock} en stock)
                  </button>
                  <p className="doux petit">
                    Ne s'achète pas : gagnez-la sur la case ★ de la <Link to="/salon/roulette">Roulette Temporelle</Link>.
                  </p>
                </>
              )}
              {achetable && !possible && <p className="doux petit">Solde insuffisant.</p>}
            </article>
          )
        })}
      </div>

      {revelation && (
        <section ref={zoneRevelation} className="verre revelation" aria-live="polite" aria-labelledby="t-revelation">
          <CarteRetournee key={revelation.cle} carte={revelation.carte} type={revelation.type} />
          <div className="revelation__texte">
            <p className="surtitre" style={{ color: RARETES[revelation.carte.rarity].couleur }}>
              {revelation.carte.rarity}
            </p>
            <h2 id="t-revelation">{revelation.carte.title}</h2>
            <p className={revelation.nouvelle ? 'or' : 'doux'}>
              {revelation.nouvelle
                ? '✦ Nouvelle carte ajoutée à votre album !'
                : `Doublon : vous en avez maintenant ${banque.collection[revelation.carte.id]}. Recyclez-le dans l'album.`}
            </p>
            <Link to="/album" className="btn btn--cyan">Voir l'album</Link>
          </div>
        </section>
      )}
    </div>
  )
}
