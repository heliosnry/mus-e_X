import { useEffect, useRef } from 'react'
import { useTouches, useBoucle, enfoncee, lireAppuis, preparerCanvas } from '../outils.js'
import Commandes from '../Commandes.jsx'

/*
 * « Super Marcel Brother » — jeu de plateforme parodique (contrefaçon assumée), canvas 2D.
 * Marcel, plombier moustachu… en réalité vendeur de chaussettes, récupère ses
 * chaussettes orphelines, écrase les Champignons Ronchons et rejoint le Château Gonflable.
 */

const L = 800
const H = 440
const T = 40
const RANGS = 11
const GRAVITE = 2100
const SAUT = 740
const VITESSE = 270
const PALETTE = ['#ff5d73', '#ffb84d', '#ffe156', '#5fd68a', '#4cc9f0', '#7b6cff', '#f26bd5']

function construireNiveau() {
  const colonnes = 112
  const sol = Array(colonnes).fill(0) // hauteur du sol en cases (0 = précipice)
  const blocs = new Set()
  const gouttes = []
  const ennemis = []
  const segment = (a, b, h) => {
    for (let c = a; c <= b; c++) sol[c] = h
  }
  const ligne = (a, b, r) => {
    for (let c = a; c <= b; c++) blocs.add(`${c},${r}`)
  }
  const goutte = (c, r) => gouttes.push({ x: c * T + T / 2, y: r * T + T / 2, prise: false, phase: c })
  const ennemi = (c) => ennemis.push({ x: c * T + 5, y: 0, l: 30, h: 26, vx: -60, vy: 0, mort: 0, phase: c })

  segment(0, 13, 2)
  goutte(7, 8)
  goutte(9, 8)
  // précipice 14-16
  segment(17, 30, 2)
  ligne(21, 24, 6)
  goutte(21, 5)
  goutte(23, 5)
  goutte(19, 8)
  ennemi(27)
  segment(31, 32, 3)
  segment(33, 35, 4)
  goutte(34, 5)
  segment(36, 39, 2)
  ennemi(38)
  // précipice 40-43 avec un pont suspendu
  ligne(41, 42, 7)
  goutte(41, 5)
  segment(44, 60, 2)
  ligne(47, 51, 6)
  ligne(52, 53, 4)
  goutte(48, 5)
  goutte(50, 5)
  goutte(52, 3)
  goutte(53, 3)
  ennemi(54)
  ennemi(58)
  // précipice 61-63
  segment(64, 82, 2)
  segment(68, 69, 3)
  segment(70, 71, 4)
  segment(72, 73, 5)
  goutte(72, 4)
  goutte(73, 4)
  ennemi(66)
  ennemi(77)
  ennemi(80)
  // grand précipice 83-87 avec trois blocs
  ligne(84, 86, 7)
  goutte(85, 5)
  segment(88, 111, 2)
  ligne(95, 97, 6)
  goutte(96, 5)
  ennemi(93)
  ennemi(101)

  return { colonnes, sol, blocs, gouttes, ennemis, reprises: [2, 18, 44, 64, 88], cadre: 106 * T }
}

function solide(n, c, r) {
  if (c < 0 || c >= n.colonnes) return true
  if (r < 0) return false
  if (r >= RANGS) return false
  if (r >= RANGS - n.sol[c]) return true
  return n.blocs.has(`${c},${r}`)
}

/** Déplace un corps et le fait buter contre les cases pleines. */
function deplacer(n, corps, dt) {
  corps.x += corps.vx * dt
  let c0 = Math.floor(corps.x / T)
  let c1 = Math.floor((corps.x + corps.l - 0.01) / T)
  let r0 = Math.floor(corps.y / T)
  let r1 = Math.floor((corps.y + corps.h - 0.01) / T)
  corps.mur = false
  for (let r = r0; r <= r1; r++) {
    if (corps.vx > 0 && solide(n, c1, r)) {
      corps.x = c1 * T - corps.l
      corps.vx = 0
      corps.mur = true
    } else if (corps.vx < 0 && solide(n, c0, r)) {
      corps.x = (c0 + 1) * T
      corps.vx = 0
      corps.mur = true
    }
  }
  corps.y += corps.vy * dt
  c0 = Math.floor(corps.x / T)
  c1 = Math.floor((corps.x + corps.l - 0.01) / T)
  r0 = Math.floor(corps.y / T)
  r1 = Math.floor((corps.y + corps.h - 0.01) / T)
  corps.auSol = false
  for (let c = c0; c <= c1; c++) {
    if (corps.vy > 0 && solide(n, c, r1)) {
      corps.y = r1 * T - corps.h
      corps.vy = 0
      corps.auSol = true
    } else if (corps.vy < 0 && solide(n, c, r0)) {
      corps.y = (r0 + 1) * T
      corps.vy = 0
    }
  }
}

function nouvelEtat() {
  const niveau = construireNiveau()
  for (const e of niveau.ennemis) e.y = (RANGS - niveau.sol[Math.floor(e.x / T)]) * T - e.h
  return {
    niveau,
    joueur: { x: 2 * T, y: 6 * T, l: 26, h: 36, vx: 0, vy: 0, auSol: false, regard: 1, coyote: 0, tampon: 0, invincible: 0 },
    coeurs: 3,
    gouttes: 0,
    ecrases: 0,
    camera: 0,
    temps: 0,
    fin: null, // { victoire, delai }
    particules: [],
    message: null,
  }
}

export default function Plateforme({ onFin }) {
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
      const total = s.gouttes * 50 + s.ecrases * 100 + (s.fin.victoire ? s.coeurs * 200 : 0)
      onFin({
        victoire: s.fin.victoire,
        score: total,
        details: [
          ['Chaussettes retrouvées', `${s.gouttes} / ${s.niveau.gouttes.length}`],
          ['Champignons Ronchons aplatis', String(s.ecrases)],
          ['Temps', `${s.temps.toFixed(1)} s`],
        ],
        valeurs: { n: s.gouttes },
      })
    }
  })

  return (
    <div className="jeu jeu--plateforme">
      <canvas ref={canvas} className="jeu__canvas" style={{ aspectRatio: `${L} / ${H}`, '--ratio': L / H }} role="img" aria-label="Super Marcel Brother : jeu de plateforme" />
      <Commandes
        touches={touches}
        boutons={[
          { code: 'ArrowLeft', label: '◀' },
          { code: 'ArrowRight', label: '▶' },
          { code: 'Space', label: 'Sauter', large: true },
        ]}
      />
    </div>
  )
}

function mettreAJour(s, dt, touches) {
  const appuis = lireAppuis(touches)
  const p = s.joueur
  const n = s.niveau
  s.particules = s.particules.filter((q) => (q.vie -= dt) > 0)
  for (const q of s.particules) {
    q.x += q.vx * dt
    q.y += q.vy * dt
    q.vy += 900 * dt
  }
  if (s.message) s.message.vie -= dt

  if (s.fin) {
    s.fin.delai -= dt
    return
  }
  s.temps += dt

  // Course : accélération douce, freinage net.
  const gauche = enfoncee(touches, 'ArrowLeft', 'KeyA', 'KeyQ')
  const droite = enfoncee(touches, 'ArrowRight', 'KeyD')
  const cible = (droite ? 1 : 0) - (gauche ? 1 : 0)
  if (cible) p.regard = cible
  const acc = p.auSol ? 2400 : 1500
  if (cible) p.vx += Math.sign(cible * VITESSE - p.vx) * acc * dt
  else p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx), (p.auSol ? 2600 : 900) * dt)
  p.vx = Math.max(-VITESSE, Math.min(VITESSE, p.vx))

  // Saut : petite marge après le bord (coyote) et mémoire de l'appui (tampon).
  p.coyote = p.auSol ? 0.1 : p.coyote - dt
  p.tampon = appuis.has('Space') || appuis.has('ArrowUp') || appuis.has('KeyW') || appuis.has('KeyZ') ? 0.12 : p.tampon - dt
  if (p.tampon > 0 && p.coyote > 0) {
    p.vy = -SAUT
    p.tampon = 0
    p.coyote = 0
  }
  const tenu = enfoncee(touches, 'Space', 'ArrowUp', 'KeyW', 'KeyZ')
  if (!tenu && p.vy < -300) p.vy = -300 // saut court si l'on relâche
  p.vy = Math.min(p.vy + GRAVITE * dt, 900)
  deplacer(n, p, dt)
  p.invincible = Math.max(0, p.invincible - dt)

  // Chute dans un précipice : on perd un cœur et on repart du dernier point de reprise.
  if (p.y > H + 80) {
    blesser(s, true)
    if (s.fin) return
  }

  // Champignons Ronchons.
  for (const e of n.ennemis) {
    if (e.mort) {
      e.mort -= dt
      continue
    }
    if (Math.abs(e.x - p.x) > L * 1.2) continue
    e.vy = Math.min(e.vy + GRAVITE * dt, 900)
    const vx = e.vx
    deplacer(n, e, dt)
    if (e.mur) e.vx = -vx
    else e.vx = vx
    // Demi-tour au bord du vide.
    const devant = e.vx > 0 ? Math.floor((e.x + e.l + 2) / T) : Math.floor((e.x - 2) / T)
    if (e.auSol && !solide(n, devant, Math.floor((e.y + e.h + 4) / T))) e.vx = -e.vx
    if (e.y > H + 80) e.mort = 0.01

    if (chevauche(p, e)) {
      if (p.vy > 0 && p.y + p.h - e.y < 18) {
        e.mort = 0.45
        e.ecrase = true
        p.vy = -520
        s.ecrases++
        eclabousser(s, e.x + e.l / 2, e.y + e.h / 2, '#b5482e', 14)
      } else if (!p.invincible) {
        p.vx = (p.x < e.x ? -1 : 1) * 260
        p.vy = -380
        blesser(s, false)
        if (s.fin) return
      }
    }
  }

  // Chaussettes orphelines.
  for (const g of n.gouttes) {
    if (g.prise) continue
    const dx = g.x - (p.x + p.l / 2)
    const dy = g.y - (p.y + p.h / 2)
    if (dx * dx + dy * dy < 26 * 26) {
      g.prise = true
      s.gouttes++
      eclabousser(s, g.x, g.y, PALETTE[g.phase % PALETTE.length], 10)
    }
  }

  // Château Gonflable : victoire.
  if (p.x + p.l > n.cadre + 20) {
    s.fin = { victoire: true, delai: 1.4 }
    s.message = { texte: 'Château atteint ! (la princesse est ailleurs)', vie: 2 }
  }

  s.camera = Math.max(0, Math.min(p.x - L * 0.38, n.colonnes * T - L))
}

function blesser(s, chute) {
  const p = s.joueur
  s.coeurs--
  p.invincible = 1.5
  if (s.coeurs <= 0) {
    s.fin = { victoire: false, delai: 1.2 }
    s.message = { texte: 'La toile se referme…', vie: 2 }
    return
  }
  if (chute) {
    const col = Math.floor(p.x / T)
    const reprise = [...s.niveau.reprises].reverse().find((c) => c <= col) ?? 2
    p.x = reprise * T
    p.y = 4 * T
    p.vx = 0
    p.vy = 0
    s.message = { texte: 'Plouf ! Un cœur de moins.', vie: 1.4 }
  }
}

function chevauche(a, b) {
  return a.x < b.x + b.l && a.x + a.l > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

function eclabousser(s, x, y, couleur, nb) {
  for (let i = 0; i < nb; i++) {
    const a = (Math.PI * 2 * i) / nb
    s.particules.push({ x, y, vx: Math.cos(a) * 180, vy: Math.sin(a) * 180 - 120, vie: 0.5, couleur })
  }
}

/* ------------------------------ Rendu ------------------------------ */

function dessiner(c, s, t) {
  const n = s.niveau
  const cam = s.camera

  // Ciel peint, soleil et collines en parallaxe.
  const ciel = c.createLinearGradient(0, 0, 0, H)
  ciel.addColorStop(0, '#ffe3b8')
  ciel.addColorStop(0.55, '#ffd0c2')
  ciel.addColorStop(1, '#c9e4ff')
  c.fillStyle = ciel
  c.fillRect(0, 0, L, H)
  c.fillStyle = '#fff4d6'
  c.beginPath()
  c.arc(640 - cam * 0.05, 90, 46, 0, Math.PI * 2)
  c.fill()
  colline(c, cam * 0.15, 300, 60, 0.004, '#b7c8f2')
  colline(c, cam * 0.3, 335, 45, 0.007, '#9fd3b0')
  nuages(c, cam * 0.2, t)

  c.save()
  c.translate(-Math.round(cam), 0)
  const premiere = Math.max(0, Math.floor(cam / T) - 1)
  const derniere = Math.min(n.colonnes - 1, Math.ceil((cam + L) / T) + 1)

  // Sol : terre peinte et liseré d'herbe.
  for (let col = premiere; col <= derniere; col++) {
    const h = n.sol[col]
    if (!h) continue
    const y = (RANGS - h) * T
    c.fillStyle = '#9b6a4a'
    c.fillRect(col * T, y, T, h * T)
    c.fillStyle = '#86593d'
    for (let r = 1; r < h; r++) c.fillRect(col * T + ((r * 13) % 24), y + r * T + 10, 10, 6)
    c.fillStyle = '#5fbf6f'
    c.beginPath()
    c.roundRect(col * T - 1, y - 4, T + 2, 14, 6)
    c.fill()
    c.fillStyle = '#7ed68b'
    c.fillRect(col * T, y - 2, T, 4)
  }
  // Blocs suspendus.
  for (const cle of n.blocs) {
    const [col, r] = cle.split(',').map(Number)
    if (col < premiere || col > derniere) continue
    c.fillStyle = '#e8a65b'
    c.beginPath()
    c.roundRect(col * T + 1, r * T + 1, T - 2, T - 2, 6)
    c.fill()
    c.strokeStyle = '#b5743a'
    c.lineWidth = 2
    c.stroke()
    c.fillStyle = 'rgb(255 255 255 / 0.35)'
    c.fillRect(col * T + 6, r * T + 6, T - 18, 4)
  }

  // Château Gonflable de sortie (il rebondit doucement).
  chateau(c, n.cadre, (RANGS - 2) * T, t)

  // Chaussettes orphelines.
  for (const g of n.gouttes) {
    if (g.prise) continue
    chaussette(c, g.x, g.y + Math.sin(t * 3 + g.phase) * 4, PALETTE[g.phase % PALETTE.length], Math.sin(t * 2 + g.phase) * 0.2)
  }

  // Champignons Ronchons.
  for (const e of n.ennemis) {
    if (e.mort && !e.ecrase) continue
    if (e.mort <= 0 && e.ecrase) continue
    champignon(c, e, t)
  }

  // Marcel.
  const p = s.joueur
  if (!(p.invincible && Math.floor(t * 12) % 2 === 0)) marcel(c, p, t)

  for (const q of s.particules) {
    c.globalAlpha = Math.max(0, q.vie * 2)
    c.fillStyle = q.couleur
    c.beginPath()
    c.arc(q.x, q.y, 4, 0, Math.PI * 2)
    c.fill()
  }
  c.globalAlpha = 1
  c.restore()

  // Interface : cœurs, gouttes, temps.
  for (let i = 0; i < 3; i++) coeur(c, 24 + i * 30, 26, i < s.coeurs)
  chaussette(c, 130, 27, PALETTE[Math.floor(t * 2) % PALETTE.length], 0)
  c.fillStyle = '#2a1e3b'
  c.font = '700 18px Inter, system-ui, sans-serif'
  c.textBaseline = 'middle'
  c.fillText(`${s.gouttes} / ${n.gouttes.length}`, 146, 27)
  c.textAlign = 'right'
  c.fillText(`${s.temps.toFixed(1)} s`, L - 20, 27)
  c.textAlign = 'left'
  // Barre de progression vers le cadre.
  c.fillStyle = 'rgb(42 30 59 / 0.15)'
  c.fillRect(L / 2 - 120, 22, 240, 8)
  c.fillStyle = '#d4a017'
  c.fillRect(L / 2 - 120, 22, 240 * Math.min(1, p.x / n.cadre), 8)

  if (s.message && s.message.vie > 0) {
    c.globalAlpha = Math.min(1, s.message.vie * 2)
    c.fillStyle = 'rgb(42 30 59 / 0.85)'
    c.beginPath()
    c.roundRect(L / 2 - 170, H / 2 - 32, 340, 64, 32)
    c.fill()
    c.fillStyle = '#fff'
    c.textAlign = 'center'
    c.font = '800 22px Inter, system-ui, sans-serif'
    c.fillText(s.message.texte, L / 2, H / 2 + 1)
    c.textAlign = 'left'
    c.globalAlpha = 1
  }
}

function colline(c, decalage, base, amplitude, frequence, couleur) {
  c.fillStyle = couleur
  c.beginPath()
  c.moveTo(0, H)
  for (let x = 0; x <= L; x += 10) c.lineTo(x, base - Math.sin((x + decalage) * frequence) * amplitude - Math.sin((x + decalage) * frequence * 2.7) * amplitude * 0.3)
  c.lineTo(L, H)
  c.fill()
}

function nuages(c, decalage, t) {
  c.fillStyle = 'rgb(255 255 255 / 0.85)'
  for (let i = 0; i < 5; i++) {
    const x = ((i * 260 - decalage - t * 8) % 1300 + 1300) % 1300 - 150
    const y = 60 + (i % 3) * 38
    c.beginPath()
    c.ellipse(x, y, 46, 16, 0, 0, Math.PI * 2)
    c.ellipse(x + 30, y - 10, 30, 16, 0, 0, Math.PI * 2)
    c.ellipse(x - 26, y - 6, 24, 12, 0, 0, Math.PI * 2)
    c.fill()
  }
}

/** Marcel : casquette, grosse moustache, salopette… et une chaussette en guise d'écusson. */
function marcel(c, p, t) {
  const marche = p.auSol && Math.abs(p.vx) > 20 ? Math.sin(t * 18) : 0
  c.save()
  c.translate(p.x + p.l / 2, p.y)
  c.scale(p.regard, 1)
  // Chaussures (dépareillées, évidemment)
  c.fillStyle = '#6b3d1f'
  c.beginPath()
  c.roundRect(-11, 31 - Math.max(0, marche) * 3, 10, 5, 2)
  c.fill()
  c.fillStyle = '#2a1e3b'
  c.beginPath()
  c.roundRect(1, 31 - Math.max(0, -marche) * 3, 10, 5, 2)
  c.fill()
  // Salopette
  c.fillStyle = '#2f5fd0'
  c.beginPath()
  c.roundRect(-10, 17, 20, 15, 4)
  c.fill()
  // Chemise et bras
  c.fillStyle = '#2bb673'
  c.fillRect(-10, 14, 20, 6)
  c.fillRect(-13 + marche * 2, 15, 4, 10)
  c.fillRect(9 - marche * 2, 15, 4, 10)
  c.fillStyle = '#ffd93d'
  c.beginPath()
  c.arc(-6, 21, 1.6, 0, Math.PI * 2)
  c.arc(6, 21, 1.6, 0, Math.PI * 2)
  c.fill()
  // Écusson chaussette
  chaussette(c, 0, 25, '#ff5d73', 0, 0.45)
  // Tête, gros nez, moustache XXL
  c.fillStyle = '#ffcfa3'
  c.beginPath()
  c.arc(1, 8, 8, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#f2a477'
  c.beginPath()
  c.arc(8, 9, 3.6, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#2a1a12'
  c.beginPath()
  c.ellipse(5, 13, 7.5, 2.8, -0.1 + Math.sin(t * 6) * 0.05, 0, Math.PI * 2)
  c.fill()
  c.fillRect(3, 5, 2.4, 3)
  // Casquette (verte, rien à voir avec qui que ce soit)
  c.fillStyle = '#2bb673'
  c.beginPath()
  c.ellipse(0, 1, 9, 6, 0, Math.PI, Math.PI * 2)
  c.fill()
  c.fillRect(-9, 0, 22, 3)
  c.fillStyle = '#fff'
  c.beginPath()
  c.arc(0, -1.5, 3, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#2bb673'
  c.font = '800 5px Inter, system-ui, sans-serif'
  c.textAlign = 'center'
  c.fillText('C', 0, 0.3)
  c.textAlign = 'left'
  c.restore()
}

/** Une chaussette, éventuellement inclinée ou réduite. */
function chaussette(c, x, y, couleur, angle, echelle = 1) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(echelle, echelle)
  c.fillStyle = couleur
  c.beginPath()
  c.moveTo(-5, -12)
  c.lineTo(4, -12)
  c.lineTo(4, 2)
  c.quadraticCurveTo(12, 3, 11, 9)
  c.quadraticCurveTo(10, 13, 2, 12)
  c.lineTo(-3, 12)
  c.quadraticCurveTo(-6, 11, -5, 6)
  c.closePath()
  c.fill()
  c.fillStyle = 'rgb(255 255 255 / 0.85)'
  c.fillRect(-5, -12, 9, 3)
  c.fillRect(-5, -6, 9, 2)
  c.restore()
}

/** Champignon Ronchon : chapeau à pois, sourcils froncés, petits pieds pressés. */
function champignon(c, e, t) {
  const ecrasement = e.ecrase ? 0.35 : 1
  const h = e.h * ecrasement
  const y = e.y + e.h - h
  const pas = Math.sin(t * 12 + e.phase)
  // Pieds
  c.fillStyle = '#3b2a1a'
  if (!e.ecrase) {
    c.fillRect(e.x + 4 + pas * 2, e.y + e.h - 4, 9, 4)
    c.fillRect(e.x + e.l - 13 - pas * 2, e.y + e.h - 4, 9, 4)
  }
  // Pied du champignon
  c.fillStyle = '#f6e3c3'
  c.beginPath()
  c.roundRect(e.x + 6, y + h * 0.45, e.l - 12, h * 0.5, 4)
  c.fill()
  // Chapeau
  c.fillStyle = '#b5482e'
  c.beginPath()
  c.ellipse(e.x + e.l / 2, y + h * 0.48, e.l / 2 + 2, h * 0.5, 0, Math.PI, Math.PI * 2)
  c.fill()
  c.fillStyle = '#fff3e0'
  c.beginPath()
  c.arc(e.x + 8, y + h * 0.3, 2.6 * ecrasement + 0.5, 0, Math.PI * 2)
  c.arc(e.x + e.l / 2 + 2, y + h * 0.15, 3 * ecrasement + 0.5, 0, Math.PI * 2)
  c.arc(e.x + e.l - 7, y + h * 0.32, 2.2 * ecrasement + 0.5, 0, Math.PI * 2)
  c.fill()
  if (e.ecrase) return
  // Yeux ronchons
  const sens = e.vx > 0 ? 2 : -2
  c.fillStyle = '#fff'
  c.fillRect(e.x + 9 + sens, y + h * 0.58, 4, 5)
  c.fillRect(e.x + 17 + sens, y + h * 0.58, 4, 5)
  c.fillStyle = '#1a1a1a'
  c.fillRect(e.x + 10 + sens * 1.5, y + h * 0.62, 2, 3)
  c.fillRect(e.x + 18 + sens * 1.5, y + h * 0.62, 2, 3)
  c.strokeStyle = '#1a1a1a'
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(e.x + 8 + sens, y + h * 0.52)
  c.lineTo(e.x + 14 + sens, y + h * 0.58)
  c.moveTo(e.x + 22 + sens, y + h * 0.52)
  c.lineTo(e.x + 16 + sens, y + h * 0.58)
  c.stroke()
}

/** Château Gonflable : la sortie, qui gondole un peu. */
function chateau(c, x, sol, t) {
  const rebond = Math.sin(t * 4) * 3
  const haut = sol - 120 - rebond
  c.fillStyle = '#ff8fc7'
  c.beginPath()
  c.roundRect(x, haut + 30, 110, sol - haut - 30, 14)
  c.fill()
  for (const tx of [x - 6, x + 86]) {
    c.fillStyle = '#ff6fb5'
    c.beginPath()
    c.roundRect(tx, haut + 8, 30, sol - haut - 8, 12)
    c.fill()
    c.fillStyle = '#ffd93d'
    c.beginPath()
    c.arc(tx + 15, haut + 8, 14, Math.PI, Math.PI * 2)
    c.fill()
  }
  c.fillStyle = '#7b2e5a'
  c.beginPath()
  c.roundRect(x + 38, sol - 46, 34, 46, [17, 17, 0, 0])
  c.fill()
  // Drapeau
  c.strokeStyle = '#2a1e3b'
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(x + 55, haut + 30)
  c.lineTo(x + 55, haut - 14)
  c.stroke()
  c.fillStyle = '#2bb673'
  c.beginPath()
  c.moveTo(x + 55, haut - 14)
  c.lineTo(x + 55 + 22 + Math.sin(t * 6) * 3, haut - 8)
  c.lineTo(x + 55, haut - 2)
  c.fill()
  c.fillStyle = '#fff'
  c.font = '800 10px Inter, system-ui, sans-serif'
  c.textAlign = 'center'
  c.fillText('FIN (ou presque)', x + 55, haut + 52)
  c.textAlign = 'left'
}

function coeur(c, x, y, plein) {
  c.fillStyle = plein ? '#e63946' : 'rgb(42 30 59 / 0.2)'
  c.beginPath()
  c.moveTo(x, y + 8)
  c.bezierCurveTo(x - 14, y - 2, x - 7, y - 12, x, y - 4)
  c.bezierCurveTo(x + 7, y - 12, x + 14, y - 2, x, y + 8)
  c.fill()
}
