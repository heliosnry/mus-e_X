import { Link } from 'react-router-dom'
import { ROULETTE } from '../config/casino.js'
import BonusQuotidien from '../components/BonusQuotidien.jsx'
import Missions from '../components/Missions.jsx'

// Cartes de jeu au format vertical 3:4, avec badges (codes iGaming).
const JEUX = [
  {
    to: '/salon/brevets',
    titre: 'Bataille de Brevets',
    texte: 'Poker à 3 cartes contre Chronos. Il commente sa main… et bluffe parfois.',
    visuel: 'carte',
    badges: [['live', 'Live'], ['nouveau', 'Nouveau']],
  },
  {
    to: '/salon/gigawatts',
    titre: '21 Gigawatts',
    texte: 'Approchez 21 GW sans faire surchauffer votre prototype.',
    visuel: 'carte',
    badges: [['live', 'Live'], ['nouveau', 'Nouveau']],
  },
  {
    to: '/salon/mines',
    titre: 'Mines des brevets',
    texte: 'Retournez des brevets sûrs, encaissez avant le défaut de fabrication.',
    visuel: '✖',
    badges: [['hot', 'Hot'], ['nouveau', 'Nouveau']],
  },
  {
    to: '/salon/roulette',
    titre: 'Roulette Temporelle',
    texte: `${ROULETTE.cases.length} cases de 2006 à 2046, une case Sérendipité et une case Amnésie.`,
    visuel: '◎',
    badges: [['vip', 'Capsule offerte']],
  },
  {
    to: '/salon/bourse',
    titre: "Bourse de l'Innovation",
    texte: 'Le cours monte, descend… jusqu’au krach. Encaissez au bon moment.',
    visuel: '↗',
    badges: [['hot', 'Hot']],
  },
  {
    to: '/salon/machine',
    titre: 'Machine à sous',
    texte: '5 rouleaux, 10 lignes, joker, tours gratuits… et un jackpot qui grimpe à chaque mise.',
    visuel: '⧗',
    badges: [['vip', 'Jackpot progressif'], ['nouveau', 'Nouveau']],
  },
]

/** Entrée du Salon de la Sérendipité : la galerie des jeux. */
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
            Misez vos Éclats de Mémoire contre Chronos. Les jeux sont réglés pour que la maison garde un léger
            avantage : jouez pour le plaisir… et pour les cartes secrètes.
          </p>
        </div>
        <BonusQuotidien />
      </header>

      <ul className="jeux">
        {JEUX.map((j) => (
          <li key={j.to}>
            <Link to={j.to} className="jeu-carte">
              <span className="jeu-carte__badges">
                {j.badges.map(([type, texte]) => (
                  <span key={texte} className={`badge badge--${type}`}>{texte}</span>
                ))}
              </span>
              <span className="jeu-carte__visuel" aria-hidden="true">
                {j.visuel === 'carte' ? (
                  <>
                    <img src="/jeux/chronos-croupier.webp" alt="" className="jeu-carte__croupier" />
                    <img src="/jeux/dos-carte.webp" alt="" className="jeu-carte__dos" />
                  </>
                ) : (
                  <span className="jeu-carte__glyphe">{j.visuel}</span>
                )}
              </span>
              <span className="jeu-carte__corps">
                <span className="jeu-carte__titre">{j.titre}</span>
                <span className="jeu-carte__texte">{j.texte}</span>
                <span className="jeu-carte__action">Jouer →</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="verre salon__missions" aria-labelledby="t-missions-salon">
        <h2 id="t-missions-salon">Missions du jour</h2>
        <Missions compact />
      </section>

      <p className="jeu-responsable-bandeau">
        Jeu sans argent réel · les jeux sont réglés pour que la maison gagne à long terme ·{' '}
        <Link to="/coulisses">voir les vraies probabilités</Link>
      </p>

      <p className="doux petit salon__rumeur">
        On raconte aussi qu'un coffre du Concours Lépine dort quelque part dans le musée, et qu'il suffit de frapper
        avec insistance au bon endroit.
      </p>
    </div>
  )
}
