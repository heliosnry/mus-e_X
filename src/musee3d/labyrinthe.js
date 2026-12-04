/**
 * Le Labyrinthe des Œuvres : visite à la première personne (Three.js, sans React).
 *
 * Architecture en couches (cf. guide web3d) : ce module rend la scène et gère caméra,
 * collisions et visée ; la page React affiche l'interface (cartels, inspecteur, dialogue)
 * et reçoit des évènements (onCible, onAction, onVerrou).
 *
 * Performances : cloisons et plinthes en InstancedMesh (2 appels de dessin), un seul jeu
 * de 4 projecteurs qui suit le visiteur et s'accroche aux œuvres les plus proches (les
 * autres gardent un halo peint sur la cloison), ombres limitées à 3 lumières, bloom léger
 * et pas d'occlusion ambiante sur les petits écrans.
 */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { N, C, H, EP, DEPART, DIRS, creuser, emplacements, segments, surMur, centre, dansRotonde } from './plan.js'
import { TABLEAUX, RELIQUES } from './pieces.js'
import { peindre, FORMATS, cartelCanvas } from './peintures.js'
import { construireRelique, liberer } from './reliques.js'
import { construireAgent, construireTable } from './agent.js'

const OEIL = 1.65 // hauteur des yeux
const RAYON = 0.32 // corpulence du visiteur (collisions)
const PORTEE = 3.4 // distance maximale d'interaction

/** Vignettage + grain fin, appliqué en dernier. */
const OBJECTIF = {
  uniforms: { tDiffuse: { value: null }, temps: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float temps; varying vec2 vUv;
    float bruit(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + temps * 43.1) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      vec2 d = vUv - 0.5;
      c *= 1.0 - smoothstep(0.16, 0.7, dot(d, d)) * 0.45;
      c += (bruit(vUv * 900.0) - 0.5) * 0.035;
      gl_FragColor = vec4(c, 1.0);
    }`,
}

function canvasTexture(canvas, { couleur = true, repeter = null } = {}) {
  const t = new THREE.CanvasTexture(canvas)
  if (couleur) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeter) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(...repeter)
  }
  return t
}

function hasard(graine) {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Sol en béton ciré : dalles de 1,5 m, nuances, micro-rayures ; carte de rugosité assortie. */
function texturesSol() {
  const T = 1024
  const alea = hasard(99)
  const couleur = document.createElement('canvas')
  const rugo = document.createElement('canvas')
  couleur.width = couleur.height = rugo.width = rugo.height = T
  const c = couleur.getContext('2d')
  const r = rugo.getContext('2d')
  c.fillStyle = '#5d5a55'
  c.fillRect(0, 0, T, T)
  r.fillStyle = '#4a4a4a'
  r.fillRect(0, 0, T, T)
  // 2 × 2 dalles par texture, chacune avec sa nuance
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const v = 80 + alea() * 18
      c.fillStyle = `rgb(${v + 6},${v + 3},${v - 2})`
      c.fillRect(i * 512 + 2, j * 512 + 2, 508, 508)
    }
  for (let k = 0; k < 26000; k++) {
    const v = alea()
    c.fillStyle = `rgba(${v < 0.5 ? '0,0,0' : '255,255,255'},${alea() * 0.06})`
    const s = 1 + alea() * 3
    c.fillRect(alea() * T, alea() * T, s, s)
  }
  // Taches d'usure : plus mates
  for (let k = 0; k < 60; k++) {
    const x = alea() * T
    const y = alea() * T
    const g = r.createRadialGradient(x, y, 0, x, y, 30 + alea() * 90)
    g.addColorStop(0, 'rgba(140,140,140,0.5)')
    g.addColorStop(1, 'rgba(140,140,140,0)')
    r.fillStyle = g
    r.fillRect(0, 0, T, T)
  }
  // Joints entre dalles (sombres et mats)
  c.fillStyle = '#2c2a27'
  r.fillStyle = '#d0d0d0'
  for (const p of [0, 512]) {
    c.fillRect(p, 0, 3, T)
    c.fillRect(0, p, T, 3)
    r.fillRect(p, 0, 3, T)
    r.fillRect(0, p, T, 3)
  }
  const rep = (N * C + 4) / 3
  return [canvasTexture(couleur, { repeter: [rep, rep] }), canvasTexture(rugo, { couleur: false, repeter: [rep, rep] })]
}

/** Enduit des cloisons : vert-de-gris profond, légèrement nuagé. */
function textureEnduit() {
  const T = 512
  const alea = hasard(5)
  const cv = document.createElement('canvas')
  cv.width = cv.height = T
  const x = cv.getContext('2d')
  x.fillStyle = '#2d4a48'
  x.fillRect(0, 0, T, T)
  for (let k = 0; k < 90; k++) {
    const px = alea() * T
    const py = alea() * T
    const g = x.createRadialGradient(px, py, 0, px, py, 40 + alea() * 80)
    const clair = alea() < 0.5
    g.addColorStop(0, clair ? 'rgba(80,120,115,0.18)' : 'rgba(15,30,30,0.18)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    x.fillStyle = g
    x.fillRect(0, 0, T, T)
  }
  for (let k = 0; k < 14000; k++) {
    x.fillStyle = `rgba(${alea() < 0.5 ? '0,0,0' : '255,255,255'},${alea() * 0.05})`
    x.fillRect(alea() * T, alea() * T, 1.5, 1.5)
  }
  return canvasTexture(cv, { repeter: [2, 2] })
}

/** Halo peint sur la cloison derrière une œuvre (lumière « déjà là » à distance). */
function textureHalo() {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 256
  const x = cv.getContext('2d')
  const g = x.createRadialGradient(128, 110, 4, 128, 128, 128)
  g.addColorStop(0, 'rgba(255,226,180,0.9)')
  g.addColorStop(0.45, 'rgba(255,214,160,0.35)')
  g.addColorStop(1, 'rgba(255,214,160,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 256, 256)
  return canvasTexture(cv)
}

/** Plaque gravée sous une œuvre vivante. */
function plaqueCanvas(titre, ligne2, ligne3) {
  const cv = document.createElement('canvas')
  cv.width = 640
  cv.height = 200
  const x = cv.getContext('2d')
  const g = x.createLinearGradient(0, 0, 640, 200)
  g.addColorStop(0, '#b8924a')
  g.addColorStop(0.5, '#e6c77e')
  g.addColorStop(1, '#a07c38')
  x.fillStyle = g
  x.fillRect(0, 0, 640, 200)
  x.strokeStyle = 'rgba(60,40,10,0.6)'
  x.lineWidth = 4
  x.strokeRect(10, 10, 620, 180)
  x.fillStyle = '#2e2008'
  x.textAlign = 'center'
  x.font = '600 40px "Cormorant Garamond", Georgia, serif'
  x.fillText(titre.length > 34 ? `${titre.slice(0, 33)}…` : titre, 320, 78)
  x.font = 'italic 28px "Cormorant Garamond", Georgia, serif'
  x.fillText(ligne2, 320, 126)
  x.font = '600 22px "Inter", sans-serif'
  x.fillText(ligne3, 320, 166)
  return cv
}

export function creerLabyrinthe(conteneur, { oeuvres, vignettes = {}, gagnees = [], finOuverte = false, carte, depart, onCible, onAction, onVerrou }) {
  /* ------------------------------------------------------------ Rendu --- */
  const largeur = () => conteneur.clientWidth
  const hauteur = () => conteneur.clientHeight
  const leger = Math.min(largeur(), hauteur()) < 600
  const rendu = new THREE.WebGLRenderer({ antialias: !leger, powerPreference: 'high-performance' })
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, leger ? 1.5 : 1.6))
  rendu.setSize(largeur(), hauteur())
  rendu.outputColorSpace = THREE.SRGBColorSpace
  rendu.toneMapping = THREE.ACESFilmicToneMapping
  rendu.toneMappingExposure = 1.05
  rendu.shadowMap.enabled = true
  rendu.shadowMap.type = THREE.PCFSoftShadowMap
  conteneur.appendChild(rendu.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0a0c)
  scene.fog = new THREE.Fog(0x0a0a0c, 9, 30)
  const pmrem = new THREE.PMREMGenerator(rendu)
  const envScene = new RoomEnvironment()
  scene.environment = pmrem.fromScene(envScene, 0.04).texture
  scene.environmentIntensity = 0.22
  envScene.dispose()
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(leger ? 75 : 68, largeur() / hauteur(), 0.05, 60)
  camera.rotation.order = 'YXZ'

  let composeur = null
  let objectif = null
  if (!leger) {
    composeur = new EffectComposer(rendu)
    composeur.addPass(new RenderPass(scene, camera))
    composeur.addPass(new UnrealBloomPass(new THREE.Vector2(largeur(), hauteur()), 0.45, 0.55, 0.92))
    composeur.addPass(new OutputPass())
    objectif = new ShaderPass(OBJECTIF)
    composeur.addPass(objectif)
  }

  const aJeter = []
  const garder = (o) => (aJeter.push(o), o)

  /* ------------------------------------------------------------- Plan --- */
  const murs = creuser()
  const { impasses, couloirs } = emplacements(murs)
  const segs = segments(murs)
  const demi = (N * C) / 2

  /* ------------------------------------------------------ Sol, plafond --- */
  const [solCouleur, solRugo] = texturesSol()
  garder(solCouleur)
  garder(solRugo)
  const sol = new THREE.Mesh(
    garder(new THREE.PlaneGeometry(N * C + 4, N * C + 4)),
    garder(new THREE.MeshStandardMaterial({ map: solCouleur, roughnessMap: solRugo, roughness: 0.55, metalness: 0, envMapIntensity: 1.4 })),
  )
  sol.rotation.x = -Math.PI / 2
  sol.receiveShadow = true
  scene.add(sol)

  const plafond = new THREE.Mesh(garder(new THREE.PlaneGeometry(N * C + 4, N * C + 4)), garder(new THREE.MeshStandardMaterial({ color: 0x121214, roughness: 0.95 })))
  plafond.rotation.x = Math.PI / 2
  plafond.position.y = H + 1.1
  scene.add(plafond)

  // Dalles lumineuses au plafond (une par case) : seul le bloom les fait rayonner
  const dalles = new THREE.InstancedMesh(
    garder(new THREE.PlaneGeometry(1.4, 1.4)),
    garder(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.75, 1.5) })),
    N * N,
  )
  const mtx = new THREE.Matrix4()
  const qPlafond = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0))
  for (let z = 0, k = 0; z < N; z++)
    for (let x = 0; x < N; x++) {
      const [cx, cz] = centre(x, z)
      mtx.compose(new THREE.Vector3(cx, H + 1.09, cz), qPlafond, new THREE.Vector3(1, 1, 1))
      dalles.setMatrixAt(k++, mtx)
    }
  scene.add(dalles)

  /* ---------------------------------------------------------- Cloisons --- */
  const texEnduit = garder(textureEnduit())
  const mCloison = garder(new THREE.MeshStandardMaterial({ map: texEnduit, roughness: 0.88, color: 0xffffff }))
  const mPlinthe = garder(new THREE.MeshStandardMaterial({ color: 0x141a1a, roughness: 0.4 }))
  const mCouvre = garder(new THREE.MeshStandardMaterial({ color: 0xb99a5c, metalness: 1, roughness: 0.35 }))
  const geoCloison = garder(new THREE.BoxGeometry(C + EP, H, EP))
  const geoPlinthe = garder(new THREE.BoxGeometry(C + EP + 0.01, 0.16, EP + 0.03))
  const geoCouvre = garder(new THREE.BoxGeometry(C + EP + 0.01, 0.04, EP + 0.02))
  const cloisons = new THREE.InstancedMesh(geoCloison, mCloison, segs.length)
  const plinthes = new THREE.InstancedMesh(geoPlinthe, mPlinthe, segs.length)
  const couvres = new THREE.InstancedMesh(geoCouvre, mCouvre, segs.length) // couvre-joint laiton en tête de cloison
  const boites = [] // AABB pour les collisions
  const qz = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2)
  const q0 = new THREE.Quaternion()
  const un = new THREE.Vector3(1, 1, 1)
  segs.forEach((s, i) => {
    const q = s.sens === 'x' ? q0 : qz
    cloisons.setMatrixAt(i, mtx.compose(new THREE.Vector3(s.x, H / 2, s.z), q, un))
    plinthes.setMatrixAt(i, mtx.compose(new THREE.Vector3(s.x, 0.08, s.z), q, un))
    couvres.setMatrixAt(i, mtx.compose(new THREE.Vector3(s.x, H + 0.02, s.z), q, un))
    const hx = s.sens === 'x' ? s.l / 2 : EP / 2
    const hz = s.sens === 'x' ? EP / 2 : s.l / 2
    boites.push([s.x - hx, s.z - hz, s.x + hx, s.z + hz])
  })
  cloisons.castShadow = cloisons.receiveShadow = true
  plinthes.receiveShadow = true
  scene.add(cloisons, plinthes, couvres)
  const cercles = [] // obstacles ronds : [x, z, r]

  /* -------------------------------------------------------- Œuvres --- */
  const interactifs = [] // { type, id, titre, sous, zone, pos }
  const zones = [cloisons] // les cloisons masquent ce qui est derrière
  const accroches = [] // œuvres éclairables par le pool de projecteurs : { pos, spot }
  const texHalo = garder(textureHalo())
  const mHalo = garder(new THREE.MeshBasicMaterial({ map: texHalo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.22 }))
  const mOr = garder(new THREE.MeshPhysicalMaterial({ color: 0xc9a24f, metalness: 1, roughness: 0.32, clearcoat: 0.3 }))
  const mOrSombre = garder(new THREE.MeshStandardMaterial({ color: 0x6b4f22, metalness: 0.9, roughness: 0.45 }))
  const mProjecteur = garder(new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.35, metalness: 0.6 }))
  const geoProjecteur = garder(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 16))
  const geoRail = garder(new THREE.BoxGeometry(0.05, 1.1, 0.05))

  /** Cadre mouluré (4 baguettes) de largeur l × hauteur h, baguette b. */
  const cadre = (l, h, b, mat) => {
    const g = new THREE.Group()
    const prof = 0.07
    for (const [w, hh, x, y] of [
      [l + 2 * b, b, 0, h / 2 + b / 2],
      [l + 2 * b, b, 0, -h / 2 - b / 2],
      [b, h, -l / 2 - b / 2, 0],
      [b, h, l / 2 + b / 2, 0],
    ]) {
      const m = new THREE.Mesh(garder(new RoundedBoxGeometry(w, hh, prof, 2, Math.min(0.025, b / 3))), mat)
      m.position.set(x, y, prof / 2)
      m.castShadow = true
      g.add(m)
      // Filet intérieur plus sombre (profondeur de la moulure)
      const f = new THREE.Mesh(garder(new THREE.BoxGeometry(w === b ? 0.02 : w - 2 * b + 0.04, hh === b ? 0.02 : hh - 2 * b + 0.04, prof * 0.6)), mOrSombre)
      f.position.set(x - Math.sign(x) * (b / 2 - 0.01), y - Math.sign(y) * (b / 2 - 0.01), prof * 0.4)
      g.add(f)
    }
    return g
  }

  /** Accroche un groupe sur un emplacement, ajoute halo, projecteur et visée. */
  const accrocher = (empl, groupe, l, h, y) => {
    const { px, pz, rot } = surMur(empl)
    groupe.position.set(px, y, pz)
    groupe.rotation.y = rot
    scene.add(groupe)
    const halo = new THREE.Mesh(garder(new THREE.PlaneGeometry(Math.min(l * 2.4, C - 0.4), h * 2.4)), mHalo)
    halo.position.set(0, 0.25, 0.003)
    groupe.add(halo)
    // Rail et projecteur suspendus au plafond, devant l'œuvre
    const [dx, dz] = DIRS[empl.d]
    const sx = px - dx * 1.7
    const sz = pz - dz * 1.7
    const proj = new THREE.Mesh(geoProjecteur, mProjecteur)
    proj.position.set(sx, H + 0.75, sz)
    proj.lookAt(px, y, pz)
    proj.rotateX(Math.PI / 2)
    const rail = new THREE.Mesh(geoRail, mProjecteur)
    rail.position.set(sx, H + 1.05, sz)
    rail.rotation.z = Math.PI / 2
    if (dz === 0) rail.rotation.set(Math.PI / 2, 0, 0)
    scene.add(proj, rail)
    const pos = new THREE.Vector3(px, y, pz)
    accroches.push({ pos, spot: new THREE.Vector3(sx, H + 0.7, sz) })
    return pos
  }

  // Les œuvres vivantes (quête) au fond des impasses, dans l'ordre de la quête
  const texturesVignettes = {}
  oeuvres.forEach((o, i) => {
    const empl = impasses[i] ?? couloirs[couloirs.length - 1 - i]
    const L = 1.7
    const Hc = L / 1.6
    const g = new THREE.Group()
    g.add(cadre(L, Hc, 0.14, mOr))
    const cv = document.createElement('canvas')
    cv.width = 1024
    cv.height = 640
    const ctx = cv.getContext('2d')
    ctx.fillStyle = '#d9d2c3'
    ctx.fillRect(0, 0, 1024, 640)
    const tex = garder(canvasTexture(cv))
    texturesVignettes[o.id] = { cv, ctx, tex }
    const toile = new THREE.Mesh(garder(new THREE.PlaneGeometry(L, Hc)), garder(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.05 })))
    toile.position.z = 0.02
    g.add(toile)
    // Liseré lumineux qui « respire » : l'œuvre est vivante
    const lisere = new THREE.Mesh(
      garder(new THREE.PlaneGeometry(L + 0.5, Hc + 0.5)),
      garder(new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.62, 0.22), transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending })),
    )
    lisere.position.z = 0.006
    g.add(lisere)
    const gagne = gagnees.includes(o.id)
    const plaque = new THREE.Mesh(
      garder(new THREE.PlaneGeometry(0.64, 0.2)),
      garder(
        new THREE.MeshStandardMaterial({
          map: garder(
            canvasTexture(
              plaqueCanvas(o.titre, o.disponible === false ? 'Sous un drap · bientôt' : 'Œuvre vivante · on peut y entrer', gagne ? '✓ MISSION ACCOMPLIE' : o.disponible === false ? 'OUVERTURE PROCHAINE' : 'E · ENTRER DANS L’ŒUVRE'),
            ),
          ),
          metalness: 0.6,
          roughness: 0.35,
        }),
      ),
    )
    plaque.position.set(0, -Hc / 2 - 0.34, 0.02)
    g.add(plaque)
    if (o.disponible === false) {
      // Drap posé sur le tableau du casino, avec des plis
      const geo = garder(new THREE.PlaneGeometry(L + 0.5, Hc + 0.6, 40, 30))
      const p = geo.attributes.position
      for (let k = 0; k < p.count; k++) {
        const vx = p.getX(k)
        const vy = p.getY(k)
        p.setZ(k, 0.12 + Math.sin(vx * 9 + vy * 1.5) * 0.025 * (1 - (vy + Hc / 2) / (Hc + 0.6)) + Math.sin(vx * 23) * 0.006)
      }
      geo.computeVertexNormals()
      const drap = new THREE.Mesh(geo, garder(new THREE.MeshPhysicalMaterial({ color: 0xcfc6b4, roughness: 0.9, sheen: 1, sheenColor: 0xffffff, sheenRoughness: 0.7, side: THREE.DoubleSide })))
      drap.position.y = 0.02
      drap.castShadow = true
      g.add(drap)
    }
    const pos = accrocher(empl, g, L, Hc, 1.85)
    g.userData.lisere = lisere
    interactifs.push({ type: 'quete', id: o.id, titre: o.titre, sous: o.disponible === false ? 'Sous un drap · bientôt' : 'Entrer dans l’œuvre', zone: toile, pos, groupe: g, gagne, disponible: o.disponible !== false })
  })

  // Vignettes des œuvres (images SVG rendues par la page)
  for (const [id, url] of Object.entries(vignettes)) {
    const v = texturesVignettes[id]
    if (!v || !url) continue
    const img = new Image()
    img.onload = () => {
      v.ctx.drawImage(img, 0, 0, 1024, 640)
      // Petit vernis pour rester dans la galerie
      v.ctx.fillStyle = 'rgba(255,236,200,0.08)'
      v.ctx.fillRect(0, 0, 1024, 640)
      v.tex.needsUpdate = true
    }
    img.src = url
  }

  /* Portes : sortie vers le musée (au départ) et dernière porte (impasse la plus lointaine) */
  const mBoisPorte = garder(new THREE.MeshPhysicalMaterial({ color: 0x3a2418, roughness: 0.45, clearcoat: 0.5 }))
  const construirePorte = (empl, titre, sous, couleurVoyant, ouverte) => {
    const g = new THREE.Group()
    const chambranle = cadre(1.5, 2.6, 0.14, mOr)
    chambranle.position.y = 0
    g.add(chambranle)
    for (const sx of [-1, 1]) {
      const battant = new THREE.Mesh(garder(new RoundedBoxGeometry(0.74, 2.58, 0.06, 2, 0.01)), mBoisPorte)
      battant.position.set(sx * 0.375, 0, 0.04)
      battant.castShadow = true
      g.add(battant)
      for (const y of [-0.55, 0.55]) {
        const panneau = new THREE.Mesh(garder(new THREE.BoxGeometry(0.5, 0.9, 0.02)), mOrSombre)
        panneau.position.set(sx * 0.375, y, 0.075)
        g.add(panneau)
      }
      const poignee = new THREE.Mesh(garder(new THREE.SphereGeometry(0.035, 16, 12)), mOr)
      poignee.position.set(sx * 0.08, -0.1, 0.1)
      g.add(poignee)
    }
    // Lumière qui filtre sous la porte quand elle est ouverte
    const filet = new THREE.Mesh(garder(new THREE.PlaneGeometry(1.4, 0.04)), garder(new THREE.MeshBasicMaterial({ color: ouverte ? new THREE.Color(2.6, 2.0, 1.1) : new THREE.Color(0.15, 0.12, 0.1) })))
    filet.position.set(0, -1.3, 0.08)
    g.add(filet)
    const voyant = new THREE.Mesh(garder(new THREE.SphereGeometry(0.05, 16, 12)), garder(new THREE.MeshBasicMaterial({ color: couleurVoyant })))
    voyant.position.set(0.95, 0.2, 0.06)
    g.add(voyant)
    const plaque = new THREE.Mesh(
      garder(new THREE.PlaneGeometry(1.6, 0.5)),
      garder(new THREE.MeshStandardMaterial({ map: garder(canvasTexture(plaqueCanvas(titre, sous, ''))), metalness: 0.1, roughness: 0.7, color: 0x6a6258 })),
    )
    plaque.position.set(0, 1.72, 0.02)
    g.add(plaque)
    const zone = new THREE.Mesh(garder(new THREE.PlaneGeometry(1.6, 2.7)), garder(new THREE.MeshBasicMaterial({ visible: false })))
    zone.position.z = 0.12
    g.add(zone)
    const pos = accrocher(empl, g, 1.6, 2.6, 1.31)
    return { zone, pos }
  }
  const mDepart = murs[DEPART[1]][DEPART[0]]
  const coteSortie = ['o', 's', 'n', 'e'].find((d) => mDepart[d])
  const sortie = construirePorte({ x: DEPART[0], z: DEPART[1], d: coteSortie }, 'Musée des Réussites', 'Retour à la Galerie II', new THREE.Color(0.4, 2.2, 1.0), true)
  interactifs.push({ type: 'sortie', id: 'musee', titre: 'Retour au musée', sous: 'Revenir dans la Galerie II', zone: sortie.zone, pos: sortie.pos })
  const restantes = impasses.slice(oeuvres.length)
  const derniere = restantes.pop() ?? couloirs[couloirs.length - 1]
  const fin = construirePorte(derniere, 'La dernière porte', finOuverte ? 'Elle est ouverte…' : 'Scellée · finir toutes les œuvres', finOuverte ? new THREE.Color(0.4, 2.2, 1.0) : new THREE.Color(2.4, 0.25, 0.2), finOuverte)
  interactifs.push({ type: 'fin', id: 'fin', titre: 'La dernière porte', sous: finOuverte ? 'Ouvrir la dernière porte' : 'Porte scellée', zone: fin.zone, pos: fin.pos, ouverte: finOuverte })

  // Les tableaux : impasses restantes puis couloirs, espacés
  const placesTableaux = [...restantes, ...couloirs.filter((_, i) => i % 2 === 0), ...couloirs.filter((_, i) => i % 2 === 1)]
  TABLEAUX.forEach((t, i) => {
    const empl = placesTableaux[i]
    if (!empl) return
    const ratio = FORMATS[t.id] ?? 1
    const Ht = ratio < 1 ? 1.5 : 1.95 / ratio
    const Lt = Ht * ratio
    const g = new THREE.Group()
    g.add(cadre(Lt, Ht, 0.1, mOr))
    const tex = garder(canvasTexture(peindre(t.id)))
    const toile = new THREE.Mesh(garder(new THREE.PlaneGeometry(Lt, Ht)), garder(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.04 })))
    toile.position.z = 0.02
    g.add(toile)
    const cartel = new THREE.Mesh(garder(new THREE.PlaneGeometry(0.34, 0.2)), garder(new THREE.MeshStandardMaterial({ map: garder(canvasTexture(cartelCanvas(t))), roughness: 0.8 })))
    cartel.position.set(Lt / 2 + 0.45, -0.25, 0.01)
    g.add(cartel)
    const pos = accrocher(empl, g, Lt, Ht, 1.8)
    interactifs.push({ type: 'tableau', id: t.id, titre: t.titre, sous: `${t.artiste} · examiner le tableau`, zone: toile, pos })
  })

  /* ---------------------------------------------------------- Rotonde --- */
  const dist = emplacements(murs).dist
  // L'ensemble guide + table regarde vers l'entrée la plus proche du départ
  let entree = null
  for (let z = 0; z < N; z++)
    for (let x = 0; x < N; x++) if (dansRotonde(x, z) && (!entree || dist[z][x] < dist[entree[1]][entree[0]])) entree = [x, z]
  const [ex, ez] = centre(...entree)
  const lacetRotonde = Math.atan2(ex, ez)

  // Tapis rond bordeaux à frise dorée
  const cvT = document.createElement('canvas')
  cvT.width = cvT.height = 1024
  const tx = cvT.getContext('2d')
  tx.fillStyle = '#4a0f16'
  tx.fillRect(0, 0, 1024, 1024)
  for (let k = 0; k < 30000; k++) {
    tx.fillStyle = `rgba(0,0,0,${Math.random() * 0.15})`
    tx.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2)
  }
  tx.strokeStyle = '#c9a24f'
  for (const [r, w] of [
    [470, 14],
    [440, 3],
    [300, 3],
  ]) {
    tx.lineWidth = w
    tx.beginPath()
    tx.arc(512, 512, r, 0, Math.PI * 2)
    tx.stroke()
  }
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2
    tx.fillStyle = '#c9a24f'
    tx.beginPath()
    tx.arc(512 + Math.cos(a) * 370, 512 + Math.sin(a) * 370, 12, 0, Math.PI * 2)
    tx.fill()
  }
  const tapis = new THREE.Mesh(
    garder(new THREE.CircleGeometry(3.4, 64)),
    garder(new THREE.MeshPhysicalMaterial({ map: garder(canvasTexture(cvT)), roughness: 0.95, sheen: 1, sheenColor: 0x9a2a3a, sheenRoughness: 0.8 })),
  )
  tapis.rotation.x = -Math.PI / 2
  tapis.position.y = 0.006
  tapis.receiveShadow = true
  scene.add(tapis)

  const ensemble = new THREE.Group()
  ensemble.rotation.y = lacetRotonde
  scene.add(ensemble)
  const table = construireTable()
  ensemble.add(table)
  const agent = construireAgent()
  agent.groupe.position.set(0, 0, -1.05)
  ensemble.add(agent.groupe)
  cercles.push([Math.sin(lacetRotonde) * -0.25, Math.cos(lacetRotonde) * -0.25, 1.55])
  // Zone de visée du guide : une boîte invisible englobant le personnage et la table
  const zoneAgent = new THREE.Mesh(garder(new THREE.BoxGeometry(2.4, 1.9, 2.2)), garder(new THREE.MeshBasicMaterial({ visible: false })))
  zoneAgent.position.set(0, 0.95, -0.45)
  ensemble.add(zoneAgent)
  ensemble.updateMatrixWorld(true)
  const posAgent = agent.groupe.getWorldPosition(new THREE.Vector3()).setY(1.6)
  interactifs.push({ type: 'agent', id: 'agent', titre: 'Agent 00-Info', sous: 'Parler au guide', zone: zoneAgent, pos: posAgent })

  // Lustre : grappe de globes + lumière chaude + projecteur à ombres sur la table
  const lustre = new THREE.Group()
  lustre.position.set(0, H + 0.2, 0)
  const mGlobe = garder(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.0, 1.4) }))
  const geoGlobe = garder(new THREE.SphereGeometry(0.07, 16, 12))
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2
    const r = 0.45 + (k % 2) * 0.18
    const globe = new THREE.Mesh(geoGlobe, mGlobe)
    globe.position.set(Math.cos(a) * r, -(k % 3) * 0.12, Math.sin(a) * r)
    lustre.add(globe)
  }
  const anneau = new THREE.Mesh(garder(new THREE.TorusGeometry(0.55, 0.02, 8, 48)), mOr)
  anneau.rotation.x = Math.PI / 2
  lustre.add(anneau)
  const tige = new THREE.Mesh(garder(new THREE.CylinderGeometry(0.015, 0.015, 0.9)), mOr)
  tige.position.y = 0.45
  lustre.add(tige)
  scene.add(lustre)
  const lumLustre = new THREE.PointLight(0xffd9a0, 22, 13, 1.7)
  lumLustre.position.set(0, H - 0.2, 0)
  scene.add(lumLustre)
  const spotTable = new THREE.SpotLight(0xfff0d8, 20, 10, 0.5, 0.6, 1.4)
  spotTable.position.set(Math.sin(lacetRotonde) * 1.6, H + 0.6, Math.cos(lacetRotonde) * 1.6)
  spotTable.target.position.set(0, 0.9, 0)
  spotTable.castShadow = true
  spotTable.shadow.mapSize.set(1024, 1024)
  spotTable.shadow.bias = -0.0004
  spotTable.shadow.normalBias = 0.02
  scene.add(spotTable, spotTable.target)

  // Vitrines des reliques, en couronne autour de la table
  const mSocle = garder(new THREE.MeshPhysicalMaterial({ color: 0x15120f, roughness: 0.25, clearcoat: 0.9 }))
  const mVitre = garder(
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.12, envMapIntensity: 3, specularIntensity: 1, depthWrite: false }),
  )
  const mArete = garder(new THREE.MeshStandardMaterial({ color: 0x9a9da3, metalness: 1, roughness: 0.25 }))
  const mReglette = garder(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.7) }))
  const reliques = []
  RELIQUES.forEach((r, i) => {
    const a = lacetRotonde + ((i + 0.5) / RELIQUES.length) * Math.PI * 2
    const vx = Math.sin(a) * 4.4
    const vz = Math.cos(a) * 4.4
    const v = new THREE.Group()
    v.position.set(vx, 0, vz)
    v.rotation.y = a + Math.PI
    const socle = new THREE.Mesh(garder(new RoundedBoxGeometry(0.62, 1.0, 0.62, 3, 0.03)), mSocle)
    socle.position.y = 0.5
    socle.castShadow = socle.receiveShadow = true
    v.add(socle)
    const vitre = new THREE.Mesh(garder(new THREE.BoxGeometry(0.56, 0.56, 0.56)), mVitre)
    vitre.position.y = 1.29
    v.add(vitre)
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      const arete = new THREE.Mesh(garder(new THREE.BoxGeometry(0.012, 0.56, 0.012)), mArete)
      arete.position.set(sx * 0.28, 1.29, sz * 0.28)
      v.add(arete)
    }
    const chapeau = new THREE.Mesh(garder(new RoundedBoxGeometry(0.62, 0.06, 0.62, 2, 0.015)), mSocle)
    chapeau.position.y = 1.6
    v.add(chapeau)
    const reglette = new THREE.Mesh(garder(new THREE.PlaneGeometry(0.4, 0.04)), mReglette)
    reglette.rotation.x = Math.PI / 2
    reglette.position.y = 1.567
    v.add(reglette)
    const objet = construireRelique(r.id)
    const pivot = new THREE.Group()
    pivot.position.y = 1.22
    pivot.add(objet)
    pivot.scale.setScalar(1.1)
    objet.traverse((o) => {
      if (o.isMesh) o.castShadow = true
    })
    v.add(pivot)
    scene.add(v)
    reliques.push({ pivot, objet })
    cercles.push([vx, vz, 0.48])
    interactifs.push({ type: 'relique', id: r.id, titre: r.titre, sous: 'Inspecter la relique', zone: vitre, pos: new THREE.Vector3(vx, 1.3, vz) })
  })

  for (const it of interactifs) if (it.zone !== zoneAgent) zones.push(it.zone)
  zones.push(zoneAgent)

  /* --------------------------------------------------------- Lumières --- */
  scene.add(new THREE.HemisphereLight(0xe8e2d6, 0x1b1712, 0.38))
  // Lumière d'ambiance qui suit le visiteur (lecture des volumes de près)
  const lumVisiteur = new THREE.PointLight(0xffe6c8, 1.6, 7, 1.8)
  scene.add(lumVisiteur)
  // Pool de projecteurs : 4 spots qui se posent sur les œuvres les plus proches
  const pool = Array.from({ length: 4 }, (_, i) => {
    const s = new THREE.SpotLight(0xfff1dc, 0, 9, 0.42, 0.55, 1.5)
    if (i < 2) {
      s.castShadow = true
      s.shadow.mapSize.set(1024, 1024)
      s.shadow.bias = -0.0005
      s.shadow.normalBias = 0.02
    }
    scene.add(s, s.target)
    return { s, accroche: null }
  })
  const majPool = () => {
    const tri = accroches.map((a) => [a, a.pos.distanceToSquared(camera.position)]).sort((a, b) => a[1] - b[1])
    const proches = new Set(tri.slice(0, pool.length).map((t) => t[0]))
    for (const p of pool) if (p.accroche && !proches.has(p.accroche)) p.accroche = null
    for (const a of proches) {
      if (pool.some((p) => p.accroche === a)) continue
      const libre = pool.find((p) => !p.accroche)
      libre.accroche = a
      libre.s.position.copy(a.spot)
      libre.s.target.position.copy(a.pos)
    }
    for (const p of pool) {
      if (!p.accroche) {
        p.s.intensity = 0
        continue
      }
      const d = p.accroche.pos.distanceTo(camera.position)
      const f = 1 - THREE.MathUtils.smoothstep(d, 8, 13)
      p.s.intensity = 26 * f
    }
  }

  /* ------------------------------------------------------- Visiteur --- */
  const regarde = (d) => ({ n: 0, o: Math.PI / 2, s: Math.PI, e: -Math.PI / 2 })[d]
  const ouvert = Object.keys(DIRS).find((d) => !mDepart[d]) ?? 'n'
  const [dx0, dz0] = centre(...DEPART)
  const joueur = {
    x: depart?.x ?? dx0,
    z: depart?.z ?? dz0,
    lacet: depart?.lacet ?? regarde(ouvert),
    tangage: 0,
    vx: 0,
    vz: 0,
    pas: 0,
  }

  const libre = (x, z) => {
    if (Math.abs(x) > demi - RAYON || Math.abs(z) > demi - RAYON) return false
    for (const [x0, z0, x1, z1] of boites) {
      const px = Math.max(x0, Math.min(x, x1))
      const pz = Math.max(z0, Math.min(z, z1))
      if ((px - x) ** 2 + (pz - z) ** 2 < RAYON * RAYON) return false
    }
    for (const [cx, cz, r] of cercles) if ((cx - x) ** 2 + (cz - z) ** 2 < (r + RAYON) ** 2) return false
    return true
  }

  const touches = new Set()
  let tactile = 0 // avance/recul demandé par les boutons tactiles
  let fige = false
  let verrouille = false

  const surTouche = (e) => {
    if (fige) return
    const t = e.code
    if (t.startsWith('Arrow') || t === 'Space') e.preventDefault()
    if (t === 'KeyE' || t === 'Enter') {
      if (!e.repeat) agir()
      return
    }
    touches.add(t)
  }
  const surRelache = (e) => touches.delete(e.code)
  const surFlou = () => touches.clear()

  const surSouris = (e) => {
    if (fige) return
    if (verrouille) {
      joueur.lacet -= e.movementX * 0.0022
      joueur.tangage -= e.movementY * 0.0022
    } else if (glisse && e.pointerId === glisse.id && (!glisse.souris || e.buttons & 1)) {
      joueur.lacet -= (e.clientX - glisse.x) * 0.005
      joueur.tangage -= (e.clientY - glisse.y) * 0.004
      glisse.x = e.clientX
      glisse.y = e.clientY
      glisse.bouge += Math.abs(e.movementX ?? 0) + Math.abs(e.movementY ?? 0)
    }
    joueur.tangage = THREE.MathUtils.clamp(joueur.tangage, -1.1, 1.1)
  }
  let glisse = null
  // Capture de la souris ; refusée dans certains cadres (iframe, aperçu) : on reste en glisser
  const capturer = () => {
    try {
      rendu.domElement.requestPointerLock?.()?.catch?.(() => {})
    } catch {
      // navigateur sans capture de souris : on garde le glisser
    }
  }
  const surAppui = (e) => {
    if (fige) return
    if (verrouille) return
    if (e.pointerType === 'mouse') capturer()
    // Glisser pour regarder : au doigt, ou à la souris si la capture est refusée
    glisse = { id: e.pointerId, x: e.clientX, y: e.clientY, bouge: 0, t: performance.now(), souris: e.pointerType === 'mouse' }
  }
  const surLacher = (e) => {
    if (glisse && e.pointerId === glisse.id) {
      // Un simple tapotement (sans glisser) = interagir avec ce qu'on vise
      if (!glisse.souris && glisse.bouge < 8 && performance.now() - glisse.t < 300) agir()
      glisse = null
    }
  }
  let tVerrou = 0
  const surClic = () => {
    // Le clic qui capture la souris ne déclenche pas d'action
    if (verrouille && !fige && performance.now() - tVerrou > 300) agir()
  }
  const surVerrou = () => {
    verrouille = document.pointerLockElement === rendu.domElement
    tVerrou = performance.now()
    if (!verrouille) touches.clear()
    onVerrou?.(verrouille)
  }

  /* ------------------------------------------------------- Visée --- */
  const rayon = new THREE.Raycaster()
  rayon.far = PORTEE + 0.5
  const centreEcran = new THREE.Vector2(0, 0)
  let cible = null
  const viser = () => {
    rayon.setFromCamera(centreEcran, camera)
    const hit = rayon.intersectObjects(zones, false)[0]
    let trouve = null
    if (hit && hit.object !== cloisons && hit.distance < PORTEE) trouve = interactifs.find((it) => it.zone === hit.object) ?? null
    if (trouve !== cible) {
      cible = trouve
      onCible?.(cible ? { type: cible.type, id: cible.id, titre: cible.titre, sous: cible.sous, disponible: cible.disponible, ouverte: cible.ouverte } : null)
    }
  }
  function agir() {
    if (!cible || fige) return
    onAction?.({ type: cible.type, id: cible.id, disponible: cible.disponible, ouverte: cible.ouverte })
  }

  /* ------------------------------------------------------- Mini-carte --- */
  const ctxCarte = carte?.getContext('2d')
  const TC = 168
  if (carte) {
    const r = Math.min(window.devicePixelRatio, 2)
    carte.width = TC * r
    carte.height = TC * r
    ctxCarte.scale(r, r)
  }
  const echelle = (TC - 12) / (N * C)
  const versCarte = (x, z) => [6 + (x + demi) * echelle, 6 + (z + demi) * echelle]
  const dessinerCarte = () => {
    if (!ctxCarte) return
    const c = ctxCarte
    c.clearRect(0, 0, TC, TC)
    c.fillStyle = 'rgba(12,12,14,0.72)'
    c.fillRect(0, 0, TC, TC)
    c.strokeStyle = 'rgba(214,190,140,0.75)'
    c.lineWidth = 1.6
    c.beginPath()
    for (const s of segs) {
      const h = s.l / 2 - EP / 2
      const [a, b] = s.sens === 'x' ? [versCarte(s.x - h, s.z), versCarte(s.x + h, s.z)] : [versCarte(s.x, s.z - h), versCarte(s.x, s.z + h)]
      c.moveTo(...a)
      c.lineTo(...b)
    }
    c.stroke()
    for (const it of interactifs) {
      if (it.type === 'relique') continue
      const [x, y] = versCarte(it.pos.x, it.pos.z)
      c.fillStyle = it.type === 'fin' ? (it.ouverte ? '#7affa6' : '#ff5a4a') : it.type === 'sortie' ? '#9fd3ff' : it.type === 'agent' ? '#ffffff' : it.type === 'tableau' ? 'rgba(220,210,190,0.55)' : it.gagne ? '#7affa6' : it.disponible === false ? '#8a8378' : '#e6c77e'
      c.beginPath()
      c.arc(x, y, it.type === 'quete' ? 3.6 : it.type === 'agent' ? 3.2 : 2, 0, Math.PI * 2)
      c.fill()
    }
    const [px, py] = versCarte(joueur.x, joueur.z)
    c.save()
    c.translate(px, py)
    c.rotate(-joueur.lacet)
    c.fillStyle = '#ff6b5a'
    c.beginPath()
    c.moveTo(0, -6)
    c.lineTo(4.2, 4.5)
    c.lineTo(0, 2.4)
    c.lineTo(-4.2, 4.5)
    c.closePath()
    c.fill()
    c.restore()
  }

  /* ------------------------------------------------------- Boucle --- */
  const horloge = new THREE.Clock()
  const pos = new THREE.Vector3()
  let tCarte = 0
  let tPool = 0
  const avance = new THREE.Vector2()

  function boucle() {
    const dt = Math.min(horloge.getDelta(), 1 / 20)
    const t = horloge.elapsedTime
    if (fige) return

    // Déplacement (ZQSD / WASD par position physique, flèches, boutons tactiles)
    const k = (c) => touches.has(c)
    let av = (k('KeyW') || k('ArrowUp') ? 1 : 0) - (k('KeyS') || k('ArrowDown') ? 1 : 0) + tactile
    let la = (k('KeyD') ? 1 : 0) - (k('KeyA') ? 1 : 0)
    if (!verrouille) {
      // Sans souris capturée, les flèches gauche/droite font tourner la tête
      joueur.lacet += ((k('ArrowLeft') ? 1 : 0) - (k('ArrowRight') ? 1 : 0)) * dt * 2.1
    } else la += (k('ArrowRight') ? 1 : 0) - (k('ArrowLeft') ? 1 : 0)
    av = THREE.MathUtils.clamp(av, -1, 1)
    la = THREE.MathUtils.clamp(la, -1, 1)
    avance.set(la, av)
    if (avance.lengthSq() > 1) avance.normalize()
    const vitesse = k('ShiftLeft') || k('ShiftRight') ? 4.4 : 2.5
    const sin = Math.sin(joueur.lacet)
    const cos = Math.cos(joueur.lacet)
    const vxCible = (-sin * avance.y + cos * avance.x) * vitesse
    const vzCible = (-cos * avance.y - sin * avance.x) * vitesse
    const amorti = 1 - Math.exp(-dt * 10)
    joueur.vx += (vxCible - joueur.vx) * amorti
    joueur.vz += (vzCible - joueur.vz) * amorti
    const nx = joueur.x + joueur.vx * dt
    if (libre(nx, joueur.z)) joueur.x = nx
    else joueur.vx = 0
    const nz = joueur.z + joueur.vz * dt
    if (libre(joueur.x, nz)) joueur.z = nz
    else joueur.vz = 0
    const v = Math.hypot(joueur.vx, joueur.vz)
    joueur.pas += v * dt * 2.4
    const balancement = Math.min(1, v / 2.5)

    camera.position.set(joueur.x, OEIL + Math.sin(joueur.pas * 2) * 0.022 * balancement, joueur.z)
    camera.rotation.set(joueur.tangage, joueur.lacet, Math.sin(joueur.pas) * 0.004 * balancement)
    camera.updateMatrixWorld()
    lumVisiteur.position.set(joueur.x, 2.7, joueur.z)

    // Guide : regard vers le visiteur
    agent.groupe.getWorldPosition(pos)
    const angle = Math.atan2(joueur.x - pos.x, joueur.z - pos.z) - lacetRotonde
    const local = Math.atan2(Math.sin(angle), Math.cos(angle))
    agent.animer(t, Math.abs(local) < 1.7 ? local : 0)

    // Reliques qui tournent lentement, œuvres vivantes qui « respirent »
    for (const r of reliques) {
      r.pivot.rotation.y = t * 0.45
      r.objet.userData.animer?.(t)
    }
    for (const it of interactifs) {
      if (it.type !== 'quete') continue
      const l = it.groupe.userData.lisere
      const proche = it === cible ? 1 : 0
      l.material.opacity += ((it.disponible ? 0.05 + 0.035 * Math.sin(t * 2 + it.pos.x) + proche * 0.07 : 0) - l.material.opacity) * 0.08
    }

    tPool -= dt
    if (tPool <= 0) {
      majPool()
      tPool = 0.1
    }
    viser()
    tCarte -= dt
    if (tCarte <= 0) {
      dessinerCarte()
      tCarte = 1 / 12
    }

    if (objectif) objectif.uniforms.temps.value = t % 100
    if (composeur) composeur.render()
    else rendu.render(scene, camera)
  }
  majPool()
  rendu.setAnimationLoop(boucle)

  const surTaille = () => {
    camera.aspect = largeur() / hauteur()
    camera.updateProjectionMatrix()
    rendu.setSize(largeur(), hauteur())
    composeur?.setSize(largeur(), hauteur())
  }

  window.addEventListener('keydown', surTouche)
  window.addEventListener('keyup', surRelache)
  window.addEventListener('blur', surFlou)
  window.addEventListener('resize', surTaille)
  window.addEventListener('pointermove', surSouris)
  window.addEventListener('pointerup', surLacher)
  rendu.domElement.addEventListener('pointerdown', surAppui)
  rendu.domElement.addEventListener('click', surClic)
  document.addEventListener('pointerlockchange', surVerrou)

  return {
    /** Fige la scène (fenêtre ouverte par-dessus) ou la relance. */
    figer(oui) {
      fige = oui
      touches.clear()
      tactile = 0
      if (oui && document.pointerLockElement) document.exitPointerLock()
      if (!oui) horloge.getDelta()
    },
    verrouiller() {
      if (!fige) capturer()
    },
    /** Boutons tactiles : 1 = avancer, -1 = reculer, 0 = arrêt. */
    avancer(v) {
      tactile = v
    },
    tourner(v) {
      joueur.lacet -= v
    },
    agir,
    /** Place le visiteur (outil de test). */
    placer({ x = joueur.x, z = joueur.z, lacet = joueur.lacet, tangage = 0 }) {
      Object.assign(joueur, { x, z, lacet, tangage, vx: 0, vz: 0 })
    },
    /** Liste des points d'intérêt (outil de test). */
    pointsInteret: () => interactifs.map((it) => ({ type: it.type, id: it.id, x: it.pos.x, z: it.pos.z })),
    position: () => ({ x: joueur.x, z: joueur.z, lacet: joueur.lacet }),
    detruire() {
      rendu.setAnimationLoop(null)
      window.removeEventListener('keydown', surTouche)
      window.removeEventListener('keyup', surRelache)
      window.removeEventListener('blur', surFlou)
      window.removeEventListener('resize', surTaille)
      window.removeEventListener('pointermove', surSouris)
      window.removeEventListener('pointerup', surLacher)
      document.removeEventListener('pointerlockchange', surVerrou)
      if (document.pointerLockElement) document.exitPointerLock()
      liberer(agent.groupe)
      liberer(table)
      for (const r of reliques) liberer(r.objet)
      for (const o of aJeter) o?.dispose?.()
      cloisons.dispose()
      plinthes.dispose()
      couvres.dispose()
      dalles.dispose()
      for (const p of pool) p.s.dispose()
      spotTable.dispose()
      composeur?.dispose()
      scene.environment?.dispose()
      rendu.dispose()
      rendu.domElement.remove()
    },
  }
}
