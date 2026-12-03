/** Page provisoire pour les sections qui seront codées aux étapes suivantes. */
export default function AVenir({ titre, etape, description }) {
  return (
    <section className="conteneur section">
      <div className="verre a-venir">
        <p className="surtitre">Étape {etape} de la feuille de route</p>
        <h1 style={{ fontSize: 'var(--fs-2xl)' }}>{titre}</h1>
        <p className="doux">{description}</p>
      </div>
    </section>
  )
}
