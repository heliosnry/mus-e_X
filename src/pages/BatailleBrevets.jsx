import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { BREVETS, MISES } from '../config/casino.js'
import { INVENTIONS } from '../data/index.js'
import {
  COMBINAISONS, attitudeChronos, chronosSeCouche, creerPaquetBrevets, evaluerMain, forceMain, melanger, reglerBrevets,
} from '../casino/cartes.js'
import { aleatoire } from '../casino/moteur.js'
import { replique } from '../casino/repliques.js'
import { jouer } from '../son/sons.js'
import ChoixMise from '../components/ChoixMise.jsx'
import Croupier from '../components/Croupier.jsx'
import CarteCasino from '../components/CarteCasino.jsx'

const PAQUET = creerPaquetBrevets(INVENTIONS)
const COMBOS_BLUFF = ['Suite Chronologique', 'Triplé de Décennie', 'Couleur de Domaine']

/**
 * Bataille de Brevets : poker à 3 cartes contre Chronos.
 * Ante → vous voyez vos 3 brevets, Chronos commente (et bluffe parfois) → Passer, Suivre ou Relancer.
 */
export default function BatailleBrevets() {
  const banque = useBanque()
  const [ante, setAnte] = useState(MISES[1])
  const [phase, setPhase] = useState('mise') // mise | decision | fin
  const [donne, setDonne] = useState(null) // { joueur, chronos, attitude, bluff }
  const [revele, setRevele] = useState(false)
  const [resultat, setResultat] = useState(null)
  const [parole, setParole] = useState({ texte: replique('brevets', 'accueil', () => 0), humeur: 'neutre', cle: 0 })
  const minuteries = useRef([])
  useEffect(() => () => minuteries.current.forEach(clearTimeout), [])

  const dire = (texte, humeur = 'neutre') => setParole((p) => ({ texte, humeur, cle: p.cle + 1 }))
  const evalJoueur = useMemo(() => (donne ? evaluerMain(donne.joueur) : null), [donne])

  function distribuer() {
    if (!banque.debiter(ante, 'Bataille de Brevets : ante')) return
    const p = melanger(PAQUET)
    const joueur = p.slice(0, 3)
    const chronos = p.slice(3, 6)
    const { attitude, bluff } = attitudeChronos(chronos)
    setDonne({ joueur, chronos, attitude, bluff })
    setRevele(false)
    setResultat(null)
    setPhase('decision')
    jouer('carte')
    const combo = COMBOS_BLUFF[Math.floor(aleatoire() * COMBOS_BLUFF.length)]
    minuteries.current.push(setTimeout(() => dire(replique('brevets', attitude, aleatoire, combo), attitude), 900))
  }

  function decider(decision) {
    const supplement = decision === 'relancer' ? 2 * ante : decision === 'suivre' ? ante : 0
    if (supplement && !banque.debiter(supplement, `Bataille de Brevets : ${decision}`)) return
    const seCouche = decision === 'relancer' && chronosSeCouche(donne.chronos)
    const r = reglerBrevets({ decision, ante, joueur: donne.joueur, chronos: donne.chronos, seCouche })
    const engage = ante + supplement
    setPhase('fin')

    if (decision === 'passer') {
      dire(replique('brevets', 'passe'), 'neutre')
    } else if (seCouche) {
      dire(replique('brevets', 'couche'), 'perd')
    } else {
      dire(replique('brevets', decision), donne.attitude)
      // Chronos retourne ses cartes, puis commente l'issue (et avoue un éventuel bluff).
      minuteries.current.push(setTimeout(() => setRevele(true), 700))
      minuteries.current.push(
        setTimeout(() => {
          const forte = forceMain(donne.chronos) >= 0.5
          const aveu = donne.attitude === 'confiant' && !forte
            ? replique('brevets', 'bluffDevoile')
            : donne.attitude === 'prudent' && forte ? replique('brevets', 'modesteDevoile') : ''
          const categorie = r.issue === 'gagne' ? 'gagne' : r.issue === 'egalite' ? 'egalite' : 'perdu'
          dire(replique('brevets', categorie) + aveu, r.issue === 'gagne' ? 'perd' : 'gagne')
        }, 1900),
      )
    }
    if (r.rendu) banque.crediter(r.rendu, `Bataille de Brevets : ${r.issue}`)
    const bluffBattu = r.issue === 'gagne' && donne.attitude === 'confiant' && forceMain(donne.chronos) < 0.5
    banque.noter(
      'partie:brevets',
      ...(decision === 'relancer' ? ['relance:brevets'] : []),
      ...(['gagne', 'couche'].includes(r.issue) ? ['victoire:brevets'] : []),
      ...(bluffBattu ? ['bluff'] : []),
    )
    // « Bluff » = Chronos jouait la confiance avec une main faible (affiché seulement si ses cartes sont dévoilées).
    const bluffVrai = donne.attitude === 'confiant' && forceMain(donne.chronos) < 0.5
    setResultat({ ...r, engage, bluff: bluffVrai && !seCouche && decision !== 'passer' })
  }

  const evalChronos = donne && revele ? evaluerMain(donne.chronos) : null
  const peutSuivre = banque.solde >= ante
  const peutRelancer = banque.solde >= 2 * ante

  return (
    <div className="conteneur section jeu-table">
      <nav className="fil" aria-label="Fil d'Ariane">
        <Link to="/salon">Salon</Link> / <span>Bataille de Brevets</span>
      </nav>

      <header className="jeu-table__entete">
        <div>
          <span className="badge badge--live">Live</span> <span className="badge badge--nouveau">Nouveau</span>
          <h1>
            Bataille de <em>Brevets</em>
          </h1>
          <p className="doux">Trois inventions chacun. Chronos commente sa main… et il lui arrive de bluffer.</p>
        </div>
      </header>

      <div className="table">
        <div className="table__croupier">
          <Croupier replique={parole.texte} humeur={parole.humeur} cle={parole.cle} />
        </div>

        <div className="table__tapis">
          <section className="main main--chronos" aria-label="Main de Chronos">
            <div className="main__entete">
              <span className="surtitre">Chronos</span>
              {evalChronos && <span className="combo">{evalChronos.nom}</span>}
              {donne && phase === 'decision' && (
                <span className={`badge ${donne.attitude === 'confiant' ? 'badge--live' : 'badge--neutre'}`}>
                  {donne.attitude === 'confiant' ? 'Semble confiant' : 'Semble hésitant'}
                </span>
              )}
            </div>
            <div className="main__cartes">
              {(donne?.chronos ?? [null, null, null]).map((c, i) =>
                c ? (
                  <CarteCasino key={c.id + i} carte={c} cachee={!revele} index={i + 3} />
                ) : (
                  <div key={i} className="emplacement" />
                ),
              )}
            </div>
          </section>

          <section className="main main--joueur" aria-label="Votre main">
            <div className="main__entete">
              <span className="surtitre">Vous</span>
              {evalJoueur && <span className="combo combo--joueur">{evalJoueur.nom}</span>}
            </div>
            <div className="main__cartes">
              {(donne?.joueur ?? [null, null, null]).map((c, i) =>
                c ? (
                  <CarteCasino key={c.id + i} carte={c} index={i} gagnante={resultat?.issue === 'gagne'} />
                ) : (
                  <div key={i} className="emplacement" />
                ),
              )}
            </div>
          </section>
        </div>

        <aside className="verre table__panneau">
          {phase === 'decision' ? (
            <>
              <p className="surtitre">Votre décision · ante {ante} Éclats</p>
              <button type="button" className="btn btn--plein btn--grand" onClick={() => decider('relancer')} disabled={!peutRelancer}>
                Relancer · {2 * ante}
              </button>
              <button type="button" className="btn btn--lien" onClick={() => decider('suivre')} disabled={!peutSuivre}>
                Suivre · {ante}
              </button>
              <button type="button" className="btn btn--fantome" onClick={() => decider('passer')}>
                Passer (perdre l'ante)
              </button>
            </>
          ) : (
            <>
              <ChoixMise mise={ante} setMise={setAnte} />
              <button type="button" className="btn btn--plein btn--grand" onClick={distribuer} disabled={banque.solde < ante}>
                {phase === 'fin' ? 'Nouvelle donne' : 'Distribuer'} · ante {ante}
              </button>
            </>
          )}

          <div className="jeu__resultat" role="status">
            {resultat && <Resultat {...resultat} />}
          </div>

          <details className="regles-jeu">
            <summary>Combinaisons et gains</summary>
            <ol>
              {COMBINAISONS.map((c) => (
                <li key={c.rang}>
                  <strong>{c.nom}</strong>
                  <span className="doux">{c.aide}</span>
                </li>
              ))}
            </ol>
            <p className="doux petit">
              Abattage gagné : mise × {BREVETS.gainAbattage}. Prime sur l'ante, même si vous perdez : Triplé ×{BREVETS.primes[3]}, Suite ×
              {BREVETS.primes[4]}. Si Chronos se couche face à une relance, vous gagnez une ante.
            </p>
          </details>
        </aside>
      </div>
    </div>
  )
}

function Resultat({ issue, rendu, engage, bluff }) {
  const net = rendu - engage
  const titres = { passe: 'Vous passez', couche: 'Chronos se couche', gagne: 'Victoire', perdu: 'Chronos l’emporte', egalite: 'Égalité' }
  return (
    <>
      <p className={net > 0 ? 'gagne' : net < 0 ? 'perdu' : 'doux'}>
        {titres[issue]} · {net > 0 ? `+${net}` : net} Éclats
      </p>
      {bluff && <span className="badge badge--vip">C’était un bluff</span>}
    </>
  )
}
