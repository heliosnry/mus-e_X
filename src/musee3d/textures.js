/**
 * Textures du musée, dessinées par le code dans des <canvas> (aucune image à télécharger) :
 * parquet en chevrons, plâtre, pierre, chêne, granit, tableaux et cartels.
 */
import * as THREE from 'three'

/** Générateur pseudo-aléatoire déterministe (mêmes textures à chaque visite). */
function hasard(graine) {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const graineDe = (texte) => [...texte].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 17)

function toile(l, h = l) {
  const c = document.createElement('canvas')
  c.width = l
  c.height = h
  return [c, c.getContext('2d')]
}

function enTexture(canvas, { repeter = null, couleur = true } = {}) {
  const t = new THREE.CanvasTexture(canvas)
  if (couleur) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeter) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...repeter)
  }
  return t
}

/** Bruit fin superposé (grain de matière). */
function grain(ctx, l, h, alea, force = 18, nb = 9000) {
  for (let i = 0; i < nb; i++) {
    const v = (alea() - 0.5) * force
    ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v / 255})` : `rgba(0,0,0,${-v / 255})`
    ctx.fillRect(alea() * l, alea() * h, 1 + alea() * 2, 1 + alea() * 2)
  }
}

/** Parquet de chêne en point de Hongrie (chevrons), tuilable. */
export function textureParquet(repeter) {
  const T = 1024
  const [c, ctx] = toile(T)
  const alea = hasard(42)
  const w = 64 // largeur d'une colonne de lames
  const hLame = 128
  const pente = w * 0.75
  for (let col = 0; col < T / w; col++) {
    const x0 = col * w
    const sens = col % 2 ? 1 : -1
    for (let y = -2 * hLame; y < T + 2 * hLame; y += hLame) {
      const ton = 150 + alea() * 40
      ctx.fillStyle = `rgb(${ton},${ton * 0.74},${ton * 0.52})`
      ctx.beginPath()
      ctx.moveTo(x0, y)
      ctx.lineTo(x0 + w, y + sens * pente)
      ctx.lineTo(x0 + w, y + sens * pente + hLame)
      ctx.lineTo(x0, y + hLame)
      ctx.closePath()
      ctx.fill()
      // Veinage du bois
      ctx.save()
      ctx.clip()
      for (let k = 0; k < 7; k++) {
        ctx.strokeStyle = `rgba(70,40,20,${0.06 + alea() * 0.1})`
        ctx.lineWidth = 1 + alea() * 1.5
        const dx = alea() * w
        ctx.beginPath()
        ctx.moveTo(x0 + dx, y - pente)
        ctx.bezierCurveTo(x0 + dx + 6, y + hLame * 0.3, x0 + dx - 6, y + hLame * 0.6, x0 + dx + 3, y + hLame + pente)
        ctx.stroke()
      }
      ctx.restore()
      // Joint entre lames
      ctx.strokeStyle = 'rgba(40,24,12,0.55)'
      ctx.lineWidth = 2
      ctx.stroke()
    }
  }
  grain(ctx, T, T, alea, 14, 14000)
  return enTexture(c, { repeter })
}

/** Plâtre blanc cassé des cimaises. */
export function texturePlatre(repeter, base = [238, 236, 231]) {
  const [c, ctx] = toile(512)
  const alea = hasard(7)
  ctx.fillStyle = `rgb(${base.join(',')})`
  ctx.fillRect(0, 0, 512, 512)
  grain(ctx, 512, 512, alea, 6, 12000)
  return enTexture(c, { repeter })
}

/** Pierre de taille claire (façade), avec joints. */
export function texturePierre(repeter) {
  const [c, ctx] = toile(512)
  const alea = hasard(99)
  const hBloc = 64
  for (let y = 0; y < 512; y += hBloc) {
    const decal = (y / hBloc) % 2 ? 64 : 0
    for (let x = -128; x < 512; x += 128) {
      const ton = 196 + alea() * 22
      ctx.fillStyle = `rgb(${ton},${ton * 0.94},${ton * 0.86})`
      ctx.fillRect(x + decal, y, 128, hBloc)
      ctx.strokeStyle = 'rgba(90,80,70,0.45)'
      ctx.lineWidth = 2
      ctx.strokeRect(x + decal, y, 128, hBloc)
    }
  }
  grain(ctx, 512, 512, alea, 22, 16000)
  return enTexture(c, { repeter })
}

/** Chêne sombre verni (portes). */
export function textureChene() {
  const [c, ctx] = toile(512, 1024)
  const alea = hasard(3)
  const g = ctx.createLinearGradient(0, 0, 512, 0)
  g.addColorStop(0, '#3b2414')
  g.addColorStop(0.5, '#4a2e19')
  g.addColorStop(1, '#341f11')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 512, 1024)
  for (let i = 0; i < 160; i++) {
    ctx.strokeStyle = `rgba(${alea() > 0.5 ? '20,10,4' : '110,70,40'},${0.08 + alea() * 0.12})`
    ctx.lineWidth = 1 + alea() * 2
    const x = alea() * 512
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.bezierCurveTo(x + 10, 300, x - 10, 700, x + 4, 1024)
    ctx.stroke()
  }
  return enTexture(c)
}

/** Granit gris moucheté (socles). */
export function textureGranit() {
  const [c, ctx] = toile(256)
  const alea = hasard(11)
  ctx.fillStyle = '#8d8b88'
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 6000; i++) {
    const v = alea()
    ctx.fillStyle = v < 0.33 ? '#5c5a58' : v < 0.66 ? '#b7b4b0' : '#2f2e2d'
    ctx.fillRect(alea() * 256, alea() * 256, 1 + alea() * 2, 1 + alea() * 2)
  }
  return enTexture(c)
}

/* ------------------------------------------------------------------ Œuvres --- */

const PALETTES = {
  'Santé & Vivant': ['#1f3b4d', '#c94f4f', '#f2d0a4', '#6fa3a3', '#f6efe4'],
  'Numérique & IA': ['#14213d', '#3a86ff', '#ffbe0b', '#e5e5e5', '#8338ec'],
  'Énergie & Climat': ['#2d3a1f', '#e9a03b', '#f4e9cd', '#5e8c61', '#d1495b'],
  'Espace & Matériaux': ['#101820', '#f2aa4c', '#e8e8e8', '#4a6fa5', '#9e2a2b'],
}

/**
 * Tableau abstrait « moderne », propre à chaque invention (même graine → même tableau).
 * Composition : fond texturé, grands aplats géométriques, arcs et coups de pinceau.
 */
export function textureTableau(oeuvre) {
  const L = 1024
  const H = 768
  const [c, ctx] = toile(L, H)
  const alea = hasard(graineDe(oeuvre.id))
  const pal = PALETTES[oeuvre.domain] ?? PALETTES['Numérique & IA']
  const choix = () => pal[Math.floor(alea() * pal.length)]

  // Fond en dégradé avec texture de toile
  const g = ctx.createLinearGradient(0, 0, L, H)
  g.addColorStop(0, pal[4])
  g.addColorStop(1, pal[2])
  ctx.fillStyle = g
  ctx.fillRect(0, 0, L, H)

  // Grands aplats (rectangles inclinés et disques)
  for (let i = 0; i < 7; i++) {
    ctx.save()
    ctx.globalAlpha = 0.55 + alea() * 0.45
    ctx.fillStyle = choix()
    ctx.translate(alea() * L, alea() * H)
    ctx.rotate((alea() - 0.5) * 1.2)
    if (alea() < 0.5) ctx.fillRect(-120 - alea() * 160, -80 - alea() * 120, 200 + alea() * 260, 140 + alea() * 200)
    else {
      ctx.beginPath()
      ctx.arc(0, 0, 60 + alea() * 170, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
  // Arcs et lignes de construction (rappel des schémas d'ingénieur)
  ctx.lineCap = 'round'
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = choix()
    ctx.lineWidth = 3 + alea() * 14
    ctx.globalAlpha = 0.8
    ctx.beginPath()
    ctx.arc(alea() * L, alea() * H, 80 + alea() * 300, alea() * 6, alea() * 6 + 1 + alea() * 3)
    ctx.stroke()
  }
  // Coups de pinceau
  for (let i = 0; i < 260; i++) {
    ctx.strokeStyle = choix()
    ctx.globalAlpha = 0.15 + alea() * 0.25
    ctx.lineWidth = 2 + alea() * 6
    const x = alea() * L
    const y = alea() * H
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + (alea() - 0.5) * 70, y + (alea() - 0.5) * 30)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  grain(ctx, L, H, alea, 26, 22000)
  // Signature discrète (année)
  ctx.fillStyle = 'rgba(20,20,20,0.55)'
  ctx.font = 'italic 28px Georgia, serif'
  ctx.fillText(String(oeuvre.year), L - 110, H - 30)
  return enTexture(c)
}

/** Cartel accroché à côté de l'œuvre : titre, année, origine. */
export function textureCartel(oeuvre) {
  const [c, ctx] = toile(512, 320)
  ctx.fillStyle = '#fbfaf7'
  ctx.fillRect(0, 0, 512, 320)
  // Ordre d'un cartel de musée : auteur (gras), titre (italique), date et technique, filet, crédit.
  ctx.fillStyle = '#1c1c1c'
  ctx.font = '600 19px Inter, Arial, sans-serif'
  ecrireLignes(ctx, oeuvre.origine ?? '', 32, 48, 448, 24, 2)
  ctx.font = 'italic 400 36px "Cormorant Garamond", Georgia, serif'
  ecrireLignes(ctx, oeuvre.title, 32, 124, 448, 38, 2)
  ctx.font = '400 19px Inter, Arial, sans-serif'
  ctx.fillStyle = '#6b6b6b'
  ctx.fillText(`${oeuvre.horizon ?? oeuvre.year} · ${oeuvre.domain}`, 32, 222)
  ctx.fillStyle = 'rgba(28, 28, 28, 0.18)'
  ctx.fillRect(32, 250, 448, 1.5)
  ctx.fillStyle = '#8a8a8a'
  ctx.font = '400 15px Inter, Arial, sans-serif'
  ctx.fillText(`Musée des Réussites de l’Humanité · inv. ${oeuvre.numero ?? ''}`, 32, 282)
  return enTexture(c)
}

/** Grand titre peint sur la cimaise (nom de l'étage). */
export function textureTitreEtage(surtitre, nom) {
  const [c, ctx] = toile(1024, 512)
  ctx.fillStyle = 'rgba(0,0,0,0)'
  ctx.clearRect(0, 0, 1024, 512)
  ctx.fillStyle = '#7a6a55'
  ctx.font = '500 34px Inter, Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(surtitre.toUpperCase(), 512, 150)
  ctx.fillStyle = '#2a2622'
  ctx.font = '300 96px "Cormorant Garamond", Georgia, serif'
  ecrireLignes(ctx, nom, 512, 270, 960, 100, 2, 'center')
  return enTexture(c)
}

/** Fronton de la façade. */
export function textureFronton() {
  const [c, ctx] = toile(2048, 256)
  ctx.clearRect(0, 0, 2048, 256)
  ctx.fillStyle = '#5b5046'
  ctx.textAlign = 'center'
  ctx.font = '500 92px "Cormorant Garamond", Georgia, serif'
  ctx.fillText('MUSÉE DES RÉUSSITES DE L’HUMANITÉ', 1024, 120)
  ctx.font = '400 46px Inter, Arial, sans-serif'
  ctx.fillText('2006  —  2046', 1024, 210)
  return enTexture(c)
}

function ecrireLignes(ctx, texte, x, y, largeur, interligne, max, align = 'left') {
  ctx.textAlign = align
  const mots = texte.split(' ')
  let ligne = ''
  let n = 0
  for (const mot of mots) {
    const essai = ligne ? `${ligne} ${mot}` : mot
    if (ctx.measureText(essai).width > largeur && ligne) {
      ctx.fillText(ligne, x, y + n * interligne)
      ligne = mot
      if (++n >= max) return
    } else ligne = essai
  }
  ctx.fillText(ligne, x, y + n * interligne)
}
