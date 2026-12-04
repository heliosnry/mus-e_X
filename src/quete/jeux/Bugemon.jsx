import { useEffect, useRef } from 'react'
import { useTouches, useBoucle, lireAppuis, preparerCanvas, hasard } from '../outils.js'
import Commandes from '../Commandes.jsx'

/*
 * « Bugémon : attrapez-les tous (les bugs) » — parodie assumée des jeux de
 * monstres de poche. Le dresseur lance des Clés-USB-Ball au bon moment pour
 * capturer six bugs sauvages avant qu'ils ne partent en production.
 */

const L = 800
const H = 440
const ESSAIS = 2

const BUGS = [
  { nom: 'Segfaultin', type: 'Mémoire', couleur: '#ff6b6b', forme: 'eclair', cri: 'SEG… SEG… FAULT !' },
  { nom: 'Nullpointeur', type: 'Vide', couleur: '#9b8cff', forme: 'fantome', cri: 'Null… null…' },
  { nom: 'Boucl’infinix', type: 'Éternel', couleur: '#4cc9f0', forme: 'boucle', cri: 'Encore… encore… encore…' },
  { nom: 'Pointvirgulos', type: 'Syntaxe', couleur: '#ffd166', forme: 'virgule', cri: 'Il manque un ; quelque part !' },
  { nom: 'Fuitamémoire', type: 'Poison', couleur: '#6fd08c', forme: 'goutte', cri: 'Glou… 2 Go… glou… 4 Go…' },
  { nom: 'Ça-marche-chez-moi', type: 'Légendaire', couleur: '#ff9f1c', forme: 'etoile', cri: 'Chez moi ça marche !' },
]

function nouvelEtat() {
  return {
    alea: hasard(42),
    index: 0,
    essai: 0,
    captures: [],
    phase: 'apparition', // apparition · vise · lancer · resultat · fini
    minuteur: 1.4,
    anneau: 0,
    lancer: null,
    message: `Un ${BUGS[0].nom} sauvage apparaît !`,
    precision: null,
    fin: null,
    temps: 0,
  }
}

/** Taille de l'anneau de capture (1 = grand, 0,15 = minuscule). */
function tailleAnneau(phaseAnneau, index) {
  const vitesse = 1.6 + index * 0.35
  return 0.15 + (Math.cos(phaseAnneau * vitesse) * 0.5 + 0.5) * 0.85
}

export default function Bugemon({ onFin }) {
  const canvas = useRef(null)
  const ctx = useRef(null)
  const etat = useRef(null)
  const touches = useTouches()
  const termine = useRef(false)

  useEffect(() => {
    etat.current = nouvelEtat()
    ctx.current = preparerCanvas(canvas.current, L, H)
  }, [])

  useBoucle((dt, t) => {
    const s = etat.current
    if (!s || !ctx.current) return
    mettreAJour(s, dt, touches)
    dessiner(ctx.current, s, t)
    if (s.fin && s.fin.delai <= 0 && !termine.current) {
      termine.current = true
      const nb = s.captures.length
      onFin({
        victoire: s.fin.victoire,
        score: s.captures.reduce((total, c) => total + c.points, 0),
        details: [
          ['Bugs capturés', `${nb} / ${BUGS.length}`],
          ['Partis en production', String(BUGS.length - nb)],
          ['Bugédex', s.captures.map((c) => c.nom).join(', ') || '—'],
        ],
        valeurs: { n: nb, total: BUGS.length },
      })
    }
  })

  return (
    <div className="jeu jeu--bugemon">
      <canvas ref={canvas} className="jeu__canvas" style={{ aspectRatio: `${L} / ${H}`, '--ratio': L / H }} role="img" aria-label="Bugémon : capture de bugs" />
      <Commandes touches={touches} boutons={[{ code: 'Space', label: 'Lancer la Clé-USB-Ball', large: true }]} />
    </div>
  )
}

function mettreAJour(s, dt, touches) {
  const appuis = lireAppuis(touches)
  s.temps += dt
  if (s.fin) {
    s.fin.delai -= dt
    return
  }
  const bug = BUGS[s.index]
  s.minuteur -= dt

  if (s.phase === 'apparition' && s.minuteur <= 0) {
    s.phase = 'vise'
    s.anneau = 0
    s.message = 'Appuie sur Espace quand l’anneau est le plus petit !'
  } else if (s.phase === 'vise') {
    s.anneau += dt
    if (appuis.has('Space') || appuis.has('Enter')) {
      const taille = tailleAnneau(s.anneau, s.index)
      s.precision = taille
      s.phase = 'lancer'
      s.lancer = { t: 0, taille }
      s.minuteur = 0.7
    }
  } else if (s.phase === 'lancer' && s.minuteur <= 0) {
    const taille = s.lancer.taille
    // Plus l'anneau est petit, plus la capture est sûre ; la chance aide un peu au milieu.
    const chance = taille < 0.3 ? 1 : taille < 0.5 ? 0.6 : taille < 0.7 ? 0.2 : 0
    const capture = s.alea() < chance
    s.phase = 'resultat'
    s.minuteur = 1.6
    if (capture) {
      const points = taille < 0.3 ? 300 : taille < 0.5 ? 200 : 120
      s.captures.push({ nom: bug.nom, points })
      s.message = `${taille < 0.3 ? 'Lancer parfait ! ' : ''}${bug.nom} est capturé ! (+${points})`
      s.resultat = 'capture'
    } else {
      s.essai++
      if (s.essai >= ESSAIS) {
        s.message = `Oh non ! ${bug.nom} est parti en production…`
        s.resultat = 'fuite'
      } else {
        s.message = `Raté ! ${bug.nom} s’est échappé de la Clé-USB-Ball. Encore un essai.`
        s.resultat = 'rate'
      }
    }
  } else if (s.phase === 'resultat' && s.minuteur <= 0) {
    if (s.resultat === 'rate') {
      s.phase = 'vise'
      s.anneau = 0
      s.message = 'Appuie sur Espace quand l’anneau est le plus petit !'
      return
    }
    s.index++
    s.essai = 0
    if (s.index >= BUGS.length) {
      const victoire = s.captures.length >= 4
      s.fin = { victoire, delai: 1.2 }
      s.message = victoire ? 'Bugédex presque complet ! Le Professeur Platane est fier de toi.' : 'Trop de bugs en production… Le Professeur Platane soupire.'
      s.phase = 'fini'
      return
    }
    s.phase = 'apparition'
    s.minuteur = 1.4
    s.message = `${BUGS[s.index].type === 'Légendaire' ? 'Le légendaire ' : 'Un '}${BUGS[s.index].nom} sauvage apparaît !`
  }
}

/* ------------------------------ Rendu ------------------------------ */

function dessiner(c, s, t) {
  // Prairie de « hautes herbes » façon éditeur de code
  const ciel = c.createLinearGradient(0, 0, 0, H)
  ciel.addColorStop(0, '#bfe7ff')
  ciel.addColorStop(0.6, '#e8f8ff')
  ciel.addColorStop(0.6, '#7fd18b')
  ciel.addColorStop(1, '#4fae63')
  c.fillStyle = ciel
  c.fillRect(0, 0, L, H)
  c.fillStyle = 'rgb(255 255 255 / 0.85)'
  for (let i = 0; i < 4; i++) {
    const x = ((i * 230 + t * 12) % 1000) - 100
    c.beginPath()
    c.ellipse(x, 50 + (i % 2) * 30, 50, 15, 0, 0, Math.PI * 2)
    c.fill()
  }
  // Plateformes de combat (ovales)
  c.fillStyle = '#5bbf6a'
  c.beginPath()
  c.ellipse(560, 230, 130, 30, 0, 0, Math.PI * 2)
  c.fill()
  c.beginPath()
  c.ellipse(200, 380, 150, 34, 0, 0, Math.PI * 2)
  c.fill()
  // Hautes herbes en « lignes de code »
  for (let i = 0; i < 40; i++) {
    const x = (i * 53) % L
    const y = 290 + ((i * 37) % 140)
    c.fillStyle = i % 3 ? '#3e9a52' : '#2f7f43'
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + 5, y - 16 - Math.sin(t * 2 + i) * 3)
    c.lineTo(x + 10, y)
    c.fill()
  }

  const bug = BUGS[Math.min(s.index, BUGS.length - 1)]
  const visible = !(s.phase === 'resultat' && s.resultat !== 'rate') && s.phase !== 'fini' && !(s.phase === 'lancer' && s.minuteur < 0.25)
  const apparition = s.phase === 'apparition' ? Math.min(1, (1.4 - s.minuteur) / 0.6) : 1
  if (visible) creature(c, 560, 190 + Math.sin(t * 3) * 6, bug, t, apparition)

  // Anneau de capture
  if (s.phase === 'vise') {
    const taille = tailleAnneau(s.anneau, s.index)
    const couleur = taille < 0.3 ? '#2bb673' : taille < 0.5 ? '#ffd166' : '#ff6b6b'
    c.strokeStyle = couleur
    c.lineWidth = 5
    c.beginPath()
    c.arc(560, 190, 30 + taille * 110, 0, Math.PI * 2)
    c.stroke()
    c.strokeStyle = 'rgb(255 255 255 / 0.7)'
    c.lineWidth = 2
    c.beginPath()
    c.arc(560, 190, 30 + 0.3 * 110, 0, Math.PI * 2)
    c.setLineDash([6, 6])
    c.stroke()
    c.setLineDash([])
  }

  // Dresseur (vu de dos) et sa Clé-USB-Ball
  dresseur(c, 200, 300, s.phase === 'lancer' ? Math.min(1, s.lancer.t * 4) : 0)
  if (s.phase === 'lancer') {
    s.lancer.t += 1 / 60
    const k = Math.min(1, (0.7 - s.minuteur) / 0.45)
    const x = 220 + (560 - 220) * k
    const y = 280 - Math.sin(k * Math.PI) * 160 + (190 - 280) * k
    cleUsb(c, x, y, k * 12)
  }
  if (s.phase === 'resultat' && s.resultat === 'capture') {
    const secousse = Math.sin(t * 25) * Math.max(0, s.minuteur - 0.8) * 8
    cleUsb(c, 560 + secousse, 215, 0)
    c.fillStyle = '#ffd166'
    for (let i = 0; i < 6; i++) {
      const a = t * 2 + i
      c.beginPath()
      c.arc(560 + Math.cos(a) * 40, 200 + Math.sin(a) * 25, 3, 0, Math.PI * 2)
      c.fill()
    }
  }

  // Fiche du bug adverse
  boite(c, 40, 30, 300, 74)
  c.fillStyle = '#1a1a1a'
  c.font = '800 20px Inter, system-ui, sans-serif'
  c.textBaseline = 'middle'
  c.fillText(bug.nom, 58, 56)
  c.font = '600 13px Inter, system-ui, sans-serif'
  c.fillStyle = '#555'
  c.fillText(`Type ${bug.type} · Niv. ${4 + s.index * 7}`, 58, 82)
  // Bugédex
  boite(c, L - 270, 30, 230, 74)
  c.fillStyle = '#1a1a1a'
  c.font = '700 13px Inter, system-ui, sans-serif'
  c.fillText('Bugédex', L - 252, 52)
  for (let i = 0; i < BUGS.length; i++) {
    const pris = s.captures.some((p) => p.nom === BUGS[i].nom)
    c.fillStyle = pris ? BUGS[i].couleur : i < s.index ? '#d0d0d0' : '#ececec'
    c.beginPath()
    c.arc(L - 238 + i * 30, 82, 10, 0, Math.PI * 2)
    c.fill()
  }
  c.fillStyle = '#555'
  c.font = '600 12px Inter, system-ui, sans-serif'
  c.fillText(`Clés-USB-Ball : ${ESSAIS - s.essai}`, L - 172, 52)

  // Boîte de dialogue en bas
  boite(c, 380, 350, 400, 74)
  c.fillStyle = '#1a1a1a'
  c.font = '700 15px Inter, system-ui, sans-serif'
  texteSurDeuxLignes(c, s.message, 400, 374, 360)
  if (s.phase === 'apparition') {
    c.fillStyle = '#7a7a7a'
    c.font = 'italic 600 12px Inter, system-ui, sans-serif'
    c.fillText(`« ${bug.cri} »`, 560 - c.measureText(`« ${bug.cri} »`).width / 2, 120)
  }
}

function boite(c, x, y, l, h) {
  c.fillStyle = '#ffffff'
  c.strokeStyle = '#1a1a1a'
  c.lineWidth = 3
  c.beginPath()
  c.roundRect(x, y, l, h, 12)
  c.fill()
  c.stroke()
}

function texteSurDeuxLignes(c, texte, x, y, largeur) {
  const mots = texte.split(' ')
  let ligne = ''
  let ny = y
  for (const mot of mots) {
    const essai = ligne ? `${ligne} ${mot}` : mot
    if (c.measureText(essai).width > largeur && ligne) {
      c.fillText(ligne, x, ny)
      ligne = mot
      ny += 22
    } else ligne = essai
  }
  c.fillText(ligne, x, ny)
}

function dresseur(c, x, y, bras) {
  // Casquette à l'envers, sac à dos, vu de dos : aucun lien avec qui que ce soit
  c.fillStyle = '#2f5fd0'
  c.beginPath()
  c.roundRect(x - 30, y - 20, 60, 70, 18)
  c.fill()
  c.fillStyle = '#ffcf3a'
  c.beginPath()
  c.roundRect(x - 22, y - 8, 44, 46, 10)
  c.fill()
  c.fillStyle = '#3b2a1a'
  c.beginPath()
  c.arc(x, y - 44, 26, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#e63946'
  c.beginPath()
  c.ellipse(x, y - 58, 27, 14, 0, Math.PI, Math.PI * 2)
  c.fill()
  c.fillRect(x - 10, y - 60, 20, 6)
  c.fillStyle = '#ffffff'
  c.fillRect(x - 8, y - 66, 16, 6)
  c.strokeStyle = '#f1c9a5'
  c.lineWidth = 10
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(x + 26, y - 6)
  c.lineTo(x + 40 + bras * 10, y - 30 - bras * 30)
  c.stroke()
}

function cleUsb(c, x, y, angle) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.fillStyle = '#e63946'
  c.beginPath()
  c.roundRect(-14, -9, 22, 18, [9, 0, 0, 9])
  c.fill()
  c.fillStyle = '#ffffff'
  c.beginPath()
  c.roundRect(-14, 0, 22, 9, [0, 0, 0, 9])
  c.fill()
  c.fillStyle = '#c8c8c8'
  c.fillRect(8, -6, 10, 12)
  c.fillStyle = '#1a1a1a'
  c.fillRect(11, -3, 3, 2)
  c.fillRect(11, 1, 3, 2)
  c.restore()
}

function creature(c, x, y, bug, t, apparition) {
  c.save()
  c.translate(x, y)
  c.scale(apparition, apparition)
  c.globalAlpha = apparition
  c.fillStyle = bug.couleur
  c.strokeStyle = '#1a1a1a'
  c.lineWidth = 3
  c.beginPath()
  switch (bug.forme) {
    case 'eclair':
      c.moveTo(-10, -50)
      c.lineTo(30, -50)
      c.lineTo(5, -8)
      c.lineTo(32, -8)
      c.lineTo(-20, 50)
      c.lineTo(-5, 4)
      c.lineTo(-30, 4)
      c.closePath()
      break
    case 'fantome':
      c.moveTo(-36, 40)
      c.lineTo(-36, -10)
      c.arc(0, -10, 36, Math.PI, 0)
      c.lineTo(36, 40)
      for (let i = 0; i < 4; i++) c.lineTo(36 - (i + 0.5) * 18, 40 - (i % 2 ? 0 : 12) + Math.sin(t * 6 + i) * 3)
      c.closePath()
      break
    case 'boucle':
      c.ellipse(-18, 0, 26, 20, 0, 0, Math.PI * 2)
      c.moveTo(44, 0)
      c.ellipse(18, 0, 26, 20, 0, 0, Math.PI * 2)
      break
    case 'virgule':
      c.arc(0, -16, 30, 0, Math.PI * 2)
      c.moveTo(14, 8)
      c.quadraticCurveTo(10, 50, -18, 56)
      c.quadraticCurveTo(0, 36, -6, 12)
      break
    case 'goutte':
      c.moveTo(0, -52)
      c.bezierCurveTo(34, -10, 36, 40, 0, 40)
      c.bezierCurveTo(-36, 40, -34, -10, 0, -52)
      break
    default:
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 22 : 48
        const a = -Math.PI / 2 + (i * Math.PI) / 5 + Math.sin(t) * 0.05
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
      c.closePath()
  }
  c.fill()
  c.stroke()
  // Yeux (tous les bugs ont l'air content d'être là)
  const cligne = Math.floor(t * 3) % 9 === 0
  c.fillStyle = '#fff'
  c.beginPath()
  c.ellipse(-11, -10, 7, cligne ? 1 : 9, 0, 0, Math.PI * 2)
  c.ellipse(11, -10, 7, cligne ? 1 : 9, 0, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#1a1a1a'
  if (!cligne) {
    c.beginPath()
    c.arc(-9, -8, 3.5, 0, Math.PI * 2)
    c.arc(13, -8, 3.5, 0, Math.PI * 2)
    c.fill()
  }
  c.lineWidth = 2.5
  c.beginPath()
  c.arc(0, 6, 8, 0.15 * Math.PI, 0.85 * Math.PI)
  c.stroke()
  c.restore()
}
