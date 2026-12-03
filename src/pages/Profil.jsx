import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { RECOMPENSE_MISSION } from '../config/progression.js'
import Missions from '../components/Missions.jsx'

const JEUX = [
  ['roulette', 'Roulette Temporelle'],
  ['bourse', "Bourse de l'Innovation"],
  ['machine', 'Machine à sous'],
  ['brevets', 'Bataille de Brevets'],
  ['gigawatts', '21 Gigawatts'],
  ['mines', 'Mines des brevets'],
]

/** Profil du visiteur : avatar, statistiques, missions du jour et succès. */
export default function Profil() {
  const banque = useBanque()
  const avatar = banque.avatars.find((a) => a.id === banque.avatar) ?? banque.avatars[0]
  const obtenus = banque.succes.filter((s) => s.obtenu).length
  const n = (e) => banque.compteurs[e] ?? 0

  return (
    <div className="conteneur section profil">
      <header className="profil__entete verre">
        <span className="avatar-profil" aria-hidden="true">{avatar.glyphe}</span>
        <div>
          <p className="surtitre">Profil du visiteur</p>
          <h1>{avatar.nom}</h1>
          <p className="doux">
            {obtenus}/{banque.succes.length} succès · plus gros gain : <span className="or mono">{banque.plusGrosGain ?? 0} Éclats</span>
          </p>
        </div>
      </header>

      <section aria-labelledby="t-avatars">
        <h2 id="t-avatars">Avatars</h2>
        <ul className="avatars">
          {banque.avatars.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                className={`avatar-choix${a.id === banque.avatar ? ' avatar-choix--actif' : ''}`}
                onClick={() => banque.choisirAvatar(a.id)}
                disabled={!a.debloque}
                title={a.debloque ? a.nom : `Se débloque avec le succès « ${banque.succes.find((s) => s.id === a.succes)?.nom} »`}
              >
                <span className="avatar-choix__glyphe">{a.debloque ? a.glyphe : '?'}</span>
                <span className="avatar-choix__nom">{a.debloque ? a.nom : 'Verrouillé'}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="t-missions">
        <h2 id="t-missions">Missions du jour</h2>
        <p className="doux">{RECOMPENSE_MISSION} Éclats par mission, et une Capsule Sérendipité pour les trois. Nouvelles missions chaque jour.</p>
        <Missions />
      </section>

      <section aria-labelledby="t-stats">
        <h2 id="t-stats">Statistiques</h2>
        <table className="stats">
          <thead>
            <tr><th>Jeu</th><th>Parties</th><th>Victoires</th><th>Taux</th></tr>
          </thead>
          <tbody>
            {JEUX.map(([id, nom]) => {
              const parties = n(`partie:${id}`)
              const victoires = n(`victoire:${id}`)
              return (
                <tr key={id}>
                  <td>{nom}</td>
                  <td className="mono">{parties}</td>
                  <td className="mono">{victoires}</td>
                  <td className="mono">{parties ? `${Math.round((victoires / parties) * 100)} %` : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="doux petit">
          Capsules ouvertes : {n('capsule')} · fusions : {n('fusion')} · jackpots : {n('jackpot')} ·{' '}
          <Link to="/coulisses" className="or">voir les vraies probabilités</Link>
        </p>
      </section>

      <section aria-labelledby="t-succes">
        <h2 id="t-succes">Succès</h2>
        <ul className="succes">
          {banque.succes.map((s) => (
            <li key={s.id} className={`succes__item${s.obtenu ? ' succes__item--obtenu' : ''}`}>
              <span className="succes__icone" aria-hidden="true">{s.obtenu ? '★' : '☆'}</span>
              <span>
                <strong>{s.nom}</strong>
                <span className="doux petit">{s.texte}</span>
              </span>
              {s.obtenu && <span className="badge badge--vip">Obtenu</span>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
