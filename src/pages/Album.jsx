import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { BANQUE } from '../config/casino.js'
import { INVENTIONS, SECRETES } from '../data/index.js'
import TcgCard from '../components/TcgCard.jsx'
import DosCarte from '../components/DosCarte.jsx'
import Collections from '../components/Collections.jsx'

/** Album d'Archiviste : cartes 01/20 à 20/20, puis les 5 cartes secrètes. */
export default function Album() {
  const { collection, possede, doublons, recycler } = useBanque()
  const nbInventions = INVENTIONS.filter((c) => possede(c.id)).length
  const nbSecretes = SECRETES.filter((c) => possede(c.id)).length

  return (
    <div className="conteneur section album">
      <header className="entete-page">
        <div>
          <p className="surtitre">TCG · Collection</p>
          <h1>Album d'Archiviste</h1>
          <p className="doux">
            <span className="mono or">{nbInventions}/20</span> cartes ·{' '}
            <span className="mono">{nbSecretes}/5</span> anomalies secrètes
          </p>
        </div>
        <div className="album__actions">
          {doublons > 0 && (
            <button type="button" className="btn btn--plein" onClick={recycler}>
              Recycler {doublons} doublon{doublons > 1 ? 's' : ''} · +{doublons * BANQUE.recyclageDoublon} Éclats
            </button>
          )}
          <Link to="/atelier" className="btn btn--vip">Atelier de fusion</Link>
          <Link to="/boutique" className="btn btn--lien">Ouvrir des capsules</Link>
        </div>
      </header>

      <section aria-labelledby="t-inventions">
        <h2 id="t-inventions" className="sr-only">Inventions</h2>
        <ul className="grille-album">
          {INVENTIONS.map((c, i) => (
            <li key={c.id} style={{ '--i': i }}>
              {possede(c.id) ? (
                <div className="album__emplacement">
                  <TcgCard card={c} numero={c.numero} />
                  {collection[c.id] > 1 && <span className="album__exemplaires mono">×{collection[c.id]}</span>}
                </div>
              ) : (
                <div className="album__emplacement" aria-label={`Carte ${c.numero} non obtenue`}>
                  <DosCarte type={c.capsule} numero={c.numero} />
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <Collections />

      <section aria-labelledby="t-secretes">
        <h2 id="t-secretes">Anomalies secrètes</h2>
        <p className="doux">Elles ne sortent d'aucune capsule. Chacune se cache quelque part sur le site.</p>
        <ul className="grille-album">
          {SECRETES.map((c, i) => (
            <li key={c.id} style={{ '--i': i }}>
              <div className="album__emplacement" aria-label={possede(c.id) ? undefined : `Carte secrète ${c.numero} non découverte`}>
                {possede(c.id) ? (
                  <TcgCard card={c} numero={c.numero} />
                ) : (
                  <DosCarte type="anomalie" numero={c.numero} indice={c.indice} />
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
