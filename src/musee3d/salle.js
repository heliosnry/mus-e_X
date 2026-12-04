/**
 * Le musée tient sur un seul étage : une longue galerie (Galerie I réelle, puis Galerie II prospective,
 * séparées par une cimaise-titre), dans l'esprit d'une galerie de musée classique :
 * verrière quadrillée de poutres sombres sur tout le plafond, bandeau en caisson gris,
 * murs blanc chaud avec plinthes moulurées, cimaises épaisses, parquet de chêne en point
 * de Hongrie, torses en marbre et en bronze sur socles de granit, bancs en pierre claire.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { textureGranit, textureTitreEtage } from './textures.js'

function hasard(graine) {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function tex(canvas, couleur, repeter) {
  const t = new THREE.CanvasTexture(canvas)
  if (couleur) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 16
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeter)
  return t
}

/**
 * Parquet de chêne en point de Hongrie : lames longues et étroites, chaque lame a sa teinte,
 * son veinage et ses nœuds ; carte de relief (joints creusés) et de rugosité (usure).
 */
function cartesParquet(repeter) {
  const T = 1024
  const mk = () => {
    const c = document.createElement('canvas')
    c.width = c.height = T
    return [c, c.getContext('2d')]
  }
  const [cc, c] = mk()
  const [cb, b] = mk()
  const [cr, r] = mk()
  const alea = hasard(1234)
  // Point de Hongrie : colonnes de lames longues et étroites coupées à 45°.
  // Proportions réelles : longueur ≈ 7 × largeur (une lame ≈ 50 × 7 cm une fois posée).
  const cw = 128 // largeur d'une colonne (projection de la longueur de la lame)
  const vs = 32 // pas vertical (largeur de la lame / cos 45°)
  b.fillStyle = '#8a8a8a'
  b.fillRect(0, 0, T, T)
  r.fillStyle = '#707070'
  r.fillRect(0, 0, T, T)
  for (let col = 0; col < T / cw; col++) {
    const x0 = col * cw
    const sens = col % 2 ? 1 : -1
    for (let y = -2 * cw; y < T + 2 * cw; y += vs) {
      const forme = (ctx) => {
        ctx.beginPath()
        ctx.moveTo(x0, y)
        ctx.lineTo(x0 + cw, y + sens * cw)
        ctx.lineTo(x0 + cw, y + sens * cw + vs)
        ctx.lineTo(x0, y + vs)
        ctx.closePath()
      }
      // Teinte de la lame : chêne moyen, du miel au brun
      const base = 120 + alea() * 42
      const chaud = 0.7 + alea() * 0.05
      c.save()
      forme(c)
      c.clip()
      c.fillStyle = `rgb(${base},${base * chaud},${base * 0.5})`
      c.fillRect(x0 - 2, Math.min(y, y + sens * cw) - 2, cw + 4, cw + vs + 4)
      // Veinage dans le sens de la lame (parallèle à la pente)
      for (let k = 0; k < 7; k++) {
        c.strokeStyle = `rgba(${alea() > 0.5 ? '60,34,16' : '200,160,110'},${0.07 + alea() * 0.13})`
        c.lineWidth = 0.5 + alea() * 1.4
        const dy = alea() * vs
        const ond = (alea() - 0.5) * 6
        c.beginPath()
        c.moveTo(x0, y + dy)
        c.quadraticCurveTo(x0 + cw / 2, y + sens * (cw / 2) + dy + ond, x0 + cw, y + sens * cw + dy)
        c.stroke()
      }
      if (alea() < 0.06) {
        c.fillStyle = 'rgba(55,30,14,0.5)'
        c.beginPath()
        const t = alea()
        c.ellipse(x0 + t * cw, y + sens * t * cw + vs / 2, 5, 2, sens * 0.785, 0, Math.PI * 2)
        c.fill()
      }
      c.restore()
      // Joints (sombres sur la couleur, creusés sur le relief)
      forme(c)
      c.strokeStyle = 'rgba(30,17,8,0.6)'
      c.lineWidth = 1.2
      c.stroke()
      forme(b)
      b.strokeStyle = '#2a2a2a'
      b.lineWidth = 2
      b.stroke()
      // Usure : certaines lames plus mates
      forme(r)
      r.fillStyle = `rgb(${90 + alea() * 70},${90 + alea() * 70},${90 + alea() * 70})`
      r.fill()
    }
  }
  // Pores du bois
  for (let i = 0; i < 30000; i++) {
    c.fillStyle = `rgba(30,15,5,${0.05 + alea() * 0.08})`
    c.fillRect(alea() * T, alea() * T, 1, 1 + alea() * 2)
  }
  return [tex(cc, true, repeter), tex(cb, false, repeter), tex(cr, false, repeter)]
}

/** Enduit des cimaises : blanc chaud très légèrement nuancé (pas un aplat parfait). */
function textureEnduit(repeter) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d')
  const alea = hasard(77)
  ctx.fillStyle = '#ece8e1'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 90; i++) {
    const cx = alea() * 512
    const cy = alea() * 512
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60 + alea() * 120)
    g.addColorStop(0, `rgba(${alea() > 0.5 ? '255,252,246' : '222,214,202'},0.07)`)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 512)
  }
  for (let i = 0; i < 20000; i++) {
    ctx.fillStyle = `rgba(${alea() > 0.5 ? '255,255,255' : '120,110,100'},0.05)`
    ctx.fillRect(alea() * 512, alea() * 512, 1, 1)
  }
  return tex(c, true, repeter)
}

/* --------------------------------------------------------- Construction --- */

export function construireSalle(scene, garder, { L, P, H, PORTE_L, PORTE_H, zSep, titres }) {
  const obstacles = [] // rectangles { x, z, dx, dz } que le visiteur ne traverse pas
  const rond = (l, h, p, r = 0.015) => garder(new RoundedBoxGeometry(l, h, p, 3, r))
  const poser = (geo, mat, x, y, z, { ombre = true, rotY = 0 } = {}) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.rotation.y = rotY
    m.castShadow = ombre
    m.receiveShadow = true
    scene.add(m)
    return m
  }

  /* Matériaux */
  const [pc, pb, pr] = cartesParquet([L / 3.2, P / 3.2])
  const mParquet = garder(
    new THREE.MeshPhysicalMaterial({
      map: garder(pc),
      bumpMap: garder(pb),
      bumpScale: 1.4,
      roughnessMap: garder(pr),
      roughness: 0.62,
      clearcoat: 0.35,
      clearcoatRoughness: 0.35,
      envMapIntensity: 0.6,
    }),
  )
  const mMur = garder(new THREE.MeshStandardMaterial({ map: garder(textureEnduit([3, 1.5])), roughness: 0.95 }))
  const mCimaise = garder(new THREE.MeshStandardMaterial({ map: garder(textureEnduit([1.5, 1])), roughness: 0.95 }))
  const mPlinthe = garder(new THREE.MeshStandardMaterial({ color: 0xf2efe9, roughness: 0.45 }))
  const mCaisson = garder(new THREE.MeshStandardMaterial({ color: 0x57524d, roughness: 0.85 }))
  const mPoutre = garder(new THREE.MeshStandardMaterial({ color: 0x3a2f27, roughness: 0.6 }))
  const mCiel = garder(new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xfffbf4, emissiveIntensity: 1.6 }))
  const mGranit = garder(new THREE.MeshStandardMaterial({ map: garder(textureGranit()), roughness: 0.5, color: 0xd9d6d2 }))
  const mGranitClair = garder(new THREE.MeshStandardMaterial({ map: garder(textureGranit()), roughness: 0.55, color: 0xf0eeea }))
  const mMarbre = garder(
    new THREE.MeshPhysicalMaterial({ color: 0xebe7df, roughness: 0.42, sheen: 0.4, sheenColor: 0xffffff, clearcoat: 0.15 }),
  )
  const mBronze = garder(new THREE.MeshPhysicalMaterial({ color: 0x24201d, metalness: 0.7, roughness: 0.42, clearcoat: 0.3 }))
  const mBanc = garder(new THREE.MeshStandardMaterial({ color: 0xcdc4b4, roughness: 0.7 }))

  /* Sol */
  const sol = poser(garder(new THREE.PlaneGeometry(L, P)), mParquet, 0, 0.001, -P / 2, { ombre: false })
  sol.rotation.x = -Math.PI / 2

  /* Murs + plinthes moulurées (socle plat + doucine) + corniche */
  const mur = (l, x, z, rotY) => {
    poser(garder(new THREE.PlaneGeometry(l, H)), mMur, x, H / 2, z, { ombre: false, rotY })
  }
  mur(P, -L / 2, -P / 2, Math.PI / 2)
  mur(P, L / 2, -P / 2, -Math.PI / 2)
  mur(L, 0, -P, 0)
  for (const s of [-1, 1]) mur((L - PORTE_L) / 2, s * (PORTE_L / 2 + (L - PORTE_L) / 4), -0.001, Math.PI)
  poser(garder(new THREE.PlaneGeometry(PORTE_L, H - PORTE_H)), mMur, 0, PORTE_H + (H - PORTE_H) / 2, -0.001, {
    ombre: false,
    rotY: Math.PI,
  })
  const plinthe = (long, x, z, rotY) => {
    poser(rond(long, 0.2, 0.03, 0.006), mPlinthe, x, 0.1, z, { ombre: false, rotY })
    poser(rond(long, 0.04, 0.045, 0.015), mPlinthe, x, 0.21, z, { ombre: false, rotY })
  }
  for (const s of [-1, 1]) plinthe(P, s * (L / 2 - 0.015), -P / 2, Math.PI / 2)
  plinthe(L, 0, -P + 0.015, 0)
  for (const s of [-1, 1]) plinthe((L - PORTE_L) / 2 - 0.3, s * (PORTE_L / 2 + 0.15 + ((L - PORTE_L) / 2 - 0.3) / 2), -0.015, 0)

  /* Boiseries du mur du fond (cadres moulurés) + porte d'ascenseur à panneaux */
  const cadre = (x, y, w, h, z) => {
    for (const [cx, cy, cw, ch] of [
      [x, y + h / 2, w, 0.04],
      [x, y - h / 2, w, 0.04],
      [x - w / 2, y, 0.04, h],
      [x + w / 2, y, 0.04, h],
    ])
      poser(rond(cw, ch, 0.025, 0.01), mPlinthe, cx, cy, z, { ombre: false })
  }
  for (const x of [-5, -2.9, 2.9, 5]) {
    cadre(x, 1.0, 1.5, 1.0, -P + 0.02)
    cadre(x, 3.1, 1.5, 2.6, -P + 0.02)
  }
  // Double porte (ascenseur vers les autres étages), peinte comme les murs
  poser(rond(2.3, 3.3, 0.06, 0.01), mPlinthe, 0, 1.65, -P + 0.03)
  for (const s of [-1, 1]) {
    cadre(s * 0.56, 0.75, 0.8, 0.9, -P + 0.07)
    cadre(s * 0.56, 2.25, 0.8, 1.7, -P + 0.07)
  }
  poser(rond(2.7, 0.12, 0.1, 0.02), mPlinthe, 0, 3.4, -P + 0.05)

  /* Plafond : bandeau en caisson gris + grande verrière quadrillée de poutres sombres */
  const bord = 1.1 // largeur du bandeau périphérique
  const hv = 0.7 // hauteur du puits de la verrière
  const plafond = (l, p, x, z) => {
    const m = poser(garder(new THREE.PlaneGeometry(l, p)), mCaisson, x, H, z, { ombre: false })
    m.rotation.x = Math.PI / 2
  }
  plafond(bord, P, -L / 2 + bord / 2, -P / 2)
  plafond(bord, P, L / 2 - bord / 2, -P / 2)
  plafond(L - 2 * bord, bord, 0, -bord / 2)
  plafond(L - 2 * bord, bord, 0, -P + bord / 2)
  // Corniche grise en haut des murs
  for (const s of [-1, 1]) poser(rond(0.18, 0.22, P, 0.03), mCaisson, s * (L / 2 - 0.09), H - 0.11, -P / 2, { ombre: false })
  poser(rond(L, 0.22, 0.18, 0.03), mCaisson, 0, H - 0.11, -P + 0.09, { ombre: false })
  poser(rond(L, 0.22, 0.18, 0.03), mCaisson, 0, H - 0.11, -0.09, { ombre: false })
  // Faces du puits
  const lv = L - 2 * bord
  const pv = P - 2 * bord
  const zc = -P / 2
  for (const s of [-1, 1]) poser(garder(new THREE.BoxGeometry(0.06, hv, pv)), mCaisson, s * (lv / 2), H + hv / 2, zc, { ombre: false })
  for (const z of [-bord, -P + bord]) poser(garder(new THREE.BoxGeometry(lv, hv, 0.06)), mCaisson, 0, H + hv / 2, z, { ombre: false })
  // Vitrage lumineux
  const ciel = poser(garder(new THREE.PlaneGeometry(lv, pv)), mCiel, 0, H + hv, zc, { ombre: false })
  ciel.rotation.x = Math.PI / 2
  // Grille de poutres (une seule géométrie instanciée par direction : rapide)
  const nx = 10
  const nz = Math.round(P / 0.86)
  const geoPx = garder(new THREE.BoxGeometry(0.14, 0.32, pv))
  const geoPz = garder(new THREE.BoxGeometry(lv, 0.32, 0.1))
  const instX = new THREE.InstancedMesh(geoPx, mPoutre, nx - 1)
  const instZ = new THREE.InstancedMesh(geoPz, mPoutre, nz - 1)
  const m4 = new THREE.Matrix4()
  for (let i = 1; i < nx; i++) instX.setMatrixAt(i - 1, m4.makeTranslation(-lv / 2 + (i * lv) / nx, H + hv - 0.16, zc))
  for (let i = 1; i < nz; i++) instZ.setMatrixAt(i - 1, m4.makeTranslation(0, H + hv - 0.16, -bord - (i * pv) / nz))
  scene.add(instX, instZ)
  poser(garder(new THREE.BoxGeometry(lv, 0.34, 0.2)), mPoutre, 0, H + 0.17, -bord, { ombre: false })
  poser(garder(new THREE.BoxGeometry(lv, 0.34, 0.2)), mPoutre, 0, H + 0.17, -P + bord, { ombre: false })
  for (const s of [-1, 1]) poser(garder(new THREE.BoxGeometry(0.2, 0.34, pv)), mPoutre, s * (lv / 2), H + 0.17, zc, { ombre: false })

  /* Cimaise centrale épaisse (titre de l'étage), avec plinthes des deux côtés */
  const cimaise = (l, h, x, z, rotY = 0) => {
    poser(rond(l, h, 0.5, 0.02), mCimaise, x, h / 2, z, { rotY })
    for (const s of [-1, 1]) {
      const dz = s * 0.255
      const ox = Math.sin(rotY) * dz
      const oz = Math.cos(rotY) * dz
      poser(rond(l + 0.02, 0.2, 0.03, 0.006), mPlinthe, x + ox, 0.1, z + oz, { ombre: false, rotY })
      poser(rond(l + 0.02, 0.04, 0.045, 0.015), mPlinthe, x + ox, 0.21, z + oz, { ombre: false, rotY })
    }
  }
  cimaise(6.4, 4.2, 0, zSep)
  obstacles.push({ x: 0, z: zSep, dx: 3.2, dz: 0.25 })
  // Titre sur chaque face : en venant de l'entrée on lit la Galerie II à venir, en revenant la Galerie I
  titres.forEach(([surtitre, nom], i) => {
    const titre = new THREE.Mesh(
      garder(new THREE.PlaneGeometry(6, 3)),
      garder(new THREE.MeshStandardMaterial({ map: garder(textureTitreEtage(surtitre, nom)), transparent: true })),
    )
    titre.position.set(0, 2.4, zSep + (i ? -0.26 : 0.26))
    titre.rotation.y = i ? Math.PI : 0
    scene.add(titre)
  })

  /* Socles : base biseautée en granit clair + fût en granit + plateau */
  const socle = (x, z, h = 1.1, l = 0.62) => {
    const base = new THREE.Mesh(garder(new THREE.CylinderGeometry(l * 0.72, l * 0.92, 0.16, 4, 1)), mGranitClair)
    base.rotation.y = Math.PI / 4
    base.position.set(x, 0.08, z)
    base.castShadow = base.receiveShadow = true
    scene.add(base)
    poser(rond(l, h, l, 0.015), mGranit, x, 0.16 + h / 2, z)
    poser(rond(l * 0.8, 0.12, l * 0.8, 0.02), mGranit, x, 0.22 + h, z)
    return 0.28 + h
  }

  /* Torses (forme tournée puis aplatie d'avant en arrière, cuisses et cou ébauchés) */
  const torse = (x, z, mat, { feminin = true, rot = 0 } = {}) => {
    const y0 = socle(x, z)
    obstacles.push({ x, z, dx: 0.45, dz: 0.45 })
    const g = new THREE.Group()
    g.position.set(x, y0, z)
    g.rotation.y = rot
    scene.add(g)
    const prof = feminin
      ? [[0.02, 0], [0.17, 0.04], [0.2, 0.16], [0.18, 0.3], [0.13, 0.44], [0.14, 0.56], [0.17, 0.66], [0.18, 0.74], [0.2, 0.8], [0.16, 0.86], [0.07, 0.9], [0.06, 0.98], [0.0, 1.0]]
      : [[0.02, 0], [0.16, 0.04], [0.17, 0.16], [0.16, 0.3], [0.15, 0.44], [0.17, 0.58], [0.2, 0.7], [0.23, 0.8], [0.22, 0.86], [0.12, 0.92], [0.07, 0.95], [0.065, 1.02], [0.0, 1.04]]
    const pts = prof.map(([r, y]) => new THREE.Vector2(r, y * 0.95))
    const corps = new THREE.Mesh(garder(new THREE.LatheGeometry(pts, 64)), mat)
    corps.scale.set(1, 1, 0.62)
    corps.position.y = 0.18
    corps.castShadow = true
    g.add(corps)
    // Cuisses tronquées
    for (const s of [-1, 1]) {
      const cuisse = new THREE.Mesh(garder(new THREE.CapsuleGeometry(0.085, 0.16, 8, 24)), mat)
      cuisse.position.set(s * 0.085, 0.12, 0.01)
      cuisse.rotation.z = s * 0.08
      cuisse.castShadow = true
      g.add(cuisse)
    }
    // Petit bloc d'assise de la sculpture
    const bloc = new THREE.Mesh(rond(0.34, 0.08, 0.26, 0.02), mat)
    bloc.position.y = 0.04
    g.add(bloc)
    // Poitrine / pectoraux suggérés
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(garder(new THREE.SphereGeometry(feminin ? 0.07 : 0.09, 24, 16)), mat)
      p.scale.set(1, feminin ? 1 : 0.6, feminin ? 0.75 : 0.45)
      p.position.set(s * 0.085, 0.18 + (feminin ? 0.66 : 0.7), 0.085)
      g.add(p)
    }
  }
  torse(-2.6, zSep + 4, mMarbre, { feminin: true, rot: 0.35 })
  torse(2.6, zSep + 4, mBronze, { feminin: false, rot: -0.35 })
  torse(-2.6, zSep - 4, mBronze, { feminin: false, rot: 0.2 })
  torse(2.6, zSep - 4, mMarbre, { feminin: true, rot: -0.2 })

  /* Bancs en pierre claire, piètement en arc, le long des cimaises */
  const banc = (x, z, rotY) => {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.rotation.y = rotY
    scene.add(g)
    obstacles.push({ x, z, dx: Math.abs(Math.cos(rotY)) * 1.2 + 0.3, dz: Math.abs(Math.sin(rotY)) * 1.2 + 0.3 })
    const assise = new THREE.Mesh(rond(2.4, 0.12, 0.5, 0.03), mBanc)
    assise.position.y = 0.46
    assise.castShadow = assise.receiveShadow = true
    g.add(assise)
    for (const s of [-1, 1]) {
      const pied = new THREE.Mesh(rond(0.14, 0.4, 0.46, 0.03), mBanc)
      pied.position.set(s * 0.95, 0.2, 0)
      pied.castShadow = pied.receiveShadow = true
      g.add(pied)
    }
  }
  // Bancs au centre de chaque galerie, dos à dos, face aux tableaux
  for (const z of [zSep / 2, (zSep - P) / 2]) {
    banc(0, z, Math.PI / 2)
  }
  return { obstacles }
}
