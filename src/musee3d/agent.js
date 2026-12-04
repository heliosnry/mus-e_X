/**
 * « Agent 00-Info », le guide du labyrinthe : un espion en smoking, archétype des films de
 * casino. Personnage original, modélisé par le code (aucun acteur, nom ni logo repris) :
 * smoking bleu nuit à revers de satin, chemise blanche, nœud papillon, pochette, chaussures
 * vernies et un cocktail « secoué, pas remué ». Taille ≈ 1,84 m.
 *
 * construireAgent() → { groupe, animer(t, regard, allure, dt) } ; regard = angle (rad) vers le visiteur,
 * allure = 0 (immobile) à 1 (marche : jambes et bras gauche se balancent).
 * construireTable() → table de jeu ovale (tapis vert, jetons, cartes) du futur Salon des Hasards.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z)

/** Membre (capsule) tendu entre deux points, dans le repère du parent. */
function membre(a, b, r, mat) {
  const d = b.clone().sub(a)
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, d.length()), 8, 20), mat)
  m.position.copy(a).addScaledVector(d, 0.5)
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize())
  m.castShadow = true
  return m
}

function forme(points, z, mat) {
  const s = new THREE.Shape()
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat)
  m.position.z = z
  return m
}

export function construireAgent() {
  const groupe = new THREE.Group()
  groupe.name = 'agent'

  /* Matériaux */
  const smoking = new THREE.MeshPhysicalMaterial({ color: 0x14161d, roughness: 0.62, sheen: 0.6, sheenRoughness: 0.5, sheenColor: 0x3a4152 })
  const satin = new THREE.MeshPhysicalMaterial({ color: 0x0b0c10, roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.2, sheen: 0.4, sheenColor: 0x555a66 })
  const chemise = new THREE.MeshPhysicalMaterial({ color: 0xdcd9d2, roughness: 0.6, sheen: 0.5, sheenColor: 0xffffff })
  const peau = new THREE.MeshPhysicalMaterial({ color: 0xd7a587, roughness: 0.5, sheen: 0.35, sheenRoughness: 0.6, sheenColor: 0xff9a80, clearcoat: 0.08 })
  const cheveux = new THREE.MeshPhysicalMaterial({ color: 0x1f1610, roughness: 0.5, sheen: 0.35, sheenColor: 0x5a4532 })
  const vernis = new THREE.MeshPhysicalMaterial({ color: 0x08080a, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 })
  const blancOeil = new THREE.MeshPhysicalMaterial({ color: 0xf2eee8, roughness: 0.1, clearcoat: 1 })
  const iris = new THREE.MeshPhysicalMaterial({ color: 0x4d6b80, roughness: 0.1, clearcoat: 1 })
  const sourcil = new THREE.MeshStandardMaterial({ color: 0x33251a, roughness: 0.8 })
  const levres = new THREE.MeshPhysicalMaterial({ color: 0xb87562, roughness: 0.4 })

  /* Jambes et chaussures vernies, sur un pivot de hanche (pour la marche) */
  const jambes = []
  for (const s of [-1, 1]) {
    const hanche = new THREE.Group()
    hanche.position.set(0, 0.9, 0)
    groupe.add(hanche)
    jambes.push(hanche)
    hanche.add(membre(V(s * 0.095, -0.8, 0), V(s * 0.09, 0, 0), 0.075, smoking))
    // Galon de satin le long du pantalon (détail de smoking)
    hanche.add(membre(V(s * 0.168, -0.78, 0), V(s * 0.16, 0, 0), 0.006, satin))
    const chaussure = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.075, 0.28, 4, 0.03), vernis)
    chaussure.position.set(s * 0.1, 0.0375 - 0.9, 0.045)
    chaussure.castShadow = true
    hanche.add(chaussure)
  }

  /* Buste : veste cintrée (tour), qui respire */
  const buste = new THREE.Group()
  buste.position.y = 0.86
  groupe.add(buste)
  const profil = [
    [0.0, 0.0],
    [0.175, 0.0],
    [0.18, 0.1],
    [0.17, 0.2],
    [0.18, 0.32],
    [0.205, 0.46],
    [0.215, 0.55],
    [0.19, 0.6],
    [0.11, 0.645],
    [0.06, 0.655],
    [0.0, 0.655],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  const veste = new THREE.Mesh(new THREE.LatheGeometry(profil, 48), smoking)
  veste.scale.z = 0.64
  veste.castShadow = true
  buste.add(veste)
  // Plastron de chemise en V, revers de satin, boutons
  const avant = 0.139
  buste.add(forme([[-0.075, 0.62], [0.075, 0.62], [0.0, 0.27]], avant, chemise))
  buste.add(forme([[-0.075, 0.62], [-0.125, 0.55], [-0.02, 0.27], [0.0, 0.27]], avant + 0.002, satin))
  buste.add(forme([[0.075, 0.62], [0.125, 0.55], [0.02, 0.27], [0.0, 0.27]], avant + 0.002, satin))
  for (const y of [0.4, 0.48]) {
    const bouton = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), satin)
    bouton.position.set(0, y, avant + 0.004)
    buste.add(bouton)
  }
  const boutonVeste = new THREE.Mesh(new THREE.SphereGeometry(0.01, 12, 8), satin)
  boutonVeste.position.set(0, 0.26, 0.128)
  buste.add(boutonVeste)
  // Pochette blanche (côté cœur)
  const pochette = forme([[0.1, 0.5], [0.155, 0.5], [0.14, 0.53], [0.125, 0.515], [0.112, 0.535]], 0.137, chemise)
  buste.add(pochette)
  // Pan de veste sous la taille
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.178, 0.19, 0.12, 48, 1, true), smoking)
  pan.scale.z = 0.66
  pan.position.y = -0.05
  pan.castShadow = true
  buste.add(pan)
  // Épaules
  for (const s of [-1, 1]) {
    const epaule = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), smoking)
    epaule.scale.set(1.1, 0.75, 0.9)
    epaule.position.set(s * 0.19, 0.57, 0)
    epaule.castShadow = true
    buste.add(epaule)
  }
  // Col de chemise et nœud papillon
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.04, 32, 1, true), chemise)
  col.position.y = 0.66
  buste.add(col)
  const noeud = new THREE.Group()
  noeud.position.set(0, 0.628, 0.092)
  const centre = new THREE.Mesh(new RoundedBoxGeometry(0.024, 0.026, 0.02, 2, 0.006), satin)
  noeud.add(centre)
  for (const s of [-1, 1]) {
    const aile = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.062, 4), satin)
    aile.rotation.z = (s * Math.PI) / 2
    aile.rotation.y = Math.PI / 4
    aile.scale.set(1, 1, 0.5)
    aile.position.x = s * 0.037
    noeud.add(aile)
  }
  buste.add(noeud)

  /* Tête (pivot sur le cou, tourne vers le visiteur) */
  const cou = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.12, 24), peau)
  cou.position.y = 0.7
  buste.add(cou)
  const tete = new THREE.Group()
  tete.position.y = 0.74
  buste.add(tete)
  const crane = new THREE.Mesh(new THREE.SphereGeometry(0.098, 48, 32), peau)
  crane.scale.set(1, 1.16, 1.08)
  crane.position.y = 0.11
  crane.castShadow = true
  tete.add(crane)
  const machoire = new THREE.Mesh(new THREE.SphereGeometry(0.082, 40, 24), peau)
  machoire.scale.set(0.98, 0.82, 1)
  machoire.position.set(0, 0.05, 0.014)
  tete.add(machoire)
  const menton = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 12), peau)
  menton.scale.set(1.2, 0.8, 0.9)
  menton.position.set(0, 0.012, 0.072)
  tete.add(menton)
  const nez = new THREE.Mesh(new THREE.SphereGeometry(0.016, 20, 12), peau)
  nez.scale.set(0.9, 1.9, 1.2)
  nez.position.set(0, 0.098, 0.105)
  tete.add(nez)
  for (const s of [-1, 1]) {
    const oeil = new THREE.Mesh(new THREE.SphereGeometry(0.012, 20, 12), blancOeil)
    oeil.position.set(s * 0.034, 0.12, 0.088)
    tete.add(oeil)
    const pupille = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 16, 8), iris)
    pupille.position.set(s * 0.034, 0.12, 0.0985)
    tete.add(pupille)
    const paupiere = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), peau)
    paupiere.position.set(s * 0.034, 0.1215, 0.0875)
    paupiere.rotation.x = 0.5
    tete.add(paupiere)
    const sourcils = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.008, 0.012, 2, 0.003), sourcil)
    sourcils.position.set(s * 0.036, 0.142, 0.098)
    sourcils.rotation.z = -s * 0.12 // un sourcil légèrement relevé : l'air de tout savoir
    tete.add(sourcils)
    const oreille = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 12), peau)
    oreille.scale.set(0.38, 1, 0.7)
    oreille.position.set(s * 0.1, 0.105, -0.005)
    tete.add(oreille)
  }
  const bouche = new THREE.Mesh(new RoundedBoxGeometry(0.042, 0.008, 0.01, 2, 0.003), levres)
  bouche.position.set(0, 0.048, 0.093)
  bouche.rotation.z = 0.05 // demi-sourire en coin
  tete.add(bouche)
  // Cheveux courts, raie sur le côté, coiffés en arrière
  const coiffe = new THREE.Mesh(new THREE.SphereGeometry(0.103, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.47), cheveux)
  coiffe.scale.set(1.02, 1.16, 1.1)
  coiffe.position.set(0, 0.122, -0.012)
  coiffe.rotation.x = -0.34
  coiffe.castShadow = true
  tete.add(coiffe)
  for (const s of [-1, 1]) {
    const tempe = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 12), cheveux)
    tempe.scale.set(0.5, 0.9, 1.1)
    tempe.position.set(s * 0.088, 0.13, -0.025)
    tete.add(tempe)
  }

  /* Bras gauche : main dans la poche */
  const brasG = new THREE.Group()
  brasG.position.set(0.21, 0.56, 0)
  buste.add(brasG)
  brasG.add(membre(V(0, 0, 0), V(0.035, -0.28, -0.01), 0.052, smoking))
  brasG.add(membre(V(0.035, -0.28, -0.01), V(0.0, -0.5, 0.06), 0.046, smoking))

  /* Bras droit : tient le cocktail, en boit une gorgée de temps en temps */
  const brasD = new THREE.Group()
  brasD.position.set(-0.21, 0.56, 0)
  buste.add(brasD)
  brasD.add(membre(V(0, 0, 0), V(-0.03, -0.27, 0.04), 0.052, smoking))
  const coude = new THREE.Group()
  coude.position.set(-0.03, -0.27, 0.04)
  brasD.add(coude)
  coude.add(membre(V(0, 0, 0), V(0.05, 0.05, 0.24), 0.045, smoking))
  const poignet = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.025, 20), chemise)
  poignet.position.set(0.052, 0.052, 0.25)
  poignet.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.05, 0.05, 0.24).normalize())
  coude.add(poignet)
  const main = new THREE.Group()
  main.position.set(0.058, 0.058, 0.29)
  coude.add(main)
  const paume = new THREE.Mesh(new THREE.SphereGeometry(0.04, 24, 16), peau)
  paume.scale.set(0.75, 1, 1.05)
  main.add(paume)
  const pouce = membre(V(0.02, 0.01, 0.01), V(0.035, 0.04, 0.03), 0.011, peau)
  main.add(pouce)

  /* Le cocktail : verre à pied, alcool… de pomme, olive piquée */
  const verre = new THREE.Group()
  verre.position.set(0, 0.0, 0.0)
  main.add(verre)
  const cristal = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.03,
    metalness: 0,
    transparent: true,
    opacity: 0.22,
    specularIntensity: 1,
    envMapIntensity: 2.5,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const pVerre = [
    [0.0, -0.06],
    [0.032, -0.06],
    [0.032, -0.057],
    [0.004, -0.054],
    [0.003, 0.03],
    [0.058, 0.1],
    [0.06, 0.1],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  verre.add(new THREE.Mesh(new THREE.LatheGeometry(pVerre, 40), cristal))
  const liquide = new THREE.Mesh(
    new THREE.ConeGeometry(0.048, 0.056, 40, 1, false),
    new THREE.MeshPhysicalMaterial({ color: 0xe9e2a8, roughness: 0.05, transparent: true, opacity: 0.6, clearcoat: 1, depthWrite: false }),
  )
  liquide.rotation.x = Math.PI
  liquide.position.y = 0.06
  verre.add(liquide)
  const olive = new THREE.Mesh(new THREE.SphereGeometry(0.011, 16, 12), new THREE.MeshPhysicalMaterial({ color: 0x5b6b1e, roughness: 0.3, clearcoat: 0.6 }))
  olive.scale.set(1, 1.25, 1)
  olive.position.set(0.008, 0.055, 0)
  verre.add(olive)
  const pique = membre(V(0.008, 0.04, 0), V(0.03, 0.12, 0.01), 0.0015, new THREE.MeshStandardMaterial({ color: 0xc9a46a }))
  verre.add(pique)

  /* Animation : respiration, regard vers le visiteur, gorgée toutes les 9 s */
  let regardActuel = 0
  let pas = 0
  /** allure : 0 (immobile) à 1 (marche) ; dt pour faire avancer le cycle de pas. */
  const animer = (t, regard = 0, allure = 0, dt = 0) => {
    pas += dt * 7 * allure
    const balancier = Math.sin(pas) * 0.42 * allure
    jambes[0].rotation.x = balancier
    jambes[1].rotation.x = -balancier
    brasG.rotation.x = -balancier * 0.7
    groupe.position.y = Math.abs(Math.cos(pas)) * 0.025 * allure
    const souffle = Math.sin(t * 1.6)
    buste.scale.set(1 + souffle * 0.006, 1 + souffle * 0.004, 1 + souffle * 0.01)
    groupe.rotation.z = Math.sin(t * 0.45) * 0.008 // léger transfert d'appui
    regardActuel += (THREE.MathUtils.clamp(regard, -0.85, 0.85) - regardActuel) * 0.06
    // Gorgée : montée douce, pause, descente
    const cycle = t % 9
    const p = cycle < 1.2 ? 0 : cycle < 2.2 ? (cycle - 1.2) : cycle < 3 ? 1 : cycle < 4 ? 1 - (cycle - 3) : 0
    const gorgee = p * p * (3 - 2 * p)
    tete.rotation.y = regardActuel * (1 - gorgee * 0.6)
    tete.rotation.x = -gorgee * 0.12 + Math.sin(t * 0.7) * 0.015
    brasD.rotation.x = -gorgee * 0.55
    brasD.rotation.z = -gorgee * 0.25
    coude.rotation.x = -gorgee * 0.75
    coude.rotation.y = gorgee * 0.4
    verre.rotation.x = gorgee * 0.9
    verre.rotation.y = t * 0.6 // le cocktail tourne doucement dans le verre
  }
  animer(0)

  groupe.traverse((o) => {
    if (o.isMesh) o.receiveShadow = true
  })
  return { groupe, animer }
}

/** Table de jeu ovale : bois verni, tapis vert imprimé, jetons empilés et cartes. */
export function construireTable() {
  const g = new THREE.Group()
  g.name = 'table'
  const bois = new THREE.MeshPhysicalMaterial({ color: 0x4a2412, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15 })
  // Tapis : impression dorée « Salon des Hasards · bientôt »
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 1024
  const x = c.getContext('2d')
  x.fillStyle = '#0f5a3a'
  x.fillRect(0, 0, 1024, 1024)
  for (let i = 0; i < 20000; i++) {
    x.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`
    x.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2)
  }
  x.strokeStyle = '#d8b25a'
  x.lineWidth = 6
  x.beginPath()
  x.ellipse(512, 512, 400, 400, 0, 0, Math.PI * 2)
  x.stroke()
  x.lineWidth = 2
  x.beginPath()
  x.ellipse(512, 512, 380, 380, 0, 0, Math.PI * 2)
  x.stroke()
  x.fillStyle = '#d8b25a'
  x.font = '600 64px "Cormorant Garamond", Georgia, serif'
  x.textAlign = 'center'
  x.fillText('SALON DES HASARDS', 512, 470)
  x.font = 'italic 44px "Cormorant Garamond", Georgia, serif'
  x.fillText('ouverture prochaine · mises interdites', 512, 560)
  const feutre = new THREE.CanvasTexture(c)
  feutre.colorSpace = THREE.SRGBColorSpace
  feutre.anisotropy = 8
  const tapis = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 0.05, 64),
    [new THREE.MeshStandardMaterial({ color: 0x0c4a30, roughness: 0.95 }), new THREE.MeshPhysicalMaterial({ map: feutre, roughness: 0.95, sheen: 1, sheenColor: 0x2f8a5a, sheenRoughness: 0.8 }), new THREE.MeshStandardMaterial({ color: 0x0c4a30 })],
  )
  tapis.scale.set(1.15, 1, 0.7)
  tapis.position.y = 0.78
  tapis.receiveShadow = true
  g.add(tapis)
  const rebord = new THREE.Mesh(new THREE.TorusGeometry(1, 0.055, 16, 96), bois)
  rebord.rotation.x = Math.PI / 2
  rebord.scale.set(1.15, 0.7, 1)
  rebord.position.y = 0.8
  rebord.castShadow = true
  g.add(rebord)
  const pied = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.74, 32), bois)
  pied.position.y = 0.39
  pied.castShadow = true
  g.add(pied)
  const socle = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.05, 48), bois)
  socle.scale.z = 0.7
  socle.position.y = 0.025
  g.add(socle)

  // Jetons empilés (une seule géométrie instanciée, couleurs par jeton)
  const piles = [
    [-0.55, 0.12, 0xb3261e, 9],
    [-0.5, -0.08, 0x111111, 6],
    [0.5, 0.1, 0x3643ba, 7], // un clin d'œil cobalt
    [0.56, -0.1, 0x7affa6, 5], // et un menthe
    [0.0, -0.32, 0xf2efe8, 4],
  ]
  const total = piles.reduce((s, p) => s + p[3], 0)
  const jetons = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.007, 28),
    new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.5 }),
    total,
  )
  const m = new THREE.Matrix4()
  const col = new THREE.Color()
  let k = 0
  for (const [px, pz, couleur, n] of piles)
    for (let i = 0; i < n; i++) {
      m.makeTranslation(px + (Math.random() - 0.5) * 0.004, 0.81 + i * 0.0075, pz + (Math.random() - 0.5) * 0.004)
      jetons.setMatrixAt(k, m)
      jetons.setColorAt(k++, col.set(couleur))
    }
  jetons.castShadow = true
  g.add(jetons)

  // Cartes : deux mains face visible, un sabot
  const carte = (texte, rouge) => {
    const cc = document.createElement('canvas')
    cc.width = 128
    cc.height = 180
    const cx = cc.getContext('2d')
    cx.fillStyle = '#fbfaf5'
    cx.fillRect(0, 0, 128, 180)
    cx.fillStyle = rouge ? '#b3261e' : '#111'
    cx.font = 'bold 40px Georgia, serif'
    cx.fillText(texte, 12, 46)
    cx.font = 'bold 70px Georgia, serif'
    cx.textAlign = 'center'
    cx.fillText(rouge ? '♥' : '♠', 64, 130)
    const t = new THREE.CanvasTexture(cc)
    t.colorSpace = THREE.SRGBColorSpace
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })
  }
  ;[
    ['A', false, -0.12, 0.2, 0.2],
    ['K', true, -0.03, 0.22, -0.1],
    ['9', true, 0.12, 0.18, 0.15],
    ['Q', false, 0.21, 0.2, -0.2],
  ].forEach(([t, r, px, pz, rot]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.063, 0.088), carte(t, r))
    p.rotation.set(-Math.PI / 2, 0, rot)
    p.position.set(px, 0.807, pz)
    g.add(p)
  })
  const sabot = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.08, 0.2, 3, 0.01), new THREE.MeshPhysicalMaterial({ color: 0x1a1a1a, roughness: 0.2, clearcoat: 1 }))
  sabot.position.set(0.0, 0.845, -0.3)
  sabot.castShadow = true
  g.add(sabot)
  return g
}
