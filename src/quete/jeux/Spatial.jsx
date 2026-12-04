import { useEffect, useRef } from 'react'
import { useTouches, useBoucle, enfoncee, preparerCanvas, hasard } from '../outils.js'
import Commandes from '../Commandes.jsx'

/*
 * « Star Wahou : épisode 4 et demi » — shoot'em up parodique (contrefaçon assumée).
 * Le Faucon Mi-Lénifiant du capitaine Han Soldes repousse les Envahisseurs du
 * Disque Dur (disquettes et curseurs) jusqu'à Dark Vadrouille.
 */

const L = 720
const H = 480
const VAGUES = 3

function creerEtoiles(alea) {
  return Array.from({ length: 90 }, (_, i) => ({
    x: alea() * L,
    y: alea() * H,
    couche: i % 3,
  }))
}

function creerVague(numero) {
  const ennemis = []
  if (numero < 3) {
    const rangs = numero === 1 ? 4 : 5
    const colonnes = 8
    for (let r = 0; r < rangs; r++) {
      for (let c = 0; c < colonnes; c++) {
        const triangle = numero === 2 && r < 2
        ennemis.push({
          type: triangle ? 'triangle' : 'carre',
          gx: c * 58,
          gy: r * 44,
          x: 0,
          y: 0,
          l: 32,
          h: 26,
          pv: triangle ? 2 : 1,
          plonge: null,
          eclair: 0,
        })
      }
    }
  } else {
    ennemis.push({ type: 'boss', x: L / 2 - 70, y: 60, l: 140, h: 70, pv: 40, pvMax: 40, eclair: 0, phase: 0 })
    for (let c = 0; c < 6; c++) ennemis.push({ type: 'carre', gx: c * 70 + 20, gy: 150, x: 0, y: 0, l: 32, h: 26, pv: 1, plonge: null, eclair: 0 })
  }
  return { ennemis, decalageX: 140, decalageY: 60, sens: 1 }
}

function nouvelEtat() {
  const alea = hasard(1979)
  return {
    alea,
    etoiles: creerEtoiles(alea),
    joueur: { x: L / 2 - 20, y: H - 56, l: 40, h: 30, recharge: 0, invincible: 0 },
    boucliers: 3,
    score: 0,
    tirs: 0,
    touches: 0,
    vague: 1,
    formation: creerVague(1),
    balles: [],
    ennemiBalles: [],
    particules: [],
    prochainTir: 1.2,
    prochainePlongee: 3,
    banniere: { texte: 'Vague 1', vie: 1.6 },
    fin: null,
    secousse: 0,
  }
}

export default function Spatial({ onFin }) {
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
      const precision = s.tirs ? Math.round((s.touches / s.tirs) * 100) : 0
      onFin({
        victoire: s.fin.victoire,
        score: s.score + (s.fin.victoire ? s.boucliers * 500 : 0),
        details: [
          ['Vagues repoussées', `${s.fin.victoire ? VAGUES : s.vague - 1} / ${VAGUES}`],
          ['Précision', `${precision} %`],
          ['Boucliers restants', String(Math.max(0, s.boucliers))],
        ],
        valeurs: { score: s.score },
      })
    }
  })

  return (
    <div className="jeu jeu--spatial">
      <canvas ref={canvas} className="jeu__canvas" style={{ aspectRatio: `${L} / ${H}`, '--ratio': L / H }} role="img" aria-label="Star Wahou : shoot'em up spatial" />
      <Commandes
        touches={touches}
        boutons={[
          { code: 'ArrowLeft', label: '◀' },
          { code: 'ArrowRight', label: '▶' },
          { code: 'Space', label: 'Tirer', large: true },
        ]}
      />
    </div>
  )
}

function mettreAJour(s, dt, touches) {
  for (const e of s.etoiles) {
    e.y += (20 + e.couche * 35) * dt
    if (e.y > H) {
      e.y = 0
      e.x = s.alea() * L
    }
  }
  s.particules = s.particules.filter((q) => (q.vie -= dt) > 0)
  for (const q of s.particules) {
    q.x += q.vx * dt
    q.y += q.vy * dt
  }
  if (s.banniere) {
    s.banniere.vie -= dt
    if (s.banniere.vie <= 0) s.banniere = null
  }
  s.secousse = Math.max(0, s.secousse - dt)
  if (s.fin) {
    s.fin.delai -= dt
    return
  }

  const p = s.joueur
  const dir = (enfoncee(touches, 'ArrowRight', 'KeyD') ? 1 : 0) - (enfoncee(touches, 'ArrowLeft', 'KeyA', 'KeyQ') ? 1 : 0)
  p.x = Math.max(10, Math.min(L - p.l - 10, p.x + dir * 380 * dt))
  p.recharge -= dt
  p.invincible = Math.max(0, p.invincible - dt)
  if (enfoncee(touches, 'Space', 'ArrowUp', 'KeyW', 'KeyZ') && p.recharge <= 0) {
    s.balles.push({ x: p.x + p.l / 2 - 2, y: p.y - 6 })
    p.recharge = 0.24
    s.tirs++
  }

  for (const b of s.balles) b.y -= 640 * dt
  s.balles = s.balles.filter((b) => b.y > -20 && !b.utilisee)
  for (const b of s.ennemiBalles) {
    b.x += b.vx * dt
    b.y += b.vy * dt
  }
  s.ennemiBalles = s.ennemiBalles.filter((b) => b.y < H + 20 && b.x > -20 && b.x < L + 20 && !b.utilisee)

  // Formation : balayage latéral qui accélère quand elle se dégarnit.
  const f = s.formation
  const enRang = f.ennemis.filter((e) => e.type !== 'boss' && !e.plonge)
  const vitesse = 40 + (1 - enRang.length / 40) * 90
  f.decalageX += f.sens * vitesse * dt
  const largeurMax = Math.max(0, ...enRang.map((e) => e.gx)) + 32
  const largeurMin = Math.min(L, ...enRang.map((e) => e.gx))
  if (f.decalageX + largeurMax > L - 20 && f.sens > 0) {
    f.sens = -1
    f.decalageY += 14
  } else if (f.decalageX + largeurMin < 20 && f.sens < 0) {
    f.sens = 1
    f.decalageY += 14
  }

  for (const e of f.ennemis) {
    e.eclair = Math.max(0, e.eclair - dt)
    if (e.type === 'boss') {
      e.phase += dt
      e.x = L / 2 - e.l / 2 + Math.sin(e.phase * 0.9) * 220
      e.y = 84 + Math.sin(e.phase * 1.7) * 14
      continue
    }
    if (e.plonge) {
      e.plonge.t += dt
      e.x = e.plonge.x0 + Math.sin(e.plonge.t * 3) * 90
      e.y += 230 * dt
      if (e.y > H + 30) e.disparu = true
    } else {
      e.x = f.decalageX + e.gx
      e.y = f.decalageY + e.gy
      if (e.y + e.h > H - 70) {
        s.boucliers = 0
        terminer(s, false)
        return
      }
    }
  }

  // Tirs ennemis.
  s.prochainTir -= dt
  if (s.prochainTir <= 0) {
    const boss = f.ennemis.find((e) => e.type === 'boss')
    if (boss) {
      for (const a of [-0.35, -0.12, 0.12, 0.35]) s.ennemiBalles.push({ x: boss.x + boss.l / 2, y: boss.y + boss.h, vx: Math.sin(a) * 240, vy: Math.cos(a) * 240 })
      s.prochainTir = 1.1
    } else if (enRang.length) {
      const tireur = enRang[Math.floor(s.alea() * enRang.length)]
      s.ennemiBalles.push({ x: tireur.x + tireur.l / 2, y: tireur.y + tireur.h, vx: 0, vy: 260 })
      s.prochainTir = 0.5 + s.alea() * 0.7
    }
  }
  // Plongeons (à partir de la vague 2).
  s.prochainePlongee -= dt
  if (s.vague >= 2 && s.prochainePlongee <= 0 && enRang.length) {
    const candidat = enRang[Math.floor(s.alea() * enRang.length)]
    candidat.plonge = { t: 0, x0: candidat.x }
    s.prochainePlongee = 2.2 + s.alea() * 1.5
  }

  // Collisions : tirs du joueur.
  for (const b of s.balles) {
    for (const e of f.ennemis) {
      if (e.mort || b.utilisee) continue
      if (b.x < e.x + e.l && b.x + 4 > e.x && b.y < e.y + e.h && b.y + 14 > e.y) {
        b.utilisee = true
        s.touches++
        e.pv--
        e.eclair = 0.08
        if (e.pv <= 0) {
          e.mort = true
          const points = e.type === 'boss' ? 2000 : e.plonge ? 150 : e.type === 'triangle' ? 80 : 50
          s.score += points
          exploser(s, e.x + e.l / 2, e.y + e.h / 2, e.type === 'boss' ? 60 : 16, e.type === 'triangle' ? '#ffd166' : e.type === 'boss' ? '#ff4fd8' : '#4cf2ff')
          if (e.type === 'boss') s.secousse = 0.6
        }
      }
    }
  }
  // Collisions : le vaisseau.
  if (!p.invincible) {
    const touche = (x, y, l, h) => x < p.x + p.l - 6 && x + l > p.x + 6 && y < p.y + p.h && y + h > p.y + 6
    for (const b of s.ennemiBalles) {
      if (touche(b.x - 3, b.y - 6, 6, 12)) {
        b.utilisee = true
        blesser(s)
        break
      }
    }
    for (const e of f.ennemis) {
      if (!e.mort && e.plonge && touche(e.x, e.y, e.l, e.h)) {
        e.mort = true
        exploser(s, e.x + e.l / 2, e.y + e.h / 2, 16, '#4cf2ff')
        blesser(s)
      }
    }
  }
  if (s.fin) return

  f.ennemis = f.ennemis.filter((e) => !e.mort && !e.disparu)
  if (!f.ennemis.length) {
    if (s.vague >= VAGUES) {
      terminer(s, true)
    } else {
      s.vague++
      s.formation = creerVague(s.vague)
      s.ennemiBalles = []
      s.banniere = { texte: s.vague === VAGUES ? 'Alerte : Dark Vadrouille' : `Vague ${s.vague}`, vie: 1.8 }
      s.prochainTir = 1.6
    }
  }
}

function blesser(s) {
  s.boucliers--
  s.joueur.invincible = 1.6
  s.secousse = 0.3
  exploser(s, s.joueur.x + 20, s.joueur.y + 15, 12, '#ffffff')
  if (s.boucliers <= 0) terminer(s, false)
}

function terminer(s, victoire) {
  s.fin = { victoire, delai: 1.5 }
  s.banniere = { texte: victoire ? 'Station sauvée !' : 'Game over', vie: 3 }
}

function exploser(s, x, y, nb, couleur) {
  for (let i = 0; i < nb; i++) {
    const a = s.alea() * Math.PI * 2
    const v = 60 + s.alea() * 220
    s.particules.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 0.3 + s.alea() * 0.5, couleur })
  }
}

/* ------------------------------ Rendu ------------------------------ */

function dessiner(c, s, t) {
  c.save()
  if (s.secousse) c.translate((Math.random() - 0.5) * 8 * s.secousse * 3, (Math.random() - 0.5) * 8 * s.secousse * 3)

  const fond = c.createLinearGradient(0, 0, 0, H)
  fond.addColorStop(0, '#0b0622')
  fond.addColorStop(1, '#1d0b3a')
  c.fillStyle = fond
  c.fillRect(-10, -10, L + 20, H + 20)
  // Nébuleuse
  for (const [x, y, r, coul] of [
    [160, 120, 220, 'rgb(255 79 216 / 0.16)'],
    [560, 300, 260, 'rgb(76 242 255 / 0.12)'],
  ]) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, coul)
    g.addColorStop(1, 'rgb(0 0 0 / 0)')
    c.fillStyle = g
    c.fillRect(0, 0, L, H)
  }
  for (const e of s.etoiles) {
    c.fillStyle = ['#5b4f8a', '#a89de0', '#ffffff'][e.couche]
    c.fillRect(e.x, e.y, 1 + e.couche * 0.6, 1 + e.couche * 0.6)
  }
  // Grille au sol façon borne d'arcade
  c.strokeStyle = 'rgb(255 79 216 / 0.18)'
  c.lineWidth = 1
  for (let i = 0; i < 6; i++) {
    const y = H - 40 + i * i * 2.2
    c.beginPath()
    c.moveTo(0, y)
    c.lineTo(L, y)
    c.stroke()
  }

  for (const e of s.formation.ennemis) envahisseur(c, e, t)

  // Tirs
  c.fillStyle = '#7dffb2'
  for (const b of s.balles) {
    c.beginPath()
    c.roundRect(b.x, b.y, 4, 14, 2)
    c.fill()
  }
  c.fillStyle = '#ff6b8b'
  for (const b of s.ennemiBalles) {
    c.beginPath()
    c.arc(b.x, b.y, 4, 0, Math.PI * 2)
    c.fill()
  }

  // Comète-7
  const p = s.joueur
  if (!(p.invincible && Math.floor(t * 14) % 2 === 0) && !(s.fin && !s.fin.victoire)) vaisseau(c, p, t)

  for (const q of s.particules) {
    c.globalAlpha = Math.min(1, q.vie * 2)
    c.fillStyle = q.couleur
    c.fillRect(q.x - 2, q.y - 2, 4, 4)
  }
  c.globalAlpha = 1
  c.restore()

  // Interface
  c.font = '700 16px "Courier New", ui-monospace, monospace'
  c.textBaseline = 'middle'
  c.fillStyle = '#7dffb2'
  c.fillText(`SCORE ${String(s.score).padStart(6, '0')}`, 18, 22)
  c.textAlign = 'center'
  c.fillStyle = '#a89de0'
  c.fillText(`VAGUE ${s.vague}/${VAGUES}`, L / 2, 22)
  c.textAlign = 'right'
  c.fillStyle = '#4cf2ff'
  c.fillText('BOUCLIERS', L - 70, 22)
  for (let i = 0; i < 3; i++) {
    c.fillStyle = i < s.boucliers ? '#4cf2ff' : 'rgb(76 242 255 / 0.2)'
    c.fillRect(L - 60 + i * 15, 15, 11, 14)
  }
  c.textAlign = 'left'

  const boss = s.formation.ennemis.find((e) => e.type === 'boss')
  if (boss) {
    c.fillStyle = 'rgb(255 255 255 / 0.12)'
    c.fillRect(L / 2 - 150, 40, 300, 6)
    c.fillStyle = '#ff4fd8'
    c.fillRect(L / 2 - 150, 40, 300 * (boss.pv / boss.pvMax), 6)
  }

  if (s.banniere) {
    c.globalAlpha = Math.min(1, s.banniere.vie * 2)
    c.textAlign = 'center'
    c.font = '700 34px "Courier New", ui-monospace, monospace'
    c.fillStyle = '#ff4fd8'
    c.fillText(s.banniere.texte.toUpperCase(), L / 2 + 2, H / 2 + 2)
    c.fillStyle = '#ffffff'
    c.fillText(s.banniere.texte.toUpperCase(), L / 2, H / 2)
    c.textAlign = 'left'
    c.globalAlpha = 1
  }
  // Lignes de balayage d'écran cathodique
  c.fillStyle = 'rgb(0 0 0 / 0.12)'
  for (let y = 0; y < H; y += 3) c.fillRect(0, y, L, 1)
}

/** Le Faucon Mi-Lénifiant : soucoupe d'occasion, deux mandibules, cockpit de travers. */
function vaisseau(c, p, t) {
  const cx = p.x + p.l / 2
  const cy = p.y + p.h / 2 + 4
  // Réacteur
  c.fillStyle = Math.floor(t * 20) % 2 ? '#7fd8ff' : '#c9f0ff'
  c.fillRect(cx - 12, cy + 14, 24, 4 + Math.sin(t * 40) * 1.5)
  c.shadowColor = '#7fd8ff'
  c.shadowBlur = 12
  // Mandibules
  c.fillStyle = '#c9c9c9'
  c.fillRect(cx - 9, cy - 24, 7, 16)
  c.fillRect(cx + 2, cy - 24, 7, 16)
  // Coque
  c.fillStyle = '#dcdcdc'
  c.beginPath()
  c.ellipse(cx, cy, 21, 15, 0, 0, Math.PI * 2)
  c.fill()
  c.shadowBlur = 0
  c.strokeStyle = '#8a8a8a'
  c.lineWidth = 1
  c.beginPath()
  c.ellipse(cx, cy, 8, 6, 0, 0, Math.PI * 2)
  c.moveTo(cx - 21, cy)
  c.lineTo(cx - 8, cy)
  c.moveTo(cx + 8, cy)
  c.lineTo(cx + 21, cy)
  c.stroke()
  // Rustines (vaisseau d'occasion)
  c.fillStyle = '#ff8c42'
  c.fillRect(cx - 15, cy + 3, 6, 4)
  c.fillStyle = '#9ad'
  c.fillRect(cx + 9, cy - 8, 5, 5)
  // Cockpit sur le côté
  c.fillStyle = '#c9c9c9'
  c.fillRect(cx + 16, cy - 2, 10, 5)
  c.fillStyle = '#4cf2ff'
  c.beginPath()
  c.arc(cx + 27, cy, 4, 0, Math.PI * 2)
  c.fill()
}

function envahisseur(c, e, t) {
  const blanc = e.eclair > 0
  if (e.type === 'boss') {
    darkVadrouille(c, e, t, blanc)
    return
  }
  const clignote = Math.floor(t * 4 + e.gx) % 7 === 0
  if (e.type === 'triangle') {
    // Curseur de souris maléfique
    c.fillStyle = blanc ? '#fff' : '#ffd166'
    c.strokeStyle = '#1d0b3a'
    c.lineWidth = 1.5
    c.beginPath()
    c.moveTo(e.x + 8, e.y + e.h)
    c.lineTo(e.x + 8, e.y)
    c.lineTo(e.x + 26, e.y + 16)
    c.lineTo(e.x + 17, e.y + 17)
    c.lineTo(e.x + 22, e.y + 25)
    c.lineTo(e.x + 18, e.y + 26)
    c.lineTo(e.x + 13, e.y + 19)
    c.closePath()
    c.fill()
    c.stroke()
    c.fillStyle = '#1d0b3a'
    c.fillRect(e.x + 10, e.y + 9, 2, clignote ? 1 : 3)
    c.fillRect(e.x + 14, e.y + 11, 2, clignote ? 1 : 3)
    return
  }
  // Disquette envahisseuse
  const pas = Math.floor(t * 2) % 2
  c.fillStyle = blanc ? '#fff' : e.plonge ? '#ff4fd8' : '#4cf2ff'
  c.beginPath()
  c.moveTo(e.x + 2, e.y)
  c.lineTo(e.x + e.l - 8, e.y)
  c.lineTo(e.x + e.l - 2, e.y + 6)
  c.lineTo(e.x + e.l - 2, e.y + e.h - 4)
  c.lineTo(e.x + 2, e.y + e.h - 4)
  c.closePath()
  c.fill()
  c.fillStyle = '#c8d0e0'
  c.fillRect(e.x + 9, e.y, 12, 7)
  c.fillStyle = '#1d0b3a'
  c.fillRect(e.x + 16, e.y + 1, 3, 5)
  c.fillStyle = '#f5f5f5'
  c.fillRect(e.x + 6, e.y + 11, e.l - 12, e.h - 16)
  c.fillStyle = '#1d0b3a'
  c.fillRect(e.x + 10, e.y + 13, 4, clignote ? 1 : 4)
  c.fillRect(e.x + e.l - 14, e.y + 13, 4, clignote ? 1 : 4)
  c.fillStyle = blanc ? '#fff' : e.plonge ? '#ff4fd8' : '#4cf2ff'
  c.fillRect(e.x + (pas ? 3 : 6), e.y + e.h - 4, 5, 4)
  c.fillRect(e.x + e.l - (pas ? 8 : 11), e.y + e.h - 4, 5, 4)
}

/** Dark Vadrouille : casque noir, souffle rauque… et une serpillère en guise d'arme. */
function darkVadrouille(c, e, t, blanc) {
  const cx = e.x + e.l / 2
  const y = e.y
  // Cape
  c.fillStyle = blanc ? '#fff' : '#120a1f'
  c.beginPath()
  c.moveTo(cx - 60, y + e.h + 4)
  c.quadraticCurveTo(cx, y + 20, cx + 60, y + e.h + 4)
  c.fill()
  // Manche de la serpillère
  c.strokeStyle = '#c69c6d'
  c.lineWidth = 5
  c.beginPath()
  c.moveTo(cx + 46, y + e.h)
  c.lineTo(cx + 66, y - 8)
  c.stroke()
  // Franges de la serpillère qui balaient
  c.strokeStyle = '#e8e2d0'
  c.lineWidth = 3
  for (let i = 0; i < 7; i++) {
    const a = Math.sin(t * 6 + i) * 5
    c.beginPath()
    c.moveTo(cx + 66 - 9 + i * 3, y - 8)
    c.lineTo(cx + 66 - 14 + i * 4 + a, y - 30)
    c.stroke()
  }
  // Casque
  c.shadowColor = '#ff4fd8'
  c.shadowBlur = 20
  c.fillStyle = blanc ? '#fff' : '#1b1b24'
  c.beginPath()
  c.moveTo(cx - 44, y + e.h)
  c.lineTo(cx - 40, y + 26)
  c.quadraticCurveTo(cx, y - 18, cx + 40, y + 26)
  c.lineTo(cx + 44, y + e.h)
  c.closePath()
  c.fill()
  c.shadowBlur = 0
  // Masque : yeux triangulaires et grille
  c.fillStyle = '#ff4fd8'
  c.beginPath()
  c.moveTo(cx - 24, y + 30)
  c.lineTo(cx - 6, y + 34)
  c.lineTo(cx - 20, y + 40)
  c.closePath()
  c.moveTo(cx + 24, y + 30)
  c.lineTo(cx + 6, y + 34)
  c.lineTo(cx + 20, y + 40)
  c.closePath()
  c.fill()
  c.fillStyle = '#4a4a5a'
  c.beginPath()
  c.moveTo(cx - 12, y + 46)
  c.lineTo(cx + 12, y + 46)
  c.lineTo(cx + 7, y + 62)
  c.lineTo(cx - 7, y + 62)
  c.closePath()
  c.fill()
  c.fillStyle = '#1b1b24'
  for (let i = 0; i < 3; i++) c.fillRect(cx - 6 + i * 5, y + 49, 2, 10)
  // Souffle rauque
  c.fillStyle = `rgb(255 255 255 / ${0.25 + Math.sin(t * 2) * 0.2})`
  c.font = '700 11px "Courier New", ui-monospace, monospace'
  c.textAlign = 'center'
  c.fillText('KHHH… PFFF…', cx - 70, y + 10)
  c.textAlign = 'left'
}
