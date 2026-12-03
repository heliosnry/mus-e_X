import { useEffect, useRef } from 'react'
import { COFFRE } from '../config/casino.js'
import TcgCard from './TcgCard.jsx'

/**
 * Fenêtre du Coffre du Concours Lépine (ouverte par 7 clics rapides sur le logo).
 * `butin` : la carte trouvée au premier passage, ou null si le coffre a déjà été vidé.
 */
export default function CoffreLepine({ butin, onFermer }) {
  const dialogue = useRef(null)

  // <dialog>.showModal() bloque le reste de la page et gère la touche Échap.
  // Pas de nettoyage : fermer ici déclencherait onFermer (et React relance les effets en mode strict).
  useEffect(() => {
    if (!dialogue.current.open) dialogue.current.showModal()
  }, [])

  return (
    <dialog ref={dialogue} className="verre coffre" onClose={onFermer} aria-labelledby="t-coffre">
      <p className="surtitre" style={{ color: 'var(--or-lepine)' }}>Concours Lépine · 1901</p>
      <h2 id="t-coffre">Le coffre s'ouvre…</h2>
      {butin ? (
        <>
          <p>
            Vous trouvez <strong className="or">{COFFRE.recompense} Éclats</strong> et une carte venue d'avant le musée.
          </p>
          <div className="coffre__carte">
            <TcgCard card={butin} numero={butin.numero} />
          </div>
        </>
      ) : (
        <p className="doux">…il est vide. Quelqu'un est déjà passé par là : vous, sans doute.</p>
      )}
      <form method="dialog">
        <button className="btn btn--cyan">Refermer le coffre</button>
      </form>
    </dialog>
  )
}
