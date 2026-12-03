import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { CAPSULES } from '../config/capsules.js'
import { RARETES } from '../config/rarities.js'
import { tauxCapsule } from '../casino/moteur.js'
import Capsule from '../components/Capsule.jsx'
import OuvertureCapsule from '../components/OuvertureCapsule.jsx'
import BonusQuotidien from '../components/BonusQuotidien.jsx'

/** Boutique des Capsules : achat, ouverture et révélation des cartes. */
export default function Boutique() {
  const banque = useBanque()
  const [revelation, setRevelation] = useState(null)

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
          <h1>Boutique des Capsules</h1>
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
            <article key={type} className={`offre offre--${type}`}>
              <div className="vitrine offre__vitrine">
                <Capsule type={type} showLabel={false} />
              </div>
              <div className="cartel">
                <span className="cartel__titre">{c.nom}</span>
                <span className="cartel__meta">{c.prix ? `${c.prix} Éclats` : 'Casino'}</span>
              </div>
              <p className="doux petit offre__periode">{c.periode}</p>
              <ul className="offre__taux mono" aria-label="Taux de rareté">
                {Object.entries(tauxCapsule(c)).map(([r, t]) => (
                  <li key={r}>
                    <span style={{ color: RARETES[r].couleur }}>{r}</span>
                    <span>{Math.round(t * 100)} %</span>
                  </li>
                ))}
              </ul>
              {achetable ? (
                <button type="button" className="btn btn--plein" disabled={!possible} onClick={() => ouvrir(type)}>
                  Acheter et ouvrir · {c.prix} Éclats
                </button>
              ) : (
                <>
                  <button type="button" className="btn btn--plein" disabled={!possible} onClick={() => ouvrir(type)}>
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
        <OuvertureCapsule
          key={revelation.cle}
          type={revelation.type}
          carte={revelation.carte}
          nouvelle={revelation.nouvelle}
          exemplaires={banque.collection[revelation.carte.id]}
          prix={CAPSULES[revelation.type].prix}
          peutRejouer={
            CAPSULES[revelation.type].prix !== null
              ? banque.solde >= CAPSULES[revelation.type].prix
              : (banque.capsules[revelation.type] ?? 0) > 0
          }
          onRejouer={() => ouvrir(revelation.type)}
          onFermer={() => setRevelation(null)}
        />
      )}
    </div>
  )
}
