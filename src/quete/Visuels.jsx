/* Portrait d'Ada et miniatures peintes des œuvres (SVG, 2D). */

export function PortraitAda({ parle = false }) {
  return (
    <svg className={`ada${parle ? ' ada--parle' : ''}`} viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <radialGradient id="ada-lampe" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill="#1e2232" />
      <circle cx="96" cy="88" r="26" fill="url(#ada-lampe)" className="ada__halo" />
      {/* Cheveux */}
      <path d="M30 62c0-24 13-38 30-38s30 14 30 38c0 10-4 18-8 22H38c-4-4-8-12-8-22z" fill="#2b1d3f" />
      {/* Visage */}
      <ellipse cx="60" cy="60" rx="20" ry="23" fill="#f1c9a5" />
      <path d="M40 52c4-14 16-20 28-18 8 2 12 8 13 16-10-6-26-6-41 2z" fill="#2b1d3f" />
      {/* Lunettes rondes */}
      <g fill="none" stroke="#f5b041" strokeWidth="2">
        <circle cx="51" cy="61" r="6.5" />
        <circle cx="69" cy="61" r="6.5" />
        <path d="M57.5 61h5" />
      </g>
      <circle cx="51" cy="61" r="2" fill="#2b1d3f" className="ada__oeil" />
      <circle cx="69" cy="61" r="2" fill="#2b1d3f" className="ada__oeil" />
      <path className="ada__bouche" d="M54 74q6 4 12 0" stroke="#9c4b4b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {/* Col et broche */}
      <path d="M32 120c2-20 13-30 28-30s26 10 28 30z" fill="#6e2585" />
      <path d="M52 92l8 8 8-8" fill="none" stroke="#fff" strokeWidth="2" />
      <circle cx="60" cy="104" r="3" fill="#f5b041" />
      {/* Lampe de poche */}
      <rect x="84" y="92" width="14" height="7" rx="2" fill="#a3a8bc" transform="rotate(-25 91 95)" />
    </svg>
  )
}

/** Autocollant « emballage contrefait » posé de travers sur le cadre. */
export function Etiquette({ lignes }) {
  if (!lignes) return null
  const [nom, slogan, mention] = lignes
  return (
    <p className="etiquette" aria-label={lignes.join(' · ')}>
      <span className="etiquette__nom">{nom}</span>
      <span className="etiquette__slogan">{slogan}</span>
      {mention && <span className="etiquette__mention">{mention}</span>}
    </p>
  )
}

export function Toile({ id }) {
  switch (id) {
    case 'royaume':
      return (
        <svg className="toile" viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#ffd9bf" />
          <circle cx="24" cy="22" r="10" fill="#fff4d6" />
          <path d="M0 70q30-24 60-6t60-8 40 4v40H0z" fill="#9fd3b0" />
          <rect x="0" y="80" width="160" height="20" fill="#9b6a4a" />
          <rect x="0" y="78" width="160" height="5" rx="2" fill="#5fbf6f" />
          <rect x="54" y="48" width="12" height="12" rx="2" fill="#e8a65b" />
          <rect x="66" y="48" width="12" height="12" rx="2" fill="#e8a65b" />
          <path d="M64 30h6v8q5 0 5 4t-6 3h-5z" fill="#4cc9f0" />
          <path d="M86 58h6v8q5 0 5 4t-6 3h-5z" fill="#ff5d73" />
          {/* Marcel */}
          <rect x="28" y="64" width="12" height="11" rx="2" fill="#2f5fd0" />
          <circle cx="34" cy="58" r="5.5" fill="#ffcfa3" />
          <ellipse cx="37" cy="61.5" rx="5" ry="1.8" fill="#2a1a12" />
          <path d="M28.5 55a5.5 4 0 0 1 11 0z" fill="#2bb673" />
          <rect x="28.5" y="54.5" width="14" height="2" fill="#2bb673" />
          {/* Champignon Ronchon */}
          <rect x="104" y="71" width="10" height="8" rx="2" fill="#f6e3c3" />
          <path d="M100 72a9 7 0 0 1 18 0z" fill="#b5482e" />
          <circle cx="106" cy="67" r="1.5" fill="#fff" />
          {/* Château Gonflable */}
          <rect x="128" y="56" width="26" height="23" rx="4" fill="#ff8fc7" />
          <rect x="125" y="50" width="8" height="29" rx="3" fill="#ff6fb5" />
          <rect x="149" y="50" width="8" height="29" rx="3" fill="#ff6fb5" />
          <path d="M141 56v-12l7 3-7 3" fill="#2bb673" stroke="#2a1e3b" strokeWidth="0.8" />
        </svg>
      )
    case 'nebuleuse':
      return (
        <svg className="toile" viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#140a30" />
          <circle cx="40" cy="30" r="40" fill="#ff4fd8" opacity="0.18" />
          <circle cx="120" cy="70" r="44" fill="#4cf2ff" opacity="0.14" />
          {[...Array(18)].map((_, i) => (
            <circle key={i} cx={(i * 37) % 160} cy={(i * 23) % 100} r={i % 3 ? 0.6 : 1.1} fill="#fff" />
          ))}
          {/* Dark Vadrouille */}
          <path d="M66 32V22q14-18 28 0v10z" fill="#1b1b24" stroke="#ff4fd8" strokeWidth="0.8" />
          <path d="M71 21l6 2-5 2zM89 21l-6 2 5 2z" fill="#ff4fd8" />
          <path d="M96 32l10-22" stroke="#c69c6d" strokeWidth="2" />
          <path d="M102 10l4 8M106 9l1 9M110 10l-3 8" stroke="#e8e2d0" strokeWidth="1.4" />
          {/* Disquettes envahisseuses */}
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${26 + i * 24} 44)`}>
              <rect width="13" height="12" rx="1" fill="#4cf2ff" />
              <rect x="3.5" width="6" height="4" fill="#c8d0e0" />
              <rect x="2.5" y="6" width="8" height="5" fill="#f5f5f5" />
            </g>
          ))}
          <rect x="79" y="62" width="2" height="7" fill="#7dffb2" />
          {/* Faucon Mi-Lénifiant */}
          <ellipse cx="80" cy="84" rx="11" ry="8" fill="#dcdcdc" />
          <rect x="75" y="72" width="4" height="8" fill="#c9c9c9" />
          <rect x="81" y="72" width="4" height="8" fill="#c9c9c9" />
          <circle cx="93" cy="84" r="2.4" fill="#4cf2ff" />
        </svg>
      )
    case 'grimoire':
      return (
        <svg className="toile" viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#efe0bf" />
          <rect x="8" y="8" width="144" height="84" fill="none" stroke="#8a2b1f" strokeWidth="2" />
          <g fill="#6b4f2f" opacity="0.85">
            <rect x="20" y="20" width="120" height="8" />
            <rect x="20" y="72" width="120" height="8" />
            <rect x="20" y="20" width="8" height="60" />
            <rect x="132" y="20" width="8" height="60" />
            <rect x="68" y="28" width="8" height="26" />
            <rect x="96" y="46" width="8" height="26" />
          </g>
          {/* Lunk */}
          <path d="M38 46c1-6 7-8 11-4l4 6-6-2z" fill="#2f9e44" />
          <circle cx="43" cy="48" r="4" fill="#f1c9a5" />
          <path d="M37 64l2-10h8l2 10z" fill="#2f9e44" />
          <path d="M52 64V52M50 55h4" stroke="#8a8f98" strokeWidth="1.5" />
          {/* Gelée royale */}
          <path d="M82 66c0-8 4-11 8-11s8 3 8 11z" fill="#6fbf5a" />
          <path d="M85 55l2-3 3 2 3-2 2 3z" fill="#e0b100" />
          {/* Tri-Sélectif sacré */}
          <path d="M120 32l5 8h-10zM114 42l5 8h-10zM126 42l5 8h-10z" fill="#e0b100" />
        </svg>
      )
    case 'gravel':
      return (
        <svg className="toile" viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#F5F4F5" />
          <circle cx="128" cy="22" r="12" fill="#7AFFA6" opacity="0.6" />
          <path d="M0 60q40-26 80-10t80-6v56H0z" fill="#c4caf0" />
          <path d="M0 82l60-16 50 8 50-14v40H0z" fill="#e7e4dc" stroke="#3643BA" strokeWidth="2" />
          <circle cx="62" cy="62" r="7" fill="none" stroke="#1a1a1a" strokeWidth="2.5" />
          <circle cx="84" cy="58" r="7" fill="none" stroke="#1a1a1a" strokeWidth="2.5" />
          <path d="M62 62l10-1-4-9h12l4 6" fill="none" stroke="#DECDBB" strokeWidth="2.5" />
          {/* Sonnette le Hérisson */}
          <path d="M70 38l-10 2 9 3-9 4 10 1z" fill="#3643BA" />
          <ellipse cx="73" cy="47" rx="5" ry="6" fill="#3643BA" />
          <circle cx="77" cy="38" r="5" fill="#3643BA" />
          <ellipse cx="80" cy="40" rx="2.6" ry="2" fill="#f3d3a5" />
          <circle cx="78.5" cy="36.5" r="1.1" fill="#fff" />
          <path d="M71 34a6 3 0 0 1 11 0z" fill="#7AFFA6" />
          <rect x="112" y="40" width="10" height="14" rx="2" fill="#3643BA" />
        </svg>
      )
    case 'entracte':
      return (
        <svg className="toile" viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#ffe14d" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M${i * 30 - 10} 0h14l-40 100h-14z`} fill="#ffd21f" />
          ))}
          {/* Ouario */}
          <rect x="34" y="62" width="40" height="30" rx="10" fill="#7b2fbf" />
          <ellipse cx="54" cy="48" rx="20" ry="18" fill="#f2b38a" />
          <path d="M37 54l5-5 3 4 4-4 5 4 5-4 4 4 3-4 5 5-17 4z" fill="#2a1a12" />
          <path d="M34 36a20 12 0 0 1 40 0l6 1v3H34z" fill="#ffcc00" stroke="#5a1e7a" strokeWidth="1.5" />
          <circle cx="54" cy="30" r="6" fill="#fff" />
          <text x="54" y="33" textAnchor="middle" fontSize="9" fontWeight="900" fill="#5a1e7a" fontFamily="Inter, sans-serif">€</text>
          <text x="118" y="44" textAnchor="middle" fontSize="15" fontWeight="900" fill="#5a1e7a" fontFamily="Inter, sans-serif">SOUFFLE !</text>
          <rect x="96" y="54" width="44" height="30" rx="4" fill="#8c8c8c" />
          <rect x="102" y="58" width="32" height="14" fill="#fff" />
        </svg>
      )
    case 'bugemon':
      return (
        <svg className="toile" viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="60" fill="#d7f1ff" />
          <rect y="60" width="160" height="40" fill="#6fc47c" />
          <ellipse cx="112" cy="54" rx="34" ry="8" fill="#5bbf6a" />
          <ellipse cx="44" cy="88" rx="36" ry="9" fill="#5bbf6a" />
          <path d="M106 24h14l-9 14h10l-18 22 5-16h-9z" fill="#ff6b6b" stroke="#1a1a1a" strokeWidth="1.5" />
          <circle cx="112" cy="38" r="22" fill="none" stroke="#2bb673" strokeWidth="2.5" />
          <rect x="30" y="64" width="22" height="22" rx="6" fill="#2f5fd0" />
          <circle cx="41" cy="58" r="8" fill="#3b2a1a" />
          <path d="M33 56a8 5 0 0 1 16 0z" fill="#e63946" />
          <rect x="64" y="44" width="11" height="8" rx="3" fill="#e63946" />
          <rect x="64" y="48" width="11" height="4" fill="#fff" />
          <rect x="75" y="45.5" width="5" height="5" fill="#c8c8c8" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path key={i} d={`M${8 + i * 20} 100l3-9 3 9z`} fill="#2f7f43" />
          ))}
        </svg>
      )
    case 'matrice':
      return (
        <svg className="toile" viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#020a04" />
          {[...Array(14)].map((_, i) => (
            <text key={i} x={6 + i * 11} y={14 + ((i * 29) % 70)} fontSize="8" fill="#1fdc5a" opacity={0.3 + (i % 3) * 0.2} fontFamily="monospace">
              {['=', '1', '$', '0', '#', 'A', '%'][i % 7]}
            </text>
          ))}
          <rect x="44" y="30" width="72" height="20" rx="3" fill="#000" stroke="#1fdc5a" />
          <text x="80" y="44" textAnchor="middle" fontSize="11" fill="#1fdc5a" fontFamily="monospace" fontWeight="700">=SOMME()</text>
          <path d="M64 96l4-26h12l4 26z" fill="#0b0b0b" stroke="#1fdc5a" strokeWidth="0.8" />
          <circle cx="74" cy="64" r="6" fill="#e8c8a8" />
          <rect x="68.5" y="62" width="11" height="2.5" fill="#0b0b0b" />
          <ellipse cx="110" cy="80" rx="6" ry="3" fill="#3a6ff7" />
          <ellipse cx="124" cy="80" rx="6" ry="3" fill="#e63946" />
        </svg>
      )
    default:
      return (
        <svg className="toile" viewBox="0 0 160 100" aria-hidden="true">
          <rect width="160" height="100" fill="#1d192b" />
          <path d="M10 10h140v80H10z" fill="#2a2540" />
          <path d="M10 10q70 30 140 0v80q-70-20-140 0z" fill="#3a3356" />
          <text x="80" y="58" textAnchor="middle" fill="#f5b041" fontSize="12" fontFamily="Inter, sans-serif" fontWeight="700">
            Bientôt
          </text>
        </svg>
      )
  }
}
