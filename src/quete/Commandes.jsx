/**
 * Boutons tactiles des mini-jeux : chaque bouton simule une touche du clavier,
 * pour que les jeux restent jouables sur téléphone.
 */
export default function Commandes({ touches, boutons }) {
  function presser(code) {
    touches.current.enfoncees.add(code)
    touches.current.appuis.push(code)
  }
  function relacher(code) {
    touches.current.enfoncees.delete(code)
  }
  return (
    <div className="jeu-commandes" aria-hidden="true">
      {boutons.map((b) => (
        <button
          key={b.code}
          type="button"
          tabIndex={-1}
          className={`jeu-commandes__bouton${b.large ? ' jeu-commandes__bouton--large' : ''}`}
          onPointerDown={(e) => {
            e.preventDefault()
            e.currentTarget.setPointerCapture?.(e.pointerId)
            presser(b.code)
          }}
          onPointerUp={() => relacher(b.code)}
          onPointerCancel={() => relacher(b.code)}
          onContextMenu={(e) => e.preventDefault()}
        >
          {b.label}
        </button>
      ))}
    </div>
  )
}
