import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { BOURSE, MISES } from '../config/casino.js'
import { EVENEMENTS } from '../data/index.js'
import { aleatoire, multiplicateurA, pointDeKrach } from '../casino/moteur.js'
import ChoixMise from '../components/ChoixMise.jsx'

const KRACHS = EVENEMENTS.filter((e) => e.type === 'krach')
const formater = (m) => `×${m.toFixed(2)}`

/**
 * Bourse de l'Innovation : le multiplicateur grimpe jusqu'à un krach tiré au hasard
 * dès la mise. Encaissez (cash-out) avant le krach pour gagner mise × multiplicateur.
 */
export default function Bourse() {
  const banque = useBanque()
  const [mise, setMise] = useState(MISES[1])
  const [cibleAuto, setCibleAuto] = useState('')
  const [phase, setPhase] = useState('attente') // attente | enCours | krach | encaisse
  const [multi, setMulti] = useState(1)
  const [resultat, setResultat] = useState(null)
  const [derniersKrachs, setDerniersKrachs] = useState([])
  const [trace, setTrace] = useState([[0, 1]]) // points [ms, multiplicateur] de la courbe
  const [miseJouee, setMiseJouee] = useState(0)
  // Données de la partie en cours, lues par la boucle d'animation (une ref évite les valeurs périmées).
  const partie = useRef(null)
  const banqueRef = useRef(banque)
  useEffect(() => { banqueRef.current = banque })

  useEffect(() => () => cancelAnimationFrame(partie.current?.raf), [])

  function terminer(type, valeur) {
    const p = partie.current
    cancelAnimationFrame(p.raf)
    p.fini = true
    setMulti(valeur)
    setPhase(type)
    setDerniersKrachs((k) => [p.krach, ...k].slice(0, 10))
    if (type === 'encaisse') {
      const gain = Math.round(p.mise * valeur)
      banqueRef.current.crediter(gain, `Bourse : encaissé à ${formater(valeur)}`)
      const secrete = valeur.toFixed(2) === BOURSE.cibleSecrete.toFixed(2) ? banqueRef.current.debloquer('bourse_777') : null
      setResultat({ type, gain, valeur, secrete })
    } else {
      const evt = KRACHS[Math.floor(aleatoire() * KRACHS.length)]
      setResultat({ type, valeur, mise: p.mise, evt })
    }
  }

  function boucle(maintenant) {
    const p = partie.current
    if (p.fini) return
    const m = multiplicateurA(maintenant - p.t0)
    if (p.cible && p.cible <= p.krach && m >= p.cible) return terminer('encaisse', p.cible)
    if (m >= p.krach) return terminer('krach', p.krach)
    p.points.push([maintenant - p.t0, m])
    setTrace([...p.points])
    setMulti(m)
    p.raf = requestAnimationFrame(boucle)
  }

  function lancer() {
    const cible = Number(cibleAuto.replace(',', '.'))
    if (!banque.debiter(mise, "Bourse de l'Innovation : mise")) return
    partie.current = {
      mise,
      krach: pointDeKrach(),
      cible: cible >= 1.01 ? Math.round(cible * 100) / 100 : null,
      t0: performance.now(),
      points: [[0, 1]],
      fini: false,
    }
    setMulti(1)
    setTrace([[0, 1]])
    setMiseJouee(mise)
    setResultat(null)
    setPhase('enCours')
    partie.current.raf = requestAnimationFrame(boucle)
  }

  function encaisser() {
    if (phase !== 'enCours' || partie.current.fini) return
    terminer('encaisse', multi)
  }

  const enCours = phase === 'enCours'

  return (
    <div className="conteneur section jeu">
      <nav className="fil mono" aria-label="Fil d'Ariane">
        <Link to="/salon">Salon</Link> / <span>Bourse de l'Innovation</span>
      </nav>

      <div className="jeu__grille">
        <div className={`verre graphe graphe--${phase}`}>
          <Courbe points={trace} />
          <div className="graphe__valeur mono" aria-live="off">
            {formater(multi)}
            {phase === 'krach' && <small>KRACH</small>}
          </div>
          <p className="graphe__indice mono doux">Indice NOVA-40 · séance en direct</p>
        </div>

        <div className="verre jeu__panneau">
          <p className="surtitre">Salon de la Sérendipité</p>
          <h1 style={{ fontSize: 'var(--fs-2xl)' }}>Bourse de l'Innovation</h1>
          <p className="doux petit">
            Le cours monte… jusqu'au krach. Encaissez avant lui pour gagner votre mise multipliée. Le krach est tiré
            au hasard dès la mise : aucune stratégie ne le prévoit.
          </p>

          <ChoixMise mise={mise} setMise={setMise} disabled={enCours} />

          <label className="champ">
            <span className="doux petit">Encaissement automatique à (facultatif)</span>
            <input
              className="mono"
              inputMode="decimal"
              placeholder="ex. 2.00"
              value={cibleAuto}
              disabled={enCours}
              onChange={(e) => setCibleAuto(e.target.value)}
            />
          </label>

          {enCours ? (
            <button type="button" className="btn btn--or btn--grand" onClick={encaisser}>
              Encaisser · {Math.round(miseJouee * multi)} Éclats
            </button>
          ) : (
            <button type="button" className="btn btn--emeraude" onClick={lancer} disabled={banque.solde < mise}>
              Investir · {mise} Éclats
            </button>
          )}

          <div className="jeu__resultat" role="status">
            {resultat?.type === 'encaisse' && (
              <>
                <p className="gagne">Encaissé à {formater(resultat.valeur)} : +{resultat.gain} Éclats</p>
                {resultat.secrete && (
                  <p className="secret">✦ Trois sept ! La carte {resultat.secrete.numero} « {resultat.secrete.title} » rejoint votre album.</p>
                )}
              </>
            )}
            {resultat?.type === 'krach' && (
              <>
                <p className="perdu">Krach à {formater(resultat.valeur)} : −{resultat.mise} Éclats</p>
                <p className="doux petit">Motif officiel : {resultat.evt.titre} ({resultat.evt.annee}).</p>
              </>
            )}
          </div>

          {derniersKrachs.length > 0 && (
            <ol className="historique" aria-label="Derniers points de krach">
              {derniersKrachs.map((k, i) => (
                <li key={i} className={`mono ${k >= 2 ? 'historique--haut' : 'historique--bas'}`}>{formater(k)}</li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  )
}

/** Courbe du multiplicateur ; l'échelle s'élargit quand le cours monte. */
function Courbe({ points }) {
  const L = 400
  const H = 220
  const [tFin, mFin] = points[points.length - 1]
  const tMax = Math.max(8000, tFin * 1.1)
  const mMax = Math.max(2, mFin * 1.15)
  const x = (t) => (t / tMax) * L
  const y = (m) => H - ((m - 1) / (mMax - 1)) * (H - 10)
  const trace = points.map(([t, m]) => `${x(t).toFixed(1)},${y(m).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${L} ${H}`} className="graphe__svg" aria-hidden="true" preserveAspectRatio="none">
      {[1, 2, 3, 4].map((g) => (
        <line key={g} x1="0" x2={L} y1={(H / 5) * g} y2={(H / 5) * g} className="graphe__grille" />
      ))}
      <polyline points={`0,${H} ${trace} ${x(tFin).toFixed(1)},${H}`} className="graphe__aire" />
      <polyline points={trace} className="graphe__ligne" />
    </svg>
  )
}
