/**
 * Mini-jeux « d'arcade » dessinés dans un <canvas> : Serpent, Atterrissage, Plasma, La Force.
 * Chaque jeu reçoit `onFin(gagne)` et se joue au clavier, à la souris ou au doigt.
 */
import { useEffect, useRef, useState } from 'react'

/** Touches fléchées + ZQSD → direction. */
const SENS = {
  ArrowUp: [0, -1], z: [0, -1], w: [0, -1],
  ArrowDown: [0, 1], s: [0, 1],
  ArrowLeft: [-1, 0], q: [-1, 0], a: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0],
}
const cle = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key)

/** Croix directionnelle tactile. */
export function Croix({ appuyer, relacher }) {
  const b = (nom, sens, fl) => (
    <button
      type="button"
      className={`mj-croix__${nom}`}
      aria-label={nom}
      onPointerDown={(e) => {
        e.preventDefault()
        appuyer(sens)
      }}
      onPointerUp={() => relacher?.(sens)}
      onPointerLeave={() => relacher?.(sens)}
    >
      {fl}
    </button>
  )
  return (
    <div className="mj-croix">
      {b('haut', [0, -1], '▲')}
      {b('gauche', [-1, 0], '◀')}
      {b('droite', [1, 0], '▶')}
      {b('bas', [0, 1], '▼')}
    </div>
  )
}

/* ============================================================ SERPENT === */
// Le jeu du serpent des téléphones à touches : mange 8 applications sans te mordre la queue.

const N = 15
const APPS = ['📷', '🗺️', '🎵', '💬', '📧', '☀️', '🛒', '🎮']

export function Serpent({ onFin }) {
  const toile = useRef(null)
  const jeu = useRef(null)
  const [score, setScore] = useState(0)
  const [fini, setFini] = useState(null)

  useEffect(() => {
    const placer = (corps) => {
      let p
      do p = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)]
      while (corps.some(([x, y]) => x === p[0] && y === p[1]))
      return p
    }
    const corps = [[7, 8], [7, 9], [7, 10]]
    jeu.current = { corps, sens: [0, -1], prochain: [0, -1], pomme: placer(corps), n: 0 }
    const ctx = toile.current.getContext('2d')
    const T = toile.current.width / N
    const dessiner = () => {
      const g = jeu.current
      ctx.fillStyle = '#9bbc0f'
      ctx.fillRect(0, 0, N * T, N * T)
      ctx.fillStyle = 'rgba(15,56,15,0.08)'
      for (let i = 0; i < N; i++) for (let j = (i % 2); j < N; j += 2) ctx.fillRect(i * T, j * T, T, T)
      ctx.font = `${T * 0.8}px serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(APPS[g.n % APPS.length], g.pomme[0] * T + T / 2, g.pomme[1] * T + T / 2 + 1)
      g.corps.forEach(([x, y], i) => {
        ctx.fillStyle = i ? '#306230' : '#0f380f'
        ctx.fillRect(x * T + 1, y * T + 1, T - 2, T - 2)
      })
    }
    dessiner()
    const id = setInterval(() => {
      const g = jeu.current
      g.sens = g.prochain
      const [hx, hy] = g.corps[0]
      const tete = [(hx + g.sens[0] + N) % N, (hy + g.sens[1] + N) % N]
      if (g.corps.some(([x, y]) => x === tete[0] && y === tete[1])) {
        clearInterval(id)
        setFini('perdu')
        return
      }
      g.corps.unshift(tete)
      if (tete[0] === g.pomme[0] && tete[1] === g.pomme[1]) {
        g.n++
        setScore(g.n)
        if (g.n >= 8) {
          clearInterval(id)
          dessiner()
          setFini('gagne')
          return
        }
        g.pomme = placer(g.corps)
      } else g.corps.pop()
      dessiner()
    }, 160)
    const touche = (e) => {
      const s = SENS[cle(e)]
      if (!s) return
      e.preventDefault()
      tourner(s)
    }
    window.addEventListener('keydown', touche)
    return () => {
      clearInterval(id)
      window.removeEventListener('keydown', touche)
    }
  }, [])

  function tourner(s) {
    const g = jeu.current
    if (g && !(s[0] === -g.sens[0] && s[1] === -g.sens[1])) g.prochain = s
  }

  return (
    <div className="mj-pile">
      <p className="mj-score" aria-live="polite">Applications : {score} / 8</p>
      <div className="mj-telephone">
        <canvas ref={toile} width={300} height={300} className="mj-canvas" aria-label="Plateau du serpent" />
      </div>
      {fini ? (
        <Fin gagne={fini === 'gagne'} onFin={onFin} texte={fini === 'gagne' ? 'Ton téléphone est plein d’applications !' : 'Le serpent s’est mordu la queue.'} />
      ) : (
        <Croix appuyer={tourner} />
      )}
    </div>
  )
}

/* ======================================================= ATTERRISSAGE === */
// Pose le premier étage sur la barge : moins de 4 m/s à l'arrivée, avec le carburant qui reste.

export function Atterrissage({ onFin }) {
  const toile = useRef(null)
  const pousse = useRef(false)
  const [hud, setHud] = useState({ h: 120, v: 0, f: 100 })
  const [fini, setFini] = useState(null)

  useEffect(() => {
    const ctx = toile.current.getContext('2d')
    const s = { h: 120, v: 0, f: 100, x: 0, vx: (Math.random() - 0.5) * 1.2 }
    let dernier = performance.now()
    let raf
    let image = 0
    const etape = (t) => {
      const dt = Math.min(0.05, (t - dernier) / 1000)
      dernier = t
      const allume = pousse.current && s.f > 0
      s.v += (9.8 * 0.55 - (allume ? 14 : 0)) * dt // vitesse vers le bas
      if (allume) s.f = Math.max(0, s.f - 16 * dt)
      s.h -= s.v * dt
      s.x += s.vx * dt
      // Dessin
      const W = 300
      const Hc = 400
      const g = ctx.createLinearGradient(0, 0, 0, Hc)
      g.addColorStop(0, '#2d2a3e')
      g.addColorStop(0.7, '#a0563b')
      g.addColorStop(1, '#e7b77a')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, Hc)
      ctx.fillStyle = '#1d3b4a'
      ctx.fillRect(0, Hc - 40, W, 40)
      ctx.fillStyle = '#2a2a2a'
      ctx.fillRect(W / 2 - 50, Hc - 46, 100, 8)
      const y = Hc - 46 - Math.max(0, s.h) * 2.7
      const x = W / 2 + s.x * 6
      if (allume) {
        ctx.fillStyle = '#ffb347'
        ctx.beginPath()
        ctx.moveTo(x - 6, y)
        ctx.lineTo(x, y + 18 + Math.random() * 14)
        ctx.lineTo(x + 6, y)
        ctx.fill()
      }
      ctx.fillStyle = '#f2f2f2'
      ctx.fillRect(x - 6, y - 60, 12, 60)
      ctx.fillStyle = '#2b2b2b'
      ctx.fillRect(x - 6, y - 52, 12, 5)
      ctx.strokeStyle = '#3a3a3a'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(x - 6, y - 6)
      ctx.lineTo(x - 14, y + 2)
      ctx.moveTo(x + 6, y - 6)
      ctx.lineTo(x + 14, y + 2)
      ctx.stroke()
      if (++image % 4 === 0) setHud({ h: Math.max(0, s.h), v: s.v, f: s.f })
      if (s.h <= 0) {
        const surBarge = Math.abs(s.x * 6) < 44
        const ok = s.v < 4 && surBarge
        setHud({ h: 0, v: s.v, f: s.f })
        setFini({ ok, texte: ok ? `Posé à ${s.v.toFixed(1)} m/s. The Falcon has landed.` : !surBarge ? 'À côté de la barge : plouf.' : `Impact à ${s.v.toFixed(1)} m/s : rapid unscheduled disassembly.` })
        return
      }
      raf = requestAnimationFrame(etape)
    }
    raf = requestAnimationFrame(etape)
    const bas = (e) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || cle(e) === 'z' || cle(e) === 'w') {
        e.preventDefault()
        pousse.current = true
      }
    }
    const haut = () => (pousse.current = false)
    window.addEventListener('keydown', bas)
    window.addEventListener('keyup', haut)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', bas)
      window.removeEventListener('keyup', haut)
    }
  }, [])

  return (
    <div className="mj-pile">
      <p className="mj-score">
        Altitude {hud.h.toFixed(0)} m · Vitesse <strong className={hud.v > 3 ? 'mj-alerte' : ''}>{hud.v.toFixed(1)} m/s</strong> · Carburant{' '}
        {hud.f.toFixed(0)} %
      </p>
      <canvas ref={toile} width={300} height={400} className="mj-canvas mj-canvas--haut" aria-label="Fusée en descente" />
      {fini ? (
        <Fin gagne={fini.ok} onFin={onFin} texte={fini.texte} />
      ) : (
        <button
          type="button"
          className="mj-bouton mj-bouton--gros"
          onPointerDown={() => (pousse.current = true)}
          onPointerUp={() => (pousse.current = false)}
          onPointerLeave={() => (pousse.current = false)}
        >
          🔥 Maintenir pour allumer les moteurs (Espace)
        </button>
      )}
    </div>
  )
}

/* ============================================================= PLASMA === */
// Garde le plasma au centre du tokamak pendant 20 s : il dérive, tu corriges avec les aimants.

export function Plasma({ onFin }) {
  const toile = useRef(null)
  const force = useRef([0, 0])
  const [temps, setTemps] = useState(0)
  const [fini, setFini] = useState(null)

  useEffect(() => {
    const ctx = toile.current.getContext('2d')
    const s = { x: 0, y: 0, vx: 0, vy: 0, t: 0, ang: Math.random() * Math.PI * 2 }
    let dernier = performance.now()
    let raf
    const etape = (t) => {
      const dt = Math.min(0.05, (t - dernier) / 1000)
      dernier = t
      s.t += dt
      // Dérive : une poussée qui tourne lentement et grandit avec le temps, plus un peu de bruit.
      s.ang += (Math.random() - 0.5) * 2 * dt
      const derive = 20 + s.t * 2.5
      const bruit = 18
      s.vx += (Math.cos(s.ang) * derive + (Math.random() - 0.5) * bruit + force.current[0] * 90) * dt
      s.vy += (Math.sin(s.ang) * derive + (Math.random() - 0.5) * bruit + force.current[1] * 90) * dt
      s.vx *= 0.985
      s.vy *= 0.985
      s.x += s.vx * dt
      s.y += s.vy * dt
      const r = Math.hypot(s.x, s.y)
      ctx.fillStyle = '#0e1018'
      ctx.fillRect(0, 0, 300, 300)
      ctx.strokeStyle = '#b8860b'
      ctx.lineWidth = 14
      ctx.beginPath()
      ctx.arc(150, 150, 128, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = r > 70 ? 'rgba(255,80,80,0.5)' : 'rgba(159,214,232,0.25)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(150, 150, 100, 0, Math.PI * 2)
      ctx.stroke()
      const g = ctx.createRadialGradient(150 + s.x, 150 + s.y, 2, 150 + s.x, 150 + s.y, 34)
      g.addColorStop(0, '#fff')
      g.addColorStop(0.35, '#ff9ad0')
      g.addColorStop(1, 'rgba(255,80,160,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(150 + s.x, 150 + s.y, 34, 0, Math.PI * 2)
      ctx.fill()
      setTemps(s.t)
      if (r > 100) {
        setFini({ ok: false, texte: `Le plasma touche la paroi après ${s.t.toFixed(1)} s : disruption !` })
        return
      }
      if (s.t >= 20) {
        setFini({ ok: true, texte: '20 secondes de plasma stable. Great Scott, ça marche !' })
        return
      }
      raf = requestAnimationFrame(etape)
    }
    raf = requestAnimationFrame(etape)
    const bas = (e) => {
      const d = SENS[cle(e)]
      if (!d) return
      e.preventDefault()
      force.current = [d[0] || force.current[0], d[1] || force.current[1]]
    }
    const haut = (e) => {
      const d = SENS[cle(e)]
      if (!d) return
      force.current = [d[0] ? 0 : force.current[0], d[1] ? 0 : force.current[1]]
    }
    window.addEventListener('keydown', bas)
    window.addEventListener('keyup', haut)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', bas)
      window.removeEventListener('keyup', haut)
    }
  }, [])

  return (
    <div className="mj-pile">
      <p className="mj-score">Confinement : {Math.min(20, temps).toFixed(1)} / 20 s</p>
      <canvas ref={toile} width={300} height={300} className="mj-canvas" aria-label="Tokamak vu de dessus" />
      {fini ? (
        <Fin gagne={fini.ok} onFin={onFin} texte={fini.texte} />
      ) : (
        <Croix appuyer={(d) => (force.current = d)} relacher={() => (force.current = [0, 0])} />
      )}
    </div>
  )
}

/* =========================================================== LA FORCE === */
// Concentre-toi (maintiens appuyé) pour faire léviter le curseur dans la zone, 6 s au total.

export function LaForce({ onFin }) {
  const toile = useRef(null)
  const concentre = useRef(false)
  const [dans, setDans] = useState(0)
  const [fini, setFini] = useState(null)

  useEffect(() => {
    const ctx = toile.current.getContext('2d')
    const s = { y: 0.1, v: 0, t: 0, dans: 0 }
    let dernier = performance.now()
    let raf
    const etape = (t) => {
      const dt = Math.min(0.05, (t - dernier) / 1000)
      dernier = t
      s.t += dt
      s.v += (concentre.current ? 1.5 : -1.1) * dt
      s.v *= 0.94
      s.y = Math.max(0, Math.min(1, s.y + s.v * dt * 1.6))
      if (s.y === 0 || s.y === 1) s.v = 0
      const centre = 0.5 + Math.sin(s.t * 0.9) * 0.28 + Math.sin(s.t * 2.3) * 0.06
      const zone = [centre - 0.11, centre + 0.11]
      const ok = s.y > zone[0] && s.y < zone[1]
      if (ok) s.dans += dt
      // Dessin : un écran avec la zone cible et le curseur
      ctx.fillStyle = '#e8f4ff'
      ctx.fillRect(0, 0, 300, 360)
      ctx.fillStyle = ok ? 'rgba(74,163,255,0.35)' : 'rgba(74,163,255,0.18)'
      ctx.fillRect(40, (1 - zone[1]) * 340 + 10, 220, (zone[1] - zone[0]) * 340)
      const y = (1 - s.y) * 340 + 10
      ctx.fillStyle = '#111'
      ctx.beginPath()
      ctx.moveTo(150, y - 12)
      ctx.lineTo(150, y + 12)
      ctx.lineTo(156, y + 6)
      ctx.lineTo(161, y + 16)
      ctx.lineTo(165, y + 14)
      ctx.lineTo(160, y + 4)
      ctx.lineTo(168, y + 4)
      ctx.closePath()
      ctx.fill()
      if (concentre.current) {
        ctx.strokeStyle = 'rgba(74,163,255,0.6)'
        ctx.lineWidth = 2
        for (let k = 0; k < 3; k++) {
          ctx.beginPath()
          ctx.arc(150, y, 18 + ((s.t * 40 + k * 14) % 42), 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      setDans(s.dans)
      if (s.dans >= 6) return setFini({ ok: true, texte: 'Le curseur obéit à ta pensée. La Force est avec toi.' })
      if (s.t >= 25) return setFini({ ok: false, texte: `Seulement ${s.dans.toFixed(1)} s dans la zone. Il te faut plus d’entraînement, jeune padawan.` })
      raf = requestAnimationFrame(etape)
    }
    raf = requestAnimationFrame(etape)
    const bas = (e) => {
      if (e.key === ' ') {
        e.preventDefault()
        concentre.current = true
      }
    }
    const haut = (e) => e.key === ' ' && (concentre.current = false)
    window.addEventListener('keydown', bas)
    window.addEventListener('keyup', haut)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', bas)
      window.removeEventListener('keyup', haut)
    }
  }, [])

  return (
    <div className="mj-pile">
      <p className="mj-score">Dans la zone : {Math.min(6, dans).toFixed(1)} / 6 s</p>
      <canvas ref={toile} width={300} height={360} className="mj-canvas mj-canvas--haut" aria-label="Écran contrôlé par la pensée" />
      {fini ? (
        <Fin gagne={fini.ok} onFin={onFin} texte={fini.texte} />
      ) : (
        <button
          type="button"
          className="mj-bouton mj-bouton--gros"
          onPointerDown={() => (concentre.current = true)}
          onPointerUp={() => (concentre.current = false)}
          onPointerLeave={() => (concentre.current = false)}
        >
          🧠 Maintenir pour se concentrer (Espace)
        </button>
      )}
    </div>
  )
}

/** Écran de fin commun. */
export function Fin({ gagne, texte, onFin }) {
  const bouton = useRef(null)
  useEffect(() => bouton.current?.focus(), [])
  return (
    <div className={`mj-fin${gagne ? ' mj-fin--gagne' : ''}`} role="status">
      <p>
        <strong>{gagne ? 'Victoire !' : 'Perdu…'}</strong> {texte}
      </p>
      <button ref={bouton} type="button" className="mj-bouton" onClick={() => onFin(gagne)}>
        {gagne ? 'Encaisser' : 'Continuer'}
      </button>
    </div>
  )
}
