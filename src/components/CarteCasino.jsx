// Symboles de domaine, dessinés en texte (pas d'emoji : rendu identique partout).
const SYMBOLES = {
  'Santé & Vivant': '✚',
  'Numérique & IA': '◆',
  'Énergie & Climat': 'ϟ',
  'Espace & Matériaux': '✦',
}

/**
 * Carte de table de jeu, dans le style du dos fourni (métal brossé noir, cadre argent, accents rouges).
 * - type 'brevet' : carte = { annee, titre, domaine, valeur }
 * - type 'module' : carte = { valeur, nom, serendipite }
 * `cachee` montre le dos ; passer à false retourne la carte en 3D. `index` décale la distribution.
 */
export default function CarteCasino({ carte, type = 'brevet', cachee = false, index = 0, gagnante = false }) {
  return (
    <div
      className={`carte-casino${cachee ? '' : ' carte-casino--visible'}${gagnante ? ' carte-casino--gagnante' : ''}`}
      style={{ '--i': index }}
      aria-label={cachee ? 'Carte face cachée' : libelle(carte, type)}
      role="img"
    >
      <div className="carte-casino__interieur">
        <div className="carte-casino__face carte-casino__face--dos" style={{ backgroundImage: 'url(/jeux/dos-carte.webp)' }} />
        <div className="carte-casino__face carte-casino__face--recto">
          {type === 'module' ? <FaceModule carte={carte} /> : <FaceBrevet carte={carte} />}
        </div>
      </div>
    </div>
  )
}

function FaceBrevet({ carte }) {
  const symbole = SYMBOLES[carte.domaine] ?? '◆'
  return (
    <>
      <span className="carte-casino__coin">
        <strong>{String(carte.annee).slice(2)}</strong>
        <span>{symbole}</span>
      </span>
      <span className="carte-casino__coin carte-casino__coin--bas">
        <strong>{String(carte.annee).slice(2)}</strong>
        <span>{symbole}</span>
      </span>
      <span className="carte-casino__anneau" aria-hidden="true" />
      <span className="carte-casino__symbole">{symbole}</span>
      <span className="carte-casino__annee">{carte.annee}</span>
      <span className="carte-casino__titre">{carte.titre}</span>
      <span className="carte-casino__valeur">Impact {carte.valeur}</span>
    </>
  )
}

function FaceModule({ carte }) {
  return (
    <>
      <span className="carte-casino__coin">
        <strong>{carte.serendipite ? 'S' : carte.valeur}</strong>
        <span>ϟ</span>
      </span>
      <span className="carte-casino__coin carte-casino__coin--bas">
        <strong>{carte.serendipite ? 'S' : carte.valeur}</strong>
        <span>ϟ</span>
      </span>
      <span className="carte-casino__anneau" aria-hidden="true" />
      <span className="carte-casino__symbole carte-casino__symbole--chiffre">
        {carte.serendipite ? '1/11' : carte.valeur}
        <small>GW</small>
      </span>
      <span className="carte-casino__titre">{carte.nom}</span>
      {carte.serendipite && <span className="carte-casino__valeur">Vaut 11 ou 1</span>}
    </>
  )
}

function libelle(carte, type) {
  if (type === 'module') return carte.serendipite ? 'Module Sérendipité, 11 ou 1 gigawatt' : `${carte.nom}, ${carte.valeur} gigawatts`
  return `${carte.titre}, ${carte.annee}, ${carte.domaine}, impact ${carte.valeur}`
}
