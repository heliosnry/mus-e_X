import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BOURSE, BREVETS, GIGAWATTS, MACHINE, ROULETTE } from '../config/casino.js'
import { INVENTIONS } from '../data/index.js'
import { MINES, probaSure } from '../casino/mines.js'
import {
  courbeRoulette, simBourse, simBrevets, simGigawatts, simMachine, simMines, simRoulette,
} from '../casino/simulations.js'

const N = 20000
const pct = (x) => `${(x * 100).toFixed(1)} %`

// Ce que dit le calcul ou la configuration, pour comparer avec la simulation.
const JEUX = [
  { id: 'roulette', nom: 'Roulette Temporelle (pari Archives)', theorie: (6 / ROULETTE.cases.length) * ROULETTE.paris.archives.gain, sim: () => simRoulette(N), note: `6 cases gagnantes sur ${ROULETTE.cases.length}, payées ×${ROULETTE.paris.archives.gain}.` },
  { id: 'bourse', nom: "Bourse de l'Innovation (encaisse à ×1,5)", theorie: null, sim: () => simBourse(N), note: `Krach possible à chaque pas : ${(BOURSE.pKrach * 100).toFixed(1)} % de risque toutes les ${BOURSE.pasMs / 1000} s.` },
  { id: 'machine', nom: 'Machine à sous 5×3', theorie: null, sim: () => simMachine(N / 2), note: `10 lignes ; 7-7-7 dans environ 1,5 % des tirages ; jackpot alimenté par ${MACHINE.jackpot.part * 100} % des mises (non compté ici).` },
  { id: 'brevets', nom: 'Bataille de Brevets', theorie: null, sim: () => simBrevets(N / 2, INVENTIONS), note: `Abattage gagné ×${BREVETS.gainAbattage} ; Chronos bluffe ${BREVETS.bluff * 100} % du temps avec une main faible.` },
  { id: 'gigawatts', nom: '21 Gigawatts (stratégie de base)', theorie: null, sim: () => simGigawatts(N / 2), note: `Chronos tire jusqu'à ${GIGAWATTS.chronosSeStabiliseA} GW ; 21 naturel payé ×${GIGAWATTS.gainNaturel}.` },
  { id: 'mines', nom: 'Mines (3 défauts, 3 brevets)', theorie: 1 - MINES.avantage, sim: () => simMines(N), note: `Multiplicateur = 0,97 / P(k brevets sûrs). Ex. : P(3 sûrs avec 3 défauts) = ${pct(probaSure(3, 3))}.` },
]

/**
 * Les coulisses du hasard : les vraies probabilités de chaque jeu, vérifiées par simulation
 * dans le navigateur, et une démonstration de la loi des grands nombres.
 */
export default function Coulisses() {
  const [resultats, setResultats] = useState({})
  const [courbe, setCourbe] = useState(null)

  function simuler() {
    const r = {}
    for (const j of JEUX) r[j.id] = j.sim()
    setResultats(r)
    setCourbe(courbeRoulette(3000))
  }

  return (
    <div className="conteneur section coulisses">
      <header className="entete-page">
        <div>
          <p className="surtitre">Probabilités · Transparence</p>
          <h1>
            Les coulisses du <em>hasard</em>
          </h1>
          <p className="doux">
            Chaque jeu du salon est réglé pour rendre un peu moins que ce qu'il reçoit : c'est l'avantage de la maison.
            Voici les vrais chiffres, vérifiés en jouant des milliers de parties virtuelles sous vos yeux.
          </p>
        </div>
        <button type="button" className="btn btn--plein btn--grand" onClick={simuler}>
          Lancer {N.toLocaleString('fr-FR')} parties par jeu
        </button>
      </header>

      <table className="stats coulisses__table">
        <thead>
          <tr><th>Jeu</th><th>Calcul</th><th>Simulation</th><th>Ce qui compte</th></tr>
        </thead>
        <tbody>
          {JEUX.map((j) => (
            <tr key={j.id}>
              <td><strong>{j.nom}</strong></td>
              <td className="mono">{j.theorie ? pct(j.theorie) : '—'}</td>
              <td className="mono or">{resultats[j.id] ? pct(resultats[j.id]) : '…'}</td>
              <td className="doux petit">{j.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="doux petit">
        Le « taux de redistribution » est la part des mises rendue en moyenne. Au-dessous de 100 %, la maison gagne à
        long terme, quelle que soit la stratégie. Les résultats varient légèrement à chaque simulation : c'est le hasard.
      </p>

      <section className="verre coulisses__lgn" aria-labelledby="t-lgn">
        <h2 id="t-lgn">La loi des grands nombres</h2>
        <p className="doux">
          Sur quelques parties, tout peut arriver : on peut gagner gros. Mais plus on joue, plus le résultat se
          rapproche de la moyenne théorique. Ci-dessous, 3 000 parties de roulette (pari Archives) : la courbe finit
          toujours par se coller aux {pct((6 / ROULETTE.cases.length) * ROULETTE.paris.archives.gain)}.
        </p>
        {courbe ? <Courbe points={courbe} cible={(6 / ROULETTE.cases.length) * ROULETTE.paris.archives.gain} /> : <p className="doux">Lancez la simulation pour voir la courbe.</p>}
      </section>

      <aside className="verre jeu-responsable">
        <h2>Jouer responsable</h2>
        <p>
          Le Salon de la Sérendipité n'utilise aucun argent réel : les Éclats de Mémoire n'ont aucune valeur hors du
          musée. Dans la vraie vie, les jeux d'argent sont conçus exactement comme ceux-ci : sur la durée, la maison
          gagne toujours. Si le jeu cesse d'être un plaisir, en France : Joueurs Info Service, 09 74 75 13 13 (appel non
          surtaxé).
        </p>
        <Link to="/salon" className="btn btn--lien">Retour au salon</Link>
      </aside>
    </div>
  )
}

function Courbe({ points, cible }) {
  const L = 600
  const H = 220
  const nMax = points.at(-1)[0]
  const yMin = 0
  const yMax = 2
  const x = (n) => (n / nMax) * L
  const y = (v) => H - ((Math.min(yMax, v) - yMin) / (yMax - yMin)) * H
  return (
    <svg viewBox={`0 0 ${L} ${H}`} className="graphe__svg coulisses__courbe" aria-label="Taux de redistribution au fil des parties">
      <line x1="0" x2={L} y1={y(1)} y2={y(1)} className="graphe__reference" />
      <line x1="0" x2={L} y1={y(cible)} y2={y(cible)} className="coulisses__cible" />
      <polyline points={points.map(([n, v]) => `${x(n).toFixed(1)},${y(v).toFixed(1)}`).join(' ')} className="graphe__ligne" />
      <text x={L - 4} y={y(1) - 6} textAnchor="end" className="coulisses__legende">100 % (jeu équitable)</text>
      <text x={L - 4} y={y(cible) + 16} textAnchor="end" className="coulisses__legende coulisses__legende--or">{(cible * 100).toFixed(0)} % (théorie)</text>
    </svg>
  )
}
