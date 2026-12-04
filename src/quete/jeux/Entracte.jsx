import { useEffect, useRef } from 'react'
import { useTouches, useBoucle, enfoncee, lireAppuis, preparerCanvas, hasard } from '../outils.js'
import Commandes from '../Commandes.jsx'

/*
 * « Les Micro-Machins de Ouario » — l'entracte. Ouario, le cousin jaloux et radin
 * de Marcel (casquette jaune frappée d'un €), enchaîne six micro-jeux de quelques
 * secondes, de plus en plus vite. Parodie assumée des jeux de micro-défis.
 */

const L = 800
const H = 440
const LETTRES = 'ADEFGHJKLMNPRTUVX'

const MICRO = {
  souffle: { consigne: 'SOUFFLE !', aide: 'Martèle Espace pour dépoussiérer la cartouche' },
  attrape: { consigne: 'ATTRAPE !', aide: '← → pour attraper la part de pizza' },
  ecrase: { consigne: 'ÉCRASE !', aide: 'Clique (ou touche) le bug' },
  verse: { consigne: 'VERSE !', aide: 'Maintiens Espace, relâche entre les deux traits' },
  esquive: { consigne: 'SAUTE !', aide: 'Espace pour sauter par-dessus les câbles' },
  reveil: { consigne: 'RÉVEILLE-TOI !', aide: 'Il est 4 h : appuie sur la lettre affichée' },
}

function melanger(alea, liste) {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
}

function nouvelEtat() {
  const alea = hasard(Date.now() % 100000)
  return { alea, ordre: melanger(alea, Object.keys(MICRO)), manche: 0, phase: 'annonce', minuteur: 1.3, reussites: 0, echecs: 0, m: null, fin: null, clic: null }
}

function initialiser(s) {
  const id = s.ordre[s.manche]
  const a = s.alea
  const duree = Math.max(2.8, 4.6 - s.manche * 0.3)
  const base = { id, reussi: null, duree, reste: duree }
  if (id === 'souffle') return { ...base, souffles: 0, cible: 9 + s.manche }
  if (id === 'attrape') return { ...base, bx: L / 2, px: 120 + a() * (L - 240), py: 40, v: 170 + s.manche * 25 }
  if (id === 'ecrase') return { ...base, x: 200 + a() * 400, y: 150 + a() * 180, cap: a() * Math.PI * 2, v: 130 + s.manche * 30 }
  if (id === 'verse') return { ...base, niveau: 0, verse: false, relache: false }
  if (id === 'esquive') return { ...base, saut: 0, vy: 0, cables: [{ x: L + 40 }, { x: L + 340 + a() * 120 }] }
  if (id === 'reveil') return { ...base, lettre: LETTRES[Math.floor(a() * LETTRES.length)] }
  return base
}

export default function Entracte({ onFin }) {
  const canvas = useRef(null)
  const ctx = useRef(null)
  const etat = useRef(null)
  const touches = useTouches()
  const termine = useRef(false)

  useEffect(() => {
    etat.current = nouvelEtat()
    ctx.current = preparerCanvas(canvas.current, L, H)
  }, [])

  useBoucle((dt, t) => {
    const s = etat.current
    if (!s || !ctx.current) return
    mettreAJour(s, dt, touches)
    dessiner(ctx.current, s, t)
    if (s.fin && s.fin.delai <= 0 && !termine.current) {
      termine.current = true
      onFin({
        victoire: s.fin.victoire,
        score: s.reussites * 250,
        details: [
          ['Micro-machins réussis', `${s.reussites} / ${s.ordre.length}`],
          ['Ratés', String(s.echecs)],
        ],
        valeurs: { n: s.reussites, total: s.ordre.length },
      })
    }
  })

  function clic(ev) {
    const r = canvas.current.getBoundingClientRect()
    if (etat.current) etat.current.clic = { x: ((ev.clientX - r.left) / r.width) * L, y: ((ev.clientY - r.top) / r.height) * H }
  }

  return (
    <div className="jeu jeu--entracte">
      <canvas ref={canvas} className="jeu__canvas" style={{ aspectRatio: `${L} / ${H}`, '--ratio': L / H }} role="img" aria-label="Les Micro-Machins de Ouario" onPointerDown={clic} />
      <Commandes
        touches={touches}
        boutons={[
          { code: 'ArrowLeft', label: '◀' },
          { code: 'ArrowRight', label: '▶' },
          { code: 'Space', label: 'Espace', large: true },
        ]}
      />
    </div>
  )
}

function mettreAJour(s, dt, touches) {
  const appuis = lireAppuis(touches)
  const clic = s.clic
  s.clic = null
  if (s.fin) {
    s.fin.delai -= dt
    return
  }
  s.minuteur -= dt
  if (s.phase === 'annonce') {
    if (s.minuteur <= 0) {
      s.m = initialiser(s)
      s.phase = 'jeu'
    }
    return
  }
  if (s.phase === 'verdict') {
    if (s.minuteur <= 0) {
      s.manche++
      if (s.manche >= s.ordre.length) {
        s.fin = { victoire: s.reussites >= 4, delai: 0.4 }
        s.phase = 'bilan'
        return
      }
      s.phase = 'annonce'
      s.minuteur = 1.1
    }
    return
  }
  if (s.phase !== 'jeu') return
  const m = s.m
  m.reste -= dt
  const espace = appuis.has('Space')

  switch (m.id) {
    case 'souffle':
      if (espace) m.souffles++
      if (m.souffles >= m.cible) m.reussi = true
      break
    case 'attrape': {
      const dir = (enfoncee(touches, 'ArrowRight', 'KeyD') ? 1 : 0) - (enfoncee(touches, 'ArrowLeft', 'KeyA', 'KeyQ') ? 1 : 0)
      m.bx = Math.max(60, Math.min(L - 60, m.bx + dir * 520 * dt))
      m.py += m.v * dt
      if (m.py >= 340) m.reussi = Math.abs(m.px - m.bx) < 62
      break
    }
    case 'ecrase':
      m.cap += (s.alea() - 0.5) * 6 * dt
      m.x += Math.cos(m.cap) * m.v * dt
      m.y += Math.sin(m.cap) * m.v * dt
      if (m.x < 60 || m.x > L - 60) m.cap = Math.PI - m.cap
      if (m.y < 90 || m.y > H - 60) m.cap = -m.cap
      m.x = Math.max(60, Math.min(L - 60, m.x))
      m.y = Math.max(90, Math.min(H - 60, m.y))
      if (clic && Math.hypot(clic.x - m.x, clic.y - m.y) < 42) m.reussi = true
      break
    case 'verse':
      if (enfoncee(touches, 'Space')) {
        m.verse = true
        m.niveau += 0.42 * dt
        if (m.niveau > 1) m.reussi = false
      } else if (m.verse && !m.relache) {
        m.relache = true
        m.reussi = m.niveau >= 0.68 && m.niveau <= 0.88
      }
      break
    case 'esquive':
      if (espace && m.saut === 0) m.vy = 520
      if (m.vy || m.saut > 0) {
        m.saut += m.vy * dt
        m.vy -= 1500 * dt
        if (m.saut <= 0) {
          m.saut = 0
          m.vy = 0
        }
      }
      for (const cable of m.cables) {
        cable.x -= (300 + s.manche * 30) * dt
        if (Math.abs(cable.x - 200) < 26 && m.saut < 26) m.reussi = false
      }
      break
    case 'reveil':
      for (const code of appuis) {
        if (!code.startsWith('Key')) continue
        m.reussi = code === `Key${m.lettre}`
      }
      break
    default:
  }

  if (m.reste <= 0 && m.reussi === null) {
    if (m.id === 'esquive') m.reussi = true
    else if (m.id === 'verse') m.reussi = m.niveau >= 0.68 && m.niveau <= 0.88
    else m.reussi = false
  }
  if (m.reussi !== null) {
    if (m.reussi) s.reussites++
    else s.echecs++
    s.phase = 'verdict'
    s.minuteur = 0.9
  }
}

/* ------------------------------ Rendu ------------------------------ */

function dessiner(c, s, t) {
  // Fond rayé jaune et violet, très « Ouario »
  c.fillStyle = '#ffe14d'
  c.fillRect(0, 0, L, H)
  c.fillStyle = '#ffd21f'
  for (let i = -10; i < 30; i++) {
    c.beginPath()
    const x = i * 60 + ((t * 30) % 60)
    c.moveTo(x, 0)
    c.lineTo(x + 30, 0)
    c.lineTo(x - 90, H)
    c.lineTo(x - 120, H)
    c.fill()
  }
  c.textAlign = 'center'
  c.textBaseline = 'middle'

  if (s.phase === 'annonce' || s.phase === 'bilan') {
    ouario(c, 190, 250, t, 1.3)
    const id = s.ordre[Math.min(s.manche, s.ordre.length - 1)]
    c.fillStyle = '#5a1e7a'
    if (s.phase === 'bilan') {
      c.font = '900 40px Inter, system-ui, sans-serif'
      c.fillText(s.reussites >= 4 ? 'OUAHAHA… bien joué.' : 'OUAHAHA ! Raté !', 520, 190)
      c.font = '700 20px Inter, system-ui, sans-serif'
      c.fillText(`${s.reussites} / ${s.ordre.length} micro-machins`, 520, 240)
    } else {
      c.font = '700 16px Inter, system-ui, sans-serif'
      c.fillText(`Micro-machin ${s.manche + 1} / ${s.ordre.length}`, 520, 130)
      const pulse = 1 + Math.sin(t * 12) * 0.04
      c.save()
      c.translate(540, 200)
      c.scale(pulse, pulse)
      c.font = '900 52px Inter, system-ui, sans-serif'
      c.lineWidth = 8
      c.strokeStyle = '#ffffff'
      c.strokeText(MICRO[id].consigne, 0, 0)
      c.fillText(MICRO[id].consigne, 0, 0)
      c.restore()
      c.font = '600 17px Inter, system-ui, sans-serif'
      c.fillText(MICRO[id].aide, 520, 262)
    }
    pastilles(c, s)
    c.textAlign = 'left'
    return
  }

  const m = s.m
  c.fillStyle = 'rgb(255 255 255 / 0.65)'
  c.beginPath()
  c.roundRect(24, 60, L - 48, H - 84, 22)
  c.fill()
  // Mèche de bombe qui se consume (le temps restant)
  const part = Math.max(0, m.reste / m.duree)
  c.strokeStyle = '#5a1e7a'
  c.lineWidth = 6
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(60, 34)
  c.lineTo(60 + (L - 160) * part, 34)
  c.stroke()
  c.fillStyle = '#ff7a1a'
  c.beginPath()
  c.arc(60 + (L - 160) * part, 34, 7 + Math.sin(t * 30) * 2, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#1a1a1a'
  c.beginPath()
  c.arc(L - 70, 34, 20, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#5a1e7a'
  c.font = '900 22px Inter, system-ui, sans-serif'
  c.fillText(MICRO[m.id].consigne, L / 2, 86)

  switch (m.id) {
    case 'souffle':
      cartouche(c, L / 2, 250, m.souffles / m.cible, t)
      break
    case 'attrape':
      pizza(c, m.px, m.py)
      boitePizza(c, m.bx, 360)
      break
    case 'ecrase':
      bug(c, m.x, m.y, m.cap, t, m.reussi)
      break
    case 'verse':
      tasse(c, L / 2, 300, m.niveau, m.verse && !m.relache, t)
      break
    case 'esquive':
      c.fillStyle = '#5a1e7a'
      c.fillRect(40, 340, L - 80, 4)
      coureur(c, 200, 340 - m.saut, t)
      for (const cable of m.cables) cableRoulant(c, cable.x, 326, t)
      break
    case 'reveil':
      reveil(c, L / 2, 240, m.lettre, t)
      break
    default:
  }

  if (s.phase === 'verdict') {
    c.fillStyle = m.reussi ? 'rgb(43 182 115 / 0.92)' : 'rgb(227 25 55 / 0.92)'
    c.beginPath()
    c.roundRect(L / 2 - 170, H / 2 - 40, 340, 80, 40)
    c.fill()
    c.fillStyle = '#fff'
    c.font = '900 34px Inter, system-ui, sans-serif'
    c.fillText(m.reussi ? 'RÉUSSI !' : 'RATÉ !', L / 2, H / 2 + 2)
  }
  pastilles(c, s)
  c.textAlign = 'left'
}

function pastilles(c, s) {
  for (let i = 0; i < s.ordre.length; i++) {
    const fait = i < s.manche || (i === s.manche && s.phase === 'verdict')
    c.fillStyle = fait ? '#5a1e7a' : 'rgb(90 30 122 / 0.2)'
    c.beginPath()
    c.arc(L / 2 - 75 + i * 30, H - 18, 7, 0, Math.PI * 2)
    c.fill()
  }
}

/** Ouario : casquette jaune frappée d'un €, moustache en zigzag, sourire de requin. */
function ouario(c, x, y, t, k) {
  c.save()
  c.translate(x, y + Math.sin(t * 5) * 4)
  c.scale(k, k)
  c.fillStyle = '#7b2fbf'
  c.beginPath()
  c.roundRect(-50, 10, 100, 80, 26)
  c.fill()
  c.fillStyle = '#ffffff'
  c.fillRect(-50, 10, 100, 16)
  c.fillStyle = '#f2b38a'
  c.beginPath()
  c.ellipse(0, -30, 52, 46, 0, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#ff9a7a'
  c.beginPath()
  c.ellipse(0, -18, 20, 15, 0, 0, Math.PI * 2)
  c.fill()
  // Moustache en zigzag
  c.fillStyle = '#2a1a12'
  c.beginPath()
  c.moveTo(-44, -2)
  c.lineTo(-30, -14)
  c.lineTo(-22, -4)
  c.lineTo(-10, -12)
  c.lineTo(0, -4)
  c.lineTo(10, -12)
  c.lineTo(22, -4)
  c.lineTo(30, -14)
  c.lineTo(44, -2)
  c.lineTo(0, 6)
  c.closePath()
  c.fill()
  // Sourire plein de dents
  c.fillStyle = '#ffffff'
  c.beginPath()
  c.moveTo(-26, 8)
  c.quadraticCurveTo(0, 30, 26, 8)
  c.closePath()
  c.fill()
  c.strokeStyle = '#2a1a12'
  c.lineWidth = 1.5
  for (let i = -18; i <= 18; i += 9) {
    c.beginPath()
    c.moveTo(i, 9)
    c.lineTo(i, 18)
    c.stroke()
  }
  // Yeux plissés
  c.lineWidth = 4
  c.beginPath()
  c.moveTo(-28, -44)
  c.lineTo(-12, -38)
  c.moveTo(28, -44)
  c.lineTo(12, -38)
  c.stroke()
  // Casquette jaune et €
  c.fillStyle = '#ffcc00'
  c.strokeStyle = '#5a1e7a'
  c.lineWidth = 3
  c.beginPath()
  c.ellipse(0, -66, 54, 30, 0, Math.PI, Math.PI * 2)
  c.lineTo(66, -64)
  c.lineTo(66, -56)
  c.lineTo(-54, -58)
  c.closePath()
  c.fill()
  c.stroke()
  c.fillStyle = '#ffffff'
  c.beginPath()
  c.arc(0, -78, 15, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#5a1e7a'
  c.font = '900 22px Inter, system-ui, sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('€', 0, -77)
  c.restore()
}

function cartouche(c, x, y, progres, t) {
  c.fillStyle = '#8c8c8c'
  c.beginPath()
  c.roundRect(x - 90, y - 70, 180, 140, [14, 14, 4, 4])
  c.fill()
  c.fillStyle = '#ffffff'
  c.fillRect(x - 66, y - 54, 132, 72)
  c.fillStyle = '#5a1e7a'
  c.font = '900 16px Inter, system-ui, sans-serif'
  c.fillText('JEU (CONTREFAIT)', x, y - 18)
  c.fillStyle = '#d4a017'
  for (let i = 0; i < 9; i++) c.fillRect(x - 80 + i * 18, y + 54, 10, 16)
  // Poussière qui disparaît
  const reste = Math.max(0, 1 - progres)
  c.fillStyle = `rgb(130 110 90 / ${0.8 * reste})`
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4
    c.beginPath()
    c.arc(x + Math.cos(a) * (60 + (i % 5) * 8) + Math.sin(t * 8 + i) * progres * 30, y + 70 + Math.sin(a) * 18 - progres * 40, 5, 0, Math.PI * 2)
    c.fill()
  }
  c.fillStyle = '#5a1e7a'
  c.font = '700 15px Inter, system-ui, sans-serif'
  c.fillText(`Souffles : ${Math.min(100, Math.round(progres * 100))} %`, x, y + 110)
}

function pizza(c, x, y) {
  c.fillStyle = '#f2c14e'
  c.beginPath()
  c.moveTo(x, y + 34)
  c.lineTo(x - 30, y - 20)
  c.quadraticCurveTo(x, y - 34, x + 30, y - 20)
  c.closePath()
  c.fill()
  c.fillStyle = '#c0392b'
  for (const [dx, dy] of [[-8, -12], [10, -8], [0, 8]]) {
    c.beginPath()
    c.arc(x + dx, y + dy, 5, 0, Math.PI * 2)
    c.fill()
  }
}

function boitePizza(c, x, y) {
  c.fillStyle = '#d9b382'
  c.fillRect(x - 60, y - 6, 120, 30)
  c.fillStyle = '#b48a5a'
  c.fillRect(x - 60, y - 6, 120, 6)
  c.fillStyle = '#5a1e7a'
  c.font = '800 11px Inter, system-ui, sans-serif'
  c.fillText('PIZZA DE 3 H DU MATIN', x, y + 12)
}

function bug(c, x, y, cap, t, ecrase) {
  c.save()
  c.translate(x, y)
  c.rotate(cap + Math.PI / 2)
  if (ecrase) c.scale(1.4, 0.3)
  c.strokeStyle = '#1a1a1a'
  c.lineWidth = 3
  for (let i = -1; i <= 1; i++) {
    const p = Math.sin(t * 30 + i) * 4
    c.beginPath()
    c.moveTo(-14, i * 10)
    c.lineTo(-28, i * 12 + p)
    c.moveTo(14, i * 10)
    c.lineTo(28, i * 12 - p)
    c.stroke()
  }
  c.fillStyle = '#2bb673'
  c.beginPath()
  c.ellipse(0, 0, 16, 22, 0, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#1a1a1a'
  c.beginPath()
  c.arc(0, -22, 9, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#ffffff'
  c.font = '800 9px "Courier New", monospace'
  c.fillText('404', 0, 4)
  c.restore()
}

function tasse(c, x, y, niveau, verse, t) {
  // Cafetière
  if (verse) {
    c.strokeStyle = '#5b3a1e'
    c.lineWidth = 6
    c.beginPath()
    c.moveTo(x + 18, y - 150)
    c.lineTo(x + 6 + Math.sin(t * 20), y - 10)
    c.stroke()
  }
  c.fillStyle = '#333'
  c.beginPath()
  c.roundRect(x + 10, y - 220, 60, 74, 10)
  c.fill()
  // Tasse
  const h = 120
  c.fillStyle = '#ffffff'
  c.strokeStyle = '#5a1e7a'
  c.lineWidth = 4
  c.beginPath()
  c.roundRect(x - 60, y - h, 120, h, [0, 0, 18, 18])
  c.fill()
  c.stroke()
  c.beginPath()
  c.arc(x + 70, y - h / 2, 20, -Math.PI / 2, Math.PI / 2)
  c.stroke()
  const n = Math.min(1.05, niveau)
  c.fillStyle = '#6b3d1f'
  c.fillRect(x - 58, y - h * n, 116, h * n - 2)
  // Les deux traits
  c.strokeStyle = '#2bb673'
  c.lineWidth = 3
  for (const v of [0.68, 0.88]) {
    c.beginPath()
    c.moveTo(x - 80, y - h * v)
    c.lineTo(x + 80, y - h * v)
    c.stroke()
  }
  c.fillStyle = '#5a1e7a'
  c.font = '700 14px Inter, system-ui, sans-serif'
  c.fillText('Café n°14 de la nuit', x, y + 26)
}

function coureur(c, x, y, t) {
  const p = Math.sin(t * 18) * 6
  c.strokeStyle = '#5a1e7a'
  c.lineWidth = 6
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(x, y - 30)
  c.lineTo(x - 8 + p, y)
  c.moveTo(x, y - 30)
  c.lineTo(x + 8 - p, y)
  c.moveTo(x, y - 30)
  c.lineTo(x, y - 60)
  c.stroke()
  c.fillStyle = '#f2b38a'
  c.beginPath()
  c.arc(x, y - 72, 12, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#3643ba'
  c.fillRect(x - 12, y - 86, 24, 6)
}

function cableRoulant(c, x, y, t) {
  c.save()
  c.translate(x, y)
  c.rotate(-t * 8)
  c.strokeStyle = '#1a1a1a'
  c.lineWidth = 6
  c.beginPath()
  c.arc(0, 0, 14, 0, Math.PI * 1.7)
  c.stroke()
  c.fillStyle = '#3643ba'
  c.fillRect(10, -4, 10, 8)
  c.restore()
}

function reveil(c, x, y, lettre, t) {
  const tremble = Math.sin(t * 50) * 4
  c.save()
  c.translate(x + tremble, y)
  c.fillStyle = '#e63946'
  c.beginPath()
  c.arc(-48, -70, 22, 0, Math.PI * 2)
  c.arc(48, -70, 22, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#ffffff'
  c.strokeStyle = '#e63946'
  c.lineWidth = 10
  c.beginPath()
  c.arc(0, 0, 80, 0, Math.PI * 2)
  c.fill()
  c.stroke()
  c.fillStyle = '#1a1a1a'
  c.font = '900 30px "Courier New", monospace'
  c.fillText('04:00', 0, -24)
  c.fillStyle = '#5a1e7a'
  c.font = '900 56px Inter, system-ui, sans-serif'
  c.fillText(lettre, 0, 28)
  c.restore()
  c.fillStyle = '#5a1e7a'
  c.font = '800 18px Inter, system-ui, sans-serif'
  c.fillText('DRIIIIING ! (le bug de 4 h du matin approche)', x, y + 120)
}
