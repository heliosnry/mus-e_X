import { useCallback, useEffect, useRef, useState } from 'react'
import { hasard } from '../outils.js'

/*
 * « La Légende de Zelbo » — exploration au tour par tour, parodie assumée.
 * Lunk, apprenti héros à mi-temps, cherche la clé à molette runique puis le
 * Tri-Sélectif sacré ; chaque combat se joue au dé à vingt faces.
 */

const CARTE = [
  '###############',
  '#@..#.....#..p#',
  '#.S.#.##..#.#.#',
  '#......#.Q..#.#',
  '##.##..#.####.#',
  '#p.....#....S.#',
  '#.####.###.##.#',
  '#..S#......#..#',
  '#.#.#.##.#Q.#K#',
  '#.#...C#...#..#',
  '#########X#####',
]

const MONSTRES = {
  S: { nom: 'Gelée royale', pv: 5, ca: 8, attaque: 1, des: 4 },
  Q: { nom: 'Squelette en CDD', pv: 8, ca: 11, attaque: 3, des: 6 },
}
const PV_MAX = 14
const RAYON_VUE = 2.6

function lancer(alea, faces) {
  return 1 + Math.floor(alea() * faces)
}

function nouvellePartie() {
  const cases = []
  const monstres = []
  let depart = { x: 1, y: 1 }
  CARTE.forEach((ligne, y) => {
    cases.push(
      [...ligne].map((car, x) => {
        if (car === '@') {
          depart = { x, y }
          return '.'
        }
        if (MONSTRES[car]) {
          monstres.push({ id: `${x}-${y}`, type: car, x, y, pv: MONSTRES[car].pv })
          return '.'
        }
        return car
      }),
    )
  })
  const partie = {
    cases,
    monstres,
    heros: { ...depart, pv: PV_MAX, attaque: 3, cle: false, epee: false },
    vues: new Set(),
    tours: 0,
    vaincus: 0,
    journal: [{ id: 0, texte: 'Lunk ouvre le grimoire. HÉ ! ÉCOUTE ! … Non, rien. Juste une odeur de gelée.' }],
    de: null,
    fin: null,
  }
  eclairer(partie)
  return partie
}

function eclairer(p) {
  for (let y = 0; y < CARTE.length; y++) {
    for (let x = 0; x < CARTE[0].length; x++) {
      if (Math.hypot(x - p.heros.x, y - p.heros.y) <= RAYON_VUE) p.vues.add(`${x},${y}`)
    }
  }
}

function ecrire(p, texte, ton) {
  p.journal = [...p.journal.slice(-5), { id: p.journal.at(-1).id + 1, texte, ton }]
}

/** Fait jouer un tour au héros (déplacement ou attaque), puis aux monstres. */
function jouerTour(ancienne, dx, dy, alea) {
  if (ancienne.fin) return ancienne
  const p = { ...ancienne, heros: { ...ancienne.heros }, monstres: ancienne.monstres.map((m) => ({ ...m })), vues: new Set(ancienne.vues), cases: ancienne.cases.map((l) => [...l]) }
  const h = p.heros
  const nx = h.x + dx
  const ny = h.y + dy
  const cible = p.cases[ny]?.[nx]
  if (!cible || cible === '#') return ancienne

  const monstre = p.monstres.find((m) => m.x === nx && m.y === ny)
  p.tours++
  if (monstre) {
    const fiche = MONSTRES[monstre.type]
    const jet = lancer(alea, 20)
    const total = jet + h.attaque
    p.de = { jet, total, cle: p.tours, qui: 'heros' }
    if (jet !== 1 && (jet === 20 || total >= fiche.ca)) {
      const degats = (lancer(alea, 6) + 1 + (h.epee ? 2 : 0)) * (jet === 20 ? 2 : 1)
      monstre.pv -= degats
      ecrire(p, `${jet === 20 ? 'Coup critique ! ' : ''}d20 : ${jet} + ${h.attaque} = ${total} contre CA ${fiche.ca}. ${fiche.nom} perd ${degats} PV.`, 'bon')
      if (monstre.pv <= 0) {
        p.monstres = p.monstres.filter((m) => m !== monstre)
        p.vaincus++
        ecrire(p, `${fiche.nom} retourne dans l'encre du manuscrit. +1 rubis imaginaire.`, 'bon')
      }
    } else {
      ecrire(p, `d20 : ${jet} + ${h.attaque} = ${total} contre CA ${fiche.ca}. Raté !`, 'mauvais')
    }
  } else if (cible === 'X') {
    if (!h.cle) {
      ecrire(p, 'Le Tri-Sélectif est scellé. Il te faut la clé à molette runique.', 'mauvais')
      return { ...p, tours: p.tours - 1 }
    }
    h.x = nx
    h.y = ny
    ecrire(p, 'Les trois triangles s’illuminent. Le verre est trié, tu sors du grimoire !', 'bon')
    p.fin = { victoire: true }
    return p
  } else {
    h.x = nx
    h.y = ny
    if (cible === 'p') {
      const soin = Math.min(6, PV_MAX - h.pv)
      h.pv += soin
      p.cases[ny][nx] = '.'
      ecrire(p, `Potion de soin : +${soin} PV.`, 'bon')
    } else if (cible === 'K') {
      h.cle = true
      p.cases[ny][nx] = '.'
      ecrire(p, 'Tu trouves la clé à molette runique. Tadadada-DAAA !', 'bon')
    } else if (cible === 'C') {
      h.epee = true
      p.cases[ny][nx] = '.'
      ecrire(p, 'Un coffre ! Une épée en bois « presque légendaire » : +2 aux dégâts.', 'bon')
    }
  }
  eclairer(p)

  // Tour des monstres : ceux qui sont proches s'approchent ou attaquent.
  for (const m of p.monstres) {
    const distance = Math.abs(m.x - h.x) + Math.abs(m.y - h.y)
    const fiche = MONSTRES[m.type]
    if (distance === 1) {
      const jet = lancer(alea, 20)
      const total = jet + fiche.attaque
      if (jet !== 1 && (jet === 20 || total >= 12)) {
        const degats = lancer(alea, fiche.des) * (jet === 20 ? 2 : 1)
        h.pv -= degats
        ecrire(p, `${fiche.nom} attaque (d20 : ${jet}) et t'inflige ${degats} PV.`, 'mauvais')
      } else {
        ecrire(p, `${fiche.nom} attaque (d20 : ${jet})… et te rate.`)
      }
    } else if (distance <= 5) {
      const pas = [
        [Math.sign(h.x - m.x), 0],
        [0, Math.sign(h.y - m.y)],
      ].filter(([sx, sy]) => sx || sy)
      for (const [sx, sy] of pas) {
        const tx = m.x + sx
        const ty = m.y + sy
        const libre = p.cases[ty][tx] !== '#' && p.cases[ty][tx] !== 'X' && !(tx === h.x && ty === h.y) && !p.monstres.some((o) => o !== m && o.x === tx && o.y === ty)
        if (libre) {
          m.x = tx
          m.y = ty
          break
        }
      }
    }
  }
  if (h.pv <= 0) {
    h.pv = 0
    ecrire(p, "Lunk s'endort entre deux pages…", 'mauvais')
    p.fin = { victoire: false }
  }
  return p
}

const DIRECTIONS = {
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  KeyZ: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  KeyQ: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
}

export default function Donjon({ onFin }) {
  const [alea] = useState(() => hasard(Date.now()))
  const [partie, setPartie] = useState(nouvellePartie)
  const signale = useRef(false)

  const agir = useCallback((dx, dy) => setPartie((p) => jouerTour(p, dx, dy, alea)), [alea])

  useEffect(() => {
    function touche(ev) {
      const d = DIRECTIONS[ev.code]
      if (!d) return
      ev.preventDefault()
      agir(d[0], d[1])
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  }, [agir])

  useEffect(() => {
    if (!partie.fin || signale.current) return undefined
    signale.current = true
    const minuteur = setTimeout(() => {
      const { victoire } = partie.fin
      const score = victoire ? Math.max(0, 1500 - partie.tours * 10) + partie.vaincus * 150 + partie.heros.pv * 25 : partie.vaincus * 150
      onFin({
        victoire,
        score,
        details: [
          ['Tours joués', String(partie.tours)],
          ['Monstres vaincus', String(partie.vaincus)],
          ['Points de vie', `${partie.heros.pv} / ${PV_MAX}`],
        ],
        valeurs: { tours: partie.tours },
      })
    }, 1400)
    return () => clearTimeout(minuteur)
  }, [partie, onFin])

  const h = partie.heros
  return (
    <div className="jeu jeu--donjon">
      <div className="donjon">
        <div className="donjon__page">
          <div className="donjon__grille" style={{ gridTemplateColumns: `repeat(${CARTE[0].length}, 1fr)` }} role="grid" aria-label="Carte du donjon">
            {partie.cases.map((ligne, y) =>
              ligne.map((car, x) => {
                const cle = `${x},${y}`
                const vue = partie.vues.has(cle)
                const proche = Math.hypot(x - h.x, y - h.y) <= RAYON_VUE
                const monstre = partie.monstres.find((m) => m.x === x && m.y === y)
                const estHeros = h.x === x && h.y === y
                let classe = 'case'
                if (!vue) classe += ' case--brume'
                else {
                  classe += car === '#' ? ' case--mur' : ' case--sol'
                  if (!proche) classe += ' case--ombre'
                }
                return (
                  <div key={cle} className={classe}>
                    {vue && car === 'X' && <Glyphe type="porte" ouverte={h.cle} />}
                    {vue && ['p', 'K', 'C'].includes(car) && <Glyphe type={car} />}
                    {vue && proche && monstre && <Glyphe type={monstre.type} />}
                    {estHeros && <Glyphe type="heros" />}
                  </div>
                )
              }),
            )}
          </div>
        </div>

        <aside className="donjon__fiche">
          <p className="donjon__surtitre">Fiche de personnage</p>
          <h3 className="donjon__nom">Lunk, héros à mi-temps</h3>
          <div className="donjon__pv" aria-label={`Points de vie : ${h.pv} sur ${PV_MAX}`}>
            <span style={{ width: `${(h.pv / PV_MAX) * 100}%` }} />
          </div>
          <dl className="donjon__stats">
            <div><dt>PV</dt><dd>{h.pv} / {PV_MAX}</dd></div>
            <div><dt>Attaque</dt><dd>+{h.attaque}</dd></div>
            <div><dt>Dégâts</dt><dd>1d6+{h.epee ? 3 : 1}</dd></div>
            <div><dt>Clé à molette</dt><dd>{h.cle ? 'Oui' : '—'}</dd></div>
          </dl>
          <div className="donjon__de" aria-live="polite">
            <D20 valeur={partie.de?.jet} cle={partie.de?.cle} />
            <span>{partie.de ? `Dernier jet : ${partie.de.jet}` : 'Avance sur un monstre pour lancer le dé.'}</span>
          </div>
          <ol className="donjon__journal" aria-live="polite">
            {partie.journal.map((l) => (
              <li key={l.id} className={l.ton ? `donjon__ligne--${l.ton}` : undefined}>{l.texte}</li>
            ))}
          </ol>
          <div className="donjon__croix" aria-label="Déplacements">
            <button type="button" className="donjon__fleche donjon__fleche--haut" onClick={() => agir(0, -1)} aria-label="Haut">▲</button>
            <button type="button" className="donjon__fleche donjon__fleche--gauche" onClick={() => agir(-1, 0)} aria-label="Gauche">◀</button>
            <button type="button" className="donjon__fleche donjon__fleche--droite" onClick={() => agir(1, 0)} aria-label="Droite">▶</button>
            <button type="button" className="donjon__fleche donjon__fleche--bas" onClick={() => agir(0, 1)} aria-label="Bas">▼</button>
          </div>
        </aside>
      </div>
    </div>
  )
}

function D20({ valeur, cle }) {
  return (
    <svg key={cle} className={`d20${valeur ? ' d20--lance' : ''}${valeur === 20 ? ' d20--critique' : ''}${valeur === 1 ? ' d20--echec' : ''}`} viewBox="0 0 60 60" aria-hidden="true">
      <polygon points="30,3 55,17 55,43 30,57 5,43 5,17" />
      <polyline points="30,3 18,24 42,24 30,3" />
      <polyline points="5,17 18,24 30,45 42,24 55,17" />
      <polyline points="5,43 30,45 55,43" />
      <line x1="30" y1="45" x2="30" y2="57" />
      <text x="30" y="37">{valeur ?? 20}</text>
    </svg>
  )
}

function Glyphe({ type, ouverte }) {
  switch (type) {
    case 'heros':
      return (
        <svg className="glyphe glyphe--heros" viewBox="0 0 24 24" aria-label="Lunk">
          <path className="glyphe__bonnet" d="M7 9c1-5 6-7 10-4l4 6-5-2z" />
          <circle className="glyphe__visage" cx="11" cy="10" r="3.6" />
          <path className="glyphe__oreille" d="M14 9l4-1-3.5 3z" />
          <path className="glyphe__tunique" d="M6 21l2-8h7l2 8z" />
          <rect className="glyphe__ceinture" x="7.5" y="16" width="8" height="1.6" />
          <path className="glyphe__epee" d="M19 21V12M17.5 14h3" />
        </svg>
      )
    case 'S':
      return (
        <svg className="glyphe glyphe--gelee" viewBox="0 0 24 24" aria-label="Gelée verte">
          <path d="M3 20c0-8 4-13 9-13s9 5 9 13z" />
          <circle cx="9" cy="14" r="1.6" fill="#1d2a12" />
          <circle cx="15" cy="14" r="1.6" fill="#1d2a12" />
        </svg>
      )
    case 'Q':
      return (
        <svg className="glyphe glyphe--squelette" viewBox="0 0 24 24" aria-label="Squelette">
          <path d="M6 10a6 6 0 0 1 12 0v3h-2v3H8v-3H6z" />
          <rect x="8.5" y="9" width="2.5" height="2.5" fill="#3b2a1a" />
          <rect x="13" y="9" width="2.5" height="2.5" fill="#3b2a1a" />
          <path d="M9 18h6M9 21h6M12 16v6" strokeWidth="1.5" />
        </svg>
      )
    case 'p':
      return (
        <svg className="glyphe glyphe--potion" viewBox="0 0 24 24" aria-label="Potion">
          <path d="M10 3h4v5l4 5a6 6 0 1 1-12 0l4-5z" />
        </svg>
      )
    case 'K':
      return (
        <svg className="glyphe glyphe--cle" viewBox="0 0 24 24" aria-label="Clé à molette runique">
          <path d="M15 4a5 5 0 0 0-4.6 6.9L3 18.3 5.7 21l7.4-7.4A5 5 0 0 0 20 9l-3 1-2-2 1-3z" />
        </svg>
      )
    case 'C':
      return (
        <svg className="glyphe glyphe--coffre" viewBox="0 0 24 24" aria-label="Coffre">
          <rect x="3" y="9" width="18" height="11" rx="2" />
          <path d="M3 11a9 5 0 0 1 18 0" />
          <rect x="10.5" y="12" width="3" height="4" fill="#3b2a1a" />
        </svg>
      )
    case 'porte':
      return (
        <svg className={`glyphe glyphe--porte${ouverte ? ' glyphe--ouverte' : ''}`} viewBox="0 0 24 24" aria-label="Le Tri-Sélectif sacré">
          <path d="M12 3l4 7H8z" />
          <path d="M7 12l4 7H3z" />
          <path d="M17 12l4 7h-8z" />
        </svg>
      )
    default:
      return null
  }
}
