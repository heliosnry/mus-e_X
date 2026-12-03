import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { JURY } from '../config/progression.js'

/**
 * Mode Inspecteur (cahier §5) : outils pour que le jury voie tout le site en deux minutes.
 * S'ouvre avec ?jury=1 dans l'adresse ou le lien « Mode Inspecteur » du pied de page.
 */
export default function PanneauJury({ onFermer, auto = false }) {
  const banque = useBanque()
  const dialogue = useRef(null)

  useEffect(() => {
    if (!dialogue.current.open) dialogue.current.showModal()
    if (auto) banque.activerJury()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <dialog ref={dialogue} className="verre jury" onClose={onFermer} aria-labelledby="t-jury">
      <p className="surtitre">Mode Inspecteur</p>
      <h2 id="t-jury">Panneau du jury</h2>
      <p className="doux petit">
        {banque.jury.actif ? `Mode activé : ${JURY.credit} Éclats ont été crédités.` : 'Activez le mode pour recevoir des Éclats de démonstration.'}
      </p>
      <div className="jury__actions">
        {!banque.jury.actif && (
          <button type="button" className="btn btn--plein" onClick={banque.activerJury}>
            Activer · +{JURY.credit} Éclats
          </button>
        )}
        <button
          type="button"
          className={`btn ${banque.jury.forcerSecret ? 'btn--vip' : 'btn--lien'}`}
          onClick={() => banque.garantirSecret(!banque.jury.forcerSecret)}
        >
          {banque.jury.forcerSecret ? '✓ Prochain tirage secret garanti' : 'Garantir la carte secrète au prochain tirage'}
        </button>
        <button type="button" className="btn btn--lien" onClick={banque.remplirAlbum}>Remplir l'album (20 cartes)</button>
        <button type="button" className="btn btn--lien" onClick={banque.reveleSecretes}>Révéler les 5 cartes secrètes</button>
        <button type="button" className="btn btn--fantome" onClick={() => window.confirm('Effacer toute la partie ?') && banque.reinitialiser()}>
          Réinitialiser la partie
        </button>
      </div>
      <p className="doux petit">
        Le tirage garanti s'applique à la prochaine partie de machine à sous (7-7-7, carte 21/20). Raccourcis :{' '}
        <Link to="/salon" onClick={() => dialogue.current.close()}>Salon</Link> ·{' '}
        <Link to="/coulisses" onClick={() => dialogue.current.close()}>Coulisses du hasard</Link> ·{' '}
        <Link to="/profil" onClick={() => dialogue.current.close()}>Profil</Link>
      </p>
      <form method="dialog">
        <button className="btn btn--fantome">Fermer</button>
      </form>
    </dialog>
  )
}
