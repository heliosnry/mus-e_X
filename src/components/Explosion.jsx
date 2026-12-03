/**
 * Gerbe de particules (gains, ouverture de capsule). Purement décorative.
 * Changer la `key` du composant relance l'animation.
 * `couleurs` : liste de couleurs CSS ; `nombre` : quantité de particules ; `portee` : distance en px.
 */
export default function Explosion({ couleurs = ['#F59E0B', '#FCD34D'], nombre = 28, portee = 160 }) {
  return (
    <div className="explosion" aria-hidden="true">
      {Array.from({ length: nombre }, (_, i) => {
        const angle = (i / nombre) * Math.PI * 2 + bruit(i, 1) * 0.6
        const distance = portee * (0.45 + bruit(i, 2) * 0.55)
        return (
          <span
            key={i}
            className="explosion__particule"
            style={{
              '--x': `${(Math.cos(angle) * distance).toFixed(1)}px`,
              '--y': `${(Math.sin(angle) * distance).toFixed(1)}px`,
              '--r': `${Math.round(bruit(i, 3) * 540 - 270)}deg`,
              '--taille': `${(6 + bruit(i, 4) * 8).toFixed(1)}px`,
              background: couleurs[i % couleurs.length],
              animationDelay: `${Math.round(bruit(i, 5) * 120)}ms`,
            }}
          />
        )
      })}
    </div>
  )
}

/**
 * Pseudo-hasard déterministe dans [0, 1[ : même entrée → même sortie.
 * Le rendu reste « pur » (règle de React) tout en donnant un aspect irrégulier.
 */
function bruit(i, k) {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return x - Math.floor(x)
}
