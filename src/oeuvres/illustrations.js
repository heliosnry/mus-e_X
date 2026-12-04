/**
 * Illustrations des 20 tableaux du musée, générées par le code en SVG (aucune image à télécharger).
 * Chaque œuvre a son motif (téléphone, double hélice, fusée…) peint sur un fond à coups de pinceau,
 * avec un léger tremblé (filtre de déplacement) et un grain de toile.
 *
 * La même image sert partout : sur la carte TCG (album, capsules) et sur la toile 3D du musée.
 * Les cartes SONT les tableaux.
 */

const W = 400
const H = 300

/** Générateur pseudo-aléatoire déterministe : le même tableau à chaque visite. */
function hasard(graine) {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const graineDe = (texte) => [...texte].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 17)

/** Palettes : la Galerie I (réelle) en tons chauds de peinture à l'huile, la Galerie II (prospective) en tons froids. */
const FONDS = {
  1: [
    ['#2d2a3e', '#a0563b', '#e7b77a'], // crépuscule
    ['#1f3440', '#4f7f86', '#e6d3a8'], // mer
    ['#3a2a26', '#8a5a3c', '#d9b98c'], // atelier
    ['#22303b', '#6c6a8a', '#e8c9a0'], // aube
  ],
  2: [
    ['#0e1830', '#2f4f8f', '#9fd6e8'], // nuit bleue
    ['#160f2e', '#5236ab', '#f0a3c0'], // aurore violette
    ['#0d2026', '#1f6a6a', '#c6f0d8'], // lagune
    ['#1a1424', '#6e2585', '#ffcf8a'], // néon chaud
  ],
}

/* --------------------------------------------------------------- Motifs --- */
// Chaque motif dessine dans un cadre de 400 × 300. `a` = hasard, `c` = couleurs du fond.

const MOTIFS = {
  // Smartphone : écran lumineux couvert d'icônes d'applications
  inv_01: (a) => {
    let icones = ''
    const couleurs = ['#ff5e57', '#ffd32a', '#0fbcf9', '#05c46b', '#a55eea', '#ff9f43', '#f8f8f8', '#3c40c6']
    for (let r = 0; r < 5; r++)
      for (let k = 0; k < 4; k++)
        icones += `<rect x="${172 + k * 15}" y="${88 + r * 19}" width="10" height="10" rx="3" fill="${couleurs[(r * 4 + k + Math.floor(a() * 3)) % 8]}"/>`
    return `<ellipse cx="200" cy="262" rx="70" ry="10" fill="#000" opacity=".35"/>
      <g transform="rotate(-8 200 150)">
        <rect x="160" y="60" width="80" height="170" rx="16" fill="#16161d"/>
        <rect x="166" y="72" width="68" height="146" rx="8" fill="#e8f4ff" opacity=".95"/>
        <rect x="166" y="72" width="68" height="146" rx="8" fill="url(#lueur)" opacity=".6"/>
        ${icones}
        <rect x="190" y="64" width="20" height="4" rx="2" fill="#333"/>
        <circle cx="200" cy="224" r="4" fill="#2a2a33"/>
      </g>
      <circle cx="200" cy="150" r="120" fill="url(#halo)" opacity=".5"/>`
  },

  // Séquençage : lecture de l'ADN, points de couleur A C G T sur une puce
  inv_02: (a) => {
    const lettres = ['#5ad16a', '#4aa3ff', '#ffd24a', '#ff5a5a']
    let pts = ''
    for (let r = 0; r < 9; r++)
      for (let k = 0; k < 22; k++) pts += `<circle cx="${70 + k * 12}" cy="${150 + r * 12}" r="${3 + a() * 1.5}" fill="${lettres[Math.floor(a() * 4)]}" opacity="${0.6 + a() * 0.4}"/>`
    let helice = ''
    for (let i = 0; i <= 40; i++) {
      const x = 40 + i * 8
      const y1 = 90 + Math.sin(i / 3) * 28
      const y2 = 90 - Math.sin(i / 3) * 28
      helice += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#f4e9d2" stroke-width="1.5" opacity=".5"/>`
    }
    const courbe = (s) =>
      Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${40 + i * 8} ${90 + s * Math.sin(i / 3) * 28}`).join(' ')
    return `${helice}<path d="${courbe(1)}" stroke="#f4e9d2" stroke-width="4" fill="none"/><path d="${courbe(-1)}" stroke="#e7b77a" stroke-width="4" fill="none"/>
      <rect x="58" y="138" width="284" height="118" rx="6" fill="#0d1116" opacity=".85"/>${pts}`
  },

  // Blockchain : une chaîne de blocs dorés, reliés par des maillons
  inv_03: () => {
    let blocs = ''
    for (let i = 0; i < 5; i++) {
      const x = 52 + i * 66
      const y = 150 + (i % 2 ? -18 : 12)
      blocs += `<g transform="translate(${x} ${y})">
        <path d="M0 -20 L24 -32 L48 -20 L24 -8 Z" fill="#ffd98a"/>
        <path d="M0 -20 L24 -8 L24 26 L0 14 Z" fill="#c7892e"/>
        <path d="M48 -20 L24 -8 L24 26 L48 14 Z" fill="#9b6420"/>
        <text x="12" y="10" font-family="monospace" font-size="9" fill="#3a2410">#${i + 1}</text></g>`
      if (i < 4) blocs += `<ellipse cx="${x + 57}" cy="${y + 2 + (i % 2 ? 15 : -15)}" rx="11" ry="6" fill="none" stroke="#e8e0d0" stroke-width="3" transform="rotate(${i % 2 ? 20 : -20} ${x + 57} ${y + 2})"/>`
    }
    return `<circle cx="200" cy="140" r="130" fill="url(#halo)" opacity=".45"/>${blocs}`
  },

  // Apprentissage profond : un réseau de neurones qui « voit » (un œil au bout)
  inv_04: (a) => {
    const couches = [4, 6, 6, 3]
    const pos = couches.map((n, c) => Array.from({ length: n }, (_, k) => [70 + c * 80, 150 + (k - (n - 1) / 2) * 34]))
    let liens = ''
    for (let c = 0; c < pos.length - 1; c++)
      for (const p of pos[c]) for (const q of pos[c + 1]) liens += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#f6e7c8" stroke-width="${0.4 + a() * 1.4}" opacity="${0.25 + a() * 0.5}"/>`
    const noeuds = pos.flat().map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#f6e7c8"/><circle cx="${x}" cy="${y}" r="5" fill="#a0563b"/>`).join('')
    return `${liens}${noeuds}
      <g transform="translate(345 150)"><ellipse rx="30" ry="18" fill="#f8f1e2"/><circle r="13" fill="#4f7f86"/><circle r="6" fill="#111"/><circle cx="-4" cy="-4" r="3" fill="#fff"/></g>`
  },

  // CRISPR : des ciseaux coupent la double hélice
  inv_05: () => {
    const courbe = (s, dy) => Array.from({ length: 46 }, (_, i) => `${i ? 'L' : 'M'}${20 + i * 8} ${150 + dy + s * Math.sin(i / 3.2) * 34}`).join(' ')
    let barreaux = ''
    for (let i = 0; i < 46; i += 1) {
      if (i > 20 && i < 25) continue
      const x = 20 + i * 8
      barreaux += `<line x1="${x}" y1="${150 + Math.sin(i / 3.2) * 34}" x2="${x}" y2="${150 - Math.sin(i / 3.2) * 34}" stroke="${['#5ad16a', '#4aa3ff', '#ffd24a', '#ff5a5a'][i % 4]}" stroke-width="3" opacity=".8"/>`
    }
    return `${barreaux}<path d="${courbe(1, 0)}" stroke="#f4e9d2" stroke-width="5" fill="none"/><path d="${courbe(-1, 0)}" stroke="#e7b77a" stroke-width="5" fill="none"/>
      <g transform="translate(200 110) rotate(28)">
        <ellipse cx="-14" cy="-58" rx="13" ry="18" fill="none" stroke="#d6dde4" stroke-width="7"/>
        <ellipse cx="14" cy="-58" rx="13" ry="18" fill="none" stroke="#d6dde4" stroke-width="7"/>
        <path d="M-8 -42 L10 40 L4 42 Z" fill="#eef2f5"/><path d="M8 -42 L-10 40 L-4 42 Z" fill="#c4ccd4"/>
        <circle r="4" fill="#555"/></g>
      <text x="200" y="285" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="13" fill="#f4e9d2" opacity=".7">couper · corriger · coller</text>`
  },

  // Fusée réutilisable : le premier étage se pose sur la barge, au soleil couchant
  inv_06: () => `<circle cx="300" cy="120" r="46" fill="#ffd9a0" opacity=".9"/>
      <rect x="0" y="220" width="400" height="80" fill="#1d3b4a" opacity=".85"/>
      <path d="M0 232 Q100 226 200 232 T400 230" stroke="#e7b77a" stroke-width="2" fill="none" opacity=".6"/>
      <rect x="120" y="214" width="160" height="12" fill="#2a2a2a"/><circle cx="200" cy="220" r="14" fill="none" stroke="#ffd24a" stroke-width="2"/>
      <g transform="translate(200 0)">
        <path d="M-10 182 Q0 240 10 182 Z" fill="#ffb347"/><path d="M-6 182 Q0 222 6 182 Z" fill="#fff3c4"/>
        <rect x="-11" y="52" width="22" height="130" rx="3" fill="#f2f2f2"/>
        <rect x="-11" y="70" width="22" height="8" fill="#2b2b2b" opacity=".75"/>
        <path d="M-11 172 L-26 196 M11 172 L26 196" stroke="#3a3a3a" stroke-width="4"/>
        <path d="M-11 58 L-20 50 M11 58 L20 50" stroke="#3a3a3a" stroke-width="3"/></g>
      <path d="M150 210 Q200 190 250 210" stroke="#fff" stroke-width="10" fill="none" opacity=".2"/>`,

  // Transformer : une matrice d'attention, chaque mot regarde les autres
  inv_07: (a) => {
    const mots = ['le', 'chat', 'dort', 'sur', 'le', 'tapis']
    let cases = ''
    for (let r = 0; r < 6; r++)
      for (let k = 0; k < 6; k++) {
        const v = r === k ? 0.9 : a() ** 2
        cases += `<rect x="${150 + k * 26}" y="${70 + r * 26}" width="24" height="24" fill="#ffcf8a" opacity="${0.12 + v * 0.85}"/>`
      }
    const lignes = mots.map((m, i) => `<text x="142" y="${87 + i * 26}" text-anchor="end" font-family="Georgia,serif" font-size="13" fill="#f6ead2">${m}</text><text x="${163 + i * 26}" y="62" text-anchor="middle" font-family="Georgia,serif" font-size="11" fill="#f6ead2" transform="rotate(-35 ${163 + i * 26} 62)">${m}</text>`).join('')
    let arcs = ''
    for (let i = 0; i < 6; i++) arcs += `<path d="M${60} ${90 + i * 20} Q${30} ${150} ${60} ${210 - i * 8}" stroke="#ffcf8a" stroke-width="${1 + a() * 2}" fill="none" opacity=".5"/>`
    return `${arcs}${cases}${lignes}<text x="320" y="150" font-family="Georgia,serif" font-style="italic" font-size="38" fill="#ffcf8a" opacity=".8">→ …</text>`
  },

  // ARNm : une nanoparticule lipidique qui transporte un brin d'ARN
  inv_08: (a) => {
    let lipides = ''
    for (let i = 0; i < 44; i++) {
      const t = (i / 44) * Math.PI * 2
      lipides += `<circle cx="${200 + Math.cos(t) * 86}" cy="${150 + Math.sin(t) * 86}" r="7" fill="#f5d6a8"/><line x1="${200 + Math.cos(t) * 79}" y1="${150 + Math.sin(t) * 79}" x2="${200 + Math.cos(t) * 64}" y2="${150 + Math.sin(t) * 64}" stroke="#f5d6a8" stroke-width="2"/>`
    }
    let brin = 'M140 150'
    for (let i = 1; i <= 24; i++) brin += ` L${140 + i * 5} ${150 + Math.sin(i * 0.9) * 22 + (a() - 0.5) * 8}`
    return `<circle cx="200" cy="150" r="96" fill="url(#halo)" opacity=".7"/>${lipides}
      <path d="${brin}" stroke="#ff6f91" stroke-width="5" fill="none" stroke-linecap="round"/>
      <text x="200" y="200" text-anchor="middle" font-family="monospace" font-size="12" fill="#fff" opacity=".8">A U G G C U A C</text>`
  },

  // AlphaFold : le ruban d'une protéine repliée, hélices et feuillets
  inv_09: () => {
    let ruban = 'M60 230'
    const pts = [[90, 160], [140, 210], [160, 120], [120, 80], [200, 70], [260, 120], [220, 170], [280, 220], [330, 150], [300, 90], [340, 60]]
    for (const [x, y] of pts) ruban += ` S${x - 20} ${y + 30} ${x} ${y}`
    let spires = ''
    for (let i = 0; i < 7; i++) spires += `<ellipse cx="${190 + i * 9}" cy="${70 + Math.sin(i) * 3}" rx="6" ry="16" fill="none" stroke="#ff7eb6" stroke-width="5"/>`
    return `<circle cx="200" cy="150" r="125" fill="url(#halo)" opacity=".5"/>
      <path d="${ruban}" stroke="#9fd6e8" stroke-width="12" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="${ruban}" stroke="#e8fbff" stroke-width="3" fill="none" opacity=".7"/>
      ${spires}<path d="M250 230 l30 -10 l-4 14 l30 -10" stroke="#ffd24a" stroke-width="8" fill="none"/>`
  },

  // Interface cerveau-machine : un profil, un implant et le curseur qui obéit
  inv_10: () => `<path d="M120 230 Q90 180 110 130 Q130 70 200 70 Q270 70 280 130 Q285 160 270 175 L285 200 L262 205 Q262 225 240 228 L230 260 L140 260 Z" fill="#20283a" opacity=".85"/>
      <path d="M150 120 Q170 95 200 105 Q230 92 250 120 Q262 140 240 152 Q220 165 200 152 Q178 165 160 150 Q140 140 150 120 Z" fill="#e8a7a7" opacity=".9"/>
      <path d="M170 120 Q185 112 198 125 M205 112 Q225 108 236 128" stroke="#b06a6a" stroke-width="3" fill="none"/>
      <rect x="192" y="96" width="16" height="10" rx="2" fill="#d8e3ea"/><circle cx="200" cy="101" r="3" fill="#4aa3ff"/>
      <path d="M208 100 Q260 60 320 80" stroke="#4aa3ff" stroke-width="2" stroke-dasharray="4 5" fill="none"/>
      <rect x="300" y="70" width="70" height="52" rx="4" fill="#e8f4ff" opacity=".9"/>
      <path d="M330 86 L330 108 L336 102 L341 112 L345 110 L340 100 L348 100 Z" fill="#111"/>`,

  // Batterie solide : des cellules empilées, un éclair, un avion électrique
  inv_11: () => {
    let cellules = ''
    for (let i = 0; i < 5; i++) cellules += `<rect x="${110 + i * 38}" y="110" width="32" height="110" rx="4" fill="${i < 4 ? '#5be0b2' : '#2d4f63'}" opacity=".9"/><rect x="${110 + i * 38}" y="110" width="32" height="12" rx="3" fill="#d9f7ff"/>`
    return `<rect x="100" y="98" width="200" height="132" rx="10" fill="#0d1a24" opacity=".8"/>${cellules}
      <path d="M210 70 L180 160 L206 160 L188 240 L240 140 L212 140 L236 70 Z" fill="#ffe36e" stroke="#fff6b0" stroke-width="2"/>
      <path d="M40 60 L90 66 L100 56 L104 66 L130 69 L104 74 L98 86 L90 74 L40 70 Z" fill="#e8f4ff" opacity=".8"/>`
  },

  // Agents IA : des orbes lumineux qui se passent le travail, un humain veille
  inv_12: (a) => {
    const centres = Array.from({ length: 7 }, (_, i) => {
      const t = (i / 7) * Math.PI * 2
      return [200 + Math.cos(t) * 120, 140 + Math.sin(t) * 80]
    })
    let liens = ''
    centres.forEach(([x, y], i) => {
      const [x2, y2] = centres[(i + 2) % 7]
      liens += `<path d="M${x} ${y} Q200 140 ${x2} ${y2}" stroke="#9fd6e8" stroke-width="${1 + a() * 2}" fill="none" opacity=".5"/>`
    })
    const orbes = centres.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="16" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="8" fill="${['#9fd6e8', '#f0a3c0', '#ffcf8a', '#c6f0d8'][i % 4]}"/>`).join('')
    return `${liens}${orbes}<g transform="translate(200 150)"><circle cy="-22" r="14" fill="#f6ead2"/><path d="M-22 30 Q-22 -4 0 -4 Q22 -4 22 30 Z" fill="#f6ead2"/></g>`
  },

  // Robot humanoïde : il tient une jeune pousse
  inv_13: () => `<g transform="translate(200 40)">
        <rect x="-26" y="0" width="52" height="46" rx="18" fill="#e6e9ee"/><rect x="-20" y="14" width="40" height="14" rx="7" fill="#11161f"/>
        <circle cx="-9" cy="21" r="3.5" fill="#6ee7ff"/><circle cx="9" cy="21" r="3.5" fill="#6ee7ff"/>
        <rect x="-8" y="46" width="16" height="10" fill="#9aa3ad"/>
        <path d="M-50 60 Q0 50 50 60 L44 160 Q0 172 -44 160 Z" fill="#d7dbe2"/>
        <path d="M-50 64 Q-80 110 -40 150 M50 64 Q80 110 40 150" stroke="#c2c8d0" stroke-width="16" fill="none" stroke-linecap="round"/>
        <ellipse cx="0" cy="152" rx="26" ry="12" fill="#6b4a2f"/>
        <path d="M0 150 Q-4 120 2 100 M2 112 Q18 98 26 104 Q16 116 2 114 M0 124 Q-20 110 -26 116 Q-14 128 0 126" stroke="#5be07a" stroke-width="3" fill="#5be07a"/>
        <circle cx="0" cy="96" r="9" fill="#6ee7ff" opacity=".35"/></g>`,

  // Calcul quantique : le « lustre » doré du cryostat, et des qubits en superposition
  inv_14: (a) => {
    let etages = ''
    for (let i = 0; i < 5; i++) {
      const y = 50 + i * 42
      const l = 120 - i * 18
      etages += `<rect x="${200 - l / 2}" y="${y}" width="${l}" height="8" rx="3" fill="#f2c46d"/>`
      for (let k = 0; k < 5; k++) etages += `<path d="M${200 - l / 2 + 8 + k * ((l - 16) / 4)} ${y + 8} Q${200 + (a() - 0.5) * 40} ${y + 26} ${200 - (l - 18) / 2 + 8 + k * ((l - 34) / 4)} ${y + 42}" stroke="#d99a3c" stroke-width="2" fill="none"/>`
    }
    let qubits = ''
    for (let i = 0; i < 6; i++) qubits += `<g transform="translate(${50 + (i % 2) * 300} ${70 + Math.floor(i / 2) * 70})"><circle r="16" fill="none" stroke="#9fd6e8" stroke-width="2"/><ellipse rx="16" ry="5" fill="none" stroke="#9fd6e8" opacity=".6"/><line x1="0" y1="0" x2="${(a() - 0.5) * 24}" y2="-14" stroke="#f0a3c0" stroke-width="3"/></g>`
    return `<circle cx="200" cy="150" r="125" fill="url(#halo)" opacity=".5"/>${etages}<circle cx="200" cy="262" r="8" fill="#9fd6e8"/>${qubits}`
  },

  // Médicaments par IA : une puce translucide où poussent des mini-organes
  inv_15: (a) => {
    let organoides = ''
    for (let i = 0; i < 5; i++) {
      const x = 105 + i * 48
      organoides += `<circle cx="${x}" cy="160" r="16" fill="#f0a3c0" opacity=".85"/>`
      for (let k = 0; k < 6; k++) organoides += `<circle cx="${x + (a() - 0.5) * 22}" cy="${160 + (a() - 0.5) * 22}" r="${3 + a() * 4}" fill="#ffd6e4" opacity=".9"/>`
    }
    return `<rect x="70" y="120" width="260" height="80" rx="14" fill="#d9f7ff" opacity=".35" stroke="#e8fbff" stroke-width="2"/>
      <path d="M70 160 H330" stroke="#9fd6e8" stroke-width="4" opacity=".6"/>${organoides}
      <g transform="translate(200 70)"><path d="M-8 -24 H8 V-10 L22 18 Q24 26 16 26 H-16 Q-24 26 -22 18 L-8 -10 Z" fill="#c6f0d8" opacity=".9"/><circle cy="14" r="5" fill="#5236ab"/></g>
      <text x="200" y="240" text-anchor="middle" font-family="monospace" font-size="11" fill="#e8fbff" opacity=".7">jumeau numérique · patient 2035</text>`
  },

  // Capture du carbone : un mur de ventilateurs avale le CO₂, une goutte de carburant naît au soleil
  inv_16: () => {
    let vents = ''
    for (let r = 0; r < 2; r++)
      for (let k = 0; k < 4; k++) {
        const x = 60 + k * 50
        const y = 120 + r * 56
        vents += `<rect x="${x}" y="${y}" width="46" height="52" fill="#25323c"/><circle cx="${x + 23}" cy="${y + 26}" r="19" fill="#3c5363"/><path d="M${x + 23} ${y + 26} l0 -17 M${x + 23} ${y + 26} l15 9 M${x + 23} ${y + 26} l-15 9" stroke="#9fd6e8" stroke-width="5" stroke-linecap="round"/>`
      }
    let co2 = ''
    for (let i = 0; i < 6; i++) co2 += `<text x="${20 + i * 8}" y="${110 + i * 22}" font-family="Georgia,serif" font-size="12" fill="#e8e8e8" opacity=".6">CO₂</text>`
    return `<circle cx="330" cy="70" r="36" fill="#ffcf8a"/>${co2}${vents}
      <path d="M270 160 H300" stroke="#c6f0d8" stroke-width="6"/>
      <path d="M330 120 Q300 170 330 200 Q360 170 330 120 Z" fill="#ffcf8a" stroke="#fff4d0" stroke-width="2"/>
      <path d="M300 250 L360 244 L366 236 L370 244 L392 246 L370 250 L364 260 L358 250 L300 252 Z" fill="#e8f4ff" opacity=".85"/>`
  },

  // Matériaux auto-réparants : une fissure qui se referme en points de lumière
  inv_17: () => `<rect x="40" y="60" width="320" height="180" rx="8" fill="#2a3a40" opacity=".7"/>
      <path d="M40 140 L110 128 L150 160 L200 120 L240 150 L300 118 L360 136" stroke="#0a0f12" stroke-width="10" fill="none"/>
      <path d="M200 120 L240 150 L300 118 L360 136" stroke="#c6f0d8" stroke-width="5" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/>
      <path d="M200 120 L240 150 L300 118 L360 136" stroke="#c6f0d8" stroke-width="16" fill="none" opacity=".15"/>
      <circle cx="320" cy="60" r="28" fill="#fff4c4" opacity=".85"/>
      <path d="M320 92 L300 120 M330 92 L340 116" stroke="#fff4c4" stroke-width="2" opacity=".6"/>`,

  // Centrale solaire orbitale : des panneaux dans l'espace, un faisceau vers la Terre
  inv_18: (a) => {
    let etoiles = ''
    for (let i = 0; i < 40; i++) etoiles += `<circle cx="${a() * W}" cy="${a() * 160}" r="${a() * 1.4 + 0.3}" fill="#fff" opacity="${0.4 + a() * 0.6}"/>`
    let panneaux = ''
    for (let k = 0; k < 6; k++) panneaux += `<rect x="${110 + k * 32}" y="70" width="28" height="44" fill="#2f4f8f" stroke="#9fd6e8" stroke-width="1"/>`
    return `${etoiles}<ellipse cx="200" cy="330" rx="300" ry="110" fill="#2f6f9f"/><ellipse cx="200" cy="330" rx="300" ry="110" fill="none" stroke="#9fd6e8" stroke-width="6" opacity=".5"/>
      ${panneaux}<rect x="104" y="89" width="200" height="6" fill="#d7dbe2"/>
      <path d="M200 116 L176 232 H224 Z" fill="#ffcf8a" opacity=".35"/><path d="M200 116 L192 232 H208 Z" fill="#ffe8b0" opacity=".6"/>
      <ellipse cx="200" cy="232" rx="26" ry="6" fill="#ffe8b0" opacity=".8"/>`
  },

  // Organe bio-imprimé : un rein vascularisé sous la buse de l'imprimante
  inv_19: (a) => {
    let vaisseaux = ''
    for (let i = 0; i < 9; i++) vaisseaux += `<path d="M205 160 Q${170 + a() * 60} ${120 + a() * 80} ${140 + a() * 120} ${110 + a() * 100}" stroke="#ff5a7a" stroke-width="${1 + a() * 2.5}" fill="none" opacity=".85"/>`
    return `<rect x="186" y="20" width="28" height="44" rx="4" fill="#d7dbe2"/><path d="M194 64 L200 82 L206 64 Z" fill="#9aa3ad"/>
      <circle cx="200" cy="92" r="4" fill="#f0a3c0"/>
      <path d="M200 110 Q130 100 128 170 Q130 240 200 236 Q250 232 248 196 Q236 172 248 150 Q252 110 200 110 Z" fill="#d9707f"/>
      <path d="M200 110 Q130 100 128 170 Q130 240 200 236" stroke="#ffb3c0" stroke-width="4" fill="none" opacity=".6"/>
      ${vaisseaux}<path d="M248 170 Q280 172 300 200" stroke="#4aa3ff" stroke-width="5" fill="none"/>
      <path d="M90 250 H310" stroke="#c6f0d8" stroke-width="3" opacity=".6"/>`
  },

  // Fusion : un tokamak et son anneau de plasma rose, une étoile en bouteille
  inv_20: () => `<ellipse cx="200" cy="160" rx="150" ry="78" fill="#2a2f3a"/>
      <ellipse cx="200" cy="160" rx="96" ry="40" fill="#0e1018"/>
      <ellipse cx="200" cy="158" rx="122" ry="58" fill="none" stroke="#ff7eb6" stroke-width="16" opacity=".55"/>
      <ellipse cx="200" cy="158" rx="122" ry="58" fill="none" stroke="#ffd6ec" stroke-width="5"/>
      <ellipse cx="200" cy="158" rx="122" ry="58" fill="none" stroke="url(#halo)" stroke-width="40" opacity=".5"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const t = (i / 12) * Math.PI * 2
        return `<rect x="${200 + Math.cos(t) * 150 - 7}" y="${160 + Math.sin(t) * 78 - 20}" width="14" height="40" rx="3" fill="#b8860b" transform="rotate(${(t * 180) / Math.PI + 90} ${200 + Math.cos(t) * 150} ${160 + Math.sin(t) * 78})"/>`
      }).join('')}`,
}

/** Coups de pinceau de fond (tons du ciel), pour l'aspect « huile sur toile ». */
function pinceau(a, couleurs, n = 140) {
  let s = ''
  for (let i = 0; i < n; i++) {
    const x = a() * W
    const y = a() * H
    const l = 20 + a() * 60
    const ang = (a() - 0.5) * 0.6
    s += `<path d="M${x} ${y} q${l / 2} ${ang * 20} ${l} ${ang * 10}" stroke="${couleurs[Math.floor(a() * couleurs.length)]}" stroke-width="${3 + a() * 9}" stroke-linecap="round" fill="none" opacity="${0.08 + a() * 0.18}"/>`
  }
  return s
}

/** SVG complet d'une œuvre (400 × 300). */
export function svgOeuvre(carte) {
  const a = hasard(graineDe(carte.id))
  const galerie = carte.year >= 2026 ? 2 : 1
  const fonds = FONDS[galerie]
  const [c1, c2, c3] = fonds[graineDe(carte.id + 'f') % fonds.length]
  const motif = MOTIFS[carte.id]?.(a, [c1, c2, c3]) ?? ''
  const graine = graineDe(carte.id) % 97
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}">
  <defs>
    <linearGradient id="ciel" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".62" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#fff6dc" stop-opacity=".9"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient>
    <linearGradient id="lueur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${c2}"/></linearGradient>
    <filter id="huile" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="${graine}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
    <filter id="toile"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${graine + 3}"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0.55 0"/></filter>
    <radialGradient id="vignette" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#ciel)"/>
  <g filter="url(#huile)">${pinceau(a, [c1, c2, c3, '#ffffff'])}${motif}</g>
  <rect width="${W}" height="${H}" filter="url(#toile)" opacity=".35"/>
  <rect width="${W}" height="${H}" fill="url(#vignette)"/>
</svg>`
}

const cache = new Map()
/** URL de l'image (data URL SVG), utilisable dans <img src> comme dans une texture 3D. */
export function imageOeuvre(carte) {
  if (!cache.has(carte.id)) cache.set(carte.id, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgOeuvre(carte))}`)
  return cache.get(carte.id)
}
