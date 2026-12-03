import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { MISES } from '../config/casino.js'
import { INVENTIONS } from '../data/index.js'
import { MINES, multiplicateurMines, placerDefauts, probaSure } from '../casino/mines.js'
import { jouer } from '../son/sons.js'
import ChoixMise from '../components/ChoixMise.jsx'

const SYMBOLES = { 'Santé & Vivant': '✚', 'Numérique & IA': '◆', 'Énergie & Climat': 'ϟ', 'Espace & Matériaux': '✦' }
const fmt = (m) => `×${m.toFixed(2)}`

/**
 * Mines des brevets (jeu « Mines » des casinos en ligne) : retournez des brevets sûrs pour faire
 * monter le multiplicateur, encaissez avant de tomber sur un défaut de fabrication.
 */
export default function Mines() {
  const banque = useBanque()
  const [mise, setMise] = useState(MISES[1])
  const [nbDefauts, setNbDefauts] = useState(MINES.choixDefauts[0])
  const [partie, setPartie] = useState(null) // { defauts:Set, retournees:Set, mise, d, fin:null|'encaisse'|'explose' }

  const enCours = partie && !partie.fin
  const k = partie?.retournees.size ?? 0
  const multi = partie ? multiplicateurMines(k, partie.d) : 1
  const suivant = partie ? multiplicateurMines(k + 1, partie.d) : multiplicateurMines(1, nbDefauts)
  const risque = partie ? 1 - probaSure(k + 1, partie.d) / probaSure(k, partie.d) : nbDefauts / MINES.cases

  function commencer() {
    if (!banque.debiter(mise, 'Mines : mise')) return
    setPartie({ defauts: placerDefauts(nbDefauts), retournees: new Set(), mise, d: nbDefauts, fin: null })
  }

  function retourner(i) {
    if (!enCours || partie.retournees.has(i)) return
    if (partie.defauts.has(i)) {
      jouer('krach')
      banque.noter('partie:mines')
      setPartie({ ...partie, fin: 'explose', fatale: i })
      return
    }
    jouer('carte')
    const retournees = new Set(partie.retournees).add(i)
    // Tous les brevets sûrs retournés : encaissement automatique.
    if (retournees.size === MINES.cases - partie.d) return encaisser({ ...partie, retournees })
    setPartie({ ...partie, retournees })
  }

  function encaisser(p = partie) {
    if (!p || p.fin || p.retournees.size === 0) return
    const valeur = multiplicateurMines(p.retournees.size, p.d)
    banque.crediter(Math.round(p.mise * valeur), `Mines : encaissé à ${fmt(valeur)}`)
    banque.noter('partie:mines', 'victoire:mines', ...(p.retournees.size >= 5 ? ['mines:5'] : []))
    setPartie({ ...p, fin: 'encaisse', valeur })
  }

  return (
    <div className="conteneur section jeu-table">
      <nav className="fil" aria-label="Fil d'Ariane">
        <Link to="/salon">Salon</Link> / <span>Mines des brevets</span>
      </nav>
      <header className="jeu-table__entete">
        <span className="badge badge--hot">Hot</span> <span className="badge badge--nouveau">Nouveau</span>
        <h1>
          Mines des <em>brevets</em>
        </h1>
        <p className="doux">Retournez des brevets sûrs pour faire grimper le multiplicateur. Un défaut de fabrication, et tout est perdu.</p>
      </header>

      <div className="mines">
        <div className="mines__grille" role="grid" aria-label="Grille de brevets">
          {Array.from({ length: MINES.cases }, (_, i) => {
            const inv = INVENTIONS[i % INVENTIONS.length]
            const devoile = partie && (partie.retournees.has(i) || partie.fin)
            const defaut = partie?.defauts.has(i)
            const classe = !devoile ? '' : defaut ? (partie.fatale === i ? ' mines__case--fatale' : ' mines__case--defaut') : partie.retournees.has(i) ? ' mines__case--sure' : ' mines__case--eteinte'
            return (
              <button
                key={i}
                type="button"
                className={`mines__case${classe}`}
                onClick={() => retourner(i)}
                disabled={!enCours || partie.retournees.has(i)}
                aria-label={devoile ? (defaut ? 'Défaut de fabrication' : `Brevet sûr : ${inv.title}`) : `Brevet ${i + 1}, face cachée`}
              >
                {devoile ? (defaut ? '✖' : SYMBOLES[inv.domain]) : ''}
              </button>
            )
          })}
        </div>

        <aside className="verre table__panneau">
          {enCours ? (
            <>
              <p className="surtitre">Partie en cours · {partie.d} défauts</p>
              <p className="mines__multi">{fmt(multi)}</p>
              <p className="doux petit">
                Prochain brevet : {fmt(suivant)} · risque de défaut {Math.round(risque * 100)} %
              </p>
              <button type="button" className="btn btn--vip btn--grand" onClick={() => encaisser()} disabled={k === 0}>
                Encaisser · {Math.round(partie.mise * multi)} Éclats
              </button>
            </>
          ) : (
            <>
              <ChoixMise mise={mise} setMise={setMise} />
              <fieldset className="mises">
                <legend className="doux petit">Défauts cachés</legend>
                {MINES.choixDefauts.map((d) => (
                  <button key={d} type="button" className={`jeton-mise${d === nbDefauts ? ' jeton-mise--actif' : ''}`} onClick={() => setNbDefauts(d)} aria-pressed={d === nbDefauts}>
                    {d}
                  </button>
                ))}
              </fieldset>
              <p className="doux petit">Premier brevet sûr : {fmt(multiplicateurMines(1, nbDefauts))}. Plus il y a de défauts, plus ça monte vite.</p>
              <button type="button" className="btn btn--plein btn--grand" onClick={commencer} disabled={banque.solde < mise}>
                {partie ? 'Nouvelle grille' : 'Commencer'} · {mise} Éclats
              </button>
            </>
          )}
          <div className="jeu__resultat" role="status">
            {partie?.fin === 'encaisse' && <p className="gagne">Encaissé à {fmt(partie.valeur)} : +{Math.round(partie.mise * partie.valeur) - partie.mise} Éclats</p>}
            {partie?.fin === 'explose' && <p className="perdu">Défaut de fabrication ! −{partie.mise} Éclats</p>}
          </div>
          <details className="regles-jeu">
            <summary>Comment sont calculés les gains ?</summary>
            <p className="doux petit">
              Le multiplicateur vaut 0,97 divisé par la probabilité d'avoir retourné autant de brevets sûrs d'affilée.
              Quelle que soit votre stratégie, vous récupérez donc en moyenne 97 % de votre mise : le jeu est juste,
              la maison garde 3 %.
            </p>
          </details>
        </aside>
      </div>
    </div>
  )
}
