import { useEffect, useRef, useState } from 'react'
import { useBanque } from '../banque/contexte.js'
import { MACHINE, MISES } from '../config/casino.js'
import { evaluerGrille, tirerGrille } from '../casino/moteur.js'
import { jouer } from '../son/sons.js'
import ChoixMise from './ChoixMise.jsx'
import CompteurAnime from './CompteurAnime.jsx'

const CLE_JACKPOT = 'salon-serendipite:jackpot'
const ARRET_MS = (col) => 650 + col * 260 // les rouleaux s'arrêtent de gauche à droite
const BANDE = [...MACHINE.symboles, ...MACHINE.symboles]
// Grille de départ fixe (rendu pur) : les symboles dans l'ordre.
const GRILLE_DEPART = Array.from({ length: MACHINE.colonnes }, (_, c) =>
  Array.from({ length: MACHINE.rangees }, (_, r) => MACHINE.symboles[(c + r * 2) % MACHINE.symboles.length]),
)

function lireJackpot() {
  try {
    return Number(localStorage.getItem(CLE_JACKPOT)) || MACHINE.jackpot.base
  } catch {
    return MACHINE.jackpot.base
  }
}
function ecrireJackpot(v) {
  try {
    localStorage.setItem(CLE_JACKPOT, String(Math.round(v)))
  } catch {
    // stockage indisponible : le jackpot repart de la base au prochain chargement
  }
}

/**
 * Machine à sous « Faille Temporelle » : 5 rouleaux × 3 lignes, 10 lignes de paiement, joker ★,
 * capsules ◎ (tours gratuits), jackpot progressif (5 ⧗) et 7-7-7 (carte secrète 21/20).
 */
export default function MachineASous() {
  const banque = useBanque()
  const [mise, setMise] = useState(MISES[1])
  const [grille, setGrille] = useState(GRILLE_DEPART)
  const [tournent, setTournent] = useState(Array(MACHINE.colonnes).fill(false))
  const [resultat, setResultat] = useState(null)
  const [toursGratuits, setToursGratuits] = useState(0)
  const toursRef = useRef(0) // valeur à jour pour les minuteries
  const compteur = useRef(0) // clé de chaque tirage (relance les animations)
  const [jackpot, setJackpot] = useState(lireJackpot)
  const [levier, setLevier] = useState(0)
  const minuteries = useRef([])
  const banqueRef = useRef(banque)
  useEffect(() => {
    banqueRef.current = banque
  })
  useEffect(() => () => minuteries.current.forEach(clearTimeout), [])

  const enCours = tournent.some(Boolean)

  function lancer(gratuit = false, miseJouee = mise) {
    if (enCours) return
    if (!gratuit) {
      if (!banque.debiter(miseJouee, 'Machine à sous : mise')) return
      const j = lireJackpot() + miseJouee * MACHINE.jackpot.part
      ecrireJackpot(j)
      setJackpot(j)
    }
    // Mode Inspecteur : le prochain tirage aligne trois 7 sur la ligne du milieu (carte secrète garantie).
    const finale = tirerGrille()
    if (banque.jury.forcerSecret) {
      const sept = MACHINE.symboles.find((s) => s.carteSecrete)
      for (let col = 0; col < 3; col++) finale[col][1] = sept
      banque.garantirSecret(false)
    }
    jouer('rouleaux')
    setLevier((n) => n + 1)
    setTournent(Array(MACHINE.colonnes).fill(true))
    setResultat(null)

    finale.forEach((colonne, col) => {
      minuteries.current.push(
        setTimeout(() => {
          setGrille((g) => g.map((c, i) => (i === col ? colonne : c)))
          setTournent((t) => t.map((v, i) => (i === col ? false : v)))
          if (col === MACHINE.colonnes - 1) conclure(finale, miseJouee, gratuit)
        }, ARRET_MS(col)),
      )
    })
  }

  function conclure(finale, miseJouee, gratuit) {
    const b = banqueRef.current
    const r = evaluerGrille(finale, miseJouee)
    let gainJackpot = 0
    if (r.jackpot) {
      gainJackpot = Math.round(lireJackpot())
      ecrireJackpot(MACHINE.jackpot.base)
      setJackpot(MACHINE.jackpot.base)
    }
    const total = r.gain + gainJackpot
    if (total) b.crediter(total, r.jackpot ? 'Machine à sous : JACKPOT' : 'Machine à sous : gain')
    if (r.jackpot) jouer('jackpot')
    b.noter('partie:machine', ...(total ? ['victoire:machine'] : []), ...(r.jackpot ? ['jackpot'] : []), ...(r.troisSept ? ['septs'] : []))
    const secrete = r.troisSept ? b.debloquer('faille_temporelle') : null
    const cases = new Set(r.lignes.flatMap((l) => l.cases.map(([c, rg]) => `${c}-${rg}`)))
    compteur.current += 1
    setResultat({ ...r, total, gainJackpot, secrete, cases, gratuit, cle: compteur.current })

    // Tours gratuits : ajoutés au compteur puis joués automatiquement, à la même mise.
    const restants = (gratuit ? toursRef.current - 1 : toursRef.current) + r.toursGratuits
    toursRef.current = restants
    setToursGratuits(restants)
    if (restants > 0) minuteries.current.push(setTimeout(() => lancer(true, miseJouee), 1500))
  }

  const gagnant = resultat && resultat.total > 0

  return (
    <div className={`machine${gagnant ? ' machine--gagne' : ''}${resultat?.jackpot ? ' machine--jackpot' : ''}`}>
      <div className="machine__jackpot">
        <span className="badge badge--vip">Jackpot progressif</span>
        <span className="machine__jackpot-valeur">
          <CompteurAnime valeur={Math.round(jackpot)} /> Éclats
        </span>
        <span className="doux petit">5 sabliers ⧗ sur une ligne</span>
      </div>

      <div className="machine__corps">
        <div className="machine__grille" role="img" aria-label="Rouleaux de la machine à sous">
          {grille.map((colonne, col) => (
            <div key={col} className={`machine__colonne${tournent[col] ? ' machine__colonne--tourne' : ''}`}>
              {tournent[col] ? (
                <div className="rouleau__bande" style={{ animationDuration: `${0.28 + col * 0.03}s` }} aria-hidden="true">
                  {BANDE.map((s, k) => (
                    <span key={k} className={`symbole symbole--${s.id}`}>{s.glyphe}</span>
                  ))}
                </div>
              ) : (
                colonne.map((s, rang) => (
                  <span
                    key={`${resultat?.cle ?? 0}-${rang}`}
                    className={`symbole symbole--${s.id} machine__case${resultat?.cases.has(`${col}-${rang}`) ? ' machine__case--gagnante' : ''}`}
                    title={s.nom}
                  >
                    {s.glyphe}
                  </span>
                ))
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          className="machine__levier"
          onClick={() => lancer()}
          disabled={enCours || toursGratuits > 0 || banque.solde < mise}
          aria-label={`Tirer le levier (${mise} Éclats)`}
        >
          <span key={levier} className="machine__manche" />
        </button>
      </div>

      {toursGratuits > 0 ? (
        <p className="machine__bonus">
          <span className="badge badge--live">Tours gratuits</span> {toursGratuits} restant{toursGratuits > 1 ? 's' : ''} · mise {mise}
        </p>
      ) : (
        <div className="machine__commandes">
          <ChoixMise mise={mise} setMise={setMise} disabled={enCours} />
          <button type="button" className="btn btn--plein btn--grand" onClick={() => lancer()} disabled={enCours || banque.solde < mise}>
            {enCours ? 'Les rouleaux tournent…' : `Lancer · ${mise} Éclats`}
          </button>
          <p className="doux petit">10 lignes · {mise / MACHINE.lignes.length} Éclats par ligne</p>
        </div>
      )}

      <div className="jeu__resultat" role="status">
        {resultat && (
          <>
            <p className={resultat.total ? 'gagne' : 'perdu'}>
              {resultat.jackpot ? `JACKPOT ! +${resultat.gainJackpot} Éclats` : resultat.total ? `+${resultat.total} Éclats` : resultat.gratuit ? 'Tour gratuit sans gain' : `−${mise} Éclats`}
            </p>
            {resultat.lignes.length > 0 && (
              <ul className="machine__lignes">
                {resultat.lignes.map((l) => (
                  <li key={l.index}>
                    Ligne {l.index + 1} · {l.symbole.glyphe} ×{l.nombre}
                    {l.gain ? ` · +${l.gain}` : ''}
                  </li>
                ))}
              </ul>
            )}
            {resultat.toursGratuits > 0 && (
              <p className="or">{resultat.scatters} capsules ◎ : {resultat.toursGratuits} tours gratuits !</p>
            )}
            {resultat.secrete && (
              <p className="secret">7-7-7 ! La faille s'ouvre : la carte {resultat.secrete.numero} « {resultat.secrete.title} » rejoint votre album.</p>
            )}
          </>
        )}
      </div>

      <details className="regles-jeu machine__gains">
        <summary>Table des gains (× la mise par ligne)</summary>
        <table>
          <tbody>
            {MACHINE.symboles.filter((s) => !s.scatter).map((s) => (
              <tr key={s.id}>
                <td><span className={`symbole symbole--${s.id}`}>{s.glyphe}</span> {s.nom}</td>
                <td>{[3, 4, 5].map((n) => (s.gains[n] ? `${n}× : ${s.gains[n]}` : s.jackpot && n === 5 ? '5× : jackpot' : null)).filter(Boolean).join(' · ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="doux petit">
          ★ remplace tous les symboles sauf ◎. 3, 4 ou 5 capsules ◎ n'importe où : {MACHINE.toursGratuits[3]}, {MACHINE.toursGratuits[4]} ou {MACHINE.toursGratuits[5]} tours gratuits.
          Trois 7 ou plus sur une ligne : carte secrète 21/20.
        </p>
      </details>
    </div>
  )
}
