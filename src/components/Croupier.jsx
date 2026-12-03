/**
 * Chronos en croupier. Zoom léger au survol, et zoom + lueur de l'œil quand il se passe
 * quelque chose (`actif`, relancé à chaque nouvelle réplique grâce à la clé `cle`).
 * humeur : 'neutre' | 'confiant' | 'prudent' | 'gagne' | 'perd'
 */
export default function Croupier({ replique, humeur = 'neutre', cle = 0 }) {
  return (
    <figure className={`croupier croupier--${humeur}`}>
      <div key={cle} className={`croupier__cadre${cle ? ' croupier__cadre--actif' : ''}`}>
        <img src="/jeux/chronos-croupier.webp" alt="Chronos, le croupier du salon" className="croupier__image" />
        <span className="croupier__oeil" aria-hidden="true" />
        <span className="badge badge--live croupier__badge">Live</span>
      </div>
      {replique && (
        <figcaption key={`r-${cle}`} className="croupier__bulle" aria-live="polite">
          <span className="croupier__nom">Chronos</span>
          {replique}
        </figcaption>
      )}
    </figure>
  )
}
