/**
 * Tableaux peints par le code (canvas 2D) : pastiches détournés d'œuvres du domaine public
 * et une œuvre imaginée. Aucune image téléchargée ; chaque toile reçoit un vernis, un grain
 * de toile et un léger craquelé pour paraître ancienne sous les projecteurs.
 */

function hasard(graine) {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Format (largeur / hauteur) de chaque toile. */
export const FORMATS = {
  joconde: 0.68,
  nuit: 1.26,
  cri: 0.8,
  vague: 1.48,
  manette: 0.85,
  liberte: 1.28,
  pizzas: 1.35,
}

export function peindre(id) {
  const ratio = FORMATS[id] ?? 1
  const H = 900
  const W = Math.round(H * ratio)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')
  const alea = hasard([...id].reduce((s, ch) => s * 31 + ch.charCodeAt(0), 7))
  ;(DESSINS[id] ?? DESSINS.defaut)(x, W, H, alea)
  vernis(x, W, H, alea)
  return c
}

/** Touches de pinceau : petits traits orientés, pour casser les aplats. */
function touches(x, W, H, alea, couleurs, n = 1800, l = 14, angle = null) {
  x.save()
  x.lineCap = 'round'
  for (let i = 0; i < n; i++) {
    const px = alea() * W
    const py = alea() * H
    const a = angle ? angle(px, py) : alea() * Math.PI
    x.strokeStyle = couleurs[Math.floor(alea() * couleurs.length)]
    x.globalAlpha = 0.18 + alea() * 0.25
    x.lineWidth = 2 + alea() * 4
    x.beginPath()
    x.moveTo(px, py)
    x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l)
    x.stroke()
  }
  x.restore()
}

/** Vernis jauni, grain de toile, craquelé et vignettage. */
function vernis(x, W, H, alea) {
  x.save()
  x.globalCompositeOperation = 'multiply'
  x.fillStyle = 'rgba(255, 236, 196, 0.22)'
  x.fillRect(0, 0, W, H)
  x.globalCompositeOperation = 'source-over'
  // Trame de toile
  x.globalAlpha = 0.05
  x.fillStyle = '#000'
  for (let i = 0; i < W; i += 3) x.fillRect(i, 0, 1, H)
  for (let j = 0; j < H; j += 3) x.fillRect(0, j, W, 1)
  // Craquelé
  x.globalAlpha = 0.09
  x.strokeStyle = '#2a1d10'
  x.lineWidth = 0.7
  for (let i = 0; i < 140; i++) {
    let px = alea() * W
    let py = alea() * H
    x.beginPath()
    x.moveTo(px, py)
    for (let k = 0; k < 5; k++) {
      px += (alea() - 0.5) * 40
      py += (alea() - 0.5) * 40
      x.lineTo(px, py)
    }
    x.stroke()
  }
  // Vignettage
  x.globalAlpha = 1
  const g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.72)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(30,18,6,0.38)')
  x.fillStyle = g
  x.fillRect(0, 0, W, H)
  x.restore()
}

const DESSINS = {
  joconde(x, W, H, alea) {
    // Paysage brumeux, verdâtre
    const ciel = x.createLinearGradient(0, 0, 0, H)
    ciel.addColorStop(0, '#9aa27a')
    ciel.addColorStop(0.45, '#6f7a55')
    ciel.addColorStop(1, '#3b3a24')
    x.fillStyle = ciel
    x.fillRect(0, 0, W, H)
    x.fillStyle = '#56603f'
    x.beginPath()
    x.moveTo(0, H * 0.42)
    x.bezierCurveTo(W * 0.2, H * 0.3, W * 0.35, H * 0.48, W * 0.5, H * 0.38)
    x.bezierCurveTo(W * 0.7, H * 0.3, W * 0.85, H * 0.45, W, H * 0.36)
    x.lineTo(W, H)
    x.lineTo(0, H)
    x.fill()
    // Chemin sinueux
    x.strokeStyle = 'rgba(190,160,100,0.5)'
    x.lineWidth = 8
    x.beginPath()
    x.moveTo(W * 0.08, H * 0.6)
    x.bezierCurveTo(W * 0.2, H * 0.5, W * 0.05, H * 0.45, W * 0.18, H * 0.4)
    x.stroke()
    touches(x, W, H, alea, ['#7e8a5c', '#4e5a36', '#a5a87c'], 1200, 12)
    // Buste : robe sombre
    x.fillStyle = '#2a2014'
    x.beginPath()
    x.moveTo(W * 0.12, H)
    x.bezierCurveTo(W * 0.14, H * 0.62, W * 0.3, H * 0.52, W * 0.5, H * 0.52)
    x.bezierCurveTo(W * 0.7, H * 0.52, W * 0.86, H * 0.62, W * 0.88, H)
    x.fill()
    // Décolleté et mains croisées
    x.fillStyle = '#c99a6a'
    x.beginPath()
    x.ellipse(W * 0.5, H * 0.585, W * 0.13, H * 0.04, 0, 0, Math.PI)
    x.fill()
    x.beginPath()
    x.ellipse(W * 0.47, H * 0.88, W * 0.16, H * 0.05, -0.12, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = '#b4875a'
    x.beginPath()
    x.ellipse(W * 0.56, H * 0.86, W * 0.12, H * 0.035, 0.2, 0, Math.PI * 2)
    x.fill()
    // Cou et visage
    x.fillStyle = '#c4935f'
    x.fillRect(W * 0.45, H * 0.4, W * 0.1, H * 0.13)
    x.fillStyle = '#d4a571'
    x.beginPath()
    x.ellipse(W * 0.5, H * 0.33, W * 0.13, H * 0.105, 0, 0, Math.PI * 2)
    x.fill()
    // Casque noir brillant (par-dessus les cheveux) avec visière
    const casque = x.createRadialGradient(W * 0.44, H * 0.2, 4, W * 0.5, H * 0.27, W * 0.2)
    casque.addColorStop(0, '#5a5a5a')
    casque.addColorStop(0.3, '#161616')
    casque.addColorStop(1, '#050505')
    x.fillStyle = casque
    x.beginPath()
    x.moveTo(W * 0.33, H * 0.42)
    x.bezierCurveTo(W * 0.3, H * 0.2, W * 0.4, H * 0.13, W * 0.5, H * 0.13)
    x.bezierCurveTo(W * 0.6, H * 0.13, W * 0.7, H * 0.2, W * 0.67, H * 0.42)
    x.lineTo(W * 0.61, H * 0.42)
    x.lineTo(W * 0.6, H * 0.28)
    x.lineTo(W * 0.4, H * 0.28)
    x.lineTo(W * 0.39, H * 0.42)
    x.closePath()
    x.fill()
    // Yeux et le fameux sourire
    x.fillStyle = '#3a2412'
    x.beginPath()
    x.ellipse(W * 0.455, H * 0.32, W * 0.018, H * 0.008, 0, 0, Math.PI * 2)
    x.ellipse(W * 0.545, H * 0.32, W * 0.018, H * 0.008, 0, 0, Math.PI * 2)
    x.fill()
    x.strokeStyle = '#8a4d34'
    x.lineWidth = 3
    x.beginPath()
    x.moveTo(W * 0.46, H * 0.375)
    x.quadraticCurveTo(W * 0.5, H * 0.388, W * 0.54, H * 0.373)
    x.stroke()
  },

  nuit(x, W, H, alea) {
    x.fillStyle = '#1c2f6b'
    x.fillRect(0, 0, W, H)
    // Tourbillons du ciel = barres de chargement enroulées
    touches(x, W, H * 0.7, alea, ['#2f4ea3', '#5c7fd1', '#9fb8e8', '#1a2a5e'], 3200, 22, (px, py) => Math.atan2(py - H * 0.3, px - W * 0.45) + Math.PI / 2)
    for (const [cx, cy, r] of [
      [W * 0.42, H * 0.3, 110],
      [W * 0.7, H * 0.22, 70],
    ]) {
      x.lineWidth = 10
      for (let k = 0; k < 4; k++) {
        x.strokeStyle = k % 2 ? '#d9e4ff' : '#7fa0e8'
        x.beginPath()
        x.arc(cx, cy, r - k * 22, 0.3 + k, Math.PI * 1.6 + k)
        x.stroke()
      }
    }
    // Étoiles et lune
    for (const [sx, sy, r] of [
      [W * 0.12, H * 0.12, 28],
      [W * 0.25, H * 0.38, 20],
      [W * 0.58, H * 0.1, 24],
      [W * 0.86, H * 0.34, 22],
      [W * 0.9, H * 0.1, 46],
    ]) {
      const g = x.createRadialGradient(sx, sy, 2, sx, sy, r * 1.8)
      g.addColorStop(0, '#fff7b0')
      g.addColorStop(0.4, '#f2d64b')
      g.addColorStop(1, 'rgba(242,214,75,0)')
      x.fillStyle = g
      x.beginPath()
      x.arc(sx, sy, r * 1.8, 0, Math.PI * 2)
      x.fill()
    }
    // Village et collines
    x.fillStyle = '#16244d'
    x.beginPath()
    x.moveTo(0, H * 0.72)
    x.bezierCurveTo(W * 0.3, H * 0.62, W * 0.6, H * 0.76, W, H * 0.66)
    x.lineTo(W, H)
    x.lineTo(0, H)
    x.fill()
    for (let i = 0; i < 14; i++) {
      const hx = W * 0.3 + i * W * 0.045
      const hy = H * 0.78 + (alea() - 0.5) * 20
      x.fillStyle = '#25345e'
      x.fillRect(hx, hy, W * 0.035, H * 0.05)
      x.fillStyle = '#f2c84b'
      x.fillRect(hx + 8, hy + 10, 6, 6)
    }
    // Baie de serveurs à la place du cyprès
    x.fillStyle = '#0d0f14'
    x.fillRect(W * 0.08, H * 0.32, W * 0.13, H * 0.68)
    for (let j = 0; j < 14; j++) {
      x.fillStyle = '#1c2230'
      x.fillRect(W * 0.09, H * 0.34 + j * H * 0.045, W * 0.11, H * 0.035)
      x.fillStyle = alea() < 0.6 ? '#5cff9a' : '#ff9f3a'
      x.fillRect(W * 0.1, H * 0.35 + j * H * 0.045, 6, 6)
      x.fillRect(W * 0.12, H * 0.35 + j * H * 0.045, 6, 6)
    }
  },

  cri(x, W, H, alea) {
    // Ciel en vagues orange et rouge
    for (let i = 0; i < 12; i++) {
      x.fillStyle = ['#e8742a', '#d9452b', '#f2a23a', '#c9372c'][i % 4]
      x.beginPath()
      x.moveTo(0, i * H * 0.05)
      for (let k = 0; k <= 10; k++) x.lineTo((k / 10) * W, i * H * 0.05 + Math.sin(k * 0.9 + i) * 18)
      x.lineTo(W, H)
      x.lineTo(0, H)
      x.fill()
    }
    // Fjord bleu-noir
    x.fillStyle = '#1f3557'
    x.beginPath()
    x.moveTo(W * 0.35, H * 0.55)
    x.bezierCurveTo(W * 0.6, H * 0.5, W * 0.9, H * 0.6, W, H * 0.55)
    x.lineTo(W, H)
    x.lineTo(W * 0.4, H)
    x.fill()
    touches(x, W, H, alea, ['#f2a23a', '#c9372c', '#2b4a74'], 1600, 26, (px, py) => Math.sin(px * 0.02 + py * 0.01) * 0.6)
    // Pont en diagonale
    x.fillStyle = '#8a5a3a'
    x.beginPath()
    x.moveTo(0, H * 0.62)
    x.lineTo(W, H * 0.95)
    x.lineTo(W, H)
    x.lineTo(0, H)
    x.fill()
    x.strokeStyle = '#4a2c1a'
    x.lineWidth = 6
    x.beginPath()
    x.moveTo(0, H * 0.58)
    x.lineTo(W, H * 0.88)
    x.stroke()
    // Le personnage, mains sur les joues
    x.fillStyle = '#2b2a35'
    x.beginPath()
    x.moveTo(W * 0.32, H)
    x.bezierCurveTo(W * 0.3, H * 0.8, W * 0.44, H * 0.75, W * 0.42, H * 0.65)
    x.lineTo(W * 0.6, H * 0.65)
    x.bezierCurveTo(W * 0.58, H * 0.78, W * 0.72, H * 0.82, W * 0.7, H)
    x.fill()
    x.fillStyle = '#d8cfa0'
    x.beginPath()
    x.ellipse(W * 0.51, H * 0.55, W * 0.085, H * 0.1, 0, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = '#c7bd8c'
    x.beginPath()
    x.ellipse(W * 0.42, H * 0.56, W * 0.035, H * 0.08, -0.2, 0, Math.PI * 2)
    x.ellipse(W * 0.6, H * 0.56, W * 0.035, H * 0.08, 0.2, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = '#1b1414'
    x.beginPath()
    x.ellipse(W * 0.48, H * 0.52, 9, 13, 0, 0, Math.PI * 2)
    x.ellipse(W * 0.54, H * 0.52, 9, 13, 0, 0, Math.PI * 2)
    x.ellipse(W * 0.51, H * 0.6, 10, 18, 0, 0, Math.PI * 2)
    x.fill()
    // Le panneau 404
    x.save()
    x.translate(W * 0.78, H * 0.3)
    x.rotate(0.08)
    x.fillStyle = '#f4efe1'
    x.fillRect(-90, -50, 180, 100)
    x.strokeStyle = '#222'
    x.lineWidth = 5
    x.strokeRect(-90, -50, 180, 100)
    x.fillStyle = '#c9372c'
    x.font = 'bold 64px Georgia, serif'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText('404', 0, 4)
    x.restore()
  },

  vague(x, W, H, alea) {
    x.fillStyle = '#efe4c8'
    x.fillRect(0, 0, W, H)
    // Montagne au loin
    x.fillStyle = '#3d5c82'
    x.beginPath()
    x.moveTo(W * 0.6, H * 0.72)
    x.lineTo(W * 0.72, H * 0.52)
    x.lineTo(W * 0.84, H * 0.72)
    x.fill()
    x.fillStyle = '#fbf8ef'
    x.beginPath()
    x.moveTo(W * 0.69, H * 0.57)
    x.lineTo(W * 0.72, H * 0.52)
    x.lineTo(W * 0.75, H * 0.57)
    x.fill()
    // La grande vague
    x.fillStyle = '#1f3f6e'
    x.beginPath()
    x.moveTo(0, H)
    x.bezierCurveTo(W * 0.05, H * 0.5, W * 0.2, H * 0.15, W * 0.42, H * 0.18)
    x.bezierCurveTo(W * 0.58, H * 0.2, W * 0.6, H * 0.36, W * 0.5, H * 0.4)
    x.bezierCurveTo(W * 0.44, H * 0.3, W * 0.36, H * 0.36, W * 0.4, H * 0.55)
    x.bezierCurveTo(W * 0.5, H * 0.8, W * 0.8, H * 0.8, W, H * 0.75)
    x.lineTo(W, H)
    x.fill()
    x.strokeStyle = '#6f97c4'
    x.lineWidth = 5
    for (let k = 0; k < 7; k++) {
      x.beginPath()
      x.moveTo(W * 0.05 + k * 18, H)
      x.bezierCurveTo(W * 0.1 + k * 14, H * 0.5, W * 0.22 + k * 8, H * 0.24 + k * 10, W * 0.4, H * 0.22 + k * 14)
      x.stroke()
    }
    // Écume en barres de réseau (arcs Wi-Fi)
    x.strokeStyle = '#fbf8ef'
    x.lineCap = 'round'
    for (let i = 0; i < 9; i++) {
      const fx = W * 0.32 + i * W * 0.03
      const fy = H * 0.2 + Math.sin(i) * 14
      for (let k = 1; k <= 3; k++) {
        x.lineWidth = 4
        x.beginPath()
        x.arc(fx, fy + 20, k * 9, Math.PI * 1.2, Math.PI * 1.8)
        x.stroke()
      }
    }
    // Barques
    x.fillStyle = '#e9d6a8'
    for (const [bx, by] of [
      [W * 0.22, H * 0.78],
      [W * 0.62, H * 0.86],
    ]) {
      x.beginPath()
      x.ellipse(bx, by, W * 0.08, 12, -0.25, 0, Math.PI * 2)
      x.fill()
    }
    touches(x, W, H, alea, ['#1f3f6e', '#6f97c4', '#efe4c8'], 700, 10)
  },

  manette(x, W, H, alea) {
    x.fillStyle = '#0f0d0b'
    x.fillRect(0, 0, W, H)
    // Veste jaune-ocre
    x.fillStyle = '#b8862f'
    x.beginPath()
    x.moveTo(W * 0.1, H)
    x.bezierCurveTo(W * 0.2, H * 0.72, W * 0.45, H * 0.7, W * 0.7, H * 0.74)
    x.bezierCurveTo(W * 0.85, H * 0.8, W * 0.9, H * 0.9, W * 0.92, H)
    x.fill()
    x.fillStyle = '#f2eee0'
    x.beginPath()
    x.moveTo(W * 0.4, H * 0.72)
    x.lineTo(W * 0.52, H * 0.82)
    x.lineTo(W * 0.6, H * 0.73)
    x.fill()
    // Visage (de trois quarts)
    const peau = x.createRadialGradient(W * 0.52, H * 0.42, 10, W * 0.5, H * 0.46, W * 0.24)
    peau.addColorStop(0, '#f3d8bd')
    peau.addColorStop(1, '#b98a65')
    x.fillStyle = peau
    x.beginPath()
    x.ellipse(W * 0.5, H * 0.47, W * 0.17, H * 0.19, 0.1, 0, Math.PI * 2)
    x.fill()
    x.fillRect(W * 0.43, H * 0.6, W * 0.12, H * 0.13)
    // Turban bleu et pan jaune
    x.fillStyle = '#2c4f9e'
    x.beginPath()
    x.ellipse(W * 0.47, H * 0.3, W * 0.2, H * 0.12, -0.2, Math.PI * 0.95, Math.PI * 2.1)
    x.fill()
    x.fillStyle = '#e2b84a'
    x.beginPath()
    x.moveTo(W * 0.62, H * 0.26)
    x.bezierCurveTo(W * 0.78, H * 0.3, W * 0.76, H * 0.52, W * 0.7, H * 0.62)
    x.lineTo(W * 0.64, H * 0.6)
    x.bezierCurveTo(W * 0.68, H * 0.45, W * 0.66, H * 0.34, W * 0.6, H * 0.3)
    x.fill()
    // Regard par-dessus l'épaule
    x.fillStyle = '#2b1c12'
    x.beginPath()
    x.ellipse(W * 0.44, H * 0.45, 12, 8, 0, 0, Math.PI * 2)
    x.ellipse(W * 0.57, H * 0.45, 12, 8, 0, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = '#fff'
    x.fillRect(W * 0.44 + 3, H * 0.45 - 4, 4, 4)
    x.fillRect(W * 0.57 + 3, H * 0.45 - 4, 4, 4)
    x.fillStyle = '#b8574a'
    x.beginPath()
    x.ellipse(W * 0.51, H * 0.57, 16, 7, 0, 0, Math.PI * 2)
    x.fill()
    // Boucle d'oreille… clé USB
    x.fillStyle = '#9aa0a8'
    x.fillRect(W * 0.33, H * 0.55, 18, 34)
    x.fillStyle = '#d9dde2'
    x.fillRect(W * 0.33 + 3, H * 0.55 + 34, 12, 12)
    x.fillStyle = '#333'
    x.fillRect(W * 0.33 + 5, H * 0.55 + 38, 3, 3)
    x.fillRect(W * 0.33 + 10, H * 0.55 + 38, 3, 3)
    // La manette
    x.fillStyle = '#2a2a30'
    x.beginPath()
    x.ellipse(W * 0.5, H * 0.92, W * 0.2, H * 0.05, 0, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = '#c9372c'
    x.beginPath()
    x.arc(W * 0.6, H * 0.91, 7, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = '#2f6fd0'
    x.beginPath()
    x.arc(W * 0.64, H * 0.93, 7, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = '#777'
    x.fillRect(W * 0.38, H * 0.915, 30, 8)
    x.fillRect(W * 0.38 + 11, H * 0.9, 8, 30)
    touches(x, W, H, alea, ['#1a1612', '#2a2018'], 500, 10)
  },

  liberte(x, W, H, alea) {
    const ciel = x.createLinearGradient(0, 0, 0, H)
    ciel.addColorStop(0, '#d9c59a')
    ciel.addColorStop(0.5, '#a58a5c')
    ciel.addColorStop(1, '#4c3a24')
    x.fillStyle = ciel
    x.fillRect(0, 0, W, H)
    // Fumée
    for (let i = 0; i < 40; i++) {
      x.fillStyle = `rgba(${200 + alea() * 40},${180 + alea() * 30},${140 + alea() * 30},0.25)`
      x.beginPath()
      x.arc(alea() * W, alea() * H * 0.6, 30 + alea() * 70, 0, Math.PI * 2)
      x.fill()
    }
    // Barricade de cartons de pizza
    for (let i = 0; i < 26; i++) {
      const bx = alea() * W
      const by = H * 0.74 + alea() * H * 0.2
      x.save()
      x.translate(bx, by)
      x.rotate((alea() - 0.5) * 0.8)
      x.fillStyle = alea() < 0.5 ? '#c9a46a' : '#b48a50'
      x.fillRect(-50, -12, 100, 24)
      x.fillStyle = '#9a2b20'
      x.font = 'bold 13px sans-serif'
      x.fillText('PIZZA', -20, 5)
      x.restore()
    }
    // La figure centrale, bras levé
    x.fillStyle = '#efe6cf'
    x.beginPath()
    x.moveTo(W * 0.42, H * 0.8)
    x.bezierCurveTo(W * 0.4, H * 0.55, W * 0.46, H * 0.42, W * 0.52, H * 0.42)
    x.bezierCurveTo(W * 0.58, H * 0.44, W * 0.62, H * 0.6, W * 0.62, H * 0.8)
    x.fill()
    x.fillStyle = '#d4a77c'
    x.beginPath()
    x.arc(W * 0.52, H * 0.36, W * 0.04, 0, Math.PI * 2)
    x.fill()
    x.fillStyle = '#9a2b20'
    x.beginPath()
    x.ellipse(W * 0.515, H * 0.32, W * 0.045, H * 0.03, -0.3, 0, Math.PI * 2)
    x.fill()
    x.strokeStyle = '#d4a77c'
    x.lineWidth = 16
    x.lineCap = 'round'
    x.beginPath()
    x.moveTo(W * 0.55, H * 0.46)
    x.lineTo(W * 0.62, H * 0.22)
    x.stroke()
    // Le câble réseau brandi, et son drapeau « 200 OK »
    x.strokeStyle = '#2f5fd0'
    x.lineWidth = 7
    x.beginPath()
    x.moveTo(W * 0.62, H * 0.22)
    x.bezierCurveTo(W * 0.66, H * 0.08, W * 0.78, H * 0.04, W * 0.8, H * 0.16)
    x.stroke()
    x.fillStyle = '#e9edf2'
    x.fillRect(W * 0.6, H * 0.18, 26, 18)
    x.fillStyle = '#2f5fd0'
    x.fillRect(W * 0.64, H * 0.08, W * 0.2, H * 0.12)
    x.fillStyle = '#f4f1e8'
    x.font = `bold ${Math.round(H * 0.05)}px Georgia, serif`
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText('200 OK', W * 0.74, H * 0.14)
    // Silhouettes du peuple
    x.fillStyle = '#2c2218'
    for (let i = 0; i < 9; i++) {
      const sx = W * (0.05 + i * 0.11)
      if (sx > W * 0.38 && sx < W * 0.64) continue
      x.beginPath()
      x.arc(sx, H * 0.6, 18, 0, Math.PI * 2)
      x.fillRect(sx - 22, H * 0.62, 44, H * 0.2)
      x.fill()
    }
    touches(x, W, H, alea, ['#6b5233', '#cbb185', '#3a2a18'], 1500, 16)
  },

  pizzas(x, W, H, alea) {
    // Table de nuit, lumière d'écran bleutée
    const fond = x.createLinearGradient(0, 0, W, H)
    fond.addColorStop(0, '#1b1f2c')
    fond.addColorStop(1, '#0b0c10')
    x.fillStyle = fond
    x.fillRect(0, 0, W, H)
    const halo = x.createRadialGradient(W * 0.75, H * 0.35, 10, W * 0.75, H * 0.35, W * 0.5)
    halo.addColorStop(0, 'rgba(110,160,255,0.45)')
    halo.addColorStop(1, 'rgba(110,160,255,0)')
    x.fillStyle = halo
    x.fillRect(0, 0, W, H)
    x.fillStyle = '#3b2a1c'
    x.fillRect(0, H * 0.62, W, H * 0.38)
    // Écran de portable avec du code
    x.fillStyle = '#20242e'
    x.fillRect(W * 0.58, H * 0.2, W * 0.34, H * 0.36)
    x.fillStyle = '#0e1320'
    x.fillRect(W * 0.6, H * 0.23, W * 0.3, H * 0.3)
    for (let i = 0; i < 11; i++) {
      x.fillStyle = ['#7affa6', '#9fb8ff', '#ffd27a'][i % 3]
      x.fillRect(W * 0.62 + (i % 4) * 12, H * 0.25 + i * H * 0.024, W * (0.06 + alea() * 0.14), 6)
    }
    x.fillStyle = '#2a2f3a'
    x.beginPath()
    x.moveTo(W * 0.54, H * 0.62)
    x.lineTo(W * 0.96, H * 0.62)
    x.lineTo(W * 0.92, H * 0.56)
    x.lineTo(W * 0.58, H * 0.56)
    x.fill()
    // Boîte de pizza ouverte et la dernière part
    x.fillStyle = '#c9a46a'
    x.fillRect(W * 0.06, H * 0.6, W * 0.42, H * 0.14)
    x.fillStyle = '#b48a50'
    x.beginPath()
    x.moveTo(W * 0.06, H * 0.6)
    x.lineTo(W * 0.1, H * 0.28)
    x.lineTo(W * 0.52, H * 0.28)
    x.lineTo(W * 0.48, H * 0.6)
    x.fill()
    x.fillStyle = '#e8b85a'
    x.beginPath()
    x.moveTo(W * 0.16, H * 0.66)
    x.lineTo(W * 0.34, H * 0.62)
    x.lineTo(W * 0.3, H * 0.72)
    x.fill()
    x.fillStyle = '#b5321f'
    for (const [px, py] of [
      [0.22, 0.655],
      [0.27, 0.66],
      [0.29, 0.685],
    ]) {
      x.beginPath()
      x.arc(W * px, H * py, 7, 0, Math.PI * 2)
      x.fill()
    }
    // Canettes et tasse
    for (let i = 0; i < 4; i++) {
      x.fillStyle = ['#c9372c', '#2f6fd0', '#7affa6', '#ffd27a'][i]
      x.fillRect(W * (0.08 + i * 0.07), H * 0.78, W * 0.045, H * 0.12)
      x.fillStyle = '#ccc'
      x.fillRect(W * (0.08 + i * 0.07), H * 0.78, W * 0.045, 6)
    }
    x.fillStyle = '#f1ede4'
    x.fillRect(W * 0.42, H * 0.76, W * 0.07, H * 0.12)
    x.strokeStyle = '#f1ede4'
    x.lineWidth = 7
    x.beginPath()
    x.arc(W * 0.495, H * 0.82, 16, -1.2, 1.2)
    x.stroke()
    x.fillStyle = '#222'
    x.font = `bold ${Math.round(H * 0.03)}px sans-serif`
    x.fillText('14', W * 0.44, H * 0.84)
    // Horloge : 4 h 12
    x.fillStyle = '#7affa6'
    x.font = `bold ${Math.round(H * 0.06)}px monospace`
    x.fillText('04:12', W * 0.06, H * 0.14)
    touches(x, W, H, alea, ['#1b1f2c', '#3b2a1c'], 400, 10)
  },

  defaut(x, W, H) {
    x.fillStyle = '#ddd'
    x.fillRect(0, 0, W, H)
  },
}

/** Cartel imprimé (texture) : titre, artiste, année. */
export function cartelCanvas({ titre, artiste, annee }) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 300
  const x = c.getContext('2d')
  x.fillStyle = '#f3f0e8'
  x.fillRect(0, 0, 512, 300)
  x.fillStyle = '#1d1a16'
  x.font = '600 36px "Cormorant Garamond", Georgia, serif'
  ligne(x, titre, 32, 70, 448, 40, 2)
  x.font = 'italic 26px "Cormorant Garamond", Georgia, serif'
  x.fillStyle = '#4a443b'
  x.fillText(artiste, 32, 190)
  x.font = '22px "Cormorant Garamond", Georgia, serif'
  x.fillText(annee, 32, 230)
  x.fillStyle = '#9a8f7c'
  x.fillRect(32, 258, 60, 3)
  return c
}

function ligne(x, texte, px, py, largeur, interligne, max) {
  const mots = texte.split(' ')
  let l = ''
  let n = 0
  for (const m of mots) {
    const essai = l ? `${l} ${m}` : m
    if (x.measureText(essai).width > largeur && l) {
      x.fillText(l, px, py + n * interligne)
      l = m
      if (++n >= max) return
    } else l = essai
  }
  x.fillText(l, px, py + n * interligne)
}
