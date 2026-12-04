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
import { textureTableau, textureCartel } from './textures.js'
import { construireEntree } from './entree.js'
import { construireSalle } from './salle.js'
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
  rendu.toneMappingExposure = 0.95
  rendu.shadowMap.enabled = true
  rendu.shadowMap.type = THREE.PCFSoftShadowMap
  conteneur.appendChild(rendu.domElement)

  const scene = new THREE.Scene()
  scene.background = ciel()
  scene.fog = new THREE.Fog(0xe9e4da, 30, 70)
  // Environnement pour les reflets (vernis, laiton, verre)
  const pmrem = new THREE.PMREMGenerator(rendu)
  const envScene = new RoomEnvironment()
  scene.environment = pmrem.fromScene(envScene, 0.04).texture
  scene.environmentIntensity = 0.3
  envScene.dispose()
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(1, conteneur.clientWidth / conteneur.clientHeight, 0.05, 200)
  camera.fov = champ(camera.aspect)
  camera.updateProjectionMatrix()
  const pos = new THREE.Vector3(...VUES.dehors.pos)
  const cible = new THREE.Vector3(...VUES.dehors.cible)
  camera.position.copy(pos)

  /* Post-traitement : occlusion ambiante (contacts sombres dans les recoins) + léger halo des lumières.
     Désactivé sur les petits écrans pour garder 60 images/s. */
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
    composeur.addPass(new UnrealBloomPass(new THREE.Vector2(conteneur.clientWidth, conteneur.clientHeight), 0.35, 0.4, 2.5)) // seuil élevé : seules les flammes brillent
    composeur.addPass(new OutputPass())
    objectif = new ShaderPass(OBJECTIF)
    composeur.addPass(objectif)
  }

  const aJeter = [] // géométries / matériaux / textures à libérer
  const garder = (o) => (aJeter.push(o), o)

  /* -------------------------------------------------------- Matériaux --- */
  const mCadre = garder(new THREE.MeshStandardMaterial({ color: 0x2b2420, roughness: 0.5 }))

  /* ------------------------------------------- Entrée (façade + porte) --- */
  const fZ = 0.4 // épaisseur du mur de façade
  const entree = construireEntree(scene, garder, { PORTE_L, PORTE_H, fZ })
  const portes = entree.portes

  // Soleil de fin de journée, rasant depuis la gauche : ombres longues des colonnes et des jambages
  const soleil = new THREE.DirectionalLight(0xffd9a8, 4.2)
  soleil.position.set(-18, 9, 9)
  soleil.target.position.set(0, 2, 0)
  soleil.castShadow = true
  soleil.shadow.mapSize.set(2048, 2048)
  soleil.shadow.bias = -0.0002
  soleil.shadow.normalBias = 0.03
  Object.assign(soleil.shadow.camera, { left: -9, right: 9, top: 10, bottom: -3, near: 1, far: 50 })
  scene.add(soleil, soleil.target)

  /* ------------------------------------------------- Salle étage 1 --- */
  construireSalle(scene, garder, { L, P, H, PORTE_L, PORTE_H, etage })

  // Éclairage intérieur : ciel diffus + lumière tombant de la verrière
  // Lumière diffuse : faible dehors (ombres marquées), forte une fois dans la salle
  const diffuse = new THREE.HemisphereLight(0xfffaf2, 0xe2d6c4, 0.5)
  scene.add(diffuse)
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
    if (objectif) objectif.uniforms.temps.value = t % 100
    if (composeur) composeur.render()
    else rendu.render(scene, camera)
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
    composeur?.setSize(conteneur.clientWidth, conteneur.clientHeight)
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
      // Béquilles, déverrouillage, entrebâillement puis grand battant ; la caméra s'élance
      // pendant que les vantaux finissent leur course.
      const tl = entree.ouvrir()
      tl.to(pos, { z: pos.z - 0.45, y: pos.y + 0.03, duration: 1.4, ease: 'sine.inOut' }, 0.35) // on s'approche
      tl.call(
        () => {
          changerPhase('elan')
          gsap.to(diffuse, { intensity: 1.9, duration: 1.2, ease: 'power1.inOut' })
          // La lumière « du seuil » ne sert qu'à l'ouverture : on l'éteint une fois entré
          gsap.to(entree.lumieres, { intensity: 0, duration: 1.4, delay: 0.6, ease: 'power1.inOut' })
          animerCamera('centre', 1.25, 'power2.in', () => {
            changerPhase('salle')
            montrerFleches('centre')
          })
        },
        null,
        1.95,
      )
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
      composeur?.dispose()
      scene.environment?.dispose()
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
