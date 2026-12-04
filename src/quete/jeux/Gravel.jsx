import { useEffect, useRef, useState } from 'react'
import { useTouches, useBoucle, enfoncee, lireAppuis, preparerCanvas, hasard } from '../outils.js'
import Commandes from '../Commandes.jsx'
import VELO from '../donnees/grvl-af.json'

/*
 * « Sonnette le Hérisson : Gravel Edition » — l'œuvre Decathlon (prototype non officiel),
 * parodie assumée d'un hérisson bleu très rapide, qui roule ici sur un vrai vélo.
 * On gère les 12 vitesses selon la pente, on saute les pierres, on freine avant les
 * virages. Chaque fiche ramassée affiche une citation exacte de la fiche produit
 * du GRVL AF (jeu de données Decathlon). Le parcours et le score sont fictifs (Démo).
 */

const L = 800
const H = 440
const X_CYCLISTE = 220
const COBALT = '#3643BA'
const MENTHE = '#7AFFA6'
const FOND = '#F5F4F5'
const BEIGE = '#DECDBB' // couleur « beige crème » du modèle, d'après le jeu de données

// Pente : 2 montée raide, 1 montée, 0 plat, -1 descente, -2 descente raide.
const PARCOURS = [
  [0, 1600], [1, 1800], [2, 1400], [0, 1000], [-1, 1500], [-2, 1600], [0, 1400], [1, 2000],
  [2, 1200], [0, 800], [-2, 1800], [-1, 1200], [0, 1600], [1, 1400], [2, 1000], [-1, 1400], [0, 1800],
]
const PIGNON_IDEAL = { 2: 2, 1: 5, 0: 8, '-1': 11, '-2': 12 }
const VITESSE_CIBLE = { 2: 150, 1: 215, 0: 300, '-1': 370, '-2': 440 }
const PENTE = 0.15
const LIMITE_VIRAGE = 280

function construireParcours() {
  const segments = []
  let x = 0
  let y = 0
  for (const [pente, longueur] of PARCOURS) {
    segments.push({ x0: x, y0: y, pente, longueur })
    x += longueur
    y -= pente * PENTE * longueur
  }
  const total = x
  const alea = hasard(2026)
  const virages = segments
    .filter((s) => s.pente === -2)
    .map((s) => ({ debut: s.x0 + s.longueur * 0.55, fin: s.x0 + s.longueur * 0.55 + 220, passe: false }))
  const dansVirage = (px) => virages.some((v) => px > v.debut - 500 && px < v.fin + 100)
  const pierres = []
  for (let px = 1200; px < total - 600; px += 650 + alea() * 500) {
    if (!dansVirage(px)) pierres.push({ x: px, touchee: false, taille: 12 + alea() * 6 })
  }
  const gourdes = []
  for (let px = 3500; px < total - 1000; px += 4200) gourdes.push({ x: px + 200, prise: false })
  const fiches = VELO.fiches.map((f, i) => ({
    ...f,
    x: 1800 + (i * (total - 3600)) / (VELO.fiches.length - 1),
    haut: i % 2 ? 95 : 45, // une sur deux demande de sauter
    prise: false,
  }))
  return { segments, total, virages, pierres, gourdes, fiches }
}

function segmentA(parcours, x) {
  const { segments } = parcours
  for (let i = segments.length - 1; i >= 0; i--) if (x >= segments[i].x0) return segments[i]
  return segments[0]
}

function hauteurA(parcours, x) {
  const s = segmentA(parcours, Math.min(Math.max(0, x), parcours.total))
  const dx = Math.min(x, parcours.total) - s.x0
  return s.y0 - s.pente * PENTE * dx
}

function nouvelEtat() {
  return {
    parcours: construireParcours(),
    x: 0,
    v: 120,
    pignon: 6,
    energie: 100,
    saut: 0, // hauteur au-dessus du sol
    vy: 0,
    freine: false,
    camY: 0,
    temps: 0,
    chutes: 0,
    message: null,
    fin: null,
    roue: 0,
  }
}

export default function Gravel({ onFin }) {
  const canvas = useRef(null)
  const ctx = useRef(null)
  const etat = useRef(null)
  const touches = useTouches()
  const termine = useRef(false)
  const [fiche, setFiche] = useState(null)

  useEffect(() => {
    etat.current = nouvelEtat()
    ctx.current = preparerCanvas(canvas.current, L, H)
  }, [])

  useEffect(() => {
    if (!fiche) return undefined
    const minuteur = setTimeout(() => setFiche(null), 6500)
    return () => clearTimeout(minuteur)
  }, [fiche])

  useBoucle((dt, t) => {
    const s = etat.current
    if (!s || !ctx.current) return
    const nouvelle = mettreAJour(s, dt, touches)
    if (nouvelle) setFiche(nouvelle)
    dessiner(ctx.current, s, t)
    if (s.fin && s.fin.delai <= 0 && !termine.current) {
      termine.current = true
      const prises = s.parcours.fiches.filter((f) => f.prise)
      const score = Math.round((s.x / s.parcours.total) * 1000) + prises.length * 200 + (s.fin.victoire ? Math.round(s.energie) * 5 : 0)
      onFin({
        victoire: s.fin.victoire,
        score,
        details: [
          ['Fiches techniques', `${prises.length} / ${s.parcours.fiches.length}`],
          ['Parcours effectué', `${Math.round((s.x / s.parcours.total) * 100)} %`],
          ['Chutes', String(s.chutes)],
          ['Temps (Démo)', `${s.temps.toFixed(1)} s`],
        ],
        fiches: prises,
        valeurs: { n: prises.length, total: s.parcours.fiches.length },
      })
    }
  })

  return (
    <div className="jeu jeu--gravel">
      <div className="gravel__cadre">
        <canvas ref={canvas} className="jeu__canvas" style={{ aspectRatio: `${L} / ${H}`, '--ratio': L / H }} role="img" aria-label="Sonnette le Hérisson, Gravel Edition : course à vélo" />
        {fiche && (
          <div className="gravel__fiche" role="status">
            <p className="gravel__fiche-sur">Fiche débloquée · {VELO.produit}</p>
            <p className="gravel__fiche-titre">{fiche.titre}</p>
            <blockquote className="gravel__citation">« {fiche.citation} »</blockquote>
            <p className="gravel__source">Citation exacte de la fiche produit · {VELO.source}</p>
          </div>
        )}
        <p className="gravel__mention">Prototype non officiel · parcours et score : Démo</p>
      </div>
      <Commandes
        touches={touches}
        boutons={[
          { code: 'ArrowDown', label: 'Vitesse −' },
          { code: 'ArrowUp', label: 'Vitesse +' },
          { code: 'KeyB', label: 'Freiner' },
          { code: 'Space', label: 'Sauter', large: true },
        ]}
      />
    </div>
  )
}

function mettreAJour(s, dt, touches) {
  const appuis = lireAppuis(touches)
  if (s.message) {
    s.message.vie -= dt
    if (s.message.vie <= 0) s.message = null
  }
  if (s.fin) {
    s.fin.delai -= dt
    s.v = Math.max(0, s.v - 300 * dt)
    s.x += s.v * dt
    return null
  }
  s.temps += dt
  const p = s.parcours
  const seg = segmentA(p, s.x)

  if (appuis.has('ArrowUp') || appuis.has('KeyW') || appuis.has('KeyZ') || appuis.has('KeyE')) s.pignon = Math.min(12, s.pignon + 1)
  if (appuis.has('ArrowDown') || appuis.has('KeyS') || appuis.has('KeyA') || appuis.has('KeyQ')) s.pignon = Math.max(1, s.pignon - 1)
  if (appuis.has('Space') && s.saut === 0) s.vy = 430

  // Vitesse : un pignon adapté à la pente rapproche de la vitesse idéale.
  const ecart = Math.abs(s.pignon - PIGNON_IDEAL[seg.pente])
  const rendement = seg.pente < 0 ? Math.max(0.85, 1 - ecart * 0.04) : Math.max(0.35, 1 - ecart * 0.13)
  const cible = VITESSE_CIBLE[seg.pente] * rendement
  s.freine = enfoncee(touches, 'KeyB', 'ShiftLeft', 'ShiftRight')
  if (s.freine) s.v = Math.max(60, s.v - 520 * dt)
  else s.v += (cible - s.v) * Math.min(1, dt * 1.6)

  // Énergie : un mauvais pignon en montée fatigue vite.
  const effort = seg.pente > 0 ? 1.2 + ecart * 1.1 * seg.pente : seg.pente === 0 ? 0.8 + ecart * 0.35 : 0.2
  s.energie = Math.max(0, s.energie - effort * dt)

  s.x += s.v * dt
  s.roue += (s.v * dt) / 30

  // Saut
  if (s.vy || s.saut > 0) {
    s.saut += s.vy * dt
    s.vy -= 1300 * dt
    if (s.saut <= 0) {
      s.saut = 0
      s.vy = 0
    }
  }

  // Pierres
  for (const pierre of p.pierres) {
    if (pierre.touchee) continue
    if (Math.abs(pierre.x - (s.x + 10)) < 22 && s.saut < pierre.taille) {
      pierre.touchee = true
      s.v *= 0.35
      s.energie = Math.max(0, s.energie - 8)
      s.message = { texte: 'Aïe, une pierre ! Espace pour sauter.', vie: 1.6 }
    }
  }
  // Virages : il faut freiner avant le panneau.
  for (const v of p.virages) {
    if (!v.passe && s.x > v.debut && s.x < v.fin) {
      if (s.v > LIMITE_VIRAGE) {
        v.passe = true
        s.chutes++
        s.v = 50
        s.energie = Math.max(0, s.energie - 18)
        s.message = { texte: 'Trop vite dans le virage ! Freine (B) avant le panneau.', vie: 2.2 }
      }
    } else if (!v.passe && s.x >= v.fin) {
      v.passe = true
      s.message = { texte: 'Virage maîtrisé. Freins hydrauliques : merci !', vie: 1.6 }
    }
  }
  // Gourdes
  for (const g of p.gourdes) {
    if (!g.prise && Math.abs(g.x - (s.x + 10)) < 26) {
      g.prise = true
      s.energie = Math.min(100, s.energie + 30)
      s.message = { texte: 'Gourde : +30 d’énergie', vie: 1.4 }
    }
  }
  // Fiches techniques
  let nouvelle = null
  for (const f of p.fiches) {
    if (f.prise) continue
    const dy = f.haut - (s.saut + 35)
    if (Math.abs(f.x - (s.x + 10)) < 30 && Math.abs(dy) < 40) {
      f.prise = true
      nouvelle = f
      s.message = { texte: 'Dring dring ! Fiche ramassée (pas lue).', vie: 1.6 }
    }
  }

  if (s.x >= p.total) {
    s.fin = { victoire: true, delai: 1.6 }
    s.message = { texte: 'Boucle bouclée !', vie: 3 }
  } else if (s.energie <= 0) {
    s.fin = { victoire: false, delai: 1.4 }
    s.message = { texte: 'Plus d’énergie…', vie: 3 }
  }
  return nouvelle
}

/* ------------------------------ Rendu ------------------------------ */

function dessiner(c, s, t) {
  const p = s.parcours
  const solCycliste = hauteurA(p, s.x)
  s.camY += (solCycliste - 300 - s.camY) * 0.08
  const camX = s.x - X_CYCLISTE
  const ecran = (wx, wy) => [wx - camX, wy - s.camY]

  c.fillStyle = FOND
  c.fillRect(0, 0, L, H)
  // Soleil menthe et collines bleutées en parallaxe
  c.fillStyle = 'rgb(122 255 166 / 0.35)'
  c.beginPath()
  c.arc(640, 90, 54, 0, Math.PI * 2)
  c.fill()
  collines(c, camX * 0.15, 250, 50, 0.003, '#dfe2f6')
  collines(c, camX * 0.35, 300, 40, 0.006, '#c4caf0')
  sapins(c, camX * 0.5)

  // Chemin de gravel
  c.beginPath()
  c.moveTo(0, H)
  for (let sx = -10; sx <= L + 10; sx += 8) {
    const [, sy] = ecran(0, hauteurA(p, camX + sx))
    c.lineTo(sx, sy)
  }
  c.lineTo(L, H)
  c.closePath()
  c.fillStyle = '#e7e4dc'
  c.fill()
  c.strokeStyle = COBALT
  c.lineWidth = 3
  c.beginPath()
  for (let sx = -10; sx <= L + 10; sx += 8) {
    const [, sy] = ecran(0, hauteurA(p, camX + sx))
    if (sx === -10) c.moveTo(sx, sy)
    else c.lineTo(sx, sy)
  }
  c.stroke()
  // Gravillons
  c.fillStyle = '#b9b4a7'
  for (let wx = Math.floor(camX / 37) * 37; wx < camX + L; wx += 37) {
    const [sx, sy] = ecran(wx, hauteurA(p, wx))
    c.fillRect(sx, sy + 8 + ((wx * 7) % 13), 3, 2)
    c.fillRect(sx + 15, sy + 20 + ((wx * 3) % 17), 2, 2)
  }

  // Panneaux de virage
  for (const v of p.virages) {
    const px = v.debut - 380
    if (px < camX - 50 || px > camX + L + 50) continue
    const [sx, sy] = ecran(px, hauteurA(p, px))
    c.fillStyle = '#1a1a1a'
    c.fillRect(sx - 2, sy - 70, 4, 70)
    c.fillStyle = '#ffffff'
    c.strokeStyle = COBALT
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(sx, sy - 104)
    c.lineTo(sx + 26, sy - 66)
    c.lineTo(sx - 26, sy - 66)
    c.closePath()
    c.fill()
    c.stroke()
    c.fillStyle = COBALT
    c.font = '800 16px Inter, system-ui, sans-serif'
    c.textAlign = 'center'
    c.fillText('!', sx, sy - 74)
    c.font = '700 11px Inter, system-ui, sans-serif'
    c.fillText('FREINE', sx, sy - 112)
    c.textAlign = 'left'
  }
  // Pierres
  for (const pierre of p.pierres) {
    if (pierre.x < camX - 40 || pierre.x > camX + L + 40) continue
    const [sx, sy] = ecran(pierre.x, hauteurA(p, pierre.x))
    c.fillStyle = pierre.touchee ? '#c9c5bb' : '#7d7a73'
    c.beginPath()
    c.ellipse(sx, sy - pierre.taille / 2 + 2, pierre.taille, pierre.taille / 1.6, 0, 0, Math.PI * 2)
    c.fill()
  }
  // Gourdes
  for (const g of p.gourdes) {
    if (g.prise || g.x < camX - 40 || g.x > camX + L + 40) continue
    const [sx, sy] = ecran(g.x, hauteurA(p, g.x))
    const y = sy - 50 + Math.sin(t * 3) * 4
    c.fillStyle = MENTHE
    c.beginPath()
    c.roundRect(sx - 8, y - 14, 16, 28, 5)
    c.fill()
    c.fillStyle = COBALT
    c.fillRect(sx - 5, y - 19, 10, 6)
  }
  // Fiches techniques
  for (const f of p.fiches) {
    if (f.prise || f.x < camX - 40 || f.x > camX + L + 40) continue
    const [sx, sy] = ecran(f.x, hauteurA(p, f.x))
    const y = sy - f.haut - 20 + Math.sin(t * 2.5 + f.x) * 4
    c.fillStyle = COBALT
    c.beginPath()
    c.roundRect(sx - 15, y - 19, 30, 38, 6)
    c.fill()
    c.fillStyle = '#ffffff'
    c.fillRect(sx - 9, y - 11, 18, 3)
    c.fillRect(sx - 9, y - 4, 14, 3)
    c.fillRect(sx - 9, y + 3, 18, 3)
    c.fillStyle = MENTHE
    c.fillRect(sx - 9, y + 10, 9, 3)
  }
  // Arrivée
  {
    const [sx, sy] = ecran(p.total, hauteurA(p, p.total))
    if (sx < L + 60) {
      c.fillStyle = COBALT
      c.fillRect(sx - 3, sy - 120, 6, 120)
      c.fillRect(sx + 90, sy - 120, 6, 120)
      c.fillRect(sx - 3, sy - 124, 99, 28)
      c.fillStyle = '#ffffff'
      c.font = '800 15px Inter, system-ui, sans-serif'
      c.textAlign = 'center'
      c.fillText('ARRIVÉE', sx + 46, sy - 105)
      c.textAlign = 'left'
    }
  }

  // Cycliste
  const [cx, cy] = ecran(s.x, solCycliste)
  const angle = -Math.atan(segmentA(p, s.x).pente * PENTE)
  cycliste(c, cx, cy - s.saut, angle, s, t)

  interfaceJeu(c, s)
}

function collines(c, dx, base, amplitude, frequence, couleur) {
  c.fillStyle = couleur
  c.beginPath()
  c.moveTo(0, H)
  for (let x = 0; x <= L; x += 10) c.lineTo(x, base - Math.sin((x + dx) * frequence) * amplitude - Math.cos((x + dx) * frequence * 2.3) * amplitude * 0.4)
  c.lineTo(L, H)
  c.fill()
}

function sapins(c, dx) {
  c.fillStyle = '#9aa3e6'
  for (let i = -1; i < 14; i++) {
    const x = i * 70 - (dx % 70)
    const graine = Math.floor((dx + i * 70) / 70)
    if (graine % 3 === 0) continue
    const h = 40 + (Math.abs(graine * 37) % 30)
    const base = 330
    c.beginPath()
    c.moveTo(x, base - h)
    c.lineTo(x + 16, base)
    c.lineTo(x - 16, base)
    c.closePath()
    c.fill()
  }
}

function cycliste(c, x, y, angle, s, t) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const R = 17 // pneus larges (45 mm) : on les dessine épais
  const roues = [-26, 26]
  for (const rx of roues) {
    c.strokeStyle = '#1a1a1a'
    c.lineWidth = 6
    c.beginPath()
    c.arc(rx, -R, R, 0, Math.PI * 2)
    c.stroke()
    c.strokeStyle = '#8b8b8b'
    c.lineWidth = 1.2
    for (let k = 0; k < 4; k++) {
      const a = s.roue + (k * Math.PI) / 4
      c.beginPath()
      c.moveTo(rx + Math.cos(a) * (R - 3), -R + Math.sin(a) * (R - 3))
      c.lineTo(rx - Math.cos(a) * (R - 3), -R - Math.sin(a) * (R - 3))
      c.stroke()
    }
  }
  // Cadre beige crème
  c.strokeStyle = BEIGE
  c.lineWidth = 5
  c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(-26, -R)
  c.lineTo(-4, -R)
  c.lineTo(-10, -42)
  c.lineTo(18, -42)
  c.lineTo(26, -R)
  c.moveTo(-4, -R)
  c.lineTo(18, -42)
  c.moveTo(-26, -R)
  c.lineTo(-10, -42)
  c.stroke()
  c.strokeStyle = '#1a1a1a'
  c.lineWidth = 3
  c.beginPath()
  c.moveTo(18, -42)
  c.lineTo(20, -50)
  c.lineTo(28, -48)
  c.moveTo(-12, -44)
  c.lineTo(-12, -48)
  c.stroke()
  // Pédalage
  const a = s.roue * 1.4
  const px = -4 + Math.cos(a) * 7
  const py = -R + Math.sin(a) * 7
  // Sonnette le Hérisson : piquants cobalt, casque menthe (la sécurité avant tout)
  c.strokeStyle = '#1f2a8a'
  c.lineWidth = 5
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(-8, -50)
  c.lineTo(-2, (py - 50) / 2 - 2)
  c.lineTo(px, py)
  c.stroke()
  // Piquants qui flottent au vent
  const vent = Math.min(1, s.v / 400)
  c.fillStyle = COBALT
  for (let i = 0; i < 4; i++) {
    const ay = -76 + i * 9
    c.beginPath()
    c.moveTo(-2, ay - 5)
    c.lineTo(-22 - vent * 8 - (i % 2) * 4, ay + 2 + Math.sin(t * 20 + i) * vent * 2)
    c.lineTo(-2, ay + 7)
    c.closePath()
    c.fill()
  }
  // Corps
  c.beginPath()
  c.ellipse(0, -56, 11, 13, 0.5, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#f3d3a5'
  c.beginPath()
  c.ellipse(5, -54, 5, 8, 0.5, 0, Math.PI * 2)
  c.fill()
  // Bras vers le cintre
  c.strokeStyle = '#f3d3a5'
  c.lineWidth = 4
  c.beginPath()
  c.moveTo(6, -62)
  c.lineTo(20, -54)
  c.lineTo(27, -49)
  c.stroke()
  // Tête
  c.fillStyle = COBALT
  c.beginPath()
  c.arc(10, -76, 10, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#f3d3a5'
  c.beginPath()
  c.ellipse(16, -72, 6, 5, 0, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#ffffff'
  c.beginPath()
  c.ellipse(13, -79, 4, 5, 0, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#101010'
  c.beginPath()
  c.arc(15, -79, 1.8, 0, Math.PI * 2)
  c.arc(22, -73, 1.8, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = '#101010'
  c.lineWidth = 1.5
  c.beginPath()
  c.arc(17, -71, 3, 0.2, Math.PI * 0.8)
  c.stroke()
  // Casque menthe
  c.fillStyle = MENTHE
  c.beginPath()
  c.ellipse(8, -84, 11, 6, -0.2, Math.PI, Math.PI * 2)
  c.fill()
  c.fillStyle = '#1f2a8a'
  c.fillRect(2, -86, 2, 3)
  c.fillRect(8, -88, 2, 3)
  if (s.freine && Math.floor(t * 20) % 2) {
    c.fillStyle = '#ff5d5d'
    c.fillRect(-30, -50, 5, 4)
  }
  c.restore()
}

function pilule(c, x, y, l, h) {
  c.fillStyle = '#ffffff'
  c.beginPath()
  c.roundRect(x, y, l, h, h / 2)
  c.fill()
  c.strokeStyle = 'rgb(54 67 186 / 0.18)'
  c.lineWidth = 1
  c.stroke()
}

function interfaceJeu(c, s) {
  const p = s.parcours
  const seg = segmentA(p, s.x)
  c.font = '700 13px Inter, system-ui, sans-serif'
  c.textBaseline = 'middle'

  // Vitesse
  pilule(c, 16, 14, 118, 34)
  c.fillStyle = '#1a1a1a'
  c.fillText(`${Math.round(s.v / 10)} km/h`, 32, 31)

  // Pignons : la zone idéale est en menthe.
  pilule(c, 144, 14, 300, 34)
  c.fillStyle = '#1a1a1a'
  c.fillText(`Pignon ${s.pignon}/12`, 158, 31)
  const ideal = PIGNON_IDEAL[seg.pente]
  for (let i = 1; i <= 12; i++) {
    const bx = 254 + (i - 1) * 15
    c.fillStyle = Math.abs(i - ideal) <= 1 ? MENTHE : '#ebeaf0'
    c.fillRect(bx, 22, 11, 18)
    if (i === s.pignon) {
      c.fillStyle = COBALT
      c.fillRect(bx, 18, 11, 26)
    }
  }

  // Énergie
  pilule(c, 454, 14, 180, 34)
  c.fillStyle = '#1a1a1a'
  c.fillText('Énergie', 468, 31)
  c.fillStyle = '#ebeaf0'
  c.fillRect(530, 26, 90, 10)
  c.fillStyle = s.energie > 30 ? COBALT : '#e0464e'
  c.fillRect(530, 26, 90 * (s.energie / 100), 10)

  // Progression
  pilule(c, 644, 14, 140, 34)
  c.fillStyle = '#1a1a1a'
  c.fillText(`${Math.min(100, Math.round((s.x / p.total) * 100))} % · Démo`, 660, 31)

  // Pente actuelle
  const noms = { 2: 'Montée raide', 1: 'Montée', 0: 'Plat', '-1': 'Descente', '-2': 'Descente raide' }
  c.fillStyle = COBALT
  c.beginPath()
  c.roundRect(16, 56, 150, 26, 13)
  c.fill()
  c.fillStyle = '#ffffff'
  c.font = '700 12px Inter, system-ui, sans-serif'
  c.fillText(noms[seg.pente], 30, 70)

  if (s.message) {
    c.globalAlpha = Math.min(1, s.message.vie * 2)
    c.font = '700 16px Inter, system-ui, sans-serif'
    const l = c.measureText(s.message.texte).width + 40
    c.fillStyle = '#1a1a1a'
    c.beginPath()
    c.roundRect(L / 2 - l / 2, 96, l, 38, 19)
    c.fill()
    c.fillStyle = '#ffffff'
    c.textAlign = 'center'
    c.fillText(s.message.texte, L / 2, 116)
    c.textAlign = 'left'
    c.globalAlpha = 1
  }
}
