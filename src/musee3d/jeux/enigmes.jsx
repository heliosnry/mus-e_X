/**
 * Mini-jeux de réflexe et de réflexion (en HTML) : Minage, Chat ou pas chat, Gattaca,
 * Réplique culte, Simon ARN, Test de Voight-Kampff, Cartes de Schrödinger.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Fin } from './arcade.jsx'

const melanger = (l) => {
  const t = [...l]
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[t[i], t[j]] = [t[j], t[i]]
  }
  return t
}

/* ============================================================= MINAGE === */
// Le hash défile : clique quand il commence par « 0 ». Trois blocs avant cinq erreurs.

const hex = () => Array.from({ length: 12 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('')

export function Minage({ onFin }) {
  const [hash, setHash] = useState(hex)
  const [blocs, setBlocs] = useState(0)
  const [erreurs, setErreurs] = useState(0)
  const [flash, setFlash] = useState(null)
  const fini = blocs >= 3 || erreurs >= 5

  useEffect(() => {
    if (fini) return
    // Un hash « gagnant » sort plus souvent qu'au hasard pur, sinon on attendrait trop
    const id = setInterval(() => setHash(Math.random() < 0.12 ? '0' + hex().slice(1) : hex()), 190)
    return () => clearInterval(id)
  }, [fini])

  const miner = () => {
    if (fini) return
    if (hash.startsWith('0')) {
      setBlocs((b) => b + 1)
      setFlash('ok')
    } else {
      setErreurs((e) => e + 1)
      setFlash('ko')
    }
    setTimeout(() => setFlash(null), 250)
  }
  useEffect(() => {
    const t = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        miner()
      }
    }
    window.addEventListener('keydown', t)
    return () => window.removeEventListener('keydown', t)
  })

  return (
    <div className="mj-pile">
      <p className="mj-score">
        Blocs minés : {blocs} / 3 · Erreurs : {erreurs} / 5
      </p>
      <div className="mj-chaine" aria-hidden="true">
        {Array.from({ length: 3 }, (_, i) => (
          <span key={i} className={i < blocs ? 'mj-bloc mj-bloc--mine' : 'mj-bloc'}>
            #{i + 1}
          </span>
        ))}
      </div>
      <p className={`mj-hash${flash ? ` mj-hash--${flash}` : ''}`}>
        <span className={hash.startsWith('0') ? 'mj-hash__zero' : ''}>{hash[0]}</span>
        {hash.slice(1)}
      </p>
      {fini ? (
        <Fin gagne={blocs >= 3} onFin={onFin} texte={blocs >= 3 ? 'Trois blocs ajoutés à la chaîne. Satoshi serait fier.' : 'Trop de hash invalides : le réseau te rejette.'} />
      ) : (
        <button type="button" className="mj-bouton mj-bouton--gros" onClick={miner}>
          ⛏ Valider le bloc (Espace)
        </button>
      )}
    </div>
  )
}

/* ===================================================== CHAT OU PAS CHAT === */
// Comme le réseau AlexNet : classe 12 images en 25 secondes, au moins 10 justes.

const IMAGES = [
  ['🐱', true], ['🐈', true], ['😺', true], ['😸', true], ['🐈‍⬛', true], ['😻', true], ['🦁', false], ['🐯', false],
  ['🐶', false], ['🦊', false], ['🐹', false], ['🐰', false], ['🌭', false], ['🧶', false], ['🦝', false], ['🐼', false],
]

export function ChatPasChat({ onFin }) {
  const serie = useMemo(() => melanger(IMAGES).slice(0, 12), [])
  const [n, setN] = useState(0)
  const [justes, setJustes] = useState(0)
  const [reste, setReste] = useState(25)
  const fini = n >= serie.length || reste <= 0
  useEffect(() => {
    if (fini) return
    const id = setInterval(() => setReste((r) => Math.max(0, r - 0.1)), 100)
    return () => clearInterval(id)
  }, [fini])
  const repondre = (chat) => {
    if (fini) return
    if (serie[n][1] === chat) setJustes((j) => j + 1)
    setN((x) => x + 1)
  }
  useEffect(() => {
    const t = (e) => {
      if (e.key === 'ArrowLeft') repondre(true)
      if (e.key === 'ArrowRight') repondre(false)
    }
    window.addEventListener('keydown', t)
    return () => window.removeEventListener('keydown', t)
  })
  const gagne = justes >= 10
  return (
    <div className="mj-pile">
      <p className="mj-score">
        Image {Math.min(n + 1, 12)} / 12 · Justes : {justes} · {reste.toFixed(1)} s
      </p>
      <div className="mj-image" aria-live="polite">{fini ? '🧠' : serie[n][0]}</div>
      {fini ? (
        <Fin gagne={gagne} onFin={onFin} texte={gagne ? `${justes}/12 : ton réseau de neurones est prêt pour ImageNet.` : `${justes}/12 : ton modèle confond encore le chat et le raton laveur.`} />
      ) : (
        <div className="mj-choix">
          <button type="button" className="mj-bouton" onClick={() => repondre(true)}>
            ← Chat
          </button>
          <button type="button" className="mj-bouton" onClick={() => repondre(false)}>
            Pas chat →
          </button>
        </div>
      )}
    </div>
  )
}

/* ============================================================ GATTACA === */
// Comme dans le film Gattaca : repère la ligne d'ADN qui contient la séquence GATTACA. 5 manches, 4 justes.

const BASES = 'ACGT'
function ligneAdn(avec) {
  let s
  do s = Array.from({ length: 22 }, () => BASES[Math.floor(Math.random() * 4)]).join('')
  while (s.includes('GATTACA'))
  if (!avec) return s
  const p = Math.floor(Math.random() * (22 - 7))
  return s.slice(0, p) + 'GATTACA' + s.slice(p + 7)
}
const manche = () => {
  const bonne = Math.floor(Math.random() * 5)
  return { bonne, lignes: Array.from({ length: 5 }, (_, i) => ligneAdn(i === bonne)) }
}

export function Gattaca({ onFin }) {
  const [m, setM] = useState(manche)
  const [tour, setTour] = useState(1)
  const [justes, setJustes] = useState(0)
  const [clic, setChoix] = useState(null)
  const [reste, setReste] = useState(9)
  const fini = tour > 5
  const choix = clic ?? (reste === 0 ? -1 : null) // -1 = temps écoulé
  useEffect(() => {
    if (fini || choix !== null) return
    const id = setInterval(() => setReste((r) => Math.max(0, r - 0.1)), 100)
    return () => clearInterval(id)
  }, [fini, choix])
  const couper = (i) => {
    if (choix !== null) return
    setChoix(i)
    if (i === m.bonne) setJustes((j) => j + 1)
  }
  const suivante = () => {
    setTour((t) => t + 1)
    setM(manche())
    setChoix(null)
    setReste(9)
  }
  if (fini)
    return (
      <div className="mj-pile">
        <Fin gagne={justes >= 4} onFin={onFin} texte={justes >= 4 ? `${justes}/5 séquences coupées : les ciseaux CRISPR sont à toi.` : `${justes}/5 : ton guide ARN s’est trompé de cible.`} />
      </div>
    )
  return (
    <div className="mj-pile">
      <p className="mj-score">
        Manche {tour} / 5 · Justes : {justes} · {reste.toFixed(1)} s
      </p>
      <ol className="mj-adn">
        {m.lignes.map((l, i) => (
          <li key={i}>
            <button
              type="button"
              className={`mj-adn__ligne${choix !== null && i === m.bonne ? ' mj-adn__ligne--bonne' : ''}${choix === i && i !== m.bonne ? ' mj-adn__ligne--fausse' : ''}`}
              onClick={() => couper(i)}
              disabled={choix !== null}
            >
              {[...l].map((b, k) => (
                <span key={k} className={`mj-base mj-base--${b}`}>
                  {b}
                </span>
              ))}
            </button>
          </li>
        ))}
      </ol>
      {choix !== null && (
        <button type="button" className="mj-bouton" onClick={suivante} autoFocus>
          {choix === m.bonne ? '✂ Coupé ! ' : choix === -1 ? 'Temps écoulé. ' : 'Mauvais brin. '}Manche suivante
        </button>
      )}
    </div>
  )
}

/* ==================================================== RÉPLIQUE CULTE === */
// Comme un Transformer : prédis le mot suivant de répliques célèbres. 5 sur 6 pour gagner.

const REPLIQUES = [
  ['Que la Force soit avec', ['toi', 'nous', 'Yoda'], 'Star Wars'],
  ['Vers l’infini et au-', ['delà', 'dessus', 'revoir'], 'Toy Story'],
  ['Houston, on a un', ['problème', 'souci', 'retard'], 'Apollo 13'],
  ['Hasta la vista,', ['baby', 'amigo', 'señor'], 'Terminator 2'],
  ['Winter is', ['coming', 'here', 'over'], 'Game of Thrones'],
  ['Tu ne passeras', ['pas', 'jamais', 'demain'], 'Le Seigneur des anneaux'],
  ['Je s’appelle', ['Groot', 'Hulk', 'Rocket'], 'Les Gardiens de la Galaxie'],
]

export function Replique({ onFin }) {
  const serie = useMemo(() => melanger(REPLIQUES).slice(0, 6).map(([d, r, s]) => ({ d, bonne: r[0], options: melanger(r), s })), [])
  const [n, setN] = useState(0)
  const [justes, setJustes] = useState(0)
  const [choix, setChoix] = useState(null)
  if (n >= serie.length)
    return (
      <div className="mj-pile">
        <Fin gagne={justes >= 5} onFin={onFin} texte={justes >= 5 ? `${justes}/6 : ton attention se porte sur les bons mots.` : `${justes}/6 : ton modèle hallucine un peu.`} />
      </div>
    )
  const q = serie[n]
  return (
    <div className="mj-pile">
      <p className="mj-score">
        Réplique {n + 1} / 6 · Justes : {justes}
      </p>
      <p className="mj-replique">
        « {q.d.split(' ').map((m, i, t) => (
          <span key={i} className="mj-mot" style={{ '--att': (i + 1) / t.length }}>
            {m}{' '}
          </span>
        ))}
        <span className="mj-trou">{choix ?? '___'}</span> »
      </p>
      {choix && <p className="mj-source">— {q.s}</p>}
      <div className="mj-choix">
        {choix === null ? (
          q.options.map((o) => (
            <button
              key={o}
              type="button"
              className="mj-bouton"
              onClick={() => {
                setChoix(o)
                if (o === q.bonne) setJustes((j) => j + 1)
              }}
            >
              {o}
            </button>
          ))
        ) : (
          <button
            type="button"
            className="mj-bouton"
            autoFocus
            onClick={() => {
              setN((x) => x + 1)
              setChoix(null)
            }}
          >
            {choix === q.bonne ? '✓ Bien prédit. ' : `✗ C’était « ${q.bonne} ». `}Suivante
          </button>
        )}
      </div>
    </div>
  )
}

/* ========================================================== SIMON ARN === */
// Mémorise et rejoue la séquence de nucléotides de l'ARN messager, jusqu'à 7 lettres.

const NUC = [
  ['A', '#5ad16a'],
  ['U', '#ffd24a'],
  ['G', '#4aa3ff'],
  ['C', '#ff5a7a'],
]

export function SimonArn({ onFin }) {
  const [seq, setSeq] = useState(() => [Math.floor(Math.random() * 4), Math.floor(Math.random() * 4), Math.floor(Math.random() * 4)])
  const [montre, setMontre] = useState(-1) // index de la lettre allumée
  const [saisie, setSaisie] = useState([])
  const [phase, setPhase] = useState('voir') // voir | jouer | fin
  const [gagne, setGagne] = useState(false)
  const minuteurs = useRef([])

  useEffect(() => {
    if (phase !== 'voir') return
    minuteurs.current.forEach(clearTimeout)
    minuteurs.current = []
    seq.forEach((n, i) => {
      minuteurs.current.push(setTimeout(() => setMontre(i), 700 + i * 650))
      minuteurs.current.push(setTimeout(() => setMontre(-1), 700 + i * 650 + 420))
    })
    minuteurs.current.push(setTimeout(() => setPhase('jouer'), 700 + seq.length * 650))
    return () => minuteurs.current.forEach(clearTimeout)
  }, [phase, seq])

  const appuyer = (k) => {
    if (phase !== 'jouer') return
    const s = [...saisie, k]
    if (seq[s.length - 1] !== k) {
      setPhase('fin')
      setGagne(false)
      return
    }
    if (s.length === seq.length) {
      if (seq.length >= 7) {
        setPhase('fin')
        setGagne(true)
        return
      }
      setSeq([...seq, Math.floor(Math.random() * 4)])
      setSaisie([])
      setPhase('voir')
      return
    }
    setSaisie(s)
  }
  useEffect(() => {
    const t = (e) => {
      const k = 'AUGC'.indexOf(e.key.toUpperCase())
      if (k >= 0) appuyer(k)
    }
    window.addEventListener('keydown', t)
    return () => window.removeEventListener('keydown', t)
  })

  const allume = phase === 'voir' ? seq[montre] : null
  return (
    <div className="mj-pile">
      <p className="mj-score" aria-live="polite">
        Séquence : {seq.length} / 7 lettres · {phase === 'voir' ? 'Mémorise…' : phase === 'jouer' ? `À toi (${saisie.length}/${seq.length})` : ''}
      </p>
      <div className="mj-simon">
        {NUC.map(([l, c], k) => (
          <button
            key={l}
            type="button"
            className={`mj-simon__pad${allume === k && montre >= 0 ? ' mj-simon__pad--allume' : ''}`}
            style={{ '--c': c }}
            disabled={phase !== 'jouer'}
            onClick={() => appuyer(k)}
          >
            {l}
          </button>
        ))}
      </div>
      {phase === 'fin' && (
        <Fin gagne={gagne} onFin={onFin} texte={gagne ? 'Ton ARN messager est complet : la protéine se fabrique.' : `Mutation à la lettre ${saisie.length + 1} : la séquence est illisible.`} />
      )}
    </div>
  )
}

/* =================================================== VOIGHT-KAMPFF === */
// Comme dans Blade Runner : à la réponse, devine si c'est un humain ou un réplicant. 5 sur 6.

const ENTRETIENS = [
  ['Vous trouvez une tortue sur le dos dans le désert. Que faites-vous ?', 'Je la retourne… enfin, je crois. Pourquoi il y a une tortue dans le désert ?', true],
  ['Vous trouvez une tortue sur le dos dans le désert. Que faites-vous ?', 'Une tortue retournée perd 0,8 % d’eau par heure. Intervention optimale : rotation de 180°.', false],
  ['Décrivez votre mère en un mot.', 'Euh… « présente ». Ou « bavarde ». Les deux, en fait.', true],
  ['Décrivez votre mère en un mot.', 'Ma mère est une personne. Elle est gentille. Je l’aime à 100 %.', false],
  ['Quel est votre plus vieux souvenir ?', 'Une odeur de crêpes, je devais avoir trois ans. Je ne suis même pas sûr que ce soit vrai.', true],
  ['Quel est votre plus vieux souvenir ?', 'Le 14 mars, 9 h 02, piano de ma sœur, la note la. Tout est parfaitement net.', false],
  ['Un ami vous offre un cadeau horrible. Vous dites ?', '« Oh… merci ! » avec un sourire un peu trop large.', true],
  ['Un ami vous offre un cadeau horrible. Vous dites ?', 'Ce cadeau ne correspond pas à mes préférences. Je propose un échange.', false],
  ['Qu’est-ce qui vous fait rire ?', 'Les chutes de mon chat. Et mes propres blagues nulles.', true],
  ['Qu’est-ce qui vous fait rire ?', 'L’humour est une incongruité inattendue. Ha. Ha. Ha.', false],
]

export function VoightKampff({ onFin }) {
  const serie = useMemo(() => melanger(ENTRETIENS).slice(0, 6), [])
  const [n, setN] = useState(0)
  const [justes, setJustes] = useState(0)
  const [verdict, setVerdict] = useState(null)
  if (n >= serie.length)
    return (
      <div className="mj-pile">
        <Fin gagne={justes >= 5} onFin={onFin} texte={justes >= 5 ? `${justes}/6 : aucun réplicant ne t’échappe, blade runner.` : `${justes}/6 : un réplicant s’est glissé dans l’atelier…`} />
      </div>
    )
  const [question, reponse, humain] = serie[n]
  return (
    <div className="mj-pile">
      <p className="mj-score">
        Sujet {n + 1} / 6 · Justes : {justes}
      </p>
      <div className="mj-entretien">
        <p className="mj-entretien__q">{question}</p>
        <p className="mj-entretien__r">« {reponse} »</p>
        <div className="mj-pupille" aria-hidden="true" />
      </div>
      <div className="mj-choix">
        {verdict === null ? (
          <>
            <button
              type="button"
              className="mj-bouton"
              onClick={() => {
                setVerdict(true)
                if (humain) setJustes((j) => j + 1)
              }}
            >
              🧑 Humain
            </button>
            <button
              type="button"
              className="mj-bouton"
              onClick={() => {
                setVerdict(false)
                if (!humain) setJustes((j) => j + 1)
              }}
            >
              🤖 Réplicant
            </button>
          </>
        ) : (
          <button
            type="button"
            className="mj-bouton"
            autoFocus
            onClick={() => {
              setN((x) => x + 1)
              setVerdict(null)
            }}
          >
            {verdict === humain ? '✓ Exact. ' : `✗ C’était ${humain ? 'un humain' : 'un réplicant'}. `}Sujet suivant
          </button>
        )}
      </div>
    </div>
  )
}

/* ================================================= CARTES DE SCHRÖDINGER === */
// Un memory quantique : tant qu'une carte n'est pas observée, elle est en superposition.
// Retrouve les 6 paires en moins de 22 observations.

const SYMBOLES = ['🐈', '⚛️', '🌀', '🔮', '🧪', '📦']

export function Schrodinger({ onFin }) {
  const cartes = useMemo(() => melanger([...SYMBOLES, ...SYMBOLES]), [])
  const [vues, setVues] = useState([])
  const [trouvees, setTrouvees] = useState([])
  const [coups, setCoups] = useState(0)
  const bloque = useRef(false)
  const gagne = trouvees.length === cartes.length
  const perdu = !gagne && coups >= 22

  const observer = (i) => {
    if (bloque.current || vues.includes(i) || trouvees.includes(i) || gagne || perdu) return
    const v = [...vues, i]
    setVues(v)
    if (v.length === 2) {
      setCoups((c) => c + 1)
      bloque.current = true
      setTimeout(() => {
        if (cartes[v[0]] === cartes[v[1]]) setTrouvees((t) => [...t, ...v])
        setVues([])
        bloque.current = false
      }, 650)
    }
  }
  return (
    <div className="mj-pile">
      <p className="mj-score">
        Paires : {trouvees.length / 2} / 6 · Observations : {coups} / 22
      </p>
      <div className="mj-memory">
        {cartes.map((s, i) => {
          const ouverte = vues.includes(i) || trouvees.includes(i)
          return (
            <button
              key={i}
              type="button"
              className={`mj-memory__carte${ouverte ? ' mj-memory__carte--vue' : ''}${trouvees.includes(i) ? ' mj-memory__carte--paire' : ''}`}
              onClick={() => observer(i)}
              aria-label={ouverte ? s : 'Carte en superposition'}
            >
              {ouverte ? s : '|ψ⟩'}
            </button>
          )
        })}
      </div>
      {(gagne || perdu) && (
        <Fin gagne={gagne} onFin={onFin} texte={gagne ? 'Toutes les paires observées : la fonction d’onde s’est effondrée en ta faveur.' : 'Trop d’observations : la décohérence a gagné.'} />
      )}
    </div>
  )
}
