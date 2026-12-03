import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBanque } from '../banque/contexte.js'
import { GIGAWATTS, MISES } from '../config/casino.js'
import { estNaturel, reglerGigawatts, tirerModule, totalPrototype } from '../casino/cartes.js'
import { aleatoire } from '../casino/moteur.js'
import { replique } from '../casino/repliques.js'
import { jouer } from '../son/sons.js'
import ChoixMise from '../components/ChoixMise.jsx'
import Croupier from '../components/Croupier.jsx'
import CarteCasino from '../components/CarteCasino.jsx'

const PAUSE_MS = 750 // délai entre deux modules tirés par Chronos

/**
 * 21 Gigawatts : blackjack contre Chronos. Chaque carte est un module d'énergie (2 à 10 GW,
 * Sérendipité = 11 ou 1). Approchez 21 sans surchauffer ; Chronos tire jusqu'à 17.
 */
export default function Gigawatts() {
  const banque = useBanque()
  const [mise, setMise] = useState(MISES[1])
  const [phase, setPhase] = useState('mise') // mise | joueur | chronos | fin
  const [joueur, setJoueur] = useState([])
  const [chronos, setChronos] = useState([])
  const [cacheeVisible, setCacheeVisible] = useState(false)
  const [miseEnJeu, setMiseEnJeu] = useState(0)
  const [resultat, setResultat] = useState(null)
  const [parole, setParole] = useState({ texte: replique('gigawatts', 'accueil', () => 0), humeur: 'neutre', cle: 0 })
  const minuteries = useRef([])
  useEffect(() => () => minuteries.current.forEach(clearTimeout), [])

  const dire = (texte, humeur = 'neutre') => setParole((p) => ({ texte, humeur, cle: p.cle + 1 }))
  const plus = (ms, f) => minuteries.current.push(setTimeout(f, ms))

  function terminer(mainJoueur, mainChronos, enJeu) {
    const r = reglerGigawatts(mainJoueur, mainChronos, enJeu)
    let capsule = false
    if (r.rendu) banque.crediter(r.rendu, `21 Gigawatts : ${r.issue}`)
    banque.noter('partie:gigawatts', ...(['gagne', 'naturel'].includes(r.issue) ? ['victoire:gigawatts'] : []), ...(r.issue === 'naturel' ? ['naturel'] : []))
    if (r.issue === 'naturel' && aleatoire() < GIGAWATTS.chanceCapsuleNaturel) {
      banque.gagnerCapsule('serendipite')
      capsule = true
    }
    const chronosSurchauffe = totalPrototype(mainChronos).total > GIGAWATTS.seuil
    const categorie = r.issue === 'gagne' && chronosSurchauffe ? 'chronosSurchauffe' : r.issue
    dire(replique('gigawatts', categorie), ['gagne', 'naturel'].includes(r.issue) ? 'perd' : r.issue === 'egalite' ? 'neutre' : 'gagne')
    setResultat({ ...r, mise: enJeu, capsule })
    setPhase('fin')
  }

  function distribuer() {
    if (!banque.debiter(mise, '21 Gigawatts : mise')) return
    const j = [tirerModule(), tirerModule()]
    const c = [tirerModule(), tirerModule()]
    setJoueur(j)
    setChronos(c)
    setCacheeVisible(false)
    setMiseEnJeu(mise)
    setResultat(null)
    setPhase('joueur')
    jouer('carte')

    if (estNaturel(j)) {
      setCacheeVisible(true)
      plus(900, () => terminer(j, c, mise))
      return
    }
    // Chronos commente sa carte cachée… en disant vrai seulement 65 % du temps.
    const forte = c[1].valeur >= 7
    const ditVrai = aleatoire() < GIGAWATTS.veriteChronos
    const annonceForte = ditVrai ? forte : !forte
    plus(800, () => dire(replique('gigawatts', annonceForte ? 'cacheeForte' : 'cacheeFaible'), annonceForte ? 'confiant' : 'prudent'))
  }

  function tirer() {
    const j = [...joueur, tirerModule()]
    setJoueur(j)
    if (totalPrototype(j).total > GIGAWATTS.seuil) {
      setCacheeVisible(true)
      plus(600, () => terminer(j, chronos, miseEnJeu))
    } else {
      dire(replique('gigawatts', 'tirer'))
    }
  }

  // Chronos dévoile sa carte cachée puis tire ses modules un par un, jusqu'à 17 GW.
  function tourDeChronos(mainJoueur, enJeu) {
    setPhase('chronos')
    setCacheeVisible(true)
    let c = [...chronos]
    let attente = PAUSE_MS
    while (totalPrototype(c).total < GIGAWATTS.chronosSeStabiliseA) {
      c = [...c, tirerModule()]
      const etat = c
      plus(attente, () => setChronos(etat))
      attente += PAUSE_MS
    }
    const final = c
    plus(attente, () => terminer(mainJoueur, final, enJeu))
  }

  function stabiliser() {
    dire(replique('gigawatts', 'stabiliser'))
    tourDeChronos(joueur, miseEnJeu)
  }

  function doubler() {
    if (!banque.debiter(miseEnJeu, '21 Gigawatts : double')) return
    const enJeu = miseEnJeu * 2
    setMiseEnJeu(enJeu)
    const j = [...joueur, tirerModule()]
    setJoueur(j)
    dire(replique('gigawatts', 'doubler'), 'confiant')
    if (totalPrototype(j).total > GIGAWATTS.seuil) {
      setCacheeVisible(true)
      plus(700, () => terminer(j, chronos, enJeu))
    } else {
      plus(600, () => tourDeChronos(j, enJeu))
    }
  }

  const tJ = totalPrototype(joueur).total
  const visibleChronos = cacheeVisible ? chronos : chronos.slice(0, 1)
  const tC = totalPrototype(visibleChronos).total
  const peutDoubler = phase === 'joueur' && joueur.length === 2 && banque.solde >= miseEnJeu

  return (
    <div className="conteneur section jeu-table">
      <nav className="fil" aria-label="Fil d'Ariane">
        <Link to="/salon">Salon</Link> / <span>21 Gigawatts</span>
      </nav>

      <header className="jeu-table__entete">
        <div>
          <span className="badge badge--live">Live</span> <span className="badge badge--nouveau">Nouveau</span>
          <h1>
            21 <em>Gigawatts</em>
          </h1>
          <p className="doux">Stabilisez votre prototype au plus près de 21 GW. Au-delà : surchauffe.</p>
        </div>
      </header>

      <div className="table">
        <div className="table__croupier">
          <Croupier replique={parole.texte} humeur={parole.humeur} cle={parole.cle} />
        </div>

        <div className="table__tapis">
          <section className="main main--chronos" aria-label="Prototype de Chronos">
            <div className="main__entete">
              <span className="surtitre">Chronos</span>
              {chronos.length > 0 && <Jauge total={tC} partiel={!cacheeVisible} />}
            </div>
            <div className="main__cartes">
              {chronos.length ? (
                chronos.map((c, i) => <CarteCasino key={i} carte={c} type="module" cachee={i === 1 && !cacheeVisible} index={i} />)
              ) : (
                <><div className="emplacement" /><div className="emplacement" /></>
              )}
            </div>
          </section>

          <section className="main main--joueur" aria-label="Votre prototype">
            <div className="main__entete">
              <span className="surtitre">Vous</span>
              {joueur.length > 0 && <Jauge total={tJ} />}
            </div>
            <div className="main__cartes">
              {joueur.length ? (
                joueur.map((c, i) => (
                  <CarteCasino key={i} carte={c} type="module" index={i} gagnante={['gagne', 'naturel'].includes(resultat?.issue)} />
                ))
              ) : (
                <><div className="emplacement" /><div className="emplacement" /></>
              )}
            </div>
          </section>
        </div>

        <aside className="verre table__panneau">
          {phase === 'joueur' ? (
            <>
              <p className="surtitre">Mise en jeu · {miseEnJeu} Éclats</p>
              <button type="button" className="btn btn--plein btn--grand" onClick={tirer}>Tirer un module</button>
              <button type="button" className="btn btn--lien" onClick={stabiliser}>Stabiliser</button>
              <button type="button" className="btn btn--vip" onClick={doubler} disabled={!peutDoubler}>
                Doubler · +{miseEnJeu}
              </button>
            </>
          ) : phase === 'chronos' ? (
            <p className="doux">Chronos branche ses modules…</p>
          ) : (
            <>
              <ChoixMise mise={mise} setMise={setMise} />
              <button type="button" className="btn btn--plein btn--grand" onClick={distribuer} disabled={banque.solde < mise}>
                {phase === 'fin' ? 'Nouveau prototype' : 'Distribuer'} · {mise}
              </button>
            </>
          )}

          <div className="jeu__resultat" role="status">
            {resultat && (
              <>
                <p className={resultat.rendu > resultat.mise ? 'gagne' : resultat.rendu < resultat.mise ? 'perdu' : 'doux'}>
                  {{ surchauffe: 'Surchauffe', naturel: '21 GW parfaits', gagne: 'Victoire', perdu: 'Chronos l’emporte', egalite: 'Égalité' }[resultat.issue]}
                  {' · '}
                  {resultat.rendu - resultat.mise > 0 ? `+${resultat.rendu - resultat.mise}` : resultat.rendu - resultat.mise} Éclats
                </p>
                {resultat.capsule && (
                  <p>
                    <span className="badge badge--vip">Plaque Sérendipité</span> Une Capsule Sérendipité vous attend à la{' '}
                    <Link to="/boutique">boutique</Link>.
                  </p>
                )}
              </>
            )}
          </div>

          <details className="regles-jeu">
            <summary>Règles et gains</summary>
            <ul>
              <li>Modules de 2 à 10 GW ; la Sérendipité vaut 11, ou 1 si vous dépassez 21.</li>
              <li>Chronos tire jusqu'à {GIGAWATTS.chronosSeStabiliseA} GW. Il commente sa carte cachée… sans toujours dire vrai.</li>
              <li>Victoire : mise × 2. 21 GW en deux modules : mise × {GIGAWATTS.gainNaturel} et 1 chance sur 4 de gagner une Capsule Sérendipité.</li>
              <li>Doubler : mise doublée, un seul module de plus.</li>
            </ul>
          </details>
        </aside>
      </div>
    </div>
  )
}

/** Jauge de puissance du prototype, de 0 à 21 GW (rouge au-delà). */
function Jauge({ total, partiel = false }) {
  const surchauffe = total > GIGAWATTS.seuil
  return (
    <span className={`jauge-gw${surchauffe ? ' jauge-gw--surchauffe' : ''}${total === GIGAWATTS.seuil ? ' jauge-gw--parfait' : ''}`}>
      <span className="jauge-gw__valeur mono">
        {total}
        {partiel ? '+?' : ''} GW
      </span>
      <span className="jauge-gw__piste">
        <span className="jauge-gw__barre" style={{ width: `${Math.min(100, (total / GIGAWATTS.seuil) * 100)}%` }} />
      </span>
    </span>
  )
}
