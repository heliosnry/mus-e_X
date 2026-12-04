/**
 * Inspecteur de relique : petite scène Three.js à part (fond de velours, éclairage de studio
 * à trois points), la relique tourne seule ; on la fait pivoter au glisser et on zoome à la
 * molette ou au pincement (OrbitControls).
 */
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { construireRelique, liberer } from './reliques.js'

export function creerInspecteur(conteneur, id) {
  const l = () => conteneur.clientWidth
  const h = () => conteneur.clientHeight
  const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  rendu.setSize(l(), h())
  rendu.outputColorSpace = THREE.SRGBColorSpace
  rendu.toneMapping = THREE.ACESFilmicToneMapping
  rendu.shadowMap.enabled = true
  conteneur.appendChild(rendu.domElement)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(rendu)
  const env = new RoomEnvironment()
  scene.environment = pmrem.fromScene(env, 0.04).texture
  scene.environmentIntensity = 0.6
  env.dispose()
  pmrem.dispose()

  const camera = new THREE.PerspectiveCamera(35, l() / h(), 0.01, 20)
  camera.position.set(0.22, 0.16, 0.95)

  // Éclairage de studio : clé chaude, contre-jour froid, débouchage doux
  const cle = new THREE.DirectionalLight(0xfff0dc, 2.4)
  cle.position.set(1, 1.4, 1.2)
  cle.castShadow = true
  cle.shadow.mapSize.set(1024, 1024)
  Object.assign(cle.shadow.camera, { left: -0.4, right: 0.4, top: 0.4, bottom: -0.4, near: 0.1, far: 5 })
  const contre = new THREE.DirectionalLight(0xbfd4ff, 1.6)
  contre.position.set(-1.2, 0.8, -1)
  scene.add(cle, contre, new THREE.HemisphereLight(0xffffff, 0x302820, 0.35))

  // Coussin de velours sous la relique
  const coussin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.24, 0.03, 64),
    new THREE.MeshPhysicalMaterial({ color: 0x5a1220, roughness: 0.9, sheen: 1, sheenColor: 0xc04a5a, sheenRoughness: 0.6 }),
  )
  coussin.position.y = -0.16
  coussin.receiveShadow = true
  scene.add(coussin)

  const relique = construireRelique(id)
  relique.traverse((o) => {
    if (o.isMesh) o.castShadow = true
  })
  const pivot = new THREE.Group()
  pivot.add(relique)
  scene.add(pivot)

  const controles = new OrbitControls(camera, rendu.domElement)
  controles.target.set(0, 0, 0)
  controles.enableDamping = true
  controles.enablePan = false
  controles.minDistance = 0.28
  controles.maxDistance = 1.6
  controles.autoRotate = true
  controles.autoRotateSpeed = 1.6
  controles.update()

  const horloge = new THREE.Clock()
  rendu.setAnimationLoop(() => {
    relique.userData.animer?.(horloge.getElapsedTime())
    controles.update()
    rendu.render(scene, camera)
  })
  // On arrête la rotation automatique dès que le visiteur prend la main
  const prendre = () => (controles.autoRotate = false)
  controles.addEventListener('start', prendre)

  const surTaille = () => {
    camera.aspect = l() / h()
    camera.updateProjectionMatrix()
    rendu.setSize(l(), h())
  }
  const observateur = new ResizeObserver(surTaille)
  observateur.observe(conteneur)

  return () => {
    rendu.setAnimationLoop(null)
    observateur.disconnect()
    controles.removeEventListener('start', prendre)
    controles.dispose()
    liberer(relique)
    liberer(coussin)
    scene.environment?.dispose()
    rendu.dispose()
    rendu.domElement.remove()
  }
}
