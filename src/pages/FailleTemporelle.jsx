import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { MACHINE } from '../config/casino.js'
import { gainMachine, tirerRouleaux } from '../casino/moteur.js'

const ARRETS_MS = [700, 1100, 1500] // chaque rouleau s'arrête un peu après le précédent

/** Page 404 « Faille Temporelle » : une machine à sous cachée sur toute URL inexistante. */
export default function FailleTemporelle() {
  const banque = useBanque()
  const [affiches, setAffiches] = useState(() => MACHINE.symboles.slice(0, 3))
  const [enCours, setEnCours] = useState(false)
  const [resultat, setResultat] = useState(null)
  const minuteries = useRef([])

  useEffect(() => () => minuteries.current.forEach((m) => clearInterval(m) || clearTimeout(m)), [])

  function tirer() {
    if (enCours || !banque.debiter(MACHINE.mise, 'Faille Temporelle : mise')) return
    const final = tirerRouleaux()
    const arretes = [false, false, false]
    setEnCours(true)
    setResultat(null)

    // Pendant la rotation, les rouleaux non arrêtés affichent des symboles au hasard.
    const defilement = setInterval(() => {
      setAffiches((a) => a.map((s, i) => (arretes[i] ? s : MACHINE.symboles[Math.floor(Math.random() * MACHINE.symboles.length)])))
    }, 70)
    minuteries.current = [defilement]

    ARRETS_MS.forEach((ms, i) => {
      minuteries.current.push(setTimeout(() => {
        arretes[i] = true
        setAffiches((a) => a.map((s, j) => (j === i ? final[i] : s)))
        if (i === 2) {
          clearInterval(defilement)
          const r = gainMachine(final)
          if (r.gain) banque.crediter(r.gain, 'Faille Temporelle : gain')
          const secrete = r.faille ? banque.debloquer('faille_temporelle') : null
          setResultat({ ...r, secrete })
          setEnCours(false)
        }
      }, ms))
    })
  }

  return (
    <section className="conteneur section faille">
      <header className="faille__entete">
        <p className="surtitre" style={{ color: 'var(--neon-glitch)' }}>Erreur 404 · Faille temporelle</p>
        <h1 className="faille__titre" style={{ fontSize: 'var(--fs-2xl)' }}>Cette page n'existe dans aucune décennie…</h1>
        <p className="doux">…mais une vieille machine à sous y a été oubliée. Deux sabliers ⌛ ouvrent la faille.</p>
      </header>

      <div className="verre machine">
        <div className="machine__rouleaux" aria-live="off">
          {affiches.map((s, i) => (
            <div key={i} className={`rouleau${enCours ? ' rouleau--tourne' : ''}`}>
              <span role="img" aria-label={s.id}>{s.glyphe}</span>
            </div>
          ))}
        </div>

        <button type="button" className="btn btn--emeraude" onClick={tirer} disabled={enCours || banque.solde < MACHINE.mise}>
          {enCours ? '…' : `Tirer le levier · ${MACHINE.mise} Éclats`}
        </button>

        <div className="jeu__resultat" role="status">
          {resultat && (
            <p className={resultat.gain ? 'gagne' : 'perdu'}>
              {resultat.jackpot ? 'JACKPOT 2038 ! ' : ''}
              {resultat.gain ? `+${resultat.gain} Éclats` : `−${MACHINE.mise} Éclats`}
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
          </tbody>
        </table>
      </div>

      <Link to="/" className="btn btn--cyan">Revenir en 2046</Link>
    </section>
  )
}
