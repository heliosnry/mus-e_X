import { ROULETTE } from '../config/casino.js'
import BonusQuotidien from '../components/BonusQuotidien.jsx'
import Index from '../components/Index.jsx'

const JEUX = [
  {
    to: '/salon/roulette',
    titre: 'Roulette Temporelle',
    texte: `${ROULETTE.cases.length} cases, de 2006 à 2046. Pariez sur une époque, sur la case Sérendipité ou sur le Sceau Lépine. Gare à l'Amnésie.`,
  },
  {
    to: '/salon/bourse',
    titre: "Bourse de l'Innovation",
    texte: 'Le cours monte, descend, remonte… jusqu’au krach. Encaissez au bon moment pour multiplier votre mise.',
  },
  {
    to: '/salon/machine',
    titre: 'Machine à sous',
    texte: 'Trois rouleaux, six symboles d’inventions. Deux sabliers ⧗ ouvrent une faille temporelle…',
  },
]

/** Entrée du Salon de la Sérendipité : l'index des jeux. */
export default function Salon() {
  return (
    <div className="conteneur section">
      <header className="entete-page">
        <div>
          <p className="surtitre">Casino du musée</p>
          <h1>
            Le Salon de la <em>Sérendipité</em>
          </h1>
          <p className="doux">
            Misez vos Éclats de Mémoire. Les jeux sont réglés pour que la maison garde un léger avantage :
            jouez pour le plaisir… et pour les cartes secrètes.
          </p>
        </div>
        <BonusQuotidien />
      </header>

      <Index elements={JEUX} />

      <p className="doux petit salon__rumeur">
        On raconte aussi qu'un coffre du Concours Lépine dort quelque part dans le musée, et qu'il suffit de frapper
        avec insistance au bon endroit.
      </p>
    </div>
  )
}
