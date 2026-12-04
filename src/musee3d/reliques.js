/**
 * Reliques modélisées par le code (aucun fichier 3D) : chaque fonction renvoie un groupe
 * d'environ 30 cm, centré sur l'origine, prêt pour une vitrine ou pour l'inspecteur.
 * Matériaux physiques (PBR) : plastique, métal brossé, verre, céramique.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const plastique = (color, roughness = 0.45) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.3, clearcoatRoughness: 0.4 })
const metal = (color, roughness = 0.3) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness })

function etiquette(texte, l, h, fond = '#e9e4d6', encre = '#2a2622') {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = Math.round((512 * h) / l)
  const x = c.getContext('2d')
  x.fillStyle = fond
  x.fillRect(0, 0, c.width, c.height)
  x.fillStyle = encre
  x.font = `bold ${Math.round(c.height * 0.2)}px "Inter", sans-serif`
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  texte.split('\n').forEach((t, i, tout) => x.fillText(t, c.width / 2, c.height / 2 + (i - (tout.length - 1) / 2) * c.height * 0.26))
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

const MODELES = {
  cartouche() {
    const g = new THREE.Group()
    const coque = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.15, 0.03, 4, 0.01), plastique(0x8d8d92, 0.55))
    g.add(coque)
    // Rainures de préhension
    for (let i = 0; i < 6; i++) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.004, 0.034), plastique(0x6f6f75, 0.6))
      r.position.y = -0.045 - i * 0.006
      g.add(r)
    }
    const sticker = new THREE.Mesh(
      new THREE.PlaneGeometry(0.15, 0.08),
      new THREE.MeshStandardMaterial({ map: etiquette('SOUFFLER ICI\n(100 % pas officiel)', 0.15, 0.08, '#f2c84b', '#4a2410'), roughness: 0.6 }),
    )
    sticker.position.set(0, 0.025, 0.0155)
    g.add(sticker)
    // Connecteur doré
    const contacts = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.018, 0.012), metal(0xd4a640, 0.25))
    contacts.position.y = -0.083
    g.add(contacts)
    g.rotation.x = -0.15
    return g
  },

  sabre() {
    const g = new THREE.Group()
    const poignee = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.017, 0.16, 24), metal(0xb8bcc2, 0.25))
    g.add(poignee)
    for (let i = 0; i < 5; i++) {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.0185, 0.0185, 0.01, 24), new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.8 }))
      grip.position.y = -0.05 + i * 0.018
      g.add(grip)
    }
    const bouton = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.01), plastique(0xc9372c))
    bouton.position.set(0, 0.04, 0.017)
    g.add(bouton)
    const emetteur = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.017, 0.03, 24), metal(0x8a8f96, 0.2))
    emetteur.position.y = 0.095
    g.add(emetteur)
    // Lame : cœur blanc + gaine colorée émissive (le halo vient du bloom)
    const lame = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.36, 6, 16), new THREE.MeshBasicMaterial({ color: 0xf4fff8 }))
    lame.position.y = 0.3
    g.add(lame)
    const gaine = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.016, 0.36, 6, 16),
      new THREE.MeshBasicMaterial({ color: 0x46ff8a, transparent: true, opacity: 0.45, depthWrite: false }),
    )
    gaine.position.y = 0.3
    g.add(gaine)
    g.userData.lueur = 0x46ff8a
    g.rotation.z = 0.35
    g.scale.setScalar(0.6) // doit tenir dans la vitrine (56 cm), même en tournant
    g.position.y = -0.08
    return g
  },

  disquette() {
    const g = new THREE.Group()
    const corps = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.18, 0.008, 2, 0.004), plastique(0x1f2a44, 0.5))
    g.add(corps)
    const volet = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.01), metal(0xc5c9cf, 0.35))
    volet.position.set(0.01, 0.06, 0)
    g.add(volet)
    const fente = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.04, 0.011), new THREE.MeshStandardMaterial({ color: 0x0b0d12 }))
    fente.position.set(0.03, 0.06, 0)
    g.add(fente)
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.14, 0.09),
      new THREE.MeshStandardMaterial({ map: etiquette('rapport_FINAL\n_v2_vraiment.doc', 0.14, 0.09, '#f6f3ea', '#2747a8'), roughness: 0.7 }),
    )
    label.position.set(0, -0.035, 0.0045)
    g.add(label)
    g.rotation.set(-0.2, 0.3, 0)
    return g
  },

  anneau() {
    const g = new THREE.Group()
    const or = metal(0xe3b448, 0.18)
    const bague = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.013, 24, 64), or)
    g.add(bague)
    // La clé USB enfilée sur l'anneau
    const cle = new THREE.Group()
    const corps = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.1, 0.018, 3, 0.006), plastique(0x18181c, 0.35))
    cle.add(corps)
    const prise = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.045, 0.01), metal(0xd0d4da, 0.2))
    prise.position.y = -0.07
    cle.add(prise)
    for (const dx of [-0.007, 0.007]) {
      const trou = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, 0.011), new THREE.MeshStandardMaterial({ color: 0x111111 }))
      trou.position.set(dx, -0.065, 0)
      cle.add(trou)
    }
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.004, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3b2f }))
    led.position.set(0, 0.035, 0.01)
    cle.add(led)
    cle.position.y = -0.11
    g.add(cle)
    g.rotation.set(0.25, 0.4, 0)
    g.position.y = 0.04
    return g
  },

  de() {
    const g = new THREE.Group()
    const geo = new THREE.IcosahedronGeometry(0.09, 0).toNonIndexed()
    // Numérote chaque face sur une texture d'atlas (5 × 4)
    const c = document.createElement('canvas')
    c.width = 1280
    c.height = 1024
    const x = c.getContext('2d')
    x.fillStyle = '#7a1424'
    x.fillRect(0, 0, c.width, c.height)
    x.fillStyle = '#f3d38a'
    x.font = 'bold 110px Georgia, serif'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    for (let i = 0; i < 20; i++) x.fillText(String(i === 0 ? 1 : i + 1), (i % 5) * 256 + 128, Math.floor(i / 5) * 256 + 150)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    const uv = []
    for (let f = 0; f < 20; f++) {
      const u0 = (f % 5) / 5
      const v0 = 1 - (Math.floor(f / 5) + 1) / 4
      uv.push(u0 + 0.1, v0 + 0.04, u0 + 0.19, v0 + 0.21, u0 + 0.01, v0 + 0.21)
    }
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    geo.computeVertexNormals()
    const mat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, flatShading: true })
    g.add(new THREE.Mesh(geo, mat))
    g.rotation.set(0.4, 0.2, 0.1)
    return g
  },

  tasse() {
    const g = new THREE.Group()
    const ceramique = new THREE.MeshPhysicalMaterial({ color: 0xf2efe8, roughness: 0.18, clearcoat: 0.8 })
    const profil = [
      [0.0, -0.06],
      [0.045, -0.06],
      [0.05, -0.055],
      [0.052, 0.06],
      [0.046, 0.06],
      [0.044, -0.05],
      [0.0, -0.05],
    ].map(([r, y]) => new THREE.Vector2(r, y))
    g.add(new THREE.Mesh(new THREE.LatheGeometry(profil, 48), ceramique))
    const anse = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.007, 12, 32, Math.PI * 1.2), ceramique)
    anse.position.set(0.055, 0.005, 0)
    anse.rotation.z = -Math.PI * 0.6
    g.add(anse)
    const cafe = new THREE.Mesh(new THREE.CircleGeometry(0.045, 32), new THREE.MeshPhysicalMaterial({ color: 0x2a160a, roughness: 0.05, clearcoat: 1 }))
    cafe.rotation.x = -Math.PI / 2
    cafe.position.y = 0.045
    g.add(cafe)
    const numero = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0525, 0.0525, 0.04, 48, 1, true, -0.6, 1.2),
      new THREE.MeshStandardMaterial({ map: etiquette('N° 14', 0.06, 0.04, '#f2efe8', '#3643ba'), roughness: 0.3 }),
    )
    numero.position.y = 0.01
    g.add(numero)
    // Vapeur : rubans translucides qui ondulent (animés via userData.animer)
    const vapeurs = []
    for (let i = 0; i < 3; i++) {
      const v = new THREE.Mesh(
        new THREE.PlaneGeometry(0.02, 0.12, 1, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }),
      )
      v.position.set((i - 1) * 0.018, 0.12, 0)
      g.add(v)
      vapeurs.push(v)
    }
    g.userData.animer = (t) => {
      vapeurs.forEach((v, i) => {
        v.position.y = 0.11 + ((t * 0.05 + i * 0.04) % 0.06)
        v.rotation.y = t * 0.7 + i
        v.material.opacity = 0.12 + Math.sin(t * 1.5 + i) * 0.06
      })
    }
    return g
  },
}

export const ID_RELIQUES = Object.keys(MODELES)

export function construireRelique(id) {
  return (MODELES[id] ?? MODELES.cartouche)()
}

/** Libère géométries, matériaux et textures d'un objet. */
export function liberer(objet) {
  objet.traverse((o) => {
    o.geometry?.dispose()
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
    for (const m of mats) {
      m.map?.dispose()
      m.dispose()
    }
  })
}
