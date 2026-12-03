import { Link } from 'react-router-dom'
import { ROULETTE } from '../config/casino.js'
import BonusQuotidien from '../components/BonusQuotidien.jsx'

/** Entrée du Salon de la Sérendipité : choix du jeu. */
export default function Salon() {
  return (
    <div className="conteneur section">
      <header className="entete-page">
        <div>
          <p className="surtitre">Casino du musée</p>
          <h1 style={{ fontSize: 'var(--fs-2xl)' }}>Salon de la Sérendipité</h1>
          <p className="doux">
            Misez vos Éclats de Mémoire. Les jeux sont réglés pour que la maison garde un léger avantage :
            jouez pour le plaisir… et pour les cartes secrètes.
          </p>
        </div>
        <BonusQuotidien />
      </header>

      <div className="jeux">
        <Link to="/salon/roulette" className="verre jeu-tuile jeu-tuile--roulette">
          <span className="jeu-tuile__icone" aria-hidden="true">◎</span>
          <h2>Roulette Temporelle</h2>
          <p className="doux">
            {ROULETTE.cases.length} cases, de 2006 à 2046. Pariez sur une époque, sur la case Sérendipité ★ (qui offre
            une Capsule Sérendipité) ou sur le Sceau Lépine. Gare à l'Amnésie.
          </p>
        </Link>
        <Link to="/salon/bourse" className="verre jeu-tuile jeu-tuile--bourse">
          <span className="jeu-tuile__icone" aria-hidden="true">↗</span>
          <h2>Bourse de l'Innovation</h2>
          <p className="doux">
            Le cours monte, descend, remonte… jusqu'au krach. Encaissez au bon moment pour multiplier votre mise.
          </p>
        </Link>
        <Link to="/salon/machine" className="verre jeu-tuile jeu-tuile--machine">
          <span className="jeu-tuile__icone" aria-hidden="true">⌛</span>
          <h2>Machine à sous</h2>
          <p className="doux">
            Trois rouleaux, six symboles d'inventions. Deux sabliers ⌛ ouvrent une faille temporelle…
          </p>
        </Link>
      </div>
      <p className="doux petit salon__rumeur">
        On raconte aussi qu'un coffre du Concours Lépine dort quelque part dans le musée, et qu'il suffit de frapper
        avec insistance au bon endroit.
      </p>
    </div>
  )
}
