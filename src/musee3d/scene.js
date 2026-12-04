/**
 * Scène Three.js du musée : façade + porte d'entrée, puis UN seul étage, une longue galerie
 * où l'on se promène librement parmi les 20 tableaux (Galerie I réelle, Galerie II prospective).
 *
 * Déplacements (au choix du visiteur) :
 *  - clic / toucher sur le parquet → on y marche (curseur au sol façon Street View) ;
 *  - glisser → tourner la tête ;
 *  - clavier : ZQSD / WASD / flèches (Maj pour courir) ; molette : avancer / reculer ;
 *  - clic sur un tableau → on se place devant lui.
 *
 * Aucune dépendance à React : le composant appelle creerMusee() et pilote la caméra
 * via l'objet renvoyé. Architecture « en couches » : Three.js rend, GSAP anime, React gère l'interface.
 */
import * as THREE from 'three'
import gsap from 'gsap'
import { textureCartel } from './textures.js'
import { construireEntree } from './entree.js'
import { construireSalle } from './salle.js'
import { construireAgent } from './agent.js'
import { liberer } from './reliques.js'
import { imageOeuvre } from '../oeuvres/illustrations.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'

/** Effet « objectif photo » appliqué en dernier : aberration chromatique sur les bords,
 *  vignettage doux et grain argentique qui change à chaque image. */
const OBJECTIF = {
  uniforms: { tDiffuse: { value: null }, temps: { value: 0 }, grain: { value: 0.055 }, aberration: { value: 0.0022 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float temps; uniform float grain; uniform float aberration; varying vec2 vUv;
    float bruit(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + temps * 43.1) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5;
      float r2 = dot(d, d);
      vec2 decal = d * r2 * aberration * 4.0;
      vec3 c = vec3(texture2D(tDiffuse, vUv + decal).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - decal).b);
      c *= 1.0 - smoothstep(0.18, 0.75, r2) * 0.32;
      float n = bruit(vUv * 1000.0) - 0.5;
      float lum = dot(c, vec3(0.299, 0.587, 0.114));
      c += n * grain * (1.0 - lum * 0.6);
      gl_FragColor = vec4(c, 1.0);
    }`,
}

/* Dimensions (mètres). L'entrée est en z = 0, la galerie s'étend vers -z. */
export const L = 14 // largeur
export const P = 62 // longueur de l'étage
const H = 6.2 // hauteur sous plafond
const PORTE_L = 2.6
const PORTE_H = 3.8
export const Z_SEP = -31 // cimaise qui sépare la Galerie I de la Galerie II
const OEIL = 1.68 // hauteur des yeux
const RECUL = 3.1 // distance au mur pour regarder un tableau

/** Emplacement du tableau n° i (0 à 19) : 10 par galerie, en alternance gauche / droite. */
export function emplacement(i) {
  const galerie = i < 10 ? 0 : 1
  const k = i % 10
  const cote = k % 2 ? 1 : -1
  const z = (galerie ? Z_SEP - 5 : -5) - Math.floor(k / 2) * 5.2
  return { cote, x: cote * (L / 2 - 0.06), z }
}

/** Galerie (1 ou 2) d'après la position. */
export const galerieDe = (z) => (z > Z_SEP ? 1 : 2)

const DEPART = { x: 0, z: 6.8, yaw: 0, pitch: 0.03 }
const DANS_SALLE = { x: 0, z: -2.6, yaw: 0, pitch: 0 }

/** Champ de vision : plus large sur un téléphone en portrait. */
const champ = (aspect) =>
  aspect >= 1 ? 64 : Math.min(90, (2 * Math.atan(Math.tan((36 * Math.PI) / 180) / aspect) * 180) / Math.PI)

/** Plus court chemin angulaire de a vers b. */
const versAngle = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a))

export function creerMusee(conteneur, { oeuvres, onPhase, onSurvol, onTableau, onProche, onGalerie, onAile, onEntrerAile }) {
  /* ------------------------------------------------------------ Rendu --- */
  const rendu = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  rendu.setSize(conteneur.clientWidth, conteneur.clientHeight)
  rendu.outputColorSpace = THREE.SRGBColorSpace
  rendu.toneMapping = THREE.ACESFilmicToneMapping
  rendu.toneMappingExposure = 0.95
  rendu.shadowMap.enabled = true
  rendu.shadowMap.type = THREE.PCFSoftShadowMap
  conteneur.appendChild(rendu.domElement)

  const scene = new THREE.Scene()
  scene.background = ciel()
  scene.fog = new THREE.Fog(0xe9e4da, 34, 90)
  const pmrem = new THREE.PMREMGenerator(rendu)
  const envScene = new RoomEnvironment()
  scene.environment = pmrem.fromScene(envScene, 0.04).texture
  scene.environmentIntensity = 0.3
  envScene.dispose()
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(1, conteneur.clientWidth / conteneur.clientHeight, 0.05, 200)
  camera.fov = champ(camera.aspect)
  camera.updateProjectionMatrix()
  // État du visiteur : position au sol, cap (yaw, 0 = vers le fond) et inclinaison du regard
  const v = { ...DEPART }

  /* Post-traitement, désactivé sur les petits écrans pour garder 60 images/s. */
  const leger = Math.min(conteneur.clientWidth, conteneur.clientHeight) < 600
  let composeur = null
  let objectif = null
  if (!leger) {
    composeur = new EffectComposer(rendu)
    composeur.addPass(new RenderPass(scene, camera))
    const ao = new GTAOPass(scene, camera, conteneur.clientWidth, conteneur.clientHeight)
    ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 12 })
    ao.blendIntensity = 0.9
    composeur.addPass(ao)
    composeur.addPass(new UnrealBloomPass(new THREE.Vector2(conteneur.clientWidth, conteneur.clientHeight), 0.35, 0.4, 2.5))
    composeur.addPass(new OutputPass())
    objectif = new ShaderPass(OBJECTIF)
    composeur.addPass(objectif)
  }

  const aJeter = []
  const garder = (o) => (aJeter.push(o), o)

  /* ------------------------------------------- Entrée (façade + porte) --- */
  const fZ = 0.4
  const entree = construireEntree(scene, garder, { PORTE_L, PORTE_H, fZ })
  const portes = entree.portes

  const soleil = new THREE.DirectionalLight(0xffd9a8, 4.2)
  soleil.position.set(-18, 9, 9)
  soleil.target.position.set(0, 2, 0)
  soleil.castShadow = true
  soleil.shadow.mapSize.set(2048, 2048)
  soleil.shadow.bias = -0.0002
  soleil.shadow.normalBias = 0.03
  Object.assign(soleil.shadow.camera, { left: -9, right: 9, top: 10, bottom: -3, near: 1, far: 50 })
  scene.add(soleil, soleil.target)

  /* ------------------------------------------- L'étage (une seule galerie) --- */
  const { obstacles } = construireSalle(scene, garder, {
    L,
    P,
    H,
    PORTE_L,
    PORTE_H,
    zSep: Z_SEP,
    titres: [
      ['Au-delà · 2026 – 2046', 'Galerie II : les innovations prospectives'],
      ['Derrière vous · 2006 – 2026', 'Galerie I : les innovations réelles'],
    ],
  })

  /* ------------------------ Passage vers l'Aile des contrefaçons (labyrinthe) --- */
  // La double porte du mur du fond mène à l'aile : enseigne au-dessus, lumière sous la porte.
  const enseigne = new THREE.Mesh(
    garder(new THREE.PlaneGeometry(3.4, 0.62)),
    garder(new THREE.MeshStandardMaterial({ map: garder(textureEnseigne()), roughness: 0.6 })),
  )
  enseigne.position.set(0, 4.05, -P + 0.04)
  scene.add(enseigne)
  const filet = new THREE.Mesh(garder(new THREE.PlaneGeometry(2.2, 0.035)), garder(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.1, 1.3) })))
  filet.position.set(0, 0.02, -P + 0.08)
  scene.add(filet)
  // Zone cliquable invisible sur la porte
  const porteAile = new THREE.Mesh(garder(new THREE.PlaneGeometry(2.3, 3.3)), garder(new THREE.MeshBasicMaterial({ visible: false })))
  porteAile.position.set(0, 1.65, -P + 0.09)
  scene.add(porteAile)

  /* ---------------------------------- Le guide : l'Agent 00-Info (agent.js) ---
   * Il attend le visiteur juste après l'entrée, puis l'accompagne : il se poste à côté du
   * tableau que l'on regarde, devant la porte de l'aile, ou marche à quelques pas devant. */
  const agent = construireAgent()
  const guide = new THREE.Group()
  guide.add(agent.groupe)
  agent.groupe.traverse((o) => {
    if (o.isMesh) o.castShadow = true
  })
  scene.add(guide)
  const g = { x: 2.4, z: -6.2, cap: 0, allure: 0, suit: false }

  const diffuse = new THREE.HemisphereLight(0xfffaf2, 0xe2d6c4, 0.5)
  scene.add(diffuse)
  const zenith = new THREE.DirectionalLight(0xfff6e8, 1.6)
  zenith.position.set(1.5, 24, -P / 2 + 3)
  zenith.target.position.set(0, 0, -P / 2)
  zenith.castShadow = true
  zenith.shadow.mapSize.set(2048, 4096)
  zenith.shadow.bias = -0.0004
  Object.assign(zenith.shadow.camera, { left: -8, right: 8, top: P / 2 + 2, bottom: -P / 2 - 2, near: 5, far: 40 })
  scene.add(zenith, zenith.target)
  for (const z of [-8, -23, -39, -54]) {
    const p = new THREE.PointLight(0xfff3e0, 7, 18, 1.6)
    p.position.set(0, H - 0.3, z)
    scene.add(p)
  }

  /* ----------------------------------------------------- Tableaux --- */
  const mCadre = garder(new THREE.MeshStandardMaterial({ color: 0x2b2420, roughness: 0.5 }))
  const mDorure = garder(new THREE.MeshStandardMaterial({ color: 0xb08a4a, metalness: 0.8, roughness: 0.35 }))
  const geoCadre = garder(new THREE.BoxGeometry(2.86, 2.2, 0.08))
  const geoFilet = garder(new THREE.BoxGeometry(2.66, 2.0, 0.09))
  const geoToile = garder(new THREE.PlaneGeometry(2.56, 1.92))
  const geoCartel = garder(new THREE.PlaneGeometry(0.46, 0.29))
  const geoHalo = garder(new THREE.PlaneGeometry(4.2, 3.6))
  const texHalo = garder(halo())
  const tableaux = []
  oeuvres.forEach((o, i) => {
    const { cote, x, z } = emplacement(i)
    const g = new THREE.Group()
    g.position.set(x, 2.0, z)
    g.rotation.y = -cote * (Math.PI / 2)
    // Halo du projecteur peint sur le mur (moins coûteux que 20 vraies lumières)
    const lum = new THREE.Mesh(geoHalo, garder(new THREE.MeshBasicMaterial({ map: texHalo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 })))
    lum.position.set(0, 0.25, 0.002)
    g.add(lum)
    const cadre = new THREE.Mesh(geoCadre, mCadre)
    cadre.castShadow = true
    g.add(cadre)
    const filet = new THREE.Mesh(geoFilet, mDorure)
    filet.position.z = 0.005
    g.add(filet)
    const carte = garder(textureOeuvre(o))
    const mToile = garder(new THREE.MeshStandardMaterial({ map: carte, emissiveMap: carte, emissive: 0xffffff, emissiveIntensity: 0.28, roughness: 0.78 }))
    const toile = new THREE.Mesh(geoToile, mToile)
    toile.position.z = 0.051
    toile.userData.oeuvre = i
    g.add(toile)
    const cartel = new THREE.Mesh(geoCartel, garder(new THREE.MeshStandardMaterial({ map: garder(textureCartel(o)), roughness: 0.8 })))
    cartel.position.set(1.85, -0.55, 0.01)
    g.add(cartel)
    scene.add(g)
    tableaux.push(toile)
  })

  /* ---------------------------------------------- Curseur au sol --- */
  const curseur = new THREE.Group()
  const anneau = new THREE.Mesh(
    garder(new THREE.RingGeometry(0.22, 0.27, 48)),
    garder(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false })),
  )
  const disque = new THREE.Mesh(
    garder(new THREE.CircleGeometry(0.22, 48)),
    garder(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false })),
  )
  for (const m of [anneau, disque]) m.rotation.x = -Math.PI / 2
  curseur.add(anneau, disque)
  curseur.position.y = 0.012
  curseur.visible = false
  scene.add(curseur)
  const sol = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

  /* ------------------------------------------------ Collisions --- */
  const MARGE = 0.45
  const libre = (x, z) => {
    if (phase !== 'salle') return true
    if (x < -L / 2 + 0.7 || x > L / 2 - 0.7 || z > -0.8 || z < -P + 0.7) return false
    return !obstacles.some((o) => Math.abs(x - o.x) < o.dx + MARGE && Math.abs(z - o.z) < o.dz + MARGE)
  }
  /** Déplace en glissant le long des obstacles (on essaie chaque axe séparément). */
  const deplacer = (dx, dz) => {
    if (libre(v.x + dx, v.z + dz)) {
      v.x += dx
      v.z += dz
    } else if (libre(v.x + dx, v.z)) v.x += dx
    else if (libre(v.x, v.z + dz)) v.z += dz
  }
  /** Point libre le plus proche (pour une destination cliquée). */
  const borner = (x, z) => {
    let bx = Math.min(L / 2 - 0.8, Math.max(-L / 2 + 0.8, x))
    let bz = Math.min(-1, Math.max(-P + 0.8, z))
    for (const o of obstacles) {
      if (Math.abs(bx - o.x) < o.dx + MARGE && Math.abs(bz - o.z) < o.dz + MARGE) {
        // On recule vers le visiteur, du côté le plus court
        const sortieX = o.x + Math.sign(bx - o.x || 1) * (o.dx + MARGE + 0.05)
        const sortieZ = o.z + Math.sign(v.z - o.z || 1) * (o.dz + MARGE + 0.05)
        if (Math.abs(sortieX - bx) < Math.abs(sortieZ - bz)) bx = sortieX
        else bz = sortieZ
      }
    }
    return [bx, bz]
  }

  /* ------------------------------------------------ Animation --- */
  let phase = 'porte'
  const horloge = new THREE.Clock()
  const touches = new Set()
  let marche = 0 // pour le léger balancement de la tête en marchant
  let procheActuel = -2
  let galerieActuelle = 0
  let devantAile = false
  let dansAile = false
  const dir = new THREE.Vector3()

  const arreterTrajets = () => gsap.killTweensOf(v)

  /** Le guide ne traverse ni les bancs ni les piliers, ni le visiteur. */
  const libreGuide = (x, z) =>
    x > -L / 2 + 0.6 &&
    x < L / 2 - 0.6 &&
    z < -0.9 &&
    z > -P + 0.8 &&
    Math.hypot(x - v.x, z - v.z) > 0.75 &&
    !obstacles.some((o) => Math.abs(x - o.x) < o.dx + 0.3 && Math.abs(z - o.z) < o.dz + 0.3)

  /** Où le guide veut-il être ? Près du tableau regardé, de la porte de l'aile, ou devant le visiteur. */
  function cibleGuide() {
    if (procheActuel >= 0) {
      const e = emplacement(procheActuel)
      const sens = g.z > e.z ? 1 : -1 // il reste du côté d'où il vient
      return { x: e.x - e.cote * 1.0, z: e.z + sens * 1.5, regard: true } // à côté du cadre, dans le champ
    }
    if (devantAile) return { x: -2.1, z: -P + 2.6, regard: true }
    const d = Math.hypot(g.x - v.x, g.z - v.z)
    if (g.suit || d > 6 || d < 0.9) {
      // Quelques pas devant, légèrement de côté, et dans la salle
      const fx = -Math.sin(v.yaw)
      const fz = -Math.cos(v.yaw)
      const [x, z] = borner(v.x + fx * 2.8 + fz * -1.1, v.z + fz * 2.8 + fx * 1.1)
      return { x, z, regard: true }
    }
    return null // il attend, tourné vers le visiteur
  }

  function animerGuide(t, dt) {
    if (phase === 'salle') {
      let c = cibleGuide()
      if (c) {
        // La cimaise du centre se contourne par ses extrémités
        if (g.z > Z_SEP !== c.z > Z_SEP && Math.abs(g.z - Z_SEP) > 0.4 && Math.abs(g.x) < 4.4) c = { x: (g.x < 0 ? -1 : 1) * 5.3, z: Z_SEP, etape: true }
        const dx = c.x - g.x
        const dz = c.z - g.z
        const d = Math.hypot(dx, dz)
        if (d > 22) {
          // Trop loin (téléportation du visiteur via le plan) : il réapparaît à destination
          g.x = c.x
          g.z = c.z
        } else if (d > 0.25) {
          g.suit = !c.regard || d > 0.6
          const vitesse = d > 7 ? 4 : 1.7
          const pas = Math.min(d, vitesse * dt)
          const nx = g.x + (dx / d) * pas
          const nz = g.z + (dz / d) * pas
          const avant = [g.x, g.z]
          if (libreGuide(nx, nz)) [g.x, g.z] = [nx, nz]
          else if (libreGuide(nx, g.z)) g.x = nx
          else if (libreGuide(g.x, nz)) g.z = nz
          const bouge = Math.hypot(g.x - avant[0], g.z - avant[1]) > 1e-4
          g.allure += ((bouge ? Math.min(1, vitesse / 1.7) : 0) - g.allure) * Math.min(1, dt * 8)
          if (bouge) g.cap = versAngle(g.cap, Math.atan2(dx, dz))
        } else {
          g.suit = false
          g.allure += (0 - g.allure) * Math.min(1, dt * 8)
        }
      } else g.allure += (0 - g.allure) * Math.min(1, dt * 8)
    }
    // À l'arrêt, il se tourne vers le visiteur
    if (g.allure < 0.3) g.cap = versAngle(g.cap, Math.atan2(v.x - g.x, v.z - g.z))
    guide.rotation.y += (versAngle(guide.rotation.y, g.cap) - guide.rotation.y) * Math.min(1, dt * 5)
    guide.position.set(g.x, 0, g.z)
    agent.animer(t, 0, g.allure, dt)
  }

  function boucle() {
    const dt = Math.min(0.05, horloge.getDelta())
    const t = horloge.elapsedTime
    if (phase === 'salle') {
      // Clavier
      const vite = touches.has('Shift') ? 5.2 : 2.6
      let av = 0
      let lat = 0
      if (touches.has('z') || touches.has('w') || touches.has('ArrowUp')) av += 1
      if (touches.has('s') || touches.has('ArrowDown')) av -= 1
      if (touches.has('q') || touches.has('a')) lat -= 1
      if (touches.has('d') || touches.has('e')) lat += 1
      if (touches.has('ArrowLeft')) v.yaw += 1.9 * dt
      if (touches.has('ArrowRight')) v.yaw -= 1.9 * dt
      if (av || lat) {
        arreterTrajets()
        const n = Math.hypot(av, lat)
        const fx = -Math.sin(v.yaw)
        const fz = -Math.cos(v.yaw)
        deplacer(((av * fx + lat * -fz) / n) * vite * dt, ((av * fz + lat * fx) / n) * vite * dt)
        marche += dt * vite * 2.2
      }
      // Tableau le plus proche que l'on regarde (pour la barre « Lire le cartel / Jouer »)
      let proche = -1
      let meilleur = 4.2
      tableaux.forEach((_, i) => {
        const e = emplacement(i)
        const d = Math.hypot(e.x - v.x, e.z - v.z)
        const face = Math.cos(v.yaw + e.cote * (Math.PI / 2))
        if (d < meilleur && face > 0.6) {
          meilleur = d
          proche = i
        }
      })
      if (proche !== procheActuel) {
        procheActuel = proche
        onProche?.(proche < 0 ? null : proche)
      }
      // Devant la porte de l'aile (fond de la Galerie II)
      const aile = v.z < -P + 6 && Math.abs(v.x) < 3.4
      if (aile !== devantAile) {
        devantAile = aile
        onAile?.(aile)
      }
      // On franchit la porte de l'aile en marchant : la page de l'aile prend le relais (fondu)
      if (!dansAile && v.z < -P + 1.7 && Math.abs(v.x) < 1.3) {
        dansAile = true
        touches.clear()
        onEntrerAile?.()
      } else if (dansAile && v.z > -P + 2.2) dansAile = false
      const gal = galerieDe(v.z)
      if (gal !== galerieActuelle) {
        galerieActuelle = gal
        onGalerie?.(gal)
      }
    }
    animerGuide(t, dt)
    const balance = Math.sin(marche) * 0.025
    camera.position.set(v.x, OEIL + balance + Math.sin(t * 0.8) * 0.006, v.z)
    dir.set(-Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), -Math.cos(v.yaw) * Math.cos(v.pitch))
    camera.lookAt(camera.position.x + dir.x, camera.position.y + dir.y + 0.12 * (phase === 'porte' ? 1 : 0), camera.position.z + dir.z)
    curseur.scale.setScalar(1 + Math.sin(t * 3) * 0.04)
    if (objectif) objectif.uniforms.temps.value = t % 100
    if (composeur) composeur.render()
    else rendu.render(scene, camera)
  }
  rendu.setAnimationLoop(boucle)

  /** Trajet animé (position et cap) vers un point. */
  const allerA = (x, z, yaw = v.yaw, pitch = 0, fin) => {
    arreterTrajets()
    // Si le trajet traverse la cimaise centrale, on la contourne par le côté le plus proche
    const etapes = []
    if (v.z > Z_SEP !== z > Z_SEP) {
      const xc = v.x + ((x - v.x) * (Z_SEP - v.z)) / (z - v.z)
      if (Math.abs(xc) < 3.9) {
        const xs = (xc < 0 ? -1 : 1) * 5.2
        const sens = Math.sign(z - v.z)
        etapes.push([xs, Z_SEP - sens * 1.4], [xs, Z_SEP + sens * 1.4])
      }
    }
    etapes.push([x, z])
    let px = v.x
    let pz = v.z
    const longueurs = etapes.map(([qx, qz]) => {
      const d = Math.hypot(qx - px, qz - pz)
      px = qx
      pz = qz
      return d
    })
    const total = longueurs.reduce((s, d) => s + d, 0)
    const vitesse = Math.max(3.2, total / 4.5) // les longs trajets vont plus vite
    const depart = marche
    let parcouru = 0
    const tl = gsap.timeline({ onComplete: fin })
    etapes.forEach(([qx, qz], k) => {
      const d = longueurs[k]
      const dernier = k === etapes.length - 1
      const debut = parcouru
      parcouru += d
      tl.to(v, {
        x: qx,
        z: qz,
        ...(dernier ? { yaw: versAngle(v.yaw, yaw), pitch } : {}),
        duration: Math.max(dernier ? 0.7 : 0.3, d / vitesse),
        ease: etapes.length === 1 ? 'power2.inOut' : k === 0 ? 'power1.in' : dernier ? 'power1.out' : 'none',
        onUpdate() {
          marche = depart + (debut + this.progress() * d) * 2.2
        },
      })
    })
  }

  /* ------------------------------------------------ Évènements --- */
  const rayon = new THREE.Raycaster()
  const souris = new THREE.Vector2()
  const point = new THREE.Vector3()

  const viser = (e) => {
    const r = rendu.domElement.getBoundingClientRect()
    souris.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    rayon.setFromCamera(souris, camera)
    const tab = rayon.intersectObjects([...tableaux, porteAile])[0]
    if (tab && tab.object === porteAile && tab.distance < 40) return { aile: true }
    if (tab && tab.distance < 28) return { tableau: tab.object.userData.oeuvre }
    if (rayon.ray.intersectPlane(sol, point) && point.distanceTo(camera.position) < 30) return { sol: point.clone() }
    return {}
  }

  let appui = null // { x, y, yaw, pitch, glisse }
  const surAppui = (e) => {
    if (phase !== 'salle') return
    touches.clear()
    appui = { x: e.clientX, y: e.clientY, yaw: v.yaw, pitch: v.pitch, glisse: false }
    rendu.domElement.setPointerCapture?.(e.pointerId)
  }
  const surMouvement = (e) => {
    if (phase !== 'salle') return
    if (appui) {
      const dx = e.clientX - appui.x
      const dy = e.clientY - appui.y
      if (!appui.glisse && Math.hypot(dx, dy) > 6) {
        appui.glisse = true
        arreterTrajets()
      }
      if (appui.glisse) {
        // Glisser = tourner la tête (sens « on attrape le décor », comme Street View)
        v.yaw = appui.yaw + dx * 0.0042
        v.pitch = Math.max(-0.55, Math.min(0.5, appui.pitch + dy * 0.003))
        curseur.visible = false
        return
      }
    }
    if (e.pointerType === 'touch') return
    const cible = viser(e)
    if (cible.sol) {
      const [x, z] = borner(cible.sol.x, cible.sol.z)
      curseur.position.set(x, 0.012, z)
      curseur.visible = true
    } else curseur.visible = false
    onSurvol?.(cible.tableau !== undefined || cible.aile === true)
  }
  const surRelache = (e) => {
    if (phase !== 'salle' || !appui) return
    const glisse = appui.glisse
    appui = null
    if (glisse) return
    const cible = viser(e)
    if (cible.aile) allerA(0, -P + 1.2, 0, 0.06)
    else if (cible.tableau !== undefined) allerTableau(cible.tableau, () => onTableau?.(cible.tableau))
    else if (cible.sol) {
      const [x, z] = borner(cible.sol.x, cible.sol.z)
      allerA(x, z, v.yaw, v.pitch)
    }
  }
  const surMolette = (e) => {
    if (phase !== 'salle') return
    arreterTrajets()
    const pas = Math.max(-1.2, Math.min(1.2, -e.deltaY * 0.004))
    deplacer(-Math.sin(v.yaw) * pas, -Math.cos(v.yaw) * pas)
    marche += Math.abs(pas) * 2
  }
  const CLES = ['z', 'q', 's', 'd', 'w', 'a', 'e', 'Shift', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']
  const surTouche = (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
    if (!CLES.includes(k) || phase !== 'salle' || document.querySelector('[aria-modal="true"]')) return
    if (e.target instanceof HTMLElement && e.target.closest('input, textarea, [role="dialog"]')) return
    e.preventDefault()
    touches.add(k)
  }
  const surToucheLachee = (e) => touches.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key)
  const surFlou = () => touches.clear()
  const surTaille = () => {
    camera.aspect = conteneur.clientWidth / conteneur.clientHeight
    camera.fov = champ(camera.aspect)
    camera.updateProjectionMatrix()
    rendu.setSize(conteneur.clientWidth, conteneur.clientHeight)
    composeur?.setSize(conteneur.clientWidth, conteneur.clientHeight)
  }
  const el = rendu.domElement
  el.style.touchAction = 'none'
  el.addEventListener('pointerdown', surAppui)
  window.addEventListener('pointermove', surMouvement)
  window.addEventListener('pointerup', surRelache)
  el.addEventListener('pointerleave', () => (curseur.visible = false))
  el.addEventListener('wheel', surMolette, { passive: true })
  window.addEventListener('keydown', surTouche)
  window.addEventListener('keyup', surToucheLachee)
  window.addEventListener('blur', surFlou)
  window.addEventListener('resize', surTaille)

  const changerPhase = (p) => {
    phase = p
    onPhase?.(p)
  }

  /** Se place face au tableau n° i, à bonne distance. */
  function allerTableau(i, fin) {
    const e = emplacement(i)
    allerA(e.x - e.cote * RECUL, e.z, -e.cote * (Math.PI / 2), 0.02, fin)
  }

  return {
    /** Ouvre la porte (GSAP) puis projette la caméra dans la galerie. */
    entrer(fin) {
      if (phase !== 'porte') return
      changerPhase('ouverture')
      const tl = entree.ouvrir()
      tl.to(v, { z: v.z - 0.45, duration: 1.4, ease: 'sine.inOut' }, 0.35)
      tl.call(
        () => {
          changerPhase('elan')
          gsap.to(diffuse, { intensity: 1.9, duration: 1.2, ease: 'power1.inOut' })
          gsap.to(entree.lumieres, { intensity: 0, duration: 1.4, delay: 0.6, ease: 'power1.inOut' })
          gsap.to(v, {
            ...DANS_SALLE,
            duration: 1.25,
            ease: 'power2.in',
            onComplete: () => {
              changerPhase('salle')
              onGalerie?.(1)
              galerieActuelle = 1
              fin?.()
            },
          })
        },
        null,
        1.95,
      )
    },
    allerTableau(i, fin) {
      if (phase === 'salle') allerTableau(i, fin)
    },
    /** Retour de l'Aile des contrefaçons : on réapparaît dans la galerie, dos à la porte du fond. */
    revenirDeAile() {
      if (phase !== 'porte') return
      diffuse.intensity = 1.9
      for (const l of [].concat(entree.lumieres)) l.intensity = 0
      Object.assign(v, { x: 0, z: -P + 2.4, yaw: Math.PI, pitch: 0 })
      Object.assign(g, { x: 1.9, z: -P + 6.2, cap: Math.PI })
      dansAile = true // il faut s'éloigner de la porte avant de pouvoir la refranchir
      changerPhase('salle')
      galerieActuelle = 2
      onGalerie?.(2)
    },
    /** Franchit la porte de l'aile (le passage déclenche onEntrerAile). */
    allerAile() {
      if (phase === 'salle') allerA(0, -P + 1.2, 0, 0.06)
    },
    /** Revient au centre de l'allée, un peu en retrait du tableau, regard vers le fond. */
    reculer() {
      if (phase !== 'salle') return
      const [x, z] = borner(v.x * 0.15, v.z - 0.5)
      allerA(x, z, 0, 0)
    },
    /** Commandes tactiles : avancer d'un pas / tourner. */
    pas(sens) {
      if (phase !== 'salle') return
      const [x, z] = borner(v.x - Math.sin(v.yaw) * 2.2 * sens, v.z - Math.cos(v.yaw) * 2.2 * sens)
      allerA(x, z, v.yaw, v.pitch)
    },
    tourner(angle) {
      if (phase !== 'salle') return
      arreterTrajets()
      gsap.to(v, { yaw: v.yaw + angle, duration: 0.5, ease: 'power2.out' })
    },
    position: () => ({ x: v.x, z: v.z, yaw: v.yaw }),
    detruire() {
      rendu.setAnimationLoop(null)
      gsap.killTweensOf([v, diffuse, ...portes.map((p) => p.pivot.rotation)])
      el.removeEventListener('pointerdown', surAppui)
      window.removeEventListener('pointermove', surMouvement)
      window.removeEventListener('pointerup', surRelache)
      el.removeEventListener('wheel', surMolette)
      window.removeEventListener('keydown', surTouche)
      window.removeEventListener('keyup', surToucheLachee)
      window.removeEventListener('blur', surFlou)
      window.removeEventListener('resize', surTaille)
      for (const o of aJeter) o.dispose?.()
      liberer(guide)
      composeur?.dispose()
      scene.environment?.dispose()
      rendu.dispose()
      rendu.domElement.remove()
    },
  }
}

/** Texture d'une œuvre : l'illustration SVG générée, peinte dans un canvas (chargement asynchrone). */
function textureOeuvre(oeuvre) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 768
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#3a3029'
  ctx.fillRect(0, 0, 1024, 768)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  const img = new Image()
  img.onload = () => {
    ctx.drawImage(img, 0, 0, 1024, 768)
    t.needsUpdate = true
  }
  img.src = imageOeuvre(oeuvre)
  return t
}

/** Halo d'un projecteur sur le mur (dégradé radial). */
function halo() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(128, 110, 10, 128, 128, 128)
  g.addColorStop(0, 'rgba(255,236,205,0.55)')
  g.addColorStop(0.55, 'rgba(255,226,190,0.2)')
  g.addColorStop(1, 'rgba(255,220,180,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Enseigne gravée au-dessus de la porte du fond. */
function textureEnseigne() {
  const c = document.createElement('canvas')
  c.width = 1100
  c.height = 200
  const x = c.getContext('2d')
  x.fillStyle = '#2b2420'
  x.fillRect(0, 0, 1100, 200)
  x.strokeStyle = '#c9a24f'
  x.lineWidth = 4
  x.strokeRect(12, 12, 1076, 176)
  x.fillStyle = '#e9d6a6'
  x.textAlign = 'center'
  x.font = '300 74px "Cormorant Garamond", Georgia, serif'
  x.fillText('Aile des contrefaçons', 550, 100)
  x.font = 'italic 400 34px "Cormorant Garamond", Georgia, serif'
  x.fillText('Labyrinthe des œuvres vivantes · 100 % pas officiel →', 550, 156)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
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
