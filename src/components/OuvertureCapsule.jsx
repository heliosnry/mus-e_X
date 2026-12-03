import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { RARETES } from '../config/rarities.js'
import Capsule from './Capsule.jsx'
import CarteRetournee from './CarteRetournee.jsx'
import Explosion from './Explosion.jsx'

// Durées des étapes de l'animation (ms depuis l'ouverture).
const ETAPES = { eclat: 1600, carte: 1900, texte: 3100 }

// Particules et rayons selon la rareté : plus la carte est rare, plus le spectacle est grand.
const SPECTACLE = {
  standard: { couleurs: ['#94A3B8', '#E2E8F0'], nombre: 18, rayons: false },
  lepine: { couleurs: ['#D97706', '#F59E0B', '#FDE68A'], nombre: 34, rayons: true },
  hasard: { couleurs: ['#10B981', '#6EE7B7', '#FCD34D'], nombre: 44, rayons: true },
  holo: { couleurs: ['#38BDF8', '#A855F7', '#F0ABFC', '#10B981', '#F59E0B'], nombre: 64, rayons: true },
  anomalie: { couleurs: ['#F0ABFC', '#38BDF8'], nombre: 50, rayons: true },
}

/**
 * Plein écran d'ouverture d'une capsule :
 * 1. la capsule tremble de plus en plus et son cœur prend la couleur de la rareté ;
 * 2. elle éclate (flash + particules) ;
 * 3. la carte se retourne, puis sa rareté et son nom s'affichent.
 * Un clic sur « Passer » saute directement au résultat.
 */
export default function OuvertureCapsule({ type, carte, nouvelle, exemplaires, peutRejouer, prix, onRejouer, onFermer }) {
  const dialogue = useRef(null)
  const [etape, setEtape] = useState('secousse') // secousse | eclat | carte | texte
  const rarete = RARETES[carte.rarity]
  const spectacle = SPECTACLE[rarete.classe]

  useEffect(() => {
    if (!dialogue.current.open) dialogue.current.showModal()
    const minuteries = Object.entries(ETAPES).map(([nom, ms]) => setTimeout(() => setEtape(nom), ms))
    return () => minuteries.forEach(clearTimeout)
  }, [])

  const apres = (nom) => Object.keys(ETAPES).indexOf(etape) >= Object.keys(ETAPES).indexOf(nom)

  return (
    <dialog
      ref={dialogue}
      className={`ouverture ouverture--${etape} ouverture--${rarete.classe}`}
      style={{ '--rarete': rarete.couleur }}
      onClose={onFermer}
      aria-label="Ouverture de capsule"
    >
      <div className="ouverture__scene">
        {apres('eclat') && <div className="ouverture__flash" aria-hidden="true" />}
        {apres('eclat') && spectacle.rayons && <div className="ouverture__rayons" aria-hidden="true" />}

        {!apres('carte') && (
          <div className="ouverture__capsule">
            <Capsule type={type} showLabel={false} />
          </div>
        )}

        {apres('eclat') && <Explosion couleurs={spectacle.couleurs} nombre={spectacle.nombre} portee={280} />}

        {apres('carte') && (
          <div className="ouverture__carte">
            <CarteRetournee carte={carte} type={type} />
          </div>
        )}
      </div>

      <div className="ouverture__texte" aria-live="polite">
        {apres('texte') ? (
          <>
            <p className="ouverture__rarete mono">{carte.rarity}</p>
            <h2>{carte.title}</h2>
            <p className={nouvelle ? 'or' : 'doux'}>
              {nouvelle ? '✦ Nouvelle carte pour votre album !' : `Doublon : vous en avez maintenant ${exemplaires}.`}
            </p>
            <div className="ouverture__actions">
              {peutRejouer && (
                <button type="button" className="btn btn--or" onClick={onRejouer}>
                  Ouvrir une autre{prix ? ` · ${prix} Éclats` : ''}
                </button>
              )}
              <Link to="/album" className="btn btn--cyan" onClick={onFermer}>Voir l'album</Link>
              <button type="button" className="btn btn--fantome" onClick={() => dialogue.current.close()}>
                Fermer
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="btn btn--fantome ouverture__passer" onClick={() => setEtape('texte')}>
            Passer l'animation
          </button>
        )}
      </div>
    </dialog>
  )
}
