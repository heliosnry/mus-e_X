import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { BOURSE, MISES } from '../config/casino.js'
import { EVENEMENTS } from '../data/index.js'
import { aleatoire, pasBourse } from '../casino/moteur.js'
import ChoixMise from '../components/ChoixMise.jsx'
import Explosion from '../components/Explosion.jsx'

const KRACHS = EVENEMENTS.filter((e) => e.type === 'krach')
const ENVOLS = EVENEMENTS.filter((e) => e.type === 'envol')
const formater = (m) => `×${m.toFixed(2)}`
const auHasard = (liste) => liste[Math.floor(aleatoire() * liste.length)]

/**
 * Bourse de l'Innovation : le cours de votre investissement monte et descend au hasard,
 * avec une tendance à la hausse… et un krach qui peut tomber à chaque instant.
 * Encaissez quand vous voulez : vous recevez mise × cours.
 */
export default function Bourse() {
  const banque = useBanque()
  const [mise, setMise] = useState(MISES[1])
  const [cibleAuto, setCibleAuto] = useState('')
  const [phase, setPhase] = useState('attente') // attente | enCours | krach | encaisse
  const [cours, setCours] = useState(1)
  const [variation, setVariation] = useState(0) // dernière variation, pour le clignotement vert/rouge
  const [trace, setTrace] = useState([1]) // un point par pas de cotation
  const [miseJouee, setMiseJouee] = useState(0)
  const [depeche, setDepeche] = useState(null) // { texte, type, cle }
  const [resultat, setResultat] = useState(null)
  const [derniers, setDerniers] = useState([]) // dernières parties : { valeur, krach }

  // La partie en cours vit dans une ref : la minuterie la lit sans valeur périmée.
  const partie = useRef(null)
  const banqueRef = useRef(banque)
  useEffect(() => {
    banqueRef.current = banque
  })
  useEffect(() => () => clearInterval(partie.current?.minuterie), [])

  function terminer(type, valeur) {
    const p = partie.current
    clearInterval(p.minuterie)
    p.fini = true
    setPhase(type)
    setDerniers((d) => [{ valeur, krach: type === 'krach' }, ...d].slice(0, 10))
    if (type === 'encaisse') {
      const gain = Math.round(p.mise * valeur)
      banqueRef.current.crediter(gain, `Bourse : encaissé à ${formater(valeur)}`)
      const secrete = valeur.toFixed(2) === BOURSE.cibleSecrete.toFixed(2) ? banqueRef.current.debloquer('bourse_cygne_noir') : null
      setResultat({ type, gain, valeur, mise: p.mise, secrete, cle: Date.now() })
    } else {
      setCours(0)
      setTrace((t) => [...t, 0])
      setResultat({ type, valeur: p.cours, mise: p.mise, evt: auHasard(KRACHS), cle: Date.now() })
    }
  }

  function coter() {
    const p = partie.current
    if (p.fini) return
    const r = pasBourse(p.cours)
    if (r.krach) return terminer('krach')
    const ancien = p.cours
    p.cours = r.cours
    setCours(r.cours)
    setVariation(r.cours - ancien)
    setTrace((t) => [...t, r.cours].slice(-160))

    // Dépêches : une forte hausse ou une forte baisse fait la une.
    const ecart = r.cours / ancien - 1
    if (ecart > 0.1) setDepeche({ texte: `Envolée : ${auHasard(ENVOLS).titre}`, type: 'hausse', cle: Date.now() })
    else if (ecart < -0.09) setDepeche({ texte: 'Vent de panique sur les marchés…', type: 'baisse', cle: Date.now() })

    if (p.cible && r.cours >= p.cible) terminer('encaisse', p.cible)
  }

  function lancer() {
    const cible = Number(cibleAuto.replace(',', '.'))
    if (!banque.debiter(mise, "Bourse de l'Innovation : mise")) return
    partie.current = { mise, cours: 1, cible: cible > 1 ? Math.round(cible * 100) / 100 : null, fini: false }
    setCours(1)
    setVariation(0)
    setTrace([1])
    setMiseJouee(mise)
    setResultat(null)
    setDepeche({ texte: 'Ouverture de la séance', type: 'neutre', cle: Date.now() })
    setPhase('enCours')
    partie.current.minuterie = setInterval(coter, BOURSE.pasMs)
  }

  function encaisser() {
    if (phase === 'enCours' && !partie.current.fini) terminer('encaisse', partie.current.cours)
  }

  const enCours = phase === 'enCours'
  const tendance = cours >= 1 ? 'hausse' : 'baisse'

  return (
    <div className="conteneur section jeu">
      <nav className="fil mono" aria-label="Fil d'Ariane">
        <Link to="/salon">Salon</Link> / <span>Bourse de l'Innovation</span>
      </nav>

      <div className="jeu__grille">
        <div className={`verre graphe graphe--${phase} graphe--${tendance}`} key={phase === 'krach' ? resultat?.cle : 'graphe'}>
          <Courbe points={trace} />
          <div className="graphe__valeur mono">
            <span key={trace.length} className={`graphe__chiffre ${variation >= 0 ? 'flash-hausse' : 'flash-baisse'}`}>
              {phase === 'krach' ? 'KRACH' : formater(cours)}
            </span>
            {enCours && (
              <small className={tendance}>
                {variation >= 0 ? '▲' : '▼'} {Math.round(miseJouee * cours)} Éclats
              </small>
            )}
          </div>
          {depeche && (
            <p key={depeche.cle} className={`depeche depeche--${depeche.type} mono`}>
              {depeche.texte}
            </p>
          )}
          <p className="graphe__indice mono doux">Indice NOVA-40 · séance en direct</p>
          {resultat?.type === 'encaisse' && resultat.valeur > 1 && (
            <Explosion key={resultat.cle} couleurs={['#10B981', '#F59E0B', '#FCD34D']} nombre={34} portee={200} />
          )}
        </div>

        <div className="verre jeu__panneau">
          <p className="surtitre">Salon de la Sérendipité</p>
          <h1 style={{ fontSize: 'var(--fs-2xl)' }}>Bourse de l'Innovation</h1>
          <p className="doux petit">
            Le cours monte et descend au hasard, avec une tendance à la hausse… mais un krach peut tomber à chaque
            instant et tout effacer. Encaissez quand vous voulez : vous recevez votre mise × le cours.
          </p>

          <ChoixMise mise={mise} setMise={setMise} disabled={enCours} />

          <label className="champ">
            <span className="doux petit">Encaissement automatique dès que le cours atteint (facultatif)</span>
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
            <button type="button" className="btn btn--or btn--grand btn--pulse" onClick={encaisser}>
              Encaisser · {Math.round(miseJouee * cours)} Éclats
            </button>
          ) : (
            <button type="button" className="btn btn--emeraude" onClick={lancer} disabled={banque.solde < mise}>
              Investir · {mise} Éclats
            </button>
          )}

          <div className="jeu__resultat" role="status">
            {resultat?.type === 'encaisse' && (
              <>
                <p className={resultat.gain >= resultat.mise ? 'gagne' : 'perdu'}>
                  Encaissé à {formater(resultat.valeur)} : {resultat.gain} Éclats récupérés
                  {resultat.gain >= resultat.mise ? ` (+${resultat.gain - resultat.mise})` : ` (−${resultat.mise - resultat.gain})`}
                </p>
                {resultat.secrete && (
                  <p className="secret">✦ Trois sept ! La carte {resultat.secrete.numero} « {resultat.secrete.title} » rejoint votre album.</p>
                )}
              </>
            )}
            {resultat?.type === 'krach' && (
              <>
                <p className="perdu">Krach alors que le cours valait {formater(resultat.valeur)} : −{resultat.mise} Éclats</p>
                <p className="doux petit">Motif officiel : {resultat.evt.titre} ({resultat.evt.annee}).</p>
              </>
            )}
          </div>

          {derniers.length > 0 && (
            <ol className="historique" aria-label="Dernières séances">
              {derniers.map((d, i) => (
                <li key={i} className={`mono ${d.krach ? 'historique--bas' : 'historique--haut'}`}>
                  {d.krach ? 'krach' : formater(d.valeur)}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  )
}

/** Courbe du cours : l'échelle verticale s'adapte au plus haut et au plus bas de la séance. */
function Courbe({ points }) {
  const L = 400
  const H = 240
  const n = Math.max(points.length, 40)
  const haut = Math.max(1.5, ...points) * 1.08
  const bas = Math.min(0.8, ...points.filter((p) => p > 0))
  const x = (i) => (i / (n - 1)) * L
  const y = (v) => H - 8 - ((Math.max(v, bas) - bas) / (haut - bas)) * (H - 16)
  const trace = points.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const dernier = points.length - 1
  return (
    <svg viewBox={`0 0 ${L} ${H}`} className="graphe__svg" aria-hidden="true" preserveAspectRatio="none">
      {[1, 2, 3, 4].map((g) => (
        <line key={g} x1="0" x2={L} y1={(H / 5) * g} y2={(H / 5) * g} className="graphe__grille" />
      ))}
      {/* Ligne de référence : le prix d'achat (×1.00) */}
      <line x1="0" x2={L} y1={y(1)} y2={y(1)} className="graphe__reference" />
      <polyline points={`0,${H} ${trace} ${x(dernier).toFixed(1)},${H}`} className="graphe__aire" />
      <polyline points={trace} className="graphe__ligne" />
      <circle cx={x(dernier)} cy={y(points[dernier])} r="5" className="graphe__point" />
    </svg>
  )
}
