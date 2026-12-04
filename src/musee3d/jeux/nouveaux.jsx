/**
 * Neuf mini-jeux de plus, pour que chaque tableau du musée ait son défi :
 * Combler l'ADN, Plus que ce qu'on voit, Le réacteur de Tony, Je suis désolé Dave,
 * Pilule rouge pilule bleue, WALL-E aspire le ciel, Facteur auto-guérisseur,
 * Amarrage, Multipass cellulaire.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Croix, Fin } from './arcade.jsx'

const hasard = (n) => Math.floor(Math.random() * n)
const melanger = (l) => {
  const t = [...l]
  for (let i = t.length - 1; i > 0; i--) {
    const j = hasard(i + 1)
    ;[t[i], t[j]] = [t[j], t[i]]
  }
  return t
}
const cle = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key)

/** Compte à rebours en dixièmes de seconde, arrêté quand `actif` passe à false. */
function useCompteur(depart, actif) {
  const [reste, setReste] = useState(depart)
  useEffect(() => {
    if (!actif) return
    const id = setInterval(() => setReste((r) => Math.max(0, Math.round((r - 0.1) * 10) / 10)), 100)
    return () => clearInterval(id)
  }, [actif])
  return [reste, setReste]
}

/* ========================================================= COMBLER L'ADN === */
// Jurassic Park : les trous du génome du dinosaure sont comblés base par base (A↔T, C↔G).

const BASES = ['A', 'T', 'C', 'G']
const COMPLEMENT = { A: 'T', T: 'A', C: 'G', G: 'C' }

export function ComblerAdn({ onFin }) {
  const brin = useMemo(() => Array.from({ length: 12 }, () => BASES[hasard(4)]), [])
  const [n, setN] = useState(0)
  const [erreurs, setErreurs] = useState(0)
  const gagne = n >= brin.length
  const [reste] = useCompteur(25, !gagne && erreurs <= 2)
  const fini = gagne || erreurs > 2 || reste <= 0

  const poser = (b) => {
    if (fini) return
    if (COMPLEMENT[brin[n]] === b) setN((x) => x + 1)
    else setErreurs((e) => e + 1)
  }
  useEffect(() => {
    const t = (e) => {
      const k = e.key.toUpperCase()
      if (BASES.includes(k)) poser(k)
    }
    window.addEventListener('keydown', t)
    return () => window.removeEventListener('keydown', t)
  })

  return (
    <div className="mj-pile">
      <p className="mj-score">
        Base {Math.min(n + 1, 12)} / 12 · Erreurs : {erreurs} / 2 · {reste.toFixed(1)} s
      </p>
      <div className="mj-brins" aria-label="Double brin d’ADN">
        <div>
          {brin.map((b, i) => (
            <span key={i} className={`mj-base mj-base--${b}${i === n && !fini ? ' mj-base--cible' : ''}`}>
              {b}
            </span>
          ))}
        </div>
        <div>
          {brin.map((b, i) => (
            <span key={i} className={`mj-base${i < n ? ` mj-base--${COMPLEMENT[b]}` : ' mj-base--vide'}`}>
              {i < n ? COMPLEMENT[b] : i === n ? '?' : '·'}
            </span>
          ))}
        </div>
      </div>
      {fini ? (
        <Fin
          gagne={gagne}
          onFin={onFin}
          texte={gagne ? 'Brin complet, le dinosaure peut éclore. La vie trouve toujours un chemin.' : erreurs > 2 ? 'Trop de bases mal appariées : l’embryon ne tient pas.' : 'Trop lent : le générateur du parc a sauté.'}
        />
      ) : (
        <div className="mj-choix">
          {BASES.map((b) => (
            <button key={b} type="button" className={`mj-bouton mj-bouton--base mj-base--${b}`} onClick={() => poser(b)}>
              {b}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ================================================ PLUS QUE CE QU'ON VOIT === */
// Transformers / AlphaFold : fais pivoter les segments pour replier la chaîne de l'entrée à la sortie.

const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]] // haut, droite, bas, gauche
const T = 4

function genererPliage() {
  for (;;) {
    let x = 0
    let y = hasard(T)
    const depart = y
    const vus = new Set([`${x},${y}`])
    const chemin = new Map([[`${x},${y}`, [3]]])
    let vertical = 0
    for (;;) {
      const options = []
      if (x < T - 1) options.push(1, 1)
      else options.push('sortie', 'sortie')
      for (const d of [0, 2]) {
        const ny = y + DIR[d][1]
        if (ny >= 0 && ny < T && !vus.has(`${x},${ny}`) && vertical < 2) options.push(d)
      }
      const d = options[hasard(options.length)]
      if (d === 'sortie') {
        chemin.get(`${x},${y}`).push(1)
        break
      }
      chemin.get(`${x},${y}`).push(d)
      vertical = d === 1 ? 0 : vertical + 1
      x += DIR[d][0]
      y += DIR[d][1]
      vus.add(`${x},${y}`)
      chemin.set(`${x},${y}`, [(d + 2) % 4])
    }
    if (chemin.size < 6) continue
    const tuiles = []
    for (let j = 0; j < T; j++)
      for (let i = 0; i < T; i++) {
        const liens = chemin.get(`${i},${j}`) ?? (Math.random() < 0.5 ? [0, 2] : [0, 1])
        tuiles.push({ liens, rot: hasard(4) })
      }
    const p = { tuiles, depart }
    if (!flux(p, tuiles.map((t) => t.rot)).sorti) return p
  }
}

/** Suit la chaîne depuis l'entrée : renvoie les cases traversées et si elle ressort à droite. */
function flux({ tuiles, depart }, rots) {
  const allumees = new Set()
  let x = 0
  let y = depart
  let de = 3
  for (;;) {
    if (x < 0 || y < 0 || y >= T) return { allumees, sorti: false }
    if (x >= T) return { allumees, sorti: true }
    const k = y * T + x
    if (allumees.has(k)) return { allumees, sorti: false }
    const liens = tuiles[k].liens.map((d) => (d + rots[k]) % 4)
    if (!liens.includes(de)) return { allumees, sorti: false }
    allumees.add(k)
    const sortie = liens.find((d) => d !== de)
    x += DIR[sortie][0]
    y += DIR[sortie][1]
    de = (sortie + 2) % 4
  }
}

export function Pliage({ onFin }) {
  const niveau = useMemo(() => genererPliage(), [])
  const [rots, setRots] = useState(() => niveau.tuiles.map((t) => t.rot))
  const { allumees, sorti } = flux(niveau, rots)
  const [reste] = useCompteur(60, !sorti)
  const fini = sorti || reste <= 0
  const tourner = (k) => !fini && setRots((r) => r.map((v, i) => (i === k ? (v + 1) % 4 : v)))

  return (
    <div className="mj-pile">
      <p className="mj-score">
        Segments repliés : {allumees.size} · {reste.toFixed(1)} s
      </p>
      <div className="mj-pliage" style={{ '--depart': niveau.depart }}>
        <span className="mj-pliage__entree" aria-hidden="true">
          ▶
        </span>
        {niveau.tuiles.map((t, k) => (
          <button key={k} type="button" className={`mj-tuile${allumees.has(k) ? ' mj-tuile--allumee' : ''}`} onClick={() => tourner(k)} aria-label={`Segment ${k + 1}`}>
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <g transform={`rotate(${rots[k] * 90} 20 20)`}>
                {t.liens.map((d) => (
                  <line key={d} x1="20" y1="20" x2={20 + DIR[d][0] * 20} y2={20 + DIR[d][1] * 20} />
                ))}
                <circle cx="20" cy="20" r="4.5" />
              </g>
            </svg>
          </button>
        ))}
      </div>
      {fini ? (
        <Fin gagne={sorti} onFin={onFin} texte={sorti ? 'La chaîne est repliée, la protéine prend forme : il y a plus que ce qu’on voit.' : 'La chaîne reste en vrac. Cinquante ans de casse-tête, ce n’est pas rien.'} />
      ) : (
        <p className="mj-astuce">Clique un segment pour le faire pivoter. La chaîne doit relier ▶ au bord droit.</p>
      )}
    </div>
  )
}

/* ================================================== LE RÉACTEUR DE TONY === */
// Iron Man : charge le réacteur miniature en arrêtant l'aiguille dans la zone verte, 5 fois sur 6.

const ZONES = [0.24, 0.21, 0.18, 0.16, 0.14, 0.12]

export function Reacteur({ onFin }) {
  const [centres] = useState(() => ZONES.map((w) => w / 2 + 0.05 + Math.random() * (0.9 - w)))
  const [resultats, setResultats] = useState([])
  const [pos, setPos] = useState(0.5)
  const posRef = useRef(0.5)
  const essai = resultats.length
  const rates = resultats.filter((r) => !r).length
  const reussis = essai - rates
  const fini = essai >= ZONES.length || rates > 1
  const gagne = reussis >= 5

  useEffect(() => {
    if (fini) return
    let raf
    const debut = performance.now()
    const vitesse = 2 + essai * 0.35
    const etape = (t) => {
      posRef.current = 0.5 + 0.48 * Math.sin(((t - debut) / 1000) * vitesse)
      setPos(posRef.current)
      raf = requestAnimationFrame(etape)
    }
    raf = requestAnimationFrame(etape)
    return () => cancelAnimationFrame(raf)
  }, [essai, fini])

  const charger = () => {
    if (fini) return
    setResultats((r) => [...r, Math.abs(posRef.current - centres[r.length]) <= ZONES[r.length] / 2])
  }
  useEffect(() => {
    const t = (e) => {
      if (e.key === ' ') {
        e.preventDefault()
        charger()
      }
    }
    window.addEventListener('keydown', t)
    return () => window.removeEventListener('keydown', t)
  })

  return (
    <div className="mj-pile">
      <p className="mj-score">
        Charges réussies : {reussis} / 5 · essai {Math.min(essai + 1, 6)} / 6
      </p>
      <div className="mj-reacteur" aria-hidden="true">
        {ZONES.map((_, i) => (
          <span key={i} className={i < essai ? (resultats[i] ? 'est-ok' : 'est-ko') : i === essai ? 'est-actif' : ''} />
        ))}
      </div>
      <div className="mj-jauge">
        {!fini && <span className="mj-jauge__zone" style={{ left: `${(centres[essai] - ZONES[essai] / 2) * 100}%`, width: `${ZONES[essai] * 100}%` }} />}
        <span className="mj-jauge__aiguille" style={{ left: `${pos * 100}%` }} />
      </div>
      {fini ? (
        <Fin gagne={gagne} onFin={onFin} texte={gagne ? 'Réacteur chargé à bloc. Preuve que Tony Stark a bien un cœur.' : 'Le réacteur cale : retour à l’atelier de la grotte.'} />
      ) : (
        <button type="button" className="mj-bouton mj-bouton--gros" onClick={charger}>
          ⚡ Charger (Espace)
        </button>
      )}
    </div>
  )
}

/* ============================================== JE SUIS DÉSOLÉ, DAVE === */
// 2001, l'Odyssée de l'espace : programme l'agent IA. Chaque commande le fait glisser jusqu'au prochain mur.

const G = 6

function glisser(murs, depart, d, porte) {
  const pas = []
  let [x, y] = depart
  for (;;) {
    const nx = x + DIR[d][0]
    const ny = y + DIR[d][1]
    if (nx < 0 || ny < 0 || nx >= G || ny >= G || murs.has(ny * G + nx)) return { pas, fin: [x, y], porte: false }
    ;[x, y] = [nx, ny]
    pas.push([x, y])
    if (x === porte[0] && y === porte[1]) return { pas, fin: [x, y], porte: true }
  }
}

function genererCarte() {
  for (;;) {
    const murs = new Set()
    for (let k = 0; k < G * G; k++) if (Math.random() < 0.2) murs.add(k)
    const libres = [...Array(G * G).keys()].filter((k) => !murs.has(k))
    const [a, b] = melanger(libres)
    const depart = [a % G, Math.floor(a / G)]
    const porte = [b % G, Math.floor(b / G)]
    // Parcours en largeur sur les glissades : plus courte solution.
    const dist = new Map([[a, 0]])
    const file = [depart]
    let solution = null
    while (file.length && solution === null) {
      const p = file.shift()
      const dp = dist.get(p[1] * G + p[0])
      for (let d = 0; d < 4; d++) {
        const g = glisser(murs, p, d, porte)
        if (g.porte) {
          solution = dp + 1
          break
        }
        const k = g.fin[1] * G + g.fin[0]
        if (!dist.has(k)) {
          dist.set(k, dp + 1)
          file.push(g.fin)
        }
      }
    }
    if (solution >= 3 && solution <= 5) return { murs, depart, porte, solution }
  }
}

const FLECHES = ['↑', '→', '↓', '←']

export function AgentHal({ onFin }) {
  const carte = useMemo(() => genererCarte(), [])
  const max = carte.solution + 2
  const [programme, setProgramme] = useState([])
  const [essais, setEssais] = useState(0)
  const [anim, setAnim] = useState(null) // { chemin, i, reussi, termine }
  const gagne = anim?.termine && anim.reussi
  const perdu = anim?.termine && !anim.reussi && essais >= 3
  const fini = gagne || perdu

  useEffect(() => {
    if (!anim || anim.termine) return
    const id = setTimeout(() => setAnim((a) => (a.i + 1 < a.chemin.length ? { ...a, i: a.i + 1 } : { ...a, termine: true })), 110)
    return () => clearTimeout(id)
  }, [anim])

  const ajouter = (d) => {
    if (fini || (anim && !anim.termine)) return
    if (anim) setAnim(null)
    setProgramme((p) => (p.length < max ? [...p, d] : p))
  }
  const effacer = () => {
    if (fini || (anim && !anim.termine)) return
    if (anim) setAnim(null)
    setProgramme((p) => p.slice(0, -1))
  }
  const executer = () => {
    if (fini || !programme.length || (anim && !anim.termine)) return
    let pos = carte.depart
    const chemin = [pos]
    let reussi = false
    for (const d of programme) {
      const g = glisser(carte.murs, pos, d, carte.porte)
      chemin.push(...g.pas)
      pos = g.fin
      if (g.porte) {
        reussi = true
        break
      }
    }
    if (!reussi) setEssais((e) => e + 1)
    setAnim({ chemin, i: 0, reussi, termine: false })
  }
  useEffect(() => {
    const t = (e) => {
      const i = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key)
      if (i >= 0) {
        e.preventDefault()
        ajouter(i)
      } else if (e.key === 'Backspace') effacer()
      else if (e.key === 'Enter') executer()
    }
    window.addEventListener('keydown', t)
    return () => window.removeEventListener('keydown', t)
  })

  const robot = anim ? anim.chemin[anim.i] : carte.depart
  return (
    <div className="mj-pile">
      <p className="mj-score">
        Essais ratés : {essais} / 3 · programme : {programme.length} / {max} commandes
      </p>
      <div className="mj-grille-agent" role="img" aria-label="Plan du vaisseau">
        {Array.from({ length: G * G }, (_, k) => {
          const x = k % G
          const y = Math.floor(k / G)
          const ici = robot[0] === x && robot[1] === y
          const porte = carte.porte[0] === x && carte.porte[1] === y
          return (
            <span key={k} className={carte.murs.has(k) ? 'est-mur' : ''}>
              {ici ? '🤖' : porte ? '🚪' : ''}
            </span>
          )
        })}
      </div>
      <p className="mj-programme" aria-live="polite">
        {programme.length ? programme.map((d) => FLECHES[d]).join(' ') : 'Programme vide'}
      </p>
      {anim?.termine && !anim.reussi && !perdu && <p className="mj-alerte">« Je suis désolé, Dave. Je crains de ne pas pouvoir faire ça. » Corrige le programme.</p>}
      {fini ? (
        <Fin gagne={gagne} onFin={onFin} texte={gagne ? 'Porte ouverte. Cet agent-là obéit, et sans se rebeller.' : '« Je suis désolé, Dave. » Plus d’essai : l’agent reste bloqué.'} />
      ) : (
        <div className="mj-choix">
          {FLECHES.map((f, d) => (
            <button key={f} type="button" className="mj-bouton mj-bouton--fleche" onClick={() => ajouter(d)} aria-label={`Ajouter ${f}`}>
              {f}
            </button>
          ))}
          <button type="button" className="mj-bouton mj-bouton--fantome" onClick={effacer} aria-label="Effacer la dernière commande">
            ⌫
          </button>
          <button type="button" className="mj-bouton" onClick={executer}>
            ▶ Exécuter
          </button>
        </div>
      )}
    </div>
  )
}

/* ======================================== PILULE ROUGE, PILULE BLEUE === */
// Matrix : choisis la molécule qui s'emboîte exactement dans la poche du récepteur.

function genererManche() {
  const poche = Array.from({ length: 9 }, () => Math.random() < 0.5)
  if (poche.every(Boolean) || !poche.some(Boolean)) poche[4] = !poche[4]
  const bonne = poche.map((v) => !v)
  const vues = new Set([bonne.join()])
  const options = [bonne]
  while (options.length < 4) {
    const leurre = [...bonne]
    const n = 1 + hasard(2)
    for (let k = 0; k < n; k++) {
      const i = hasard(9)
      leurre[i] = !leurre[i]
    }
    if (!vues.has(leurre.join())) {
      vues.add(leurre.join())
      options.push(leurre)
    }
  }
  const melange = melanger(options.map((o, i) => ({ o, juste: i === 0 })))
  return { poche, options: melange }
}

function Motif({ cases, classe }) {
  return (
    <span className={`mj-motif ${classe}`} aria-hidden="true">
      {cases.map((v, i) => (
        <i key={i} className={v ? 'est-plein' : ''} />
      ))}
    </span>
  )
}

export function Pilule({ onFin }) {
  const manches = useMemo(() => Array.from({ length: 5 }, genererManche), [])
  const [n, setN] = useState(0)
  const [clic, setClic] = useState(null)
  const [justes, setJustes] = useState(0)
  const enCours = n < manches.length
  const [reste, setReste] = useCompteur(10, enCours && clic === null)
  const choix = clic ?? (reste === 0 ? -1 : null)
  const m = manches[n]

  const choisir = (i) => {
    if (choix !== null) return
    setClic(i)
    if (m.options[i].juste) setJustes((j) => j + 1)
  }
  const suivante = () => {
    setN((x) => x + 1)
    setClic(null)
    setReste(10)
  }

  if (!enCours)
    return (
      <div className="mj-pile">
        <Fin gagne={justes >= 4} onFin={onFin} texte={justes >= 4 ? `${justes}/5 : la bonne molécule s’emboîte. Bienvenue dans le monde réel.` : `${justes}/5 : mauvaise pilule, retour dans la Matrice.`} />
      </div>
    )
  return (
    <div className="mj-pile">
      <p className="mj-score">
        Récepteur {n + 1} / 5 · Justes : {justes} · {reste.toFixed(1)} s
      </p>
      <div className="mj-recepteur">
        <Motif cases={m.poche} classe="mj-motif--recepteur" />
        <small>Les cases vides forment la poche à remplir</small>
      </div>
      <div className="mj-pilules">
        {m.options.map((opt, i) => (
          <button
            key={i}
            type="button"
            className={`mj-pilule mj-pilule--${i % 2 ? 'bleue' : 'rouge'}${choix !== null ? (opt.juste ? ' est-juste' : i === choix ? ' est-faux' : '') : ''}`}
            onClick={() => choisir(i)}
            disabled={choix !== null}
            aria-label={`Molécule ${i + 1}`}
          >
            <Motif cases={opt.o} classe="" />
          </button>
        ))}
      </div>
      {choix !== null && (
        <button type="button" className="mj-bouton" onClick={suivante}>
          {choix === -1 ? 'Temps écoulé · ' : ''}
          {n + 1 < manches.length ? 'Récepteur suivant →' : 'Voir le résultat'}
        </button>
      )}
    </div>
  )
}

/* ================================================= WALL-E ASPIRE LE CIEL === */
// WALL-E : attrape 15 molécules de CO₂ qui tombent, mais laisse passer l'oxygène.

export function WallE({ onFin }) {
  const toile = useRef(null)
  const sens = useRef(0)
  const viseX = useRef(null)
  const [hud, setHud] = useState({ co2: 0, vies: 3, t: 0 })
  const [fini, setFini] = useState(null)

  useEffect(() => {
    const ctx = toile.current.getContext('2d')
    const s = { x: 150, objets: [], co2: 0, vies: 3, t: 0, prochain: 0.4 }
    let dernier = performance.now()
    let raf
    let image = 0
    const etape = (t) => {
      const dt = Math.min(0.05, (t - dernier) / 1000)
      dernier = t
      s.t += dt
      if (viseX.current !== null) s.x += Math.max(-1, Math.min(1, (viseX.current - s.x) / 20)) * 330 * dt
      else s.x += sens.current * 300 * dt
      s.x = Math.max(32, Math.min(268, s.x))
      s.prochain -= dt
      if (s.prochain <= 0) {
        s.prochain = Math.max(0.32, 0.6 - s.t * 0.008)
        s.objets.push({ x: 20 + Math.random() * 260, y: -16, v: 95 + Math.random() * 60 + s.t * 2.5, co2: Math.random() < 0.68 })
      }
      for (const o of s.objets) o.y += o.v * dt
      s.objets = s.objets.filter((o) => {
        if (o.y > 318 && o.y < 342 && Math.abs(o.x - s.x) < 36) {
          if (o.co2) s.co2++
          else s.vies--
          return false
        }
        return o.y < 380
      })
      // Le ciel s'éclaircit à mesure qu'on capture le CO₂.
      const p = Math.min(1, s.co2 / 15)
      const ciel = ctx.createLinearGradient(0, 0, 0, 360)
      ciel.addColorStop(0, `rgb(${150 - p * 60}, ${130 + p * 60}, ${100 + p * 140})`)
      ciel.addColorStop(1, `rgb(${200 - p * 30}, ${170 + p * 40}, ${120 + p * 80})`)
      ctx.fillStyle = ciel
      ctx.fillRect(0, 0, 300, 360)
      ctx.font = '600 12px Inter, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (const o of s.objets) {
        ctx.fillStyle = o.co2 ? '#3b3632' : '#7cc6ff'
        ctx.beginPath()
        ctx.arc(o.x, o.y, 15, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = o.co2 ? '#f2eee6' : '#0b3555'
        ctx.fillText(o.co2 ? 'CO₂' : 'O₂', o.x, o.y + 1)
      }
      // Petit robot collecteur jaune à chenilles.
      ctx.fillStyle = '#e8b83a'
      ctx.fillRect(s.x - 26, 318, 52, 26)
      ctx.fillStyle = '#5a4a2a'
      ctx.fillRect(s.x - 30, 342, 60, 10)
      ctx.fillStyle = '#2b2b2b'
      ctx.fillRect(s.x - 16, 306, 12, 10)
      ctx.fillRect(s.x + 4, 306, 12, 10)
      if (++image % 4 === 0) setHud({ co2: s.co2, vies: s.vies, t: s.t })
      if (s.co2 >= 15) return setFini({ ok: true, texte: 'Quinze molécules capturées : le ciel redevient bleu. Mission de WALL-E accomplie.' })
      if (s.vies <= 0) return setFini({ ok: false, texte: 'Tu as aspiré l’oxygène aussi : l’air devient irrespirable.' })
      if (s.t >= 40) return setFini({ ok: false, texte: `${s.co2}/15 en 40 s : le smog gagne encore.` })
      raf = requestAnimationFrame(etape)
    }
    raf = requestAnimationFrame(etape)
    const bas = (e) => {
      const k = cle(e)
      if (['ArrowLeft', 'q', 'a'].includes(k)) sens.current = -1
      if (['ArrowRight', 'd'].includes(k)) sens.current = 1
      viseX.current = null
    }
    const haut = (e) => {
      const k = cle(e)
      if (['ArrowLeft', 'q', 'a', 'ArrowRight', 'd'].includes(k)) sens.current = 0
    }
    window.addEventListener('keydown', bas)
    window.addEventListener('keyup', haut)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', bas)
      window.removeEventListener('keyup', haut)
    }
  }, [])

  const suivre = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    viseX.current = ((e.clientX - r.left) / r.width) * 300
  }
  return (
    <div className="mj-pile">
      <p className="mj-score">
        CO₂ capturé : {hud.co2} / 15 · Vies : {'♥'.repeat(Math.max(0, hud.vies))} · {Math.max(0, 40 - hud.t).toFixed(0)} s
      </p>
      <canvas ref={toile} width={300} height={360} className="mj-canvas mj-canvas--haut" onPointerMove={suivre} onPointerDown={suivre} aria-label="Ciel chargé de CO₂ et robot collecteur" />
      {fini ? (
        <Fin gagne={fini.ok} onFin={onFin} texte={fini.texte} />
      ) : (
        <Croix appuyer={([dx]) => ((sens.current = dx), (viseX.current = null))} relacher={() => (sens.current = 0)} />
      )}
    </div>
  )
}

/* ============================================ FACTEUR AUTO-GUÉRISSEUR === */
// Wolverine (X-Men) : referme les fissures avant qu'elles ne cassent le matériau. Tiens 20 secondes.

function tick(j) {
  const cases = [...j.cases]
  let integrite = j.integrite
  let casse = null
  for (let k = 0; k < cases.length; k++) {
    if (cases[k] > 0 && Math.random() < 0.4) cases[k]++
    if (cases[k] >= 3) {
      cases[k] = 0
      integrite--
      casse = k
    }
  }
  const t = j.t + 0.4
  const intactes = cases.map((v, k) => (v === 0 ? k : -1)).filter((k) => k >= 0)
  const apparitions = Math.random() < 0.55 + t * 0.02 ? 1 + (Math.random() < t / 40 ? 1 : 0) : 0
  for (const k of melanger(intactes).slice(0, apparitions)) cases[k] = 1
  return { cases, integrite, t, casse, soignees: j.soignees }
}

export function AutoGuerison({ onFin }) {
  const [jeu, setJeu] = useState({ cases: Array(16).fill(0), integrite: 3, t: 0, casse: null, soignees: 0 })
  const fini = jeu.integrite <= 0 || jeu.t >= 20
  const gagne = fini && jeu.integrite > 0

  useEffect(() => {
    if (fini) return
    const id = setInterval(() => setJeu(tick), 400)
    return () => clearInterval(id)
  }, [fini])

  const soigner = (k) => !fini && setJeu((j) => (j.cases[k] > 0 ? { ...j, cases: j.cases.map((v, i) => (i === k ? 0 : v)), soignees: j.soignees + 1 } : j))

  return (
    <div className="mj-pile">
      <p className="mj-score">
        Intégrité : {'▰'.repeat(Math.max(0, jeu.integrite))}
        {'▱'.repeat(3 - Math.max(0, jeu.integrite))} · fissures refermées : {jeu.soignees} · {Math.max(0, 20 - jeu.t).toFixed(1)} s
      </p>
      <div className="mj-panneaux">
        {jeu.cases.map((v, k) => (
          <button key={k} type="button" className={`mj-panneau mj-panneau--${v}${jeu.casse === k ? ' mj-panneau--casse' : ''}`} onClick={() => soigner(k)} aria-label={v ? `Fissure niveau ${v}` : 'Plaque intacte'}>
            {v === 1 ? '⟋' : v === 2 ? '⟋⟍' : ''}
          </button>
        ))}
      </div>
      {fini && <Fin gagne={gagne} onFin={onFin} texte={gagne ? `${jeu.soignees} fissures refermées : un facteur auto-guérisseur digne de Wolverine.` : 'Le matériau a cédé. Même l’adamantium a ses limites.'} />}
    </div>
  )
}

/* ============================================================ AMARRAGE === */
// Interstellar : la Terre tourne, garde le faisceau de la centrale orbitale verrouillé sur le récepteur.

export function Amarrage({ onFin }) {
  const toile = useRef(null)
  const commande = useRef(0)
  const [verrou, setVerrou] = useState(0)
  const [fini, setFini] = useState(null)

  useEffect(() => {
    const ctx = toile.current.getContext('2d')
    const s = { cible: Math.random() * 6.28, moi: 0, v: 0, t: 0, verrou: 0 }
    let dernier = performance.now()
    let raf
    const etape = (t) => {
      const dt = Math.min(0.05, (t - dernier) / 1000)
      dernier = t
      s.t += dt
      s.cible += (0.7 * Math.sin(s.t * 0.4) + 0.45 * Math.sin(s.t * 1.1 + 1)) * dt
      s.v += commande.current * 2.4 * dt
      s.v *= 0.985
      s.moi += s.v * dt
      const ecart = Math.atan2(Math.sin(s.cible - s.moi), Math.cos(s.cible - s.moi))
      const ok = Math.abs(ecart) < 0.2
      if (ok) s.verrou += dt
      // Dessin : espace, Terre, récepteur, centrale en orbite et son faisceau.
      ctx.fillStyle = '#05070f'
      ctx.fillRect(0, 0, 300, 300)
      for (let k = 0; k < 40; k++) {
        ctx.fillStyle = `rgba(255,255,255,${0.2 + ((k * 37) % 10) / 20})`
        ctx.fillRect((k * 71) % 300, (k * 113) % 300, 1.5, 1.5)
      }
      ctx.fillStyle = '#1f5fa8'
      ctx.beginPath()
      ctx.arc(150, 150, 62, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#3f9a5a'
      ctx.beginPath()
      ctx.arc(150 + Math.cos(s.cible + 2) * 30, 150 + Math.sin(s.cible + 2) * 30, 22, 0, Math.PI * 2)
      ctx.fill()
      const rx = 150 + Math.cos(s.cible) * 62
      const ry = 150 + Math.sin(s.cible) * 62
      ctx.fillStyle = '#ffd23f'
      ctx.beginPath()
      ctx.arc(rx, ry, 7, 0, Math.PI * 2)
      ctx.fill()
      const sx = 150 + Math.cos(s.moi) * 125
      const sy = 150 + Math.sin(s.moi) * 125
      ctx.strokeStyle = ok ? 'rgba(91, 224, 122, 0.9)' : 'rgba(255, 120, 90, 0.55)'
      ctx.lineWidth = ok ? 4 : 2
      ctx.beginPath()
      ctx.moveTo(sx, sy)
      ctx.lineTo(150 + Math.cos(s.moi) * 62, 150 + Math.sin(s.moi) * 62)
      ctx.stroke()
      ctx.save()
      ctx.translate(sx, sy)
      ctx.rotate(s.moi)
      ctx.fillStyle = '#9fb7d8'
      ctx.fillRect(-6, -22, 12, 44)
      ctx.fillStyle = '#e6e9ef'
      ctx.fillRect(-9, -6, 18, 12)
      ctx.restore()
      setVerrou(s.verrou)
      if (s.verrou >= 6) return setFini({ ok: true, texte: '« Ce n’est pas possible. — Non, c’est nécessaire. » Faisceau verrouillé, l’énergie arrive au sol.' })
      if (s.t >= 30) return setFini({ ok: false, texte: `Verrouillé ${s.verrou.toFixed(1)} s sur 6 : le récepteur a décroché.` })
      raf = requestAnimationFrame(etape)
    }
    raf = requestAnimationFrame(etape)
    const bas = (e) => {
      const k = cle(e)
      if (['ArrowLeft', 'q', 'a'].includes(k)) commande.current = -1
      if (['ArrowRight', 'd'].includes(k)) commande.current = 1
    }
    const haut = (e) => {
      const k = cle(e)
      if (['ArrowLeft', 'q', 'a', 'ArrowRight', 'd'].includes(k)) commande.current = 0
    }
    window.addEventListener('keydown', bas)
    window.addEventListener('keyup', haut)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', bas)
      window.removeEventListener('keyup', haut)
    }
  }, [])

  const maintenir = (v) => ({
    onPointerDown: (e) => {
      e.preventDefault()
      commande.current = v
    },
    onPointerUp: () => (commande.current = 0),
    onPointerLeave: () => (commande.current = 0),
  })
  return (
    <div className="mj-pile">
      <p className="mj-score">Faisceau verrouillé : {Math.min(6, verrou).toFixed(1)} / 6 s</p>
      <canvas ref={toile} width={300} height={300} className="mj-canvas" aria-label="Centrale solaire en orbite autour de la Terre" />
      {fini ? (
        <Fin gagne={fini.ok} onFin={onFin} texte={fini.texte} />
      ) : (
        <div className="mj-choix">
          <button type="button" className="mj-bouton mj-bouton--gros" {...maintenir(-1)}>
            ⟲ Rétrograde
          </button>
          <button type="button" className="mj-bouton mj-bouton--gros" {...maintenir(1)}>
            Prograde ⟳
          </button>
        </div>
      )}
    </div>
  )
}

/* ================================================= MULTIPASS CELLULAIRE === */
// Le Cinquième Élément : imprime l'organe couche par couche. Ce qui dépasse est perdu.

const COUCHES = 8
const H_COUCHE = 34

export function Multipass({ onFin }) {
  const toile = useRef(null)
  const etat = useRef({ couches: [{ x: 80, w: 140 }], x: 0, sens: 1 })
  const [hud, setHud] = useState(1)
  const [fini, setFini] = useState(null)

  useEffect(() => {
    if (fini) return
    const ctx = toile.current.getContext('2d')
    let dernier = performance.now()
    let raf
    const etape = (t) => {
      const dt = Math.min(0.05, (t - dernier) / 1000)
      dernier = t
      const s = etat.current
      const haut = s.couches[s.couches.length - 1]
      const v = 140 + s.couches.length * 24
      s.x += s.sens * v * dt
      if (s.x <= 0) {
        s.x = 0
        s.sens = 1
      }
      if (s.x + haut.w >= 300) {
        s.x = 300 - haut.w
        s.sens = -1
      }
      ctx.fillStyle = '#fdf3f1'
      ctx.fillRect(0, 0, 300, 360)
      ctx.strokeStyle = 'rgba(160, 60, 70, 0.15)'
      for (let k = 0; k < COUCHES; k++) ctx.strokeRect(0.5, 360 - (k + 1) * H_COUCHE + 0.5, 299, H_COUCHE)
      s.couches.forEach((c, k) => {
        ctx.fillStyle = `hsl(${350 - k * 4}, 62%, ${62 - k * 2}%)`
        ctx.fillRect(c.x, 360 - (k + 1) * H_COUCHE, c.w, H_COUCHE - 3)
      })
      const y = 360 - (s.couches.length + 1) * H_COUCHE
      ctx.fillStyle = 'rgba(200, 70, 90, 0.75)'
      ctx.fillRect(s.x, y, haut.w, H_COUCHE - 3)
      ctx.fillStyle = '#444'
      ctx.fillRect(s.x + haut.w / 2 - 10, y - 12, 20, 10)
      raf = requestAnimationFrame(etape)
    }
    raf = requestAnimationFrame(etape)
    return () => cancelAnimationFrame(raf)
  }, [fini])

  const deposer = () => {
    if (fini) return
    const s = etat.current
    const haut = s.couches[s.couches.length - 1]
    const g = Math.max(s.x, haut.x)
    const d = Math.min(s.x + haut.w, haut.x + haut.w)
    if (d - g < 4) return setFini({ ok: false, texte: 'La couche a glissé dans le vide : l’impression est à reprendre.' })
    s.couches.push({ x: g, w: d - g })
    s.x = s.sens > 0 ? 0 : 300 - (d - g)
    setHud(s.couches.length)
    if (s.couches.length > COUCHES) setFini({ ok: true, texte: 'Organe imprimé couche par couche, à partir de tes cellules. Leeloo Dallas, multipass !' })
  }
  useEffect(() => {
    const t = (e) => {
      if (e.key === ' ') {
        e.preventDefault()
        deposer()
      }
    }
    window.addEventListener('keydown', t)
    return () => window.removeEventListener('keydown', t)
  })

  return (
    <div className="mj-pile">
      <p className="mj-score">
        Couches imprimées : {Math.min(hud - 1, COUCHES)} / {COUCHES}
      </p>
      <canvas ref={toile} width={300} height={360} className="mj-canvas mj-canvas--haut" onPointerDown={deposer} aria-label="Bio-imprimante" />
      {fini ? (
        <Fin gagne={fini.ok} onFin={onFin} texte={fini.texte} />
      ) : (
        <button type="button" className="mj-bouton mj-bouton--gros" onClick={deposer}>
          🧬 Déposer la couche (Espace)
        </button>
      )}
    </div>
  )
}
