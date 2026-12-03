import { Link } from 'react-router-dom'

/**
 * Index éditorial (composant 5 de la charte) : lignes séparées par un filet Lin Doux,
 * numéro « 01 » en laiton, titre serif à gauche, signe fin à droite.
 * elements : [{ to, titre, texte }]
 */
export default function Index({ elements }) {
  return (
    <ol className="index">
      {elements.map((e, i) => (
        <li key={e.to}>
          <Link to={e.to} className="index__ligne">
            <span className="numero-editorial">{String(i + 1).padStart(2, '0')}</span>
            <span className="index__corps">
              <span className="index__titre">{e.titre}</span>
              {e.texte && <span className="index__texte">{e.texte}</span>}
            </span>
            <span className="index__signe" aria-hidden="true">+</span>
          </Link>
        </li>
      ))}
    </ol>
  )
}
