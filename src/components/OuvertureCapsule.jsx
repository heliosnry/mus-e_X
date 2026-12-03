import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { RARETES } from '../config/rarities.js'
import Capsule from './Capsule.jsx'
import CarteRetournee from './CarteRetournee.jsx'
import { jouer } from '../son/sons.js'

// Durées des étapes (ms depuis l'ouverture). Tout est lent et sans rebond (charte « Galerie & Maison »).
const ETAPES = { ouverture: 1200, carte: 2000, texte: 3000 }

// Les cartes rares reçoivent un cadre de vitrine qui se dessine autour d'elles.
const RARES = new Set(['lepine', 'hasard', 'holo', 'anomalie'])

/**
 * Plein écran d'ouverture d'une capsule, mis en scène comme le dévoilement d'une pièce de collection :
 * 1. la capsule monte lentement au centre de la vitrine ;
 * 2. son bouchon se soulève et un filet de laiton se dessine ;
 * 3. la carte apparaît et se retourne, puis son cartel (rareté, titre) s'affiche.
 * « Passer » saute directement au résultat.
 */
export default function OuvertureCapsule({ type, carte, nouvelle, exemplaires, peutRejouer, prix, onRejouer, onFermer }) {
  const dialogue = useRef(null)
  const [etape, setEtape] = useState('presentation') // presentation | ouverture | carte | texte
  const rarete = RARETES[carte.rarity]

  useEffect(() => {
    if (!dialogue.current.open) dialogue.current.showModal()
    jouer('capsule')
    const minuteries = Object.entries(ETAPES).map(([nom, ms]) => setTimeout(() => setEtape(nom), ms))
    return () => minuteries.forEach(clearTimeout)
  }, [])

  const ordre = ['presentation', ...Object.keys(ETAPES)]
  const apres = (nom) => ordre.indexOf(etape) >= ordre.indexOf(nom)

  return (
    <dialog
      ref={dialogue}
      className={`ouverture ouverture--${etape} ouverture--${rarete.classe}`}
      onClose={onFermer}
      aria-label="Ouverture de capsule"
    >
      <p className="surtitre ouverture__surtitre">Dévoilement</p>

      <div className="ouverture__scene">
        {!apres('carte') && (
          <div className="ouverture__capsule">
            <Capsule type={type} showLabel={false} />
            <span className="ouverture__filet" aria-hidden="true" />
          </div>
        )}

        {apres('carte') && (
          <div className="ouverture__carte">
            {RARES.has(rarete.classe) && (
              <svg className="ouverture__cadre" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
                <rect x="0.5" y="0.5" width="99" height="139" pathLength="1" />
              </svg>
            )}
            <CarteRetournee carte={carte} type={type} />
          </div>
        )}
      </div>

      <div className="ouverture__texte" aria-live="polite">
        {apres('texte') ? (
          <>
            <div className="cartel ouverture__cartel">
              <span className="cartel__titre">{carte.title}</span>
              <span className="cartel__meta">{carte.rarity} · {carte.numero}</span>
            </div>
            <p className={nouvelle ? 'or' : 'doux'}>
              {nouvelle ? 'Nouvelle pièce pour votre album.' : `Doublon : vous en possédez maintenant ${exemplaires}.`}
            </p>
            <div className="ouverture__actions">
              {peutRejouer && (
                <button type="button" className="btn btn--plein" onClick={onRejouer}>
                  Ouvrir une autre{prix ? ` · ${prix} Éclats` : ''}
                </button>
              )}
              <Link to="/album" className="btn btn--lien" onClick={onFermer}>Voir l'album</Link>
              <button type="button" className="btn btn--lien" onClick={() => dialogue.current.close()}>
                Fermer
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="btn btn--lien ouverture__passer" onClick={() => setEtape('texte')}>
            Passer
          </button>
        )}
      </div>
    </dialog>
  )
}
