import { useEffect, useRef, useState } from 'react'
import { useBanque } from '../banque/contexte.js'
import { MACHINE } from '../config/casino.js'
import { gainMachine, tirerRouleaux } from '../casino/moteur.js'
import Explosion from './Explosion.jsx'

const ARRETS_MS = [900, 1350, 1800] // chaque rouleau s'arrête un peu après le précédent
// Bande de symboles qui défile pendant la rotation (deux fois la liste pour une boucle sans saut).
const BANDE = [...MACHINE.symboles, ...MACHINE.symboles]

/** Machine à sous « Faille Temporelle » : 3 rouleaux, deux sabliers ⌛ débloquent la carte 21/20. */
export default function MachineASous() {
  const banque = useBanque()
  const [affiches, setAffiches] = useState(() => MACHINE.symboles.slice(0, 3))
  const [tournent, setTournent] = useState([false, false, false])
  const [resultat, setResultat] = useState(null)
  const [levier, setLevier] = useState(0) // clé pour rejouer l'animation du levier
  const minuteries = useRef([])

  useEffect(() => () => minuteries.current.forEach(clearTimeout), [])

  const enCours = tournent.some(Boolean)

  function tirer() {
    if (enCours || !banque.debiter(MACHINE.mise, 'Machine à sous : mise')) return
    const final = tirerRouleaux()
    setLevier((n) => n + 1)
    setTournent([true, true, true])
    setResultat(null)

    minuteries.current = ARRETS_MS.map((ms, i) =>
      setTimeout(() => {
        setAffiches((a) => a.map((s, j) => (j === i ? final[i] : s)))
        setTournent((t) => t.map((v, j) => (j === i ? false : v)))
        if (i === 2) {
          const r = gainMachine(final)
          if (r.gain) banque.crediter(r.gain, 'Machine à sous : gain')
          const secrete = r.faille ? banque.debloquer('faille_temporelle') : null
          setResultat({ ...r, secrete, cle: Date.now() })
        }
      }, ms),
    )
  }

  const gagnant = resultat && resultat.gain > MACHINE.mise

  return (
    <div className={`verre machine${gagnant ? ' machine--gagne' : ''}${resultat?.jackpot ? ' machine--jackpot' : ''}`}>
      <div className="machine__corps">
        <div className="machine__rouleaux">
          {affiches.map((s, i) => (
            <div key={i} className={`rouleau${tournent[i] ? ' rouleau--tourne' : ' rouleau--arret'}`}>
              {tournent[i] ? (
                <div className="rouleau__bande" style={{ animationDuration: `${0.32 + i * 0.05}s` }} aria-hidden="true">
                  {BANDE.map((b, k) => (
                    <span key={k}>{b.glyphe}</span>
                  ))}
                </div>
              ) : (
                // La clé change à chaque arrêt : petit rebond à l'arrivée.
                <span key={`${resultat?.cle ?? 0}-${s.id}`} className="rouleau__symbole" role="img" aria-label={s.id}>
                  {s.glyphe}
                </span>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          className="machine__levier"
          onClick={tirer}
          disabled={enCours || banque.solde < MACHINE.mise}
          aria-label={`Tirer le levier (${MACHINE.mise} Éclats)`}
        >
          <span key={levier} className="machine__manche" />
        </button>
        {gagnant && (
          <Explosion
            key={resultat.cle}
            couleurs={resultat.jackpot ? ['#F0ABFC', '#38BDF8', '#F59E0B'] : ['#F59E0B', '#FCD34D']}
            nombre={resultat.jackpot ? 60 : 26}
            portee={resultat.jackpot ? 260 : 170}
          />
        )}
      </div>

      <button type="button" className="btn btn--emeraude" onClick={tirer} disabled={enCours || banque.solde < MACHINE.mise}>
        {enCours ? 'Les rouleaux tournent…' : `Tirer le levier · ${MACHINE.mise} Éclats`}
      </button>

      <div className="jeu__resultat" role="status">
        {resultat && (
          <p className={resultat.gain ? 'gagne' : 'perdu'}>
            {resultat.jackpot ? 'JACKPOT 2038 ! ' : ''}
            {resultat.gain ? `${resultat.gain} Éclats gagnés` : `Perdu : −${MACHINE.mise} Éclats`}
          </p>
        )}
        {resultat?.secrete && (
          <p className="secret">✦ La faille s'ouvre : la carte {resultat.secrete.numero} « {resultat.secrete.title} » rejoint votre album !</p>
        )}
      </div>

      <table className="machine__gains mono">
        <caption className="doux petit">Table des gains (× la mise)</caption>
        <tbody>
          {MACHINE.symboles.map((s) => (
            <tr key={s.id}>
              <td>{s.glyphe}{s.glyphe}{s.glyphe}</td>
              <td>×{s.gain3}</td>
            </tr>
          ))}
          <tr>
            <td>2 identiques</td>
            <td>×{MACHINE.gain2}</td>
          </tr>
          <tr>
            <td>⌛⌛ n'importe où</td>
            <td className="secret">carte 21/20</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
