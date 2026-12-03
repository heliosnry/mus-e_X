import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { MISES, ROULETTE } from '../config/casino.js'
import { gainRoulette, tournerRoulette } from '../casino/moteur.js'
import ChoixMise from '../components/ChoixMise.jsx'
import Explosion from '../components/Explosion.jsx'

const NB = ROULETTE.cases.length
const ANGLE = 360 / NB
const DUREE_MS = 4200

const COULEURS = {
  archives: '#0e7490',
  horizon: '#7e22ce',
  serendipite: '#10b981',
  lepine: '#d97706',
  amnesie: '#b91c1c',
}

/** Roulette Temporelle : 15 cases, 4 paris, une case Amnésie qui efface tout. */
export default function Roulette() {
  const banque = useBanque()
  const [pari, setPari] = useState('archives')
  const [mise, setMise] = useState(MISES[1])
  const [rotation, setRotation] = useState(0)
  const [bille, setBille] = useState(0) // la bille tourne en sens inverse et finit sous le pointeur
  const [enCours, setEnCours] = useState(false)
  const [resultat, setResultat] = useState(null)
  const [historique, setHistorique] = useState([])
  const minuterie = useRef(null)

  useEffect(() => () => clearTimeout(minuterie.current), [])

  function lancer() {
    if (enCours || !banque.debiter(mise, `Roulette : mise sur ${ROULETTE.paris[pari].nom}`)) return
    const index = tournerRoulette()
    const caseTiree = ROULETTE.cases[index]

    // La case `index` doit finir sous le pointeur (en haut) après au moins 5 tours complets.
    const cible = (360 - (index * ANGLE + ANGLE / 2)) % 360
    const actuel = ((rotation % 360) + 360) % 360
    setRotation(rotation + 5 * 360 + ((cible - actuel + 360) % 360))
    setBille(bille - 8 * 360)
    setEnCours(true)
    setResultat(null)

    // Le pari et la mise sont figés au lancement (on les copie avant l'attente).
    const pariJoue = pari
    const miseJouee = mise
    minuterie.current = setTimeout(() => {
      const gain = gainRoulette(caseTiree, pariJoue, miseJouee)
      if (gain) banque.crediter(gain, `Roulette : ${caseTiree.label}`)
      const capsule = gain > 0 && pariJoue === 'serendipite'
      if (capsule) banque.gagnerCapsule('serendipite')
      const secrete = null // les cartes secrètes de la roulette arrivent avec la nouvelle roulette (étape 5)
      setResultat({ caseTiree, index, gain, mise: miseJouee, capsule, secrete, cle: Date.now() })
      setHistorique((h) => [caseTiree, ...h].slice(0, 12))
      setEnCours(false)
    }, DUREE_MS)
  }

  return (
    <div className="conteneur section jeu">
      <nav className="fil mono" aria-label="Fil d'Ariane">
        <Link to="/salon">Salon</Link> / <span>Roulette Temporelle</span>
      </nav>

      <div className="jeu__grille">
        <div className={`roue${enCours ? ' roue--tourne' : ''}`}>
          <div className="roue__pointeur" aria-hidden="true" />
          <div className="roue__bille-orbite" style={{ transform: `rotate(${bille}deg)`, transitionDuration: `${DUREE_MS}ms` }} aria-hidden="true">
            <span className="roue__bille" />
          </div>
          <svg
            viewBox="-110 -110 220 220"
            className="roue__disque"
            style={{ transform: `rotate(${rotation}deg)`, transitionDuration: `${DUREE_MS}ms` }}
            role="img"
            aria-label="Roulette à 15 cases"
          >
            {ROULETTE.cases.map((c, i) => (
              <g key={c.id}>
                <path
                  d={secteur(i)}
                  fill={COULEURS[c.famille]}
                  stroke="#0b0f17"
                  strokeWidth="1.5"
                  className={!enCours && resultat?.index === i ? 'roue__case--gagnante' : undefined}
                />
                <text
                  transform={`rotate(${i * ANGLE + ANGLE / 2}) translate(0 -78) rotate(90)`}
                  className="roue__texte"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {c.label}
                </text>
              </g>
            ))}
            <circle r="34" fill="#0b0f17" stroke="#f59e0b" strokeWidth="2" />
            <text className="roue__centre" textAnchor="middle" dominantBaseline="middle">2046</text>
          </svg>
          {resultat?.gain > 0 && (
            <Explosion
              key={resultat.cle}
              couleurs={resultat.caseTiree.famille === 'serendipite' ? ['#10B981', '#FCD34D', '#F0ABFC'] : ['#F59E0B', '#FCD34D', '#38BDF8']}
              nombre={resultat.gain >= resultat.mise * 5 ? 60 : 30}
              portee={240}
            />
          )}
        </div>

        <div className="verre jeu__panneau">
          <p className="surtitre">Salon de la Sérendipité</p>
          <h1 style={{ fontSize: 'var(--fs-2xl)' }}>Roulette Temporelle</h1>

          <fieldset className="paris" disabled={enCours}>
            <legend className="doux petit">Votre pari</legend>
            {Object.entries(ROULETTE.paris).map(([id, p]) => (
              <label key={id} className={`pari pari--${id}`}>
                <input type="radio" name="pari" checked={pari === id} onChange={() => setPari(id)} />
                <span>{p.nom}</span>
                <span className="mono">×{p.gain}</span>
              </label>
            ))}
          </fieldset>
          <p className="doux petit">
            ★ Sérendipité gagnante : une Capsule Sérendipité offerte en plus. ∅ Amnésie : toutes les mises sont perdues.
          </p>

          <ChoixMise mise={mise} setMise={setMise} disabled={enCours} />

          <button type="button" className="btn btn--emeraude" onClick={lancer} disabled={enCours || banque.solde < mise}>
            {enCours ? 'La roue tourne…' : `Lancer la roue · ${mise} Éclats`}
          </button>

          <div className="jeu__resultat" role="status">
            {resultat && <Resultat {...resultat} />}
          </div>

          {historique.length > 0 && (
            <ol className="historique" aria-label="Derniers tirages">
              {historique.map((c, i) => (
                <li key={i} style={{ background: COULEURS[c.famille] }} className="mono">{c.label}</li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  )
}

function Resultat({ caseTiree, gain, mise, capsule, secrete }) {
  return (
    <>
      <p>
        La bille s'arrête sur <strong className="mono">{caseTiree.label}</strong>
        {caseTiree.famille === 'amnesie' && ' — Amnésie ! La mémoire s’efface.'}
      </p>
      <p className={gain ? 'gagne' : 'perdu'}>
        {gain ? `Gagné : +${gain} Éclats` : `Perdu : −${mise} Éclats`}
      </p>
      {capsule && <p className="or">🧪 Capsule Sérendipité ajoutée : ouvrez-la dans la <Link to="/boutique">boutique</Link>.</p>}
      {secrete && <p className="secret">✦ Anomalie détectée : la carte {secrete.numero} « {secrete.title} » rejoint votre album !</p>}
    </>
  )
}

/** Chemin SVG d'un secteur de la roue (angle 0 = en haut, sens horaire). */
function secteur(i, r = 100) {
  const a1 = ((i * ANGLE - 90) * Math.PI) / 180
  const a2 = (((i + 1) * ANGLE - 90) * Math.PI) / 180
  const p = (a) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`
  return `M0 0 L${p(a1)} A${r} ${r} 0 0 1 ${p(a2)} Z`
}
