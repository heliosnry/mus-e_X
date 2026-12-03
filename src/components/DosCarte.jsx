import EclatToken from './EclatToken.jsx'

/** Dos de carte TCG (même format 2.5 : 3.5). `type` colore le dos selon la capsule d'origine. */
export default function DosCarte({ type = 'archives', numero, indice }) {
  return (
    <div className={`dos-carte dos-carte--${type}`} aria-hidden={!numero}>
      <EclatToken size={54} title="" />
      {numero && <span className="dos-carte__numero mono">{numero}</span>}
      {indice && <span className="dos-carte__indice">« {indice} »</span>}
    </div>
  )
}
