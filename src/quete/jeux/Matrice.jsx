import { useEffect, useRef, useState } from 'react'
import { useBoucle, preparerCanvas, hasard } from '../outils.js'

/*
 * « La Matrice (d'Excel) » — parodie assumée du film de hackers en manteau noir.
 * Néon, comptable, découvre que le monde est un tableur. Les Agents Lambda font
 * pleuvoir des mots : il faut les taper avant qu'ils ne touchent le bas de la feuille.
 */

const L = 800
const H = 440
const MOTS = [
  'cellule', 'formule', 'tableur', 'somme', 'pilule', 'cuillere', 'lapin', 'colonne', 'macro', 'pixel',
  'bug', 'cafe', 'pizza', 'serveur', 'cookie', 'tableau', 'onglet', 'clavier', 'souris', 'nuit',
  'debug', 'commit', 'merge', 'console', 'script', 'boucle', 'octet', 'reseau', 'agent', 'matrice',
  'manteau', 'lunettes', 'graphique', 'filtre', 'virgule', 'moyenne', 'excel', 'calcul', 'code', 'binaire',
]
const SIGNES = '01=$#!%ABCDEF+*/<>{}[];'
const MODES = {
  bleue: { nom: 'Pilule bleue', objectif: 15, vitesse: 34, intervalle: 2.1 },
  rouge: { nom: 'Pilule rouge', objectif: 22, vitesse: 48, intervalle: 1.5 },
}

function nouvelEtat(mode) {
  const alea = hasard(1999)
  return {
    alea,
    mode,
    mots: [],
    prochain: 0.6,
    tapes: 0,
    vies: 3,
    score: 0,
    combo: 0,
    pluie: Array.from({ length: 40 }, (_, i) => ({ x: i * 20 + 6, y: alea() * H, v: 60 + alea() * 120, signes: Array.from({ length: 14 }, () => SIGNES[Math.floor(alea() * SIGNES.length)]) })),
    erreurs: [],
    fin: null,
    message: null,
  }
}

export default function Matrice({ onFin }) {
  const [mode, setMode] = useState(null)
  if (!mode) {
    return (
      <div className="jeu jeu--matrice">
        <div className="matrice__choix">
          <p className="matrice__agent">Un homme en manteau noir (en polyester) te tend deux pilules :</p>
          <div className="matrice__pilules">
            <button type="button" className="matrice__pilule matrice__pilule--bleue" onClick={() => setMode('bleue')}>
              <strong>Pilule bleue</strong>
              <span>Tu te réveilles dans ton lit, 15 mots à taper, tout va bien.</span>
            </button>
            <button type="button" className="matrice__pilule matrice__pilule--rouge" onClick={() => setMode('rouge')}>
              <strong>Pilule rouge</strong>
              <span>Tu découvres jusqu’où va le tableur : 22 mots, et ça tombe plus vite.</span>
            </button>
          </div>
          <p className="matrice__note">Garanti sans effets secondaires (sauf une légère envie de faire des RECHERCHEV).</p>
        </div>
      </div>
    )
  }
  return <Partie mode={mode} onFin={onFin} />
}

function Partie({ mode, onFin }) {
  const canvas = useRef(null)
  const ctx = useRef(null)
  const etat = useRef(null)
  const champ = useRef(null)
  const termine = useRef(false)
  const [saisie, setSaisie] = useState('')
  const [prefixeValide, setPrefixeValide] = useState(true)
  const saisieRef = useRef('')

  useEffect(() => {
    etat.current = nouvelEtat(mode)
    ctx.current = preparerCanvas(canvas.current, L, H)
    champ.current?.focus()
  }, [mode])

  function taper(valeur) {
    const propre = valeur.toLowerCase().replace(/[^a-z]/g, '')
    const s = etat.current
    const trouve = s?.mots.find((m) => !m.detruit && m.texte === propre)
    if (trouve) {
      trouve.detruit = 0.5
      s.tapes++
      s.combo++
      s.score += trouve.texte.length * 10 * Math.min(4, 1 + Math.floor(s.combo / 4))
      saisieRef.current = ''
      setSaisie('')
      setPrefixeValide(true)
      return
    }
    saisieRef.current = propre
    setSaisie(propre)
    setPrefixeValide(!propre || Boolean(s?.mots.some((m) => !m.detruit && m.texte.startsWith(propre))))
  }

  useBoucle((dt, t) => {
    const s = etat.current
    if (!s || !ctx.current) return
    mettreAJour(s, dt, saisieRef.current)
    dessiner(ctx.current, s, t, saisieRef.current)
    if (s.fin && s.fin.delai <= 0 && !termine.current) {
      termine.current = true
      onFin({
        victoire: s.fin.victoire,
        score: s.score + (s.fin.victoire ? s.vies * 300 : 0),
        details: [
          ['Mode', MODES[s.mode].nom],
          ['Mots tapés', `${s.tapes} / ${MODES[s.mode].objectif}`],
          ['Cellules #REF!', String(3 - Math.max(0, s.vies))],
        ],
        valeurs: { n: s.tapes },
      })
    }
  })

  return (
    <div className="jeu jeu--matrice">
      <canvas ref={canvas} className="jeu__canvas" style={{ aspectRatio: `${L} / ${H}`, '--ratio': L / H }} role="img" aria-label="La Matrice d'Excel : jeu de frappe" onClick={() => champ.current?.focus()} />
      <label className={`matrice__saisie${prefixeValide ? '' : ' matrice__saisie--faux'}`}>
        <span>=TAPER(</span>
        <input
          ref={champ}
          value={saisie}
          onChange={(e) => taper(e.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck="false"
          aria-label="Tape les mots qui tombent"
        />
        <span>)</span>
      </label>
    </div>
  )
}

function mettreAJour(s, dt) {
  for (const colonne of s.pluie) {
    colonne.y += colonne.v * dt
    if (colonne.y - 14 * 16 > H) colonne.y = -20
  }
  if (s.message) {
    s.message.vie -= dt
    if (s.message.vie <= 0) s.message = null
  }
  s.mots = s.mots.filter((m) => !(m.detruit && (m.detruit -= dt) <= 0))
  if (s.fin) {
    s.fin.delai -= dt
    return
  }
  const regle = MODES[s.mode]
  s.prochain -= dt
  const enJeu = s.mots.filter((m) => !m.detruit).length
  if (s.prochain <= 0 && s.tapes + enJeu < regle.objectif) {
    const texte = MOTS[Math.floor(s.alea() * MOTS.length)]
    s.mots.push({ texte, x: 40 + s.alea() * (L - 200), y: -10, v: regle.vitesse * (0.85 + s.alea() * 0.4 + s.tapes * 0.02) })
    s.prochain = regle.intervalle * (0.8 + s.alea() * 0.4)
  }
  for (const m of s.mots) {
    if (m.detruit) continue
    m.y += m.v * dt
    if (m.y > H - 40) {
      m.detruit = 0.6
      m.tombe = true
      s.vies--
      s.combo = 0
      s.erreurs.push({ x: m.x, vie: 1.2 })
      s.message = { texte: '#REF! Un Agent Lambda a corrompu une cellule', vie: 1.6 }
      if (s.vies <= 0) {
        s.fin = { victoire: false, delai: 1.4 }
        s.message = { texte: 'ERREUR FATALE : le tableur a planté', vie: 3 }
      }
    }
  }
  s.erreurs = s.erreurs.filter((e) => (e.vie -= dt) > 0)
  if (!s.fin && s.tapes >= regle.objectif) {
    s.fin = { victoire: true, delai: 1.6 }
    s.message = { texte: 'Néon voit enfin le code. Il est en Comic Sans.', vie: 3 }
  }
}

function dessiner(c, s, t, saisie) {
  c.fillStyle = '#020a04'
  c.fillRect(0, 0, L, H)
  // Pluie de signes de tableur
  c.font = '600 14px "Courier New", ui-monospace, monospace'
  c.textBaseline = 'middle'
  for (const colonne of s.pluie) {
    colonne.signes.forEach((signe, i) => {
      const y = colonne.y - i * 16
      if (y < -10 || y > H + 10) return
      c.fillStyle = i === 0 ? '#d6ffe0' : `rgb(30 220 90 / ${Math.max(0.05, 0.55 - i * 0.04)})`
      c.fillText(signe, colonne.x, y)
    })
  }
  // Quadrillage de feuille de calcul
  c.strokeStyle = 'rgb(60 255 120 / 0.06)'
  c.lineWidth = 1
  for (let x = 0; x < L; x += 80) {
    c.beginPath()
    c.moveTo(x, 0)
    c.lineTo(x, H)
    c.stroke()
  }
  for (let y = 0; y < H; y += 24) {
    c.beginPath()
    c.moveTo(0, y)
    c.lineTo(L, y)
    c.stroke()
  }
  // Ligne fatale
  c.fillStyle = 'rgb(255 60 60 / 0.25)'
  c.fillRect(0, H - 40, L, 2)

  // Mots qui tombent
  c.font = '700 20px "Courier New", ui-monospace, monospace'
  for (const m of s.mots) {
    const largeur = c.measureText(m.texte).width
    c.globalAlpha = m.detruit ? Math.max(0, m.detruit * 2) : 1
    c.fillStyle = m.tombe ? 'rgb(255 60 60 / 0.2)' : 'rgb(0 0 0 / 0.75)'
    c.beginPath()
    c.roundRect(m.x - 8, m.y - 15, largeur + 16, 30, 6)
    c.fill()
    c.strokeStyle = m.tombe ? '#ff4d4d' : m.detruit ? '#d6ffe0' : '#1fdc5a'
    c.lineWidth = 1.5
    c.stroke()
    const prefixe = !m.detruit && saisie && m.texte.startsWith(saisie) ? saisie : ''
    c.fillStyle = '#d6ffe0'
    c.fillText(prefixe, m.x, m.y)
    c.fillStyle = m.tombe ? '#ff4d4d' : '#1fdc5a'
    c.fillText(m.texte.slice(prefixe.length), m.x + c.measureText(prefixe).width, m.y)
    c.globalAlpha = 1
  }
  for (const e of s.erreurs) {
    c.globalAlpha = Math.min(1, e.vie)
    c.fillStyle = '#ff4d4d'
    c.font = '800 22px "Courier New", ui-monospace, monospace'
    c.fillText('#REF!', e.x, H - 20)
    c.globalAlpha = 1
  }

  // Interface
  const regle = MODES[s.mode]
  c.font = '700 15px "Courier New", ui-monospace, monospace'
  c.fillStyle = '#1fdc5a'
  c.fillText(`A1: =NÉON(${s.tapes}/${regle.objectif})`, 16, 20)
  c.textAlign = 'center'
  c.fillText(`SCORE ${s.score}${s.combo >= 4 ? `  ×${Math.min(4, 1 + Math.floor(s.combo / 4))}` : ''}`, L / 2, 20)
  c.textAlign = 'right'
  c.fillText(`VIES ${'■'.repeat(Math.max(0, s.vies))}${'□'.repeat(3 - Math.max(0, s.vies))}`, L - 16, 20)
  c.textAlign = 'left'
  // Néon, minuscule, en bas à gauche : manteau, lunettes noires… et calculatrice
  neon(c, 40, H - 60, t)

  if (s.message) {
    c.globalAlpha = Math.min(1, s.message.vie * 2)
    c.font = '700 17px "Courier New", ui-monospace, monospace'
    const largeur = c.measureText(s.message.texte).width + 36
    c.fillStyle = 'rgb(0 0 0 / 0.85)'
    c.strokeStyle = '#1fdc5a'
    c.beginPath()
    c.roundRect(L / 2 - largeur / 2, H / 2 - 22, largeur, 44, 8)
    c.fill()
    c.stroke()
    c.fillStyle = '#d6ffe0'
    c.textAlign = 'center'
    c.fillText(s.message.texte, L / 2, H / 2)
    c.textAlign = 'left'
    c.globalAlpha = 1
  }
}

function neon(c, x, y, t) {
  c.save()
  c.translate(x, y)
  c.fillStyle = '#0b0b0b'
  c.strokeStyle = '#1fdc5a'
  c.lineWidth = 1.2
  c.beginPath()
  c.moveTo(-14, 34)
  c.lineTo(-10, 0)
  c.lineTo(10, 0)
  c.lineTo(16 + Math.sin(t * 3) * 2, 34)
  c.closePath()
  c.fill()
  c.stroke()
  c.fillStyle = '#e8c8a8'
  c.beginPath()
  c.arc(0, -9, 8, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#0b0b0b'
  c.fillRect(-7, -12, 6, 3)
  c.fillRect(1, -12, 6, 3)
  c.fillRect(-1, -11, 2, 1)
  c.fillStyle = '#d0d0d0'
  c.fillRect(10, 8, 9, 12)
  c.fillStyle = '#1fdc5a'
  c.fillRect(11, 9, 7, 3)
  c.restore()
}
