import { Link } from 'react-router-dom'
import Capsule from '../components/Capsule.jsx'
import Index from '../components/Index.jsx'

const ESPACES = [
  { to: '/salon', titre: 'Le Salon de la Sérendipité', texte: 'Roulette Temporelle, Bourse de l’Innovation et machine à sous : multipliez vos Éclats de Mémoire.' },
  { to: '/boutique', titre: 'La Boutique des Capsules', texte: 'Capsules Archives et Horizon : chacune renferme une invention à collectionner.' },
  { to: '/album', titre: 'L’Album d’Archiviste', texte: 'Vingt inventions de 2006 à 2046, et cinq anomalies qui ne se montrent qu’aux plus curieux.' },
  { to: '/musee', titre: 'Le Musée', texte: 'Les salles d’exposition ouvriront prochainement.' },
]

export default function Accueil() {
  return (
    <>
      <section className="conteneur hero">
        <div className="hero__texte">
          <p className="surtitre">Musée des Réussites de l'Humanité · 2006 — 2046</p>
          <h1>
            Le Salon de la <em>Sérendipité</em>
          </h1>
          <p className="hero__chapo">
            Quarante ans d'inventions, du premier smartphone tactile à la fusion maîtrisée. Gagnez des Éclats de
            Mémoire, tentez votre chance au salon et composez l'Album d'Archiviste.
          </p>
          <div className="hero__actions">
            <Link to="/salon" className="btn btn--plein">Entrer au salon</Link>
            <Link to="/boutique" className="btn btn--lien">Ouvrir une capsule</Link>
          </div>
        </div>
        <div className="hero__visuel">
          <div className="vitrine">
            <Capsule type="archives" showLabel={false} />
          </div>
          <div className="cartel">
            <span className="cartel__titre">Capsule Archives</span>
            <span className="cartel__meta">Pièce n° 01 — 2006–2026</span>
          </div>
        </div>
      </section>

      <section className="conteneur section section--pierre" aria-labelledby="t-espaces">
        <p className="surtitre">Au programme</p>
        <h2 id="t-espaces">Les espaces</h2>
        <Index elements={ESPACES} />
      </section>
    </>
  )
}
