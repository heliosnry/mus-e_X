/**
 * Scène Three.js du musée : façade + porte d'entrée, puis salle de l'étage 1
 * (parquet en chevrons, verrière, cimaises blanches, deux œuvres gauche / droite).
 *
 * Aucune dépendance à React : le composant appelle creerMusee() et pilote la caméra
 * via l'objet renvoyé (entrer, allerVers, detruire). Architecture « en couches » :
 * Three.js pour le rendu, GSAP pour les animations (porte, caméra, flèches), React pour l'interface.
 */
import * as THREE from 'three'
import gsap from 'gsap'
import {
  textureParquet,
  texturePlatre,
  texturePierre,
  textureChene,
  textureGranit,
  textureTableau,
  textureCartel,
  textureTitreEtage,
  textureFronton,
} from './textures.js'

/* Dimensions de la salle (mètres). L'entrée est en z = 0, la salle s'étend vers -z. */
const L = 14 // largeur
const P = 24 // profondeur
const H = 6.2 // hauteur sous plafond
const PORTE_L = 2.6
const PORTE_H = 3.8
const Z_OEUVRES = -10

/** Points de vue de la caméra : position + point regardé. */
export const VUES = {
  dehors: { pos: [0, 1.7, 6.8], cible: [0, 2.1, 0] },
  centre: { pos: [0, 1.7, -2.6], cible: [0, 2.0, -16] },
  gauche: { pos: [-2.2, 1.65, Z_OEUVRES], cible: [-L / 2, 1.95, Z_OEUVRES] },
  droite: { pos: [2.2, 1.65, Z_OEUVRES], cible: [L / 2, 1.95, Z_OEUVRES] },
}

/** Champ de vision : plus large sur un téléphone en portrait pour voir la porte et les murs. */
const champ = (aspect) =>
  aspect >= 1 ? 62 : Math.min(90, (2 * Math.atan(Math.tan((35 * Math.PI) / 180) / aspect) * 180) / Math.PI)

export function creerMusee(conteneur, { oeuvres, etage, onPhase, onSurvol, onFleche, onTableau, etiquette }) {
  /* ------------------------------------------------------------ Rendu --- */
  const rendu = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  rendu.setSize(conteneur.clientWidth, conteneur.clientHeight)
  rendu.outputColorSpace = THREE.SRGBColorSpace
  rendu.toneMapping = THREE.ACESFilmicToneMapping
  rendu.toneMappingExposure = 1.05
  rendu.shadowMap.enabled = true
  rendu.shadowMap.type = THREE.PCFSoftShadowMap
  conteneur.appendChild(rendu.domElement)

  const scene = new THREE.Scene()
  scene.background = ciel()
  scene.fog = new THREE.Fog(0xe9e4da, 30, 70)

  const camera = new THREE.PerspectiveCamera(1, conteneur.clientWidth / conteneur.clientHeight, 0.05, 200)
  camera.fov = champ(camera.aspect)
  camera.updateProjectionMatrix()
  const pos = new THREE.Vector3(...VUES.dehors.pos)
  const cible = new THREE.Vector3(...VUES.dehors.cible)
  camera.position.copy(pos)

  const aJeter = [] // géométries / matériaux / textures à libérer
  const garder = (o) => (aJeter.push(o), o)

  /* -------------------------------------------------------- Matériaux --- */
  const mPlatre = garder(new THREE.MeshStandardMaterial({ map: garder(texturePlatre([4, 2])), roughness: 0.92 }))
  const mPlafond = garder(new THREE.MeshStandardMaterial({ map: garder(texturePlatre([6, 6], [246, 245, 241])), roughness: 1 }))
  const mBlanc = garder(new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.55 }))
  const mParquet = garder(
    new THREE.MeshStandardMaterial({ map: garder(textureParquet([L / 2.2, P / 2.2])), roughness: 0.38, metalness: 0.02 }),
  )
  const mPierre = garder(new THREE.MeshStandardMaterial({ map: garder(texturePierre([8, 3])), roughness: 0.85 }))
  const mPave = garder(new THREE.MeshStandardMaterial({ map: garder(texturePierre([10, 6])), roughness: 0.95, color: 0xb9b2a6 }))
  const mChene = garder(new THREE.MeshStandardMaterial({ map: garder(textureChene()), roughness: 0.45, metalness: 0.05 }))
  const mLaiton = garder(new THREE.MeshStandardMaterial({ color: 0xc9a45c, roughness: 0.28, metalness: 1 }))
  const mGranit = garder(new THREE.MeshStandardMaterial({ map: garder(textureGranit()), roughness: 0.6 }))
  const mMarbre = garder(new THREE.MeshStandardMaterial({ color: 0xf1eee8, roughness: 0.3 }))
  const mBronze = garder(new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.35, metalness: 0.9 }))
  const mCadre = garder(new THREE.MeshStandardMaterial({ color: 0x2b2420, roughness: 0.5 }))
  const mVerre = garder(new THREE.MeshBasicMaterial({ color: 0xfffaf0 }))
  const mPoutre = garder(new THREE.MeshStandardMaterial({ color: 0xe9e7e2, roughness: 0.6 }))
  const mCuir = garder(new THREE.MeshStandardMaterial({ color: 0x3a3330, roughness: 0.7 }))

  const boite = (l, h, p, mat, x, y, z, ombre = true) => {
    const m = new THREE.Mesh(garder(new THREE.BoxGeometry(l, h, p)), mat)
    m.position.set(x, y, z)
    m.castShadow = ombre
    m.receiveShadow = true
    scene.add(m)
    return m
  }

  /* ---------------------------------------------------------- Façade --- */
  const sol = new THREE.Mesh(garder(new THREE.PlaneGeometry(80, 40)), mPave)
  sol.rotation.x = -Math.PI / 2
  sol.position.set(0, -0.36, 20)
  sol.receiveShadow = true
  scene.add(sol)

  const fH = 11
  const fZ = 0.4 // épaisseur du mur de façade
  const cote = (40 - PORTE_L) / 2
  boite(cote, fH, fZ, mPierre, -(PORTE_L / 2 + cote / 2), fH / 2, fZ / 2)
  boite(cote, fH, fZ, mPierre, PORTE_L / 2 + cote / 2, fH / 2, fZ / 2)
  boite(PORTE_L, fH - PORTE_H, fZ, mPierre, 0, PORTE_H + (fH - PORTE_H) / 2, fZ / 2)
  // Marches
  for (let i = 0; i < 3; i++) boite(8 - i, 0.12, 1.2 - i * 0.35, mPierre, 0, -0.3 + i * 0.12, fZ + 0.6 - i * 0.18)
  // Colonnes et chambranle
  for (const x of [-4.2, -2.6, 2.6, 4.2]) {
    const col = new THREE.Mesh(garder(new THREE.CylinderGeometry(0.32, 0.36, 7.4, 28)), mPierre)
    col.position.set(x, 3.7, fZ + 0.6)
    col.castShadow = true
    scene.add(col)
    boite(0.9, 0.3, 0.9, mPierre, x, 0.05, fZ + 0.6)
    boite(0.9, 0.3, 0.9, mPierre, x, 7.5, fZ + 0.6)
  }
  boite(10, 0.7, 1.4, mPierre, 0, 8, fZ + 0.5) // entablement
  boite(PORTE_L + 0.6, 0.35, 0.3, mPierre, 0, PORTE_H + 0.18, fZ + 0.12) // linteau
  for (const s of [-1, 1]) boite(0.3, PORTE_H, 0.3, mPierre, s * (PORTE_L / 2 + 0.15), PORTE_H / 2, fZ + 0.12)
  // Inscription
  const fronton = new THREE.Mesh(
    garder(new THREE.PlaneGeometry(9.5, 1.2)),
    garder(new THREE.MeshStandardMaterial({ map: garder(textureFronton()), transparent: true, roughness: 0.9 })),
  )
  fronton.position.set(0, 8, fZ + 1.21)
  scene.add(fronton)
  // Lanternes
  for (const s of [-1, 1]) {
    const lanterne = boite(0.3, 0.5, 0.3, garder(new THREE.MeshBasicMaterial({ color: 0xffd9a0 })), s * 1.9, 3, fZ + 0.45, false)
    const l = new THREE.PointLight(0xffc98a, 3, 6, 2)
    l.position.copy(lanterne.position).add(new THREE.Vector3(0, 0, 0.4))
    scene.add(l)
  }

  // Lumière extérieure (fin d'après-midi)
  const soleil = new THREE.DirectionalLight(0xfff1dc, 2.2)
  soleil.position.set(-12, 18, 22)
  soleil.castShadow = true
  soleil.shadow.mapSize.set(1024, 1024)
  Object.assign(soleil.shadow.camera, { left: -14, right: 14, top: 14, bottom: -4, near: 1, far: 60 })
  scene.add(soleil)

  /* ----------------------------------------------- Portes battantes --- */
  const portes = []
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group()
    pivot.position.set(s * (PORTE_L / 2), 0, fZ * 0.5)
    const lp = PORTE_L / 2 - 0.02
    const vantail = new THREE.Mesh(garder(new THREE.BoxGeometry(lp, PORTE_H - 0.02, 0.12)), mChene)
    vantail.position.set(-s * (lp / 2), PORTE_H / 2, 0)
    vantail.castShadow = true
    pivot.add(vantail)
    // Moulures : 2 panneaux en relief
    for (const [y, h] of [
      [1.0, 1.3],
      [2.65, 1.6],
    ]) {
      const panneau = new THREE.Mesh(garder(new THREE.BoxGeometry(lp - 0.32, h, 0.04)), mChene)
      panneau.position.set(-s * (lp / 2), y, 0.07)
      pivot.add(panneau)
    }
    // Poignée en laiton
    const poignee = new THREE.Mesh(garder(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 12)), mLaiton)
    poignee.position.set(-s * (lp - 0.16), 1.5, 0.13)
    pivot.add(poignee)
    scene.add(pivot)
    portes.push({ pivot, s })
  }

  /* ------------------------------------------------- Salle étage 1 --- */
  const solSalle = new THREE.Mesh(garder(new THREE.PlaneGeometry(L, P)), mParquet)
  solSalle.rotation.x = -Math.PI / 2
  solSalle.position.set(0, 0.001, -P / 2)
  solSalle.receiveShadow = true
  scene.add(solSalle)

  const mur = (l, h, x, y, z, rotY) => {
    const m = new THREE.Mesh(garder(new THREE.PlaneGeometry(l, h)), mPlatre)
    m.position.set(x, y, z)
    m.rotation.y = rotY
    m.receiveShadow = true
    scene.add(m)
  }
  mur(P, H, -L / 2, H / 2, -P / 2, Math.PI / 2) // gauche
  mur(P, H, L / 2, H / 2, -P / 2, -Math.PI / 2) // droite
  mur(L, H, 0, H / 2, -P, 0) // fond
  // Revers du mur d'entrée (côté intérieur), avec l'ouverture de la porte
  for (const s of [-1, 1]) mur((L - PORTE_L) / 2, H, s * (PORTE_L / 2 + (L - PORTE_L) / 4), H / 2, -0.001, Math.PI)
  mur(PORTE_L, H - PORTE_H, 0, PORTE_H + (H - PORTE_H) / 2, -0.001, Math.PI)

  // Plinthes et corniches blanches
  for (const s of [-1, 1]) {
    boite(0.04, 0.16, P, mBlanc, s * (L / 2 - 0.02), 0.08, -P / 2, false)
    boite(0.12, 0.14, P, mBlanc, s * (L / 2 - 0.06), H - 0.07, -P / 2, false)
  }
  boite(L, 0.16, 0.04, mBlanc, 0, 0.08, -P + 0.02, false)
  boite(L, 0.14, 0.12, mBlanc, 0, H - 0.07, -P + 0.06, false)

  // Plafond avec verrière centrale (lumière zénithale)
  const vX = 4.4
  const vZ0 = -3
  const vZ1 = -P + 3
  const plafond = (l, p, x, z) => {
    const m = new THREE.Mesh(garder(new THREE.PlaneGeometry(l, p)), mPlafond)
    m.rotation.x = Math.PI / 2
    m.position.set(x, H, z)
    scene.add(m)
  }
  plafond((L - 2 * vX) / 2, P, -(vX + (L - 2 * vX) / 4), -P / 2)
  plafond((L - 2 * vX) / 2, P, vX + (L - 2 * vX) / 4, -P / 2)
  plafond(2 * vX, -vZ0, 0, vZ0 / 2)
  plafond(2 * vX, P + vZ1, 0, (vZ1 - P) / 2)
  // Puits de lumière : vitrage lumineux + quadrillage de poutrelles
  const puitsH = 0.9
  const vitrage = new THREE.Mesh(garder(new THREE.PlaneGeometry(2 * vX, vZ0 - vZ1)), mVerre)
  vitrage.rotation.x = Math.PI / 2
  vitrage.position.set(0, H + puitsH, (vZ0 + vZ1) / 2)
  scene.add(vitrage)
  for (const s of [-1, 1]) boite(0.05, puitsH, vZ0 - vZ1, mPoutre, s * vX, H + puitsH / 2, (vZ0 + vZ1) / 2, false)
  for (const z of [vZ0, vZ1]) boite(2 * vX, puitsH, 0.05, mPoutre, 0, H + puitsH / 2, z, false)
  for (let x = -vX; x <= vX + 0.01; x += vX / 3) boite(0.08, 0.14, vZ0 - vZ1, mPoutre, x, H + puitsH - 0.08, (vZ0 + vZ1) / 2, false)
  for (let z = vZ0; z >= vZ1 - 0.01; z -= 1.5) boite(2 * vX, 0.14, 0.08, mPoutre, 0, H + puitsH - 0.08, z, false)

  // Éclairage intérieur : ciel diffus + lumière tombant de la verrière
  scene.add(new THREE.HemisphereLight(0xfffaf2, 0xe2d6c4, 1.9))
  const zenith = new THREE.DirectionalLight(0xfff6e8, 1.6)
  zenith.position.set(1.5, 20, -9)
  zenith.target.position.set(0, 0, -12)
  zenith.castShadow = true
  zenith.shadow.mapSize.set(2048, 2048)
  zenith.shadow.bias = -0.0004
  Object.assign(zenith.shadow.camera, { left: -8, right: 8, top: 14, bottom: -14, near: 5, far: 30 })
  scene.add(zenith, zenith.target)
  for (let z = -5; z >= -P + 5; z -= 7) {
    const p = new THREE.PointLight(0xfff3e0, 6, 14, 1.6)
    p.position.set(0, H - 0.3, z)
    scene.add(p)
  }

  // Cimaise centrale (îlot) avec le nom de l'époque
  boite(6.4, 4.2, 0.35, mPlatre, 0, 2.1, -17.5)
  boite(6.4, 0.14, 0.4, mBlanc, 0, 0.07, -17.5, false)
  const titre = new THREE.Mesh(
    garder(new THREE.PlaneGeometry(6, 3)),
    garder(new THREE.MeshStandardMaterial({ map: garder(textureTitreEtage(etage.numero, etage.periode, etage.nom)), transparent: true })),
  )
  titre.position.set(0, 2.4, -17.31)
  scene.add(titre)

  // Banc central (cuir + piètement chêne)
  boite(2.6, 0.12, 0.6, mCuir, 0, 0.46, -10)
  for (const s of [-1, 1]) boite(0.08, 0.4, 0.5, mChene, s * 1.15, 0.2, -10)

  // Socles en granit + sculptures (marbre et bronze)
  const sculpture = (x, z, mat, graine) => {
    boite(0.7, 1.05, 0.7, mGranit, x, 0.525, z)
    const pts = []
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      const r = 0.12 + 0.16 * Math.sin(t * Math.PI * (1.4 + graine * 0.3)) ** 2 + 0.04 * Math.cos(t * 9 + graine)
      pts.push(new THREE.Vector2(Math.max(0.03, r), t * 1.1))
    }
    const s = new THREE.Mesh(garder(new THREE.LatheGeometry(pts, 48)), mat)
    s.position.set(x, 1.05, z)
    s.castShadow = true
    scene.add(s)
  }
  sculpture(-3.6, -15, mMarbre, 1)
  sculpture(3.6, -15, mBronze, 2)
  sculpture(-3.6, -5, mBronze, 3)
  sculpture(3.6, -5, mMarbre, 4)

  // Porte d'ascenseur boisée au fond (préparation des autres étages)
  boite(2.2, 3, 0.08, mChene, 0, 1.5, -P + 0.05)
  boite(2.5, 0.18, 0.12, mLaiton, 0, 3.1, -P + 0.07, false)

  /* ----------------------------------------------------- Œuvres --- */
  const tableaux = []
  oeuvres.forEach((o, i) => {
    const s = i === 0 ? -1 : 1 // 0 = gauche, 1 = droite
    const x = s * (L / 2 - 0.06)
    const g = new THREE.Group()
    g.position.set(x, 1.95, Z_OEUVRES)
    g.rotation.y = -s * (Math.PI / 2)
    const cadre = new THREE.Mesh(garder(new THREE.BoxGeometry(3.3, 2.55, 0.08)), mCadre)
    cadre.castShadow = true
    g.add(cadre)
    const toile = new THREE.Mesh(
      garder(new THREE.PlaneGeometry(3.0, 2.25)),
      garder(new THREE.MeshStandardMaterial({ map: garder(textureTableau(o)), roughness: 0.75 })),
    )
    toile.position.z = 0.045
    toile.userData.oeuvre = i
    g.add(toile)
    const cartel = new THREE.Mesh(
      garder(new THREE.PlaneGeometry(0.5, 0.31)),
      garder(new THREE.MeshStandardMaterial({ map: garder(textureCartel(o)), roughness: 0.8 })),
    )
    cartel.position.set(2.1, -0.55, 0.01)
    g.add(cartel)
    scene.add(g)
    // Projecteur sur le tableau
    const spot = new THREE.SpotLight(0xfff0d8, 40, 9, 0.42, 0.6, 1.5)
    spot.position.set(x - s * 2.6, H - 0.3, Z_OEUVRES)
    spot.target.position.set(x, 1.9, Z_OEUVRES)
    scene.add(spot, spot.target)
    tableaux.push(toile)
  })

  /* ------------------------------------- Flèches au sol (façon Street View) --- */
  // Chevron blanc translucide posé sur le parquet, avec une ombre douce dessous.
  const forme = new THREE.Shape()
  ;[
    [-0.5, -0.15],
    [0, 0.28],
    [0.5, -0.15],
    [0.5, 0.12],
    [0, 0.55],
    [-0.5, 0.12],
  ].forEach(([x, y], i) => (i ? forme.lineTo(x, y) : forme.moveTo(x, y)))
  const geoFleche = garder(new THREE.ShapeGeometry(forme))
  const geoZone = garder(new THREE.CircleGeometry(0.75, 32)) // zone cliquable invisible, plus large

  /** Flèches : où elles sont, vers où elles pointent, dans quelle vue elles apparaissent. */
  const angle = (dx, dz) => Math.atan2(-dx, -dz)
  const DEF_FLECHES = [
    { id: 'vers-gauche', vue: 'centre', cible: 'gauche', p: [-1.3, -6.6], a: angle(-5.7, -3.4) },
    { id: 'vers-droite', vue: 'centre', cible: 'droite', p: [1.3, -6.6], a: angle(5.7, -3.4) },
  ]
  const fleches = DEF_FLECHES.map((d) => {
    const g = new THREE.Group()
    g.position.set(d.p[0], 0.015, d.p[1])
    g.rotation.y = d.a
    const ombre = new THREE.Mesh(
      geoFleche,
      garder(new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false })),
    )
    ombre.rotation.x = -Math.PI / 2
    ombre.position.set(0.03, -0.004, 0.05)
    ombre.scale.setScalar(1.08)
    const fleche = new THREE.Mesh(
      geoFleche,
      garder(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })),
    )
    fleche.rotation.x = -Math.PI / 2
    const zone = new THREE.Mesh(geoZone, garder(new THREE.MeshBasicMaterial({ visible: false })))
    zone.rotation.x = -Math.PI / 2
    zone.userData.fleche = d.id
    g.add(ombre, fleche, zone)
    scene.add(g)
    return { ...d, g, fleche, ombre, zone, visible: false }
  })
  const zones = fleches.map((f) => f.zone)

  /** Affiche (en fondu) les flèches de la vue courante, cache les autres. */
  const montrerFleches = (vue) => {
    for (const f of fleches) {
      f.visible = f.vue === vue
      gsap.to(f.fleche.material, { opacity: f.visible ? 0.85 : 0, duration: 0.5, ease: 'power2.out' })
      gsap.to(f.ombre.material, { opacity: f.visible ? 0.3 : 0, duration: 0.5, ease: 'power2.out' })
      gsap.to(f.g.scale, { x: 1.5, y: 1, z: 1.5, duration: 0.3 })
    }
  }
  let flecheSurvolee = null
  const survolerFleche = (id) => {
    if (id === flecheSurvolee) return
    flecheSurvolee = id
    for (const f of fleches) {
      if (!f.visible) continue
      const actif = f.id === id
      gsap.to(f.fleche.material, { opacity: actif ? 1 : 0.85, duration: 0.25 })
      gsap.to(f.g.scale, { x: actif ? 1.75 : 1.5, y: 1, z: actif ? 1.75 : 1.5, duration: 0.35, ease: 'back.out(2)' })
    }
  }

  /* ------------------------------------------------ Animation (GSAP) --- */
  const parallaxe = { x: 0, y: 0 }
  const parallaxeVoulue = { x: 0, y: 0 }
  let phase = 'porte'
  const horloge = new THREE.Clock()
  const projete = new THREE.Vector3()

  /** Déplace la caméra (position + regard) vers une vue, avec une timeline GSAP. */
  const animerCamera = (versVue, duree, ease, fin) => {
    const v = VUES[versVue]
    gsap
      .timeline({ onComplete: fin })
      .to(pos, { x: v.pos[0], y: v.pos[1], z: v.pos[2], duration: duree, ease }, 0)
      .to(cible, { x: v.cible[0], y: v.cible[1], z: v.cible[2], duration: duree, ease }, 0)
  }

  const rayon = new THREE.Raycaster()
  const souris = new THREE.Vector2()

  function boucle() {
    const t = horloge.getElapsedTime()
    // Parallaxe amortie (reste centrée quand la souris ne bouge pas)
    parallaxe.x += (parallaxeVoulue.x - parallaxe.x) * 0.05
    parallaxe.y += (parallaxeVoulue.y - parallaxe.y) * 0.05
    camera.position.set(pos.x + parallaxe.x * 0.05, pos.y + Math.sin(t * 0.8) * 0.01 - parallaxe.y * 0.03, pos.z)
    camera.lookAt(cible.x + parallaxe.x * 0.12, cible.y - parallaxe.y * 0.08, cible.z)
    camera.updateMatrixWorld()
    // Étiquettes HTML accrochées aux flèches 3D
    for (const f of fleches) {
      const el = etiquette?.(f.id)
      if (!el) continue
      projete.set(f.g.position.x, 0.02, f.g.position.z).project(camera)
      const visible = f.visible && phase === 'salle' && projete.z < 1
      el.style.opacity = visible ? '1' : '0'
      el.style.pointerEvents = visible ? 'auto' : 'none'
      // Reste dans l'écran (téléphone étroit) : on borne l'abscisse de l'étiquette
      const demi = el.offsetWidth / 2 + 10
      const x = Math.min(conteneur.clientWidth - demi, Math.max(demi, ((projete.x + 1) / 2) * conteneur.clientWidth))
      el.style.transform = `translate(${x}px,${((1 - projete.y) / 2) * conteneur.clientHeight}px) translate(-50%, 18px)`
    }
    rendu.render(scene, camera)
  }
  rendu.setAnimationLoop(boucle)

  /* ------------------------------------------------ Évènements --- */
  const viser = (e) => {
    const r = rendu.domElement.getBoundingClientRect()
    souris.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    rayon.setFromCamera(souris, camera)
    const z = rayon.intersectObjects(zones.filter((_, i) => fleches[i].visible))[0]
    if (z) return { fleche: z.object.userData.fleche }
    const tab = rayon.intersectObjects(tableaux)[0]
    return tab ? { tableau: tab.object.userData.oeuvre } : {}
  }
  const surMouvement = (e) => {
    const r = rendu.domElement.getBoundingClientRect()
    parallaxeVoulue.x = ((e.clientX - r.left) / r.width) * 2 - 1
    parallaxeVoulue.y = ((e.clientY - r.top) / r.height) * 2 - 1
    if (phase !== 'salle' || e.pointerType === 'touch') return
    const v = viser(e)
    survolerFleche(v.fleche ?? null)
    onSurvol?.(v.fleche !== undefined || v.tableau !== undefined)
  }
  const surSortie = () => {
    parallaxeVoulue.x = 0
    parallaxeVoulue.y = 0
  }
  const surClic = (e) => {
    if (phase !== 'salle') return
    const v = viser(e)
    const f = fleches.find((x) => x.id === v.fleche)
    if (f) onFleche?.(f.cible)
    else if (v.tableau !== undefined) onTableau?.(v.tableau)
  }
  const surTaille = () => {
    camera.aspect = conteneur.clientWidth / conteneur.clientHeight
    camera.fov = champ(camera.aspect)
    camera.updateProjectionMatrix()
    rendu.setSize(conteneur.clientWidth, conteneur.clientHeight)
  }
  window.addEventListener('pointermove', surMouvement)
  document.addEventListener('pointerleave', surSortie)
  rendu.domElement.addEventListener('click', surClic)
  window.addEventListener('resize', surTaille)

  const changerPhase = (p) => {
    phase = p
    onPhase?.(p)
  }

  return {
    /** Ouvre la porte (GSAP) puis projette la caméra dans la salle. */
    entrer() {
      if (phase !== 'porte') return
      changerPhase('ouverture')
      const tl = gsap.timeline()
      for (const { pivot, s } of portes) tl.to(pivot.rotation, { y: -s * 1.75, duration: 1.5, ease: 'power2.inOut' }, 0)
      tl.call(() => {
        changerPhase('elan')
        animerCamera('centre', 1.15, 'power2.in', () => {
          changerPhase('salle')
          montrerFleches('centre')
        })
      })
    },
    /** Se déplace vers 'gauche', 'droite' ou 'centre'. */
    allerVers(versVue, fin) {
      if (phase !== 'salle') return
      montrerFleches(null)
      flecheSurvolee = null
      animerCamera(versVue, 1.8, 'power3.inOut', () => {
        montrerFleches(versVue)
        fin?.()
      })
    },
    detruire() {
      rendu.setAnimationLoop(null)
      gsap.killTweensOf([pos, cible, ...portes.map((p) => p.pivot.rotation)])
      for (const f of fleches) gsap.killTweensOf([f.fleche.material, f.ombre.material, f.g.scale])
      window.removeEventListener('pointermove', surMouvement)
      document.removeEventListener('pointerleave', surSortie)
      window.removeEventListener('resize', surTaille)
      for (const o of aJeter) o.dispose?.()
      rendu.dispose()
      rendu.domElement.remove()
    },
  }
}

/** Ciel en dégradé (fin d'après-midi). */
function ciel() {
  const c = document.createElement('canvas')
  c.width = 2
  c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, '#9fb6cc')
  g.addColorStop(0.6, '#e6dccb')
  g.addColorStop(1, '#f1e6d3')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 2, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
