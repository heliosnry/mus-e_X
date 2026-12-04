/**
 * Entrée du musée : façade en pierre, porte monumentale en chêne verni, laiton, lanternes.
 *
 * Réalisme obtenu par :
 *  - des matériaux physiques (PBR) : couleur + relief (bumpMap) + rugosité variable,
 *    vernis (clearcoat) sur le chêne, laiton métallique qui reflète l'environnement ;
 *  - des volumes adoucis (arêtes arrondies, panneaux biseautés, moulures) : rien n'est un « cube » ;
 *  - une porte en retrait dans l'embrasure, donc dans l'ombre portée des jambages ;
 *  - une ouverture en plusieurs temps (béquilles, déverrouillage, entrebâillement,
 *    battants qui pivotent avec inertie, lumière intérieure qui envahit le seuil).
 */
import * as THREE from 'three'
import gsap from 'gsap'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { textureFronton } from './textures.js'

/* ----------------------------------------------------------- Textures --- */

function hasard(graine) {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function toiles(l, h, n) {
  return Array.from({ length: n }, () => {
    const c = document.createElement('canvas')
    c.width = l
    c.height = h
    return [c, c.getContext('2d')]
  })
}

function texture(canvas, couleur, repeter) {
  const t = new THREE.CanvasTexture(canvas)
  if (couleur) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  if (repeter) t.repeat.set(...repeter)
  return t
}

/** Chêne foncé « maille » : couleur, relief du fil et rugosité, dessinés ensemble. */
function cartesChene() {
  const W = 512
  const H = 1024
  const [[cc, c], [cb, b], [cr, r]] = toiles(W, H, 3)
  const alea = hasard(8)
  const g = c.createLinearGradient(0, 0, W, 0)
  g.addColorStop(0, '#3c2414')
  g.addColorStop(0.35, '#4c2e18')
  g.addColorStop(0.7, '#40271a')
  g.addColorStop(1, '#362013')
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
  b.fillStyle = '#808080'
  b.fillRect(0, 0, W, H)
  r.fillStyle = '#5a5a5a'
  r.fillRect(0, 0, W, H)
  // Fil du bois : longues veines ondulées
  for (let i = 0; i < 230; i++) {
    const x = alea() * W
    const clair = alea() > 0.55
    const ep = 0.6 + alea() * 2.6
    const ondule = 4 + alea() * 14
    const chemin = (ctx) => {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.bezierCurveTo(x + ondule, H * 0.3, x - ondule, H * 0.65, x + ondule * 0.3, H)
    }
    c.strokeStyle = clair ? `rgba(120,78,44,${0.1 + alea() * 0.18})` : `rgba(18,9,4,${0.12 + alea() * 0.22})`
    c.lineWidth = ep
    chemin(c)
    c.stroke()
    b.strokeStyle = clair ? 'rgba(170,170,170,0.35)' : 'rgba(40,40,40,0.45)'
    b.lineWidth = ep
    chemin(b)
    b.stroke()
    r.strokeStyle = clair ? 'rgba(40,40,40,0.3)' : 'rgba(150,150,150,0.3)'
    r.lineWidth = ep
    chemin(r)
    r.stroke()
  }
  // Rayons médullaires (petites flammes claires typiques du chêne)
  for (let i = 0; i < 140; i++) {
    const x = alea() * W
    const y = alea() * H
    c.fillStyle = `rgba(150,105,62,${0.08 + alea() * 0.12})`
    c.beginPath()
    c.ellipse(x, y, 2 + alea() * 5, 10 + alea() * 30, 0, 0, Math.PI * 2)
    c.fill()
  }
  const cree = (repeter, rotation = 0) => {
    const t = [texture(cc, true, repeter), texture(cb, false, repeter), texture(cr, false, repeter)]
    for (const x of t) {
      x.center.set(0.5, 0.5)
      x.rotation = rotation
    }
    return t
  }
  return cree
}

/** Pierre calcaire en assises : couleur, joints creusés (relief) et rugosité. */
function cartesPierre(repeter) {
  const T = 1024
  const [[cc, c], [cb, b]] = toiles(T, T, 2)
  const alea = hasard(31)
  const hb = 128
  b.fillStyle = '#9a9a9a'
  b.fillRect(0, 0, T, T)
  for (let y = 0; y < T; y += hb) {
    const decal = (y / hb) % 2 ? 128 : 0
    for (let x = -256; x < T; x += 256) {
      const ton = 205 + alea() * 18
      c.fillStyle = `rgb(${ton},${ton * 0.955},${ton * 0.885})`
      c.fillRect(x + decal, y, 256, hb)
      // Nuances et taches du calcaire
      for (let k = 0; k < 30; k++) {
        c.fillStyle = `rgba(${alea() > 0.5 ? '255,250,240' : '150,135,115'},${alea() * 0.08})`
        c.beginPath()
        c.arc(x + decal + alea() * 256, y + alea() * hb, 4 + alea() * 30, 0, Math.PI * 2)
        c.fill()
      }
      // Légère bosse au centre de chaque bloc
      const gr = b.createRadialGradient(x + decal + 128, y + hb / 2, 10, x + decal + 128, y + hb / 2, 160)
      gr.addColorStop(0, '#a8a8a8')
      gr.addColorStop(1, '#929292')
      b.fillStyle = gr
      b.fillRect(x + decal + 3, y + 3, 250, hb - 6)
    }
    // Joints
    c.fillStyle = 'rgba(140,128,112,0.9)'
    c.fillRect(0, y, T, 3)
    b.fillStyle = '#303030'
    b.fillRect(0, y, T, 4)
    for (let x = -256; x < T; x += 256) {
      c.fillRect(x + decal, y, 3, hb)
      b.fillRect(x + decal, y, 4, hb)
    }
  }
  // Grain de la pierre (pores)
  for (let i = 0; i < 26000; i++) {
    const x = alea() * T
    const y = alea() * T
    const v = alea()
    c.fillStyle = `rgba(${v > 0.5 ? '255,255,255' : '60,50,40'},${0.05 + alea() * 0.08})`
    c.fillRect(x, y, 1.5, 1.5)
    b.fillStyle = v > 0.5 ? 'rgba(200,200,200,0.25)' : 'rgba(40,40,40,0.35)'
    b.fillRect(x, y, 1.5, 1.5)
  }
  return [texture(cc, true, repeter), texture(cb, false, repeter)]
}

/* ------------------------------------------------------------- Entrée --- */

export function construireEntree(scene, garder, { PORTE_L, PORTE_H, fZ }) {
  const boiteRonde = (l, h, p, r = 0.02) => garder(new RoundedBoxGeometry(l, h, p, 3, r))
  const poser = (geo, mat, x, y, z, parent = scene, ombre = true) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = ombre
    m.receiveShadow = true
    parent.add(m)
    return m
  }

  /* Matériaux */
  const [pierreC, pierreB] = cartesPierre([1, 1])
  garder(pierreC)
  garder(pierreB)
  const matPierre = (rx, ry) => {
    const c = pierreC.clone()
    const b = pierreB.clone()
    c.repeat.set(rx, ry)
    b.repeat.set(rx, ry)
    garder(c)
    garder(b)
    return garder(new THREE.MeshStandardMaterial({ map: c, bumpMap: b, bumpScale: 2.2, roughness: 0.88, color: 0xe9e0d0 }))
  }
  const mFacade = matPierre(8, 2.2)
  const mBloc = matPierre(0.5, 0.5)
  const mColonne = matPierre(1, 1.8)
  const mDalle = garder(
    new THREE.MeshStandardMaterial({ map: pierreC, bumpMap: pierreB, bumpScale: 1.5, roughness: 0.92, color: 0xbab2a5 }),
  )
  mDalle.map = garder(pierreC.clone())
  mDalle.map.repeat.set(14, 7)
  mDalle.bumpMap = garder(pierreB.clone())
  mDalle.bumpMap.repeat.set(14, 7)

  const chene = cartesChene()
  const vernis = (rot) => {
    const [map, bump, rough] = chene([1, 1], rot)
    garder(map)
    garder(bump)
    garder(rough)
    return garder(
      new THREE.MeshPhysicalMaterial({
        map,
        bumpMap: bump,
        bumpScale: 1.2,
        roughnessMap: rough,
        roughness: 0.55,
        clearcoat: 0.75,
        clearcoatRoughness: 0.22,
        envMapIntensity: 0.8,
      }),
    )
  }
  const mCheneV = vernis(0) // fil vertical (montants, panneaux)
  const mCheneH = vernis(Math.PI / 2) // fil horizontal (traverses)
  const mLaiton = garder(
    new THREE.MeshPhysicalMaterial({ color: 0xd2ab62, metalness: 1, roughness: 0.22, clearcoat: 0.3, envMapIntensity: 1.3 }),
  )
  const mLaitonBrosse = garder(new THREE.MeshStandardMaterial({ color: 0xc49a55, metalness: 1, roughness: 0.42 }))
  const mFer = garder(new THREE.MeshStandardMaterial({ color: 0x1d1b19, metalness: 0.8, roughness: 0.45 }))
  const mVerre = garder(
    new THREE.MeshPhysicalMaterial({
      color: 0x9fb0b4,
      metalness: 0,
      roughness: 0.04,
      transparent: true,
      opacity: 0.28,
      envMapIntensity: 1.6,
      clearcoat: 1,
      side: THREE.DoubleSide,
    }),
  )
  const mFlamme = garder(new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc77a, emissiveIntensity: 4 }))

  /* Sol : grandes dalles de pierre */
  const sol = poser(garder(new THREE.PlaneGeometry(80, 40)), mDalle, 0, -0.36, 20, scene, false)
  sol.rotation.x = -Math.PI / 2

  /* Façade (avec l'ouverture de la porte) */
  const fH = 11
  const cote = (40 - PORTE_L) / 2
  poser(garder(new THREE.BoxGeometry(cote, fH, fZ)), mFacade, -(PORTE_L / 2 + cote / 2), fH / 2, fZ / 2)
  poser(garder(new THREE.BoxGeometry(cote, fH, fZ)), mFacade, PORTE_L / 2 + cote / 2, fH / 2, fZ / 2)
  poser(garder(new THREE.BoxGeometry(PORTE_L, fH - PORTE_H, fZ)), mFacade, 0, PORTE_H + (fH - PORTE_H) / 2, fZ / 2)
  // Soubassement en saillie
  poser(boiteRonde(40, 0.6, 0.18, 0.03), mBloc, -(PORTE_L / 2 + 10.4), 0.0, fZ + 0.09).scale.x = 0.5
  poser(boiteRonde(40, 0.6, 0.18, 0.03), mBloc, PORTE_L / 2 + 10.4, 0.0, fZ + 0.09).scale.x = 0.5

  /* Emmarchement : 3 marches aux nez arrondis + seuil */
  for (let i = 0; i < 3; i++) poser(boiteRonde(7.2 - i * 0.5, 0.14, 1.5 - i * 0.4, 0.035), mBloc, 0, -0.29 + i * 0.14, fZ + 0.95 - i * 0.2)
  poser(boiteRonde(PORTE_L + 0.1, 0.05, fZ + 0.2, 0.012), mBloc, 0, 0.025, fZ / 2) // seuil en pierre
  poser(boiteRonde(PORTE_L, 0.012, 0.05, 0.004), mLaitonBrosse, 0, 0.055, 0.1, scene, false) // barre de seuil

  /* Encadrement mouluré de la porte (chambranle à ressauts, linteau, clé, corniche) */
  const ressauts = [
    { ep: 0.42, sail: 0.12 },
    { ep: 0.26, sail: 0.22 },
  ]
  ressauts.forEach(({ ep, sail }, i) => {
    const x = PORTE_L / 2 + ep / 2 + i * 0.04
    for (const s of [-1, 1]) poser(boiteRonde(ep, PORTE_H + 0.1 + i * 0.12, sail, 0.025), mBloc, s * x, (PORTE_H + 0.1 + i * 0.12) / 2 - 0.05, fZ + sail / 2)
    poser(boiteRonde(PORTE_L + 2 * ep + i * 0.08, 0.5, sail, 0.025), mBloc, 0, PORTE_H + 0.25 + i * 0.06, fZ + sail / 2)
  })
  poser(boiteRonde(0.36, 0.62, 0.3, 0.03), mBloc, 0, PORTE_H + 0.3, fZ + 0.15) // clé de voûte
  poser(boiteRonde(PORTE_L + 1.5, 0.16, 0.42, 0.04), mBloc, 0, PORTE_H + 0.7, fZ + 0.21) // corniche
  poser(boiteRonde(PORTE_L + 1.3, 0.1, 0.34, 0.03), mBloc, 0, PORTE_H + 0.58, fZ + 0.17)
  // Ébrasements (faces intérieures de l'ouverture), légèrement plus sombres
  for (const s of [-1, 1]) poser(garder(new THREE.BoxGeometry(0.02, PORTE_H, fZ)), mBloc, s * (PORTE_L / 2 + 0.01), PORTE_H / 2, fZ / 2)

  /* Colonnes : fût galbé (entasis) tourné, base à tores, chapiteau */
  const profil = []
  const hc = 7.1
  for (let i = 0; i <= 30; i++) {
    const t = i / 30
    profil.push(new THREE.Vector2(0.34 - 0.05 * t * t + 0.012 * Math.sin(t * Math.PI), t * hc))
  }
  const geoFut = garder(new THREE.LatheGeometry(profil, 48))
  const geoTore = garder(new THREE.TorusGeometry(0.37, 0.06, 16, 48))
  for (const x of [-4.2, -2.6, 2.6, 4.2]) {
    poser(boiteRonde(0.95, 0.28, 0.95, 0.03), mBloc, x, 0.08, fZ + 0.62) // plinthe
    const t1 = poser(geoTore, mBloc, x, 0.3, fZ + 0.62)
    t1.rotation.x = Math.PI / 2
    const t2 = poser(geoTore, mBloc, x, 0.42, fZ + 0.62)
    t2.rotation.x = Math.PI / 2
    t2.scale.setScalar(0.9)
    poser(geoFut, mColonne, x, 0.42, fZ + 0.62)
    const ech = poser(geoTore, mBloc, x, 7.55, fZ + 0.62)
    ech.rotation.x = Math.PI / 2
    ech.scale.setScalar(0.85)
    poser(boiteRonde(0.9, 0.24, 0.9, 0.03), mBloc, x, 7.72, fZ + 0.62) // abaque
  }
  poser(boiteRonde(10.2, 0.75, 1.45, 0.05), mBloc, 0, 8.2, fZ + 0.55) // entablement
  poser(boiteRonde(10.8, 0.22, 1.65, 0.05), mBloc, 0, 8.68, fZ + 0.6) // corniche haute
  const fronton = new THREE.Mesh(
    garder(new THREE.PlaneGeometry(9.5, 1.2)),
    garder(new THREE.MeshStandardMaterial({ map: garder(textureFronton()), transparent: true, roughness: 0.9 })),
  )
  fronton.position.set(0, 8.2, fZ + 1.285)
  fronton.scale.setScalar(0.6)
  scene.add(fronton)

  /* Lanternes murales : potence en fer, cage en laiton, verre, flamme lumineuse */
  for (const s of [-1, 1]) {
    const g = new THREE.Group()
    g.position.set(s * 2.05, 2.75, fZ + 0.02)
    scene.add(g)
    poser(boiteRonde(0.14, 0.26, 0.04, 0.01), mFer, 0, 0.05, 0.02, g) // platine
    poser(garder(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8)), mFer, 0, 0, 0.17, g).rotation.x = Math.PI / 2
    const cage = new THREE.Group()
    cage.position.set(0, -0.08, 0.32)
    g.add(cage)
    poser(garder(new THREE.CylinderGeometry(0.11, 0.08, 0.04, 6)), mLaiton, 0, -0.2, 0, cage)
    poser(garder(new THREE.ConeGeometry(0.15, 0.16, 6)), mLaiton, 0, 0.24, 0, cage)
    poser(garder(new THREE.CylinderGeometry(0.105, 0.085, 0.38, 6, 1, true)), mVerre, 0, 0, 0, cage, false)
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2
      poser(garder(new THREE.CylinderGeometry(0.006, 0.006, 0.4, 6)), mLaiton, Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1, cage, false)
    }
    poser(garder(new THREE.SphereGeometry(0.035, 16, 12)), mFlamme, 0, -0.02, 0, cage, false).scale.y = 1.6
    const l = new THREE.PointLight(0xffb86b, 5, 7, 2)
    l.position.set(0, -0.02, 0)
    l.castShadow = true
    l.shadow.mapSize.set(512, 512)
    l.shadow.bias = -0.002
    cage.add(l)
  }

  /* -------------------------------------------- Porte à deux vantaux --- */
  const EP = 0.09 // épaisseur
  const lp = PORTE_L / 2 - 0.004
  const MONT = 0.17 // largeur des montants
  const TRAV = [
    [0, 0.28],
    [0.95, 1.2],
    [2.3, 2.52],
    [PORTE_H - 0.24, PORTE_H - 0.004],
  ] // traverses [bas, haut]
  const panneaux = [
    { y0: 0.28, y1: 0.95, vitre: false },
    { y0: 1.2, y1: 2.3, vitre: false },
    { y0: 2.52, y1: PORTE_H - 0.24, vitre: true },
  ]

  /** Panneau à plate-bande : surface centrale + biseaux qui descendent vers le cadre. */
  const geoPanneau = (w, h) => {
    const b = 0.055
    const f = new THREE.Shape()
    f.moveTo(-w / 2 + b, -h / 2 + b)
    f.lineTo(w / 2 - b, -h / 2 + b)
    f.lineTo(w / 2 - b, h / 2 - b)
    f.lineTo(-w / 2 + b, h / 2 - b)
    const g = new THREE.ExtrudeGeometry(f, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.03, bevelSize: b - 0.004, bevelSegments: 3 })
    // UV « monde » → échelle de la texture (1 texture ≈ 1 m)
    return garder(g)
  }
  /** Moulure (cadre arrondi) autour d'un panneau. */
  const geoMoulure = (w, h) => {
    const f = new THREE.Shape()
    f.moveTo(-w / 2, -h / 2)
    f.lineTo(w / 2, -h / 2)
    f.lineTo(w / 2, h / 2)
    f.lineTo(-w / 2, h / 2)
    const trou = new THREE.Path()
    const e = 0.03
    trou.moveTo(-w / 2 + e, -h / 2 + e)
    trou.lineTo(-w / 2 + e, h / 2 - e)
    trou.lineTo(w / 2 - e, h / 2 - e)
    trou.lineTo(w / 2 - e, -h / 2 + e)
    f.holes.push(trou)
    return garder(new THREE.ExtrudeGeometry(f, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.012, bevelSegments: 4 }))
  }

  const portes = []
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group()
    pivot.position.set(s * (PORTE_L / 2), 0, 0.12)
    scene.add(pivot)
    const X = (d) => -s * d // distance depuis le gond → abscisse locale
    // Montants
    for (const d of [MONT / 2, lp - MONT / 2]) poser(boiteRonde(MONT, PORTE_H - 0.004, EP, 0.008), mCheneV, X(d), PORTE_H / 2, 0, pivot)
    // Traverses
    for (const [y0, y1] of TRAV) poser(boiteRonde(lp - 2 * MONT + 0.01, y1 - y0, EP * 0.96, 0.006), mCheneH, X(lp / 2), (y0 + y1) / 2, 0, pivot)
    // Panneaux
    const wp = lp - 2 * MONT
    for (const { y0, y1, vitre } of panneaux) {
      const hp = y1 - y0
      const yc = (y0 + y1) / 2
      if (vitre) {
        const v = poser(garder(new THREE.PlaneGeometry(wp, hp)), mVerre, X(lp / 2), yc, 0, pivot, false)
        v.renderOrder = 2
        // Petits-bois en laiton
        poser(boiteRonde(0.025, hp, 0.03, 0.006), mLaiton, X(lp / 2), yc, 0, pivot)
        poser(boiteRonde(wp, 0.025, 0.03, 0.006), mLaiton, X(lp / 2), yc + hp * 0.12, 0, pivot)
      } else {
        poser(garder(new THREE.BoxGeometry(wp, hp, 0.022)), mCheneV, X(lp / 2), yc, 0, pivot) // âme du panneau (des deux côtés)
        for (const face of [1, -1]) {
          const p = poser(geoPanneau(wp - 0.03, hp - 0.03), mCheneV, X(lp / 2), yc, face * 0.011, pivot)
          if (face < 0) p.rotation.y = Math.PI
        }
      }
      const m = poser(geoMoulure(wp + 0.02, hp + 0.02), mCheneV, X(lp / 2), yc, EP * 0.48, pivot)
      m.castShadow = false
    }
    // Gonds (fiches) en laiton
    for (const y of [0.35, PORTE_H / 2, PORTE_H - 0.35]) poser(garder(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 16)), mLaiton, 0, y, EP / 2 + 0.01, pivot)
    // Plaque de propreté en laiton brossé
    poser(boiteRonde(lp - 0.12, 0.2, 0.004, 0.002), mLaitonBrosse, X(lp / 2), 0.14, EP / 2 + 0.003, pivot, false)
    // Béquille sur rosace + entrée de serrure (côté rue), au bord de la rencontre
    const rosace = poser(garder(new THREE.CylinderGeometry(0.035, 0.04, 0.016, 32)), mLaiton, X(lp - 0.09), 1.07, EP / 2 + 0.008, pivot)
    rosace.rotation.x = Math.PI / 2
    const bequille = new THREE.Group()
    bequille.position.set(X(lp - 0.09), 1.07, EP / 2 + 0.03)
    pivot.add(bequille)
    poser(garder(new THREE.CylinderGeometry(0.011, 0.011, 0.045, 16)), mLaiton, 0, 0, 0, bequille).rotation.x = Math.PI / 2
    const levier = poser(boiteRonde(0.14, 0.022, 0.024, 0.009), mLaiton, s * 0.07, 0, 0.02, bequille) // pointe vers le gond
    levier.castShadow = true
    const ecusson = poser(boiteRonde(0.05, 0.12, 0.008, 0.004), mLaiton, X(lp - 0.09), 0.9, EP / 2 + 0.004, pivot)
    poser(garder(new THREE.BoxGeometry(0.008, 0.03, 0.002)), mFer, 0, 0, 0.005, ecusson, false)
    portes.push({ pivot, s, bequille })
  }
  // Battement (couvre-joint) sur le vantail droit
  poser(boiteRonde(0.05, PORTE_H - 0.02, 0.018, 0.006), mCheneV, PORTE_L / 2 - lp, PORTE_H / 2, EP / 2 + 0.009, portes[1].pivot)

  /* Lumière intérieure qui envahit le seuil quand la porte s'ouvre */
  const lumiereInt = new THREE.PointLight(0xffe2b8, 0, 14, 1.4)
  lumiereInt.position.set(0, 2.4, -1.6)
  scene.add(lumiereInt)
  const lumiereSeuil = new THREE.SpotLight(0xffe7c4, 0, 12, 0.55, 0.7, 1.2)
  lumiereSeuil.position.set(0, 3.4, -2.5)
  lumiereSeuil.target.position.set(0, 0, 3)
  lumiereSeuil.castShadow = true
  lumiereSeuil.shadow.mapSize.set(1024, 1024)
  scene.add(lumiereSeuil, lumiereSeuil.target)

  /** Ouverture en plusieurs temps : béquilles, déverrouillage, entrebâillement, grand battant. */
  function ouvrir() {
    const tl = gsap.timeline()
    portes.forEach(({ bequille, s }) => {
      tl.to(bequille.rotation, { z: -s * 0.55, duration: 0.28, ease: 'power2.out' }, 0)
      tl.to(bequille.rotation, { z: 0, duration: 0.4, ease: 'power2.inOut' }, 0.75)
    })
    portes.forEach(({ pivot, s }, i) => {
      const d = 0.3 + i * 0.07
      tl.to(pivot.rotation, { y: -s * 0.07, duration: 0.35, ease: 'power2.out' }, d) // le pêne cède
      tl.to(pivot.rotation, { y: -s * 1.86, duration: 1.7, ease: 'power2.inOut' }, d + 0.42) // grand battant
      tl.to(pivot.rotation, { y: -s * 1.78, duration: 0.55, ease: 'sine.inOut' }, d + 2.12) // amorti en fin de course
    })
    tl.to(lumiereInt, { intensity: 2, duration: 0.4, ease: 'power1.out' }, 0.3)
    tl.to(lumiereInt, { intensity: 45, duration: 1.6, ease: 'power2.in' }, 0.75)
    tl.to(lumiereSeuil, { intensity: 60, duration: 1.6, ease: 'power2.in' }, 0.75)
    return tl
  }

  return { portes, ouvrir, lumieres: [lumiereInt, lumiereSeuil] }
}
