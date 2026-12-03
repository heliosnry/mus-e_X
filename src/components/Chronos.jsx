import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { EVENEMENTS, HISTORIQUE, INVENTIONS, SECRETES } from '../data/index.js'
import { SUGGESTIONS, creerChronos } from '../chronos/cerveau.js'
import TcgCard from './TcgCard.jsx'
import Explosion from './Explosion.jsx'

const chronos = creerChronos({ inventions: INVENTIONS, secretes: SECRETES, historique: HISTORIQUE, evenements: EVENEMENTS })
const MOUVEMENT_REDUIT = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** IA Chronos : bouton flottant + fenêtre de discussion, présents sur toutes les pages. */
export default function Chronos() {
  const banque = useBanque()
  const [ouvert, setOuvert] = useState(false)
  const [messages, setMessages] = useState([{ id: 0, de: 'chronos', ...chronos.AIDE }])
  const [saisie, setSaisie] = useState('')
  const [reflechit, setReflechit] = useState(false)
  const fil = useRef(null)
  const champ = useRef(null)
  const minuterie = useRef(null)
  const memoire = useRef({}) // dernier sujet abordé (carte, année) pour les questions de suivi

  useEffect(() => () => clearTimeout(minuterie.current), [])

  // Le fil défile vers le bas à chaque nouveau message.
  useEffect(() => {
    fil.current?.scrollTo({ top: fil.current.scrollHeight, behavior: 'smooth' })
  }, [messages, reflechit])

  useEffect(() => {
    if (ouvert) champ.current?.focus()
  }, [ouvert])

  function demander(question) {
    const texte = question.trim()
    if (!texte || reflechit) return
    setSaisie('')
    setMessages((m) => [...m, { id: Date.now(), de: 'moi', texte }])
    setReflechit(true)

    // Petite pause « Chronos consulte ses archives » avant de répondre.
    minuterie.current = setTimeout(() => {
      const contexte = {
        solde: banque.solde,
        possede: banque.possede,
        bonusDisponible: banque.bonusDisponible,
        doublons: banque.doublons,
        date: new Date(),
      }
      const reponse = chronos.repondre(texte, contexte, memoire.current)
      memoire.current = reponse.memoire
      const carte = reponse.debloquer ? banque.debloquer(reponse.debloquer) : null
      setMessages((m) => [
        ...m,
        { id: Date.now() + 1, de: 'chronos', ...reponse, carte: carte ?? reponse.carte, anomalie: Boolean(carte) },
      ])
      setReflechit(false)
    }, 550 + Math.min(texte.length * 12, 600))
  }

  // Suggestions de la dernière réponse de Chronos, sinon les suggestions de départ.
  const suggestions = [...messages].reverse().find((m) => m.de === 'chronos')?.suggestions ?? SUGGESTIONS

  return (
    <>
      <button
        type="button"
        className={`chronos-bouton${ouvert ? ' chronos-bouton--ouvert' : ''}`}
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-controls="chronos-panneau"
        aria-label={ouvert ? 'Fermer Chronos' : 'Demander à Chronos'}
      >
        <AvatarChronos />
        <span className="chronos-bouton__texte">{ouvert ? 'Fermer' : 'Demander à Chronos'}</span>
      </button>

      {ouvert && (
        <section
          id="chronos-panneau"
          className="verre chronos"
          role="dialog"
          aria-label="Discussion avec Chronos"
          onKeyDown={(e) => e.key === 'Escape' && setOuvert(false)}
        >
          <header className="chronos__entete">
            <AvatarChronos actif={reflechit} />
            <div>
              <strong className="titre">Chronos</strong>
              <span className="mono doux">Guide du musée · 2046</span>
            </div>
            <button type="button" className="chronos__fermer" onClick={() => setOuvert(false)} aria-label="Fermer">
              ×
            </button>
          </header>

          <ol className="chronos__fil" ref={fil} aria-live="polite">
            {messages.map((m) => (
              <li key={m.id} className={`bulle bulle--${m.de}${m.anomalie ? ' bulle--anomalie' : ''}`}>
                {m.de === 'chronos' ? <TexteTape texte={m.texte} instantane={m.id === 0} /> : <p>{m.texte}</p>}
                {m.carte && (
                  <div className="bulle__carte">
                    {m.anomalie && <Explosion couleurs={['#F0ABFC', '#38BDF8', '#F59E0B']} nombre={40} portee={170} />}
                    <TcgCard card={m.carte} numero={m.carte.numero} />
                  </div>
                )}
                {m.liens?.length > 0 && (
                  <p className="bulle__liens">
                    {m.liens.map((l) => (
                      <Link key={l.to} to={l.to} onClick={() => setOuvert(false)}>
                        {l.label} →
                      </Link>
                    ))}
                  </p>
                )}
              </li>
            ))}
            {reflechit && (
              <li className="bulle bulle--chronos bulle--reflexion" aria-label="Chronos réfléchit">
                <span /> <span /> <span />
              </li>
            )}
          </ol>

          <div className="chronos__suggestions" aria-label="Questions suggérées">
            {suggestions.map((s) => (
              <button key={s} type="button" onClick={() => demander(s)} disabled={reflechit}>
                {s}
              </button>
            ))}
          </div>

          <form
            className="chronos__saisie"
            onSubmit={(e) => {
              e.preventDefault()
              demander(saisie)
            }}
          >
            <input
              ref={champ}
              value={saisie}
              onChange={(e) => setSaisie(e.target.value)}
              placeholder="Posez votre question…"
              aria-label="Votre question"
              maxLength={200}
            />
            <button type="submit" className="btn btn--cyan" disabled={!saisie.trim() || reflechit}>
              Envoyer
            </button>
          </form>
        </section>
      )}
    </>
  )
}

/** Texte qui s'écrit progressivement, comme tapé par Chronos. Un clic l'affiche en entier. */
function TexteTape({ texte, instantane }) {
  const [n, setN] = useState(instantane || MOUVEMENT_REDUIT ? texte.length : 0)

  useEffect(() => {
    if (n >= texte.length) return
    const id = setTimeout(() => setN((x) => Math.min(texte.length, x + 3)), 16)
    return () => clearTimeout(id)
  }, [n, texte])

  const visible = texte.slice(0, n)
  return (
    <div className="bulle__texte" onClick={() => setN(texte.length)}>
      {visible.split('\n').map((ligne, i) => (
        <p key={i}>{ligne}</p>
      ))}
      {n < texte.length && <span className="curseur" aria-hidden="true" />}
    </div>
  )
}

/** Avatar de Chronos : un sablier stylisé dans un anneau holographique. */
function AvatarChronos({ actif = false }) {
  return (
    <svg className={`avatar-chronos${actif ? ' avatar-chronos--actif' : ''}`} viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="#0c2340" stroke="#38BDF8" strokeWidth="2" />
      <circle className="avatar-chronos__anneau" cx="24" cy="24" r="17" fill="none" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 5" />
      <path d="M17 13h14M17 35h14M18 13c0 7 12 8 12 11s-12 4-12 11M30 13c0 7-12 8-12 11s12 4 12 11" fill="none" stroke="#7DD3FC" strokeWidth="1.8" strokeLinecap="round" />
      <path className="avatar-chronos__sable" d="M21 31h6l-3-4z" fill="#F59E0B" />
    </svg>
  )
}
