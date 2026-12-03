/** Page provisoire pour les sections qui seront codées plus tard. */
export default function AVenir({ titre, description }) {
  return (
    <section className="conteneur section">
      <div className="verre a-venir">
        <p className="surtitre">Bientôt dans le musée</p>
        <h1 style={{ fontSize: 'var(--fs-2xl)' }}>{titre}</h1>
        <p className="doux">{description}</p>
      </div>
    </section>
  )
}
