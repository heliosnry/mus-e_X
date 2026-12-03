import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { FUSION } from '../config/progression.js'
import { RARETES } from '../config/rarities.js'
import CarteRetournee from '../components/CarteRetournee.jsx'

/** Atelier du Concours Lépine : 3 doublons d'une rareté → 1 carte de la rareté suivante. */
export default function Atelier() {
  const banque = useBanque()
  const [resultat, setResultat] = useState(null)

  function fusionner(rarete) {
    const carte = banque.fusionner(rarete)
    if (!carte) return
    banque.noter('fusion')
    setResultat({ carte, nouvelle: !banque.possede(carte.id), cle: Date.now() })
  }

  return (
    <div className="conteneur section atelier">
      <header className="entete-page">
        <div>
          <p className="surtitre">Collection · Fusion</p>
          <h1>
            Atelier du <em>Concours Lépine</em>
          </h1>
          <p className="doux">
            Trois doublons d'une même rareté, assemblés à l'établi, donnent naissance à une invention de la rareté
            supérieure. Vos cartes ne sont jamais perdues : seuls les exemplaires en trop sont utilisés.
          </p>
        </div>
        <Link to="/album" className="btn btn--lien">Voir l'album</Link>
      </header>

      <ul className="etablis">
        {Object.entries(FUSION.suivante).map(([rarete, cible]) => {
          const dispo = banque.doublonsParRarete[rarete]?.length ?? 0
          return (
            <li key={rarete} className="verre etabli">
              <div className="etabli__recette">
                <span className="etabli__rarete" style={{ color: RARETES[rarete].couleur }}>{FUSION.cout} × {rarete}</span>
                <span className="etabli__fleche" aria-hidden="true">→</span>
                <span className="etabli__rarete" style={{ color: RARETES[cible].couleur }}>1 × {cible}</span>
              </div>
              <div className="jauge-gw">
                <span className="jauge-gw__valeur mono">{Math.min(dispo, FUSION.cout)} / {FUSION.cout} doublons</span>
                <span className="jauge-gw__piste">
                  <span className="jauge-gw__barre" style={{ width: `${Math.min(100, (dispo / FUSION.cout) * 100)}%` }} />
                </span>
              </div>
              <button type="button" className="btn btn--plein" onClick={() => fusionner(rarete)} disabled={dispo < FUSION.cout}>
                Fusionner
              </button>
              <p className="doux petit">{dispo} doublon{dispo > 1 ? 's' : ''} {rarete} disponible{dispo > 1 ? 's' : ''}</p>
            </li>
          )
        })}
      </ul>

      {resultat && (
        <section className="verre atelier__resultat" aria-live="polite">
          <CarteRetournee key={resultat.cle} carte={resultat.carte} type="serendipite" />
          <div>
            <p className="surtitre">Fusion réussie</p>
            <h2>{resultat.carte.title}</h2>
            <p className={resultat.nouvelle ? 'or' : 'doux'}>
              {resultat.nouvelle ? 'Nouvelle carte pour votre album !' : 'Un exemplaire de plus pour votre collection.'}
            </p>
          </div>
        </section>
      )}
    </div>
  )
}
