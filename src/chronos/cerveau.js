/**
 * Cerveau de Chronos, le guide du musée. Aucune IA externe : il corrige les fautes de frappe,
 * reconnaît le sujet de la question par mots-clés, se souvient de la conversation, puis compose
 * sa réponse à partir des données du musée, de la bourse, des règles des jeux et de la partie.
 *
 * Fonction pure : les données et la mémoire sont passées en paramètre (testable avec Node).
 *   const chronos = creerChronos({ inventions, secretes, historique, evenements })
 *   const r = chronos.repondre('Raconte-moi CRISPR', contexte, memoire)
 *   → { texte, liens?, carte?, debloquer?, suggestions?, memoire }
 */
import { ALIAS, AMBIGUS, DEFINITIONS, MOTS_VIDES, PAROLES, RARETES_MOTS, SUJETS, THEMES } from './connaissances.js'
import { creerCorrecteur, decouper, normaliser } from './texte.js'
import { CAPSULES } from '../config/capsules.js'
import { RARETES } from '../config/rarities.js'
import { BANQUE, BOURSE, BREVETS, GIGAWATTS, MACHINE, ROULETTE } from '../config/casino.js'

export { normaliser }

const auHasard = (liste, h) => liste[Math.floor(h() * liste.length)]
const pct = (x) => `${x >= 0 ? '+' : ''}${Math.round(x * 100)} %`

// Ce que la question demande à propos d'une invention.
// L'ordre compte : « Quand a été inventé… » doit répondre à « quand », pas à « qui ».
const FACETTES = [
  ['quand', /\b(quand|date|quelle annee|en quelle)\b/],
  ['qui', /\b(qui|inventeur|inventeurs|invente|inventee|inventes|createur|cree|decouvert|decouvreur|origine|auteur|auteurs)\b/],
  ['anecdote', /\b(pourquoi|anecdote|secret|archive|histoire|plus|encore|detail|details|suite|curiosite|anecdotes)\b/],
  ['trouver', /\b(rarete|rare|ou trouver|trouver|capsule)\b/],
  ['stats', /\b(impact|statistique|statistiques|stats|note|score|sérendipite)\b/],
]
const PRONOM = /\b(il|elle|ca|cela|celle ci|celui ci|l|la|le|lui|son|sa|ses|cette invention|cette carte|en)\b/
const LISTE = /\b(liste|lister|toutes|tous|lesquelles|quelles inventions|quels inventions|combien d inventions|les inventions|des inventions|inventions)\b/

export function creerChronos({ inventions, secretes, historique, evenements }) {
  const cartes = [...inventions, ...secretes]
  const parId = new Map(cartes.map((c) => [c.id, c]))

  // Mots de chaque carte : titre + alias.
  const index = cartes.map((c) => ({
    carte: c,
    // Les nombres des titres (« Cygne Noir de 2008 ») sont exclus : une question sur une année doit parler de
    // l'année. Une année qui mène à une carte s'écrit explicitement dans ALIAS (ex. 2038).
    mots: new Set([
      ...decouper(c.title).filter((m) => m.length > 1 && !MOTS_VIDES.has(m) && !/^\d+$/.test(m)),
      ...(ALIAS[c.id] ?? []),
    ]),
  }))

  // Tout le vocabulaire connu : le correcteur ramène les mots mal tapés vers lui.
  const vocabulaire = [
    ...index.flatMap((i) => [...i.mots]),
    ...SUJETS.flatMap((s) => s.mots),
    ...THEMES.flatMap((t) => t.mots),
    ...Object.values(RARETES_MOTS).flat(),
    ...DEFINITIONS.flatMap((d) => d.mots),
    'inventions', 'invention', 'impact', 'importante', 'ancienne', 'recente', 'projection', 'projections',
    'historique', 'historiques', 'futur', 'avenir', 'passe', 'superieur', 'meilleure', 'pire', 'record',
    'suivante', 'precedente', 'inventeur', 'anecdote', 'definition', 'signifie', 'vraiment',
  ]
  const corriger = creerCorrecteur(vocabulaire, MOTS_VIDES)

  /* ------------------------------------------------------------ Outils --- */

  function trouverCarte(mots) {
    let meilleure = null
    let meilleurScore = 0
    for (const { carte, mots: cles } of index) {
      let score = 0
      for (const m of mots) if (cles.has(m)) score += AMBIGUS.has(m) ? 0.5 : 1
      if (score > meilleurScore) {
        meilleure = carte
        meilleurScore = score
      }
    }
    return meilleurScore >= 1 ? meilleure : null
  }

  const facette = (q) => FACETTES.find(([, motif]) => motif.test(q))?.[0] ?? null
  const titres = (liste) => liste.map((c) => `${c.numero} ${c.title} (${c.year})`).join('\n')
  const variationAnnee = (a) => {
    const i = historique.findIndex((x) => x.annee === a)
    return i > 0 ? historique[i].nova / historique[i - 1].nova - 1 : 0
  }
  const ou = (c) => (c.capsule ? `dans la ${CAPSULES[c.capsule].nom}` : 'ailleurs que dans les capsules')
  const suggestionsCarte = (c) => ["Qui l'a inventé ?", 'Une anecdote ?', 'Où la trouver ?', `Que s'est-il passé en ${c.year} ?`]

  /* ----------------------------------------------------------- Cartes --- */

  function repondreCarte(carte, f, ctx) {
    const possede = ctx.possede(carte.id)
    if (carte.rarity === 'Anomalie Secrète' && !possede) {
      return {
        texte: `Cette archive est scellée. Je n'ai pas le droit d'en parler… pas encore.\nUn indice circule pourtant : « ${carte.indice} »`,
        liens: [{ to: '/album', label: "Voir l'album" }],
        suggestions: ['Où sont les cartes secrètes ?', 'Un conseil ?'],
      }
    }
    const base = { carte: possede ? carte : null, suggestions: suggestionsCarte(carte), memoire: { carte: carte.id, annee: carte.year } }
    const statut = carte.statut === 'projection' ? 'projection de mes archives futures' : 'fait historique'

    switch (f) {
      case 'qui':
        return { ...base, texte: carte.origine ? `${carte.title} : ${carte.origine}.\n(${carte.year}, ${statut}.)` : `${carte.title} : son origine est justement le mystère de cette anomalie.` }
      case 'quand':
        return { ...base, texte: `${carte.title} date de ${carte.year}${carte.statut === 'projection' ? ' — du moins selon mes projections' : ''}.` }
      case 'anecdote':
        return possede
          ? { ...base, texte: `Archive secrète de « ${carte.title} » :\n${carte.secret_archive}` }
          : { ...base, texte: `Je garde l'archive secrète de « ${carte.title} » pour ceux qui possèdent sa carte. Trouvez-la ${ou(carte)}, et je vous raconterai tout.`, liens: [{ to: '/boutique', label: 'Ouvrir des capsules' }] }
      case 'trouver':
        return { ...base, texte: `${carte.title} est une carte ${carte.rarity} (${carte.numero}). On la trouve ${ou(carte)}.${possede ? ' Vous l\'avez déjà !' : ''}`, liens: [{ to: possede ? '/album' : '/boutique', label: possede ? "Voir l'album" : 'Boutique' }] }
      case 'stats':
        return { ...base, texte: `${carte.title} : impact humain ${carte.stats.impact}/100, indice de sérendipité ${carte.stats.serendipity}/100.` }
      default:
        return {
          ...base,
          texte: [
            `${carte.title} — ${carte.year}${carte.numero ? `, fiche ${carte.numero}` : ''}.`,
            carte.description ?? carte.public_summary,
            carte.origine ? `Origine : ${carte.origine} (${statut}).` : '',
            `Rareté : ${carte.rarity}. ${possede ? 'Cette carte est dans votre album : demandez-moi son anecdote.' : `Vous ne l'avez pas encore : cherchez-la ${ou(carte)}.`}`,
          ].filter(Boolean).join('\n'),
          liens: possede ? [{ to: '/album', label: "Voir l'album" }] : [{ to: '/boutique', label: 'Ouvrir des capsules' }],
        }
    }
  }

  /* ------------------------------------------------- Listes et records --- */

  function liste(titre, selection, extra = '') {
    const exemple = selection[0]
    return {
      texte: `${titre} (${selection.length}) :\n${titres(selection)}${extra ? `\n${extra}` : ''}`,
      suggestions: exemple ? [`Raconte-moi ${exemple.title}`, 'Quelle invention a le plus d\'impact ?', 'Il me manque quelles cartes ?'] : undefined,
    }
  }

  function chercherListe(q, m) {
    const theme = THEMES.find((t) => t.mots.some((mot) => m.includes(mot)))
    if (theme) return liste(`Inventions du thème ${theme.domaine}`, inventions.filter((c) => c.domain === theme.domaine))
    const annees = [...q.matchAll(/\b(20\d\d)\b/g)].map((x) => Number(x[1]))
    if (annees.length >= 2) {
      const [a, b] = [Math.min(...annees), Math.max(...annees)]
      return liste(`Inventions de ${a} à ${b}`, inventions.filter((c) => c.year >= a && c.year <= b))
    }
    const decennie = q.match(/\b(annees|decennie) (20\d)0\b/)
    if (decennie) {
      const a = Number(`${decennie[2]}0`)
      return liste(`Inventions des années ${a}`, inventions.filter((c) => c.year >= a && c.year < a + 10))
    }
    if (/\b(projection|projections|futur|futures|avenir|horizon|imaginaires|fictives)\b/.test(q)) {
      return liste('Projections de 2026 à 2046 (Capsule Horizon)', inventions.filter((c) => c.statut === 'projection'))
    }
    if (/\b(historique|historiques|passe|reelles|vraies|archives)\b/.test(q)) {
      return liste('Faits historiques de 2006 à 2025 (Capsule Archives)', inventions.filter((c) => c.statut === 'historique'))
    }
    if (/\bcombien\b/.test(q)) {
      return { texte: `Le musée expose ${inventions.length} inventions : ${inventions.filter((c) => c.statut === 'historique').length} faits historiques (2006–2025) et ${inventions.filter((c) => c.statut === 'projection').length} projections (2026–2046). Et ${secretes.length} anomalies se cachent hors des salles.` }
    }
    return liste('Toutes les inventions du musée', inventions)
  }

  function superlatif(q, m) {
    const moins = /\b(moins|pire|plus bas|plus faible)\b/.test(q)
    const enBourse = /\b(bourse|krach|indice|nova|marche|annee|cours)\b/.test(q)
    if (enBourse && /\b(meilleure|pire|record|plus haut|plus bas|plus forte|plus grosse|plus grand)\b/.test(q)) {
      const annees = historique.slice(1).map((x) => ({ ...x, v: variationAnnee(x.annee) }))
      const choix = annees.reduce((a, b) => ((moins ? b.v < a.v : b.v > a.v) ? b : a))
      const evt = evenements.find((e) => e.annee === choix.annee)
      return {
        texte: `${moins ? 'La pire' : 'La meilleure'} année de l'indice NOVA-40 : ${choix.annee}, ${pct(choix.v)}${evt ? ` (${evt.titre})` : ''}.${choix.statut === 'projection' ? ' Une projection, bien sûr.' : ''}`,
        suggestions: [`Que s'est-il passé en ${choix.annee} ?`, `La ${moins ? 'meilleure' : 'pire'} année en bourse ?`],
        memoire: { annee: choix.annee },
      }
    }
    let critere = null
    if (/\b(impact|importante|important|utile|influente|revolutionnaire|change)\b/.test(q)) critere = ['impact', 'impact humain']
    else if (/\b(serendipite|hasard|chanceuse|accidentelle|surprenante|inattendue)\b/.test(q)) critere = ['serendipity', 'indice de sérendipité']
    if (critere) {
      const [cle, nom] = critere
      const tri = [...inventions].sort((a, b) => (moins ? a.stats[cle] - b.stats[cle] : b.stats[cle] - a.stats[cle]))
      const podium = tri.slice(0, 3).map((c, i) => `${i + 1}. ${c.title} — ${c.stats[cle]}/100`).join('\n')
      return { texte: `Le ${moins ? 'plus faible' : 'plus fort'} ${nom} du musée :\n${podium}`, suggestions: [`Raconte-moi ${tri[0].title}`], memoire: { carte: tri[0].id } }
    }
    if (/\b(ancienne|premiere|vieille|ancien|premier)\b/.test(q)) {
      const c = inventions[0]
      return { texte: `La plus ancienne invention du musée : ${c.title} (${c.year}, fiche ${c.numero}).`, suggestions: suggestionsCarte(c), memoire: { carte: c.id } }
    }
    if (/\b(recente|derniere|futuriste|nouvelle|recent|dernier)\b/.test(q)) {
      const c = inventions.at(-1)
      return { texte: `La plus récente : ${c.title} (${c.year}, fiche ${c.numero}).`, suggestions: suggestionsCarte(c), memoire: { carte: c.id } }
    }
    if (/\b(rare|rares)\b/.test(q) && !m.some((x) => parId.has(x))) {
      return liste('Les cartes les plus rares (Holographique 2046, 5 %)', inventions.filter((c) => c.rarity === 'Holographique 2046'), 'Et plus rares encore : les 5 anomalies secrètes, qui ne sortent d\'aucune capsule.')
    }
    return null
  }

  /* -------------------------------------------------------- Années --- */

  function annee(a, ctx) {
    const secrete = secretes.find((c) => c.year === a && c.id !== 'sec_25')
    const suite = { suggestions: [`Et en ${a + 1} ?`, `Et en ${a - 1} ?`, 'La pire année en bourse ?'], memoire: { annee: a } }
    if (a < 2006) {
      if (secrete) return repondreCarte(secrete, null, ctx)
      return { ...suite, texte: `${a}… Mes archives commencent en 2006. Avant, tout n'est que brume — sauf quelques anomalies que je ne peux pas nommer.` }
    }
    if (a > 2046) return { texte: `${a} ? Je ne vois pas au-delà de 2046. Même un guide du futur a son horizon.`, memoire: { annee: 2046 } }
    const ligne = historique.find((x) => x.annee === a)
    const evt = evenements.find((e) => e.annee === a)
    const inv = inventions.filter((c) => c.year === a)
    return {
      ...suite,
      texte: [
        a >= 2026 ? `${a} appartient encore au futur pour vous ; voici ce que mes projections en disent.` : `${a}, je m'en souviens bien.`,
        inv.length ? `Au musée : ${inv.map((c) => `${c.title} (${c.numero})`).join(', ')}.` : `Aucune invention de la collection ne date exactement de ${a}.`,
        evt
          ? `En bourse : ${evt.titre}. ${evt.description}`
          : `L'indice NOVA-40 termine l'année à ${ligne.nova.toLocaleString('fr-FR')} points (${pct(variationAnnee(a))} sur un an).`,
      ].join('\n'),
      liens: [{ to: '/salon/bourse', label: "Bourse de l'Innovation" }],
      memoire: { annee: a, carte: inv[0]?.id ?? null },
    }
  }

  /* -------------------------------------------------- Sujets du site --- */

  function rarete(nom, ctx) {
    const r = RARETES[nom]
    const lot = inventions.filter((c) => c.rarity === nom)
    const possedees = lot.filter((c) => ctx.possede(c.id)).length
    return {
      texte: `${nom} : ${r.effet}.\n${r.taux ? `Elle sort ${Math.round(r.taux * 100)} % du temps dans les capsules ordinaires. ${lot.length} cartes du musée ont cette rareté, vous en avez ${possedees}.` : "Elle ne sort d'aucune capsule : chacune se mérite ailleurs sur le site."}`,
      suggestions: ['Quelles sont les cartes les plus rares ?', "C'est quoi les taux des capsules ?"],
    }
  }

  function sujet(id, q, ctx, h) {
    const manquantes = inventions.filter((c) => !ctx.possede(c.id))
    const secretesTrouvees = secretes.filter((c) => ctx.possede(c.id)).length
    switch (id) {
      case 'mines':
        return {
          texte: "Aux Mines des brevets, 25 brevets sont posés face cachée, et quelques-uns cachent un défaut de fabrication. Chaque brevet sûr fait monter le multiplicateur ; un défaut, et la mise est perdue.\nLe calcul est juste : le multiplicateur vaut 0,97 divisé par la probabilité d'avoir survécu jusque-là. Quelle que soit votre stratégie, vous récupérez en moyenne 97 % de la mise.",
          liens: [{ to: '/salon/mines', label: 'Mines des brevets' }],
          suggestions: ['Les jeux sont-ils truqués ?', 'Un conseil ?'],
        }
      case 'atelier':
        return {
          texte: `À l'Atelier du Concours Lépine, trois doublons d'une même rareté se fusionnent en une carte de la rareté supérieure. Vous en avez ${ctx.doublons} en tout. Seuls les exemplaires en trop sont utilisés : vous ne perdez jamais une carte.`,
          liens: [{ to: '/atelier', label: "Aller à l'atelier" }],
          suggestions: ['Il me manque quelles cartes ?'],
        }
      case 'missions':
        return {
          texte: "Chaque jour, trois missions vous attendent : jouer, gagner, ouvrir une capsule… Chacune rapporte 150 Éclats, et les trois réunies offrent une Capsule Sérendipité. Retrouvez-les dans le Salon ou sur votre profil.",
          liens: [{ to: '/profil', label: 'Mon profil' }],
          suggestions: ['Quels succès puis-je obtenir ?'],
        }
      case 'succes':
        return {
          texte: "Votre profil rassemble vos statistiques, vos succès — Premier pas, Jackpot, Bluff démasqué, Roi des 21 Gigawatts… — et vos avatars. Chaque avatar se débloque avec un succès.",
          liens: [{ to: '/profil', label: 'Mon profil' }],
          suggestions: ['Quelles sont les missions du jour ?'],
        }
      case 'coulisses':
        return {
          texte: "Rien n'est truqué, mais tout est réglé : chaque jeu rend un peu moins qu'il ne reçoit, entre 88 et 97 % selon le jeu. La page « Les coulisses du hasard » le prouve en jouant des milliers de parties sous vos yeux. Et rappelez-vous : ici, aucun argent réel.",
          liens: [{ to: '/coulisses', label: 'Les coulisses du hasard' }],
          suggestions: ["C'est quoi le taux de redistribution ?"],
        }
      case 'brevets':
        return {
          texte: `À la Bataille de Brevets, nous recevons trois inventions chacun. Vous misez une ante, puis vous passez, suivez ou relancez.
Combinaisons, de la plus forte à la plus faible : Suite Chronologique (trois années consécutives), Triplé de Décennie, Couleur de Domaine, Paire de Décennie, puis la somme d'impact.
Un abattage gagné rapporte la mise × ${BREVETS.gainAbattage}. Et oui : il m'arrive de bluffer. À vous de lire mon attitude.`,
          liens: [{ to: '/salon/brevets', label: 'Bataille de Brevets' }],
          suggestions: ['Comment marche 21 Gigawatts ?', 'Un conseil ?'],
        }
      case 'gigawatts':
        return {
          texte: `À 21 Gigawatts, chaque carte est un module d'énergie de 2 à 10 GW ; la Sérendipité vaut 11, ou 1 si vous dépassez ${GIGAWATTS.seuil}. Tirez pour vous approcher de ${GIGAWATTS.seuil} sans surchauffer, stabilisez, ou doublez votre mise pour un seul module de plus.
Je tire jusqu'à ${GIGAWATTS.chronosSeStabiliseA} GW. Je commente parfois ma carte cachée… sans toujours dire la vérité.`,
          liens: [{ to: '/salon/gigawatts', label: '21 Gigawatts' }],
          suggestions: ['Comment marche la Bataille de Brevets ?', 'Un conseil ?'],
        }
      case 'roulette': {
        const paris = Object.values(ROULETTE.paris).map((p) => `${p.nom} ×${p.gain}`).join(' · ')
        return {
          texte: `La Roulette Temporelle compte ${ROULETTE.cases.length} cases : 6 années Archives, 6 années Horizon, la case Sérendipité ★, le Sceau Lépine et la redoutable case Amnésie ∅, qui efface toutes les mises.\nParis : ${paris}.\nEn moyenne, la roue rend environ 88 % des mises. La case ★ rapporte moins… mais elle offre une Capsule Sérendipité, et la bille qui s'y arrête réveille une anomalie.`,
          liens: [{ to: '/salon/roulette', label: 'Aller à la roulette' }],
          suggestions: ['Comment marche la Bourse ?', "C'est quoi le taux de redistribution ?"],
        }
      }
      case 'bourse':
        return {
          texte: `À la Bourse de l'Innovation, le cours de votre mise monte et descend au hasard, avec une tendance à la hausse. Mais toutes les ${BOURSE.pasMs / 1000} s, un krach a environ ${Math.round(BOURSE.pKrach * 1000) / 10} % de chances d'éclater et d'emporter toute la mise.\nPlus vous attendez, plus le gain possible grandit… et plus le risque s'accumule. Encaisser tôt rend en moyenne presque toute la mise ; viser ×3 n'en rend qu'environ 88 %.\nOn murmure qu'encaisser pile à ×${BOURSE.cibleSecrete} porte chance. Le champ « encaissement automatique » pourrait vous aider.`,
          liens: [{ to: '/salon/bourse', label: 'Aller à la Bourse' }],
          suggestions: ['La pire année en bourse ?', 'La meilleure année en bourse ?', "C'est quoi un krach ?"],
        }
      case 'machine':
        return {
          texte: `La machine à sous a 5 rouleaux, 3 lignes et ${MACHINE.lignes.length} lignes de paiement : votre mise est répartie entre elles. Trois symboles identiques ou plus, en partant de la gauche, paient sur la ligne.
Le joker ★ remplace tout, sauf la capsule ◎ : trois capsules n'importe où offrent des tours gratuits. Cinq sabliers ⧗ sur une ligne remportent le jackpot progressif.
Et trois 7 alignés ouvrent une faille temporelle… La machine se cache aussi sur les pages qui n'existent pas.`,
          liens: [{ to: '/salon/machine', label: 'Aller à la machine' }],
          suggestions: ['Où sont les cartes secrètes ?', 'Un conseil ?'],
        }
      case 'secrets': {
        const cachees = secretes.filter((c) => !ctx.possede(c.id) && c.id !== 'sec_25')
        if (!cachees.length) {
          return { texte: `Vous avez trouvé ${secretesTrouvees}/5 anomalies. Il ne reste que la dernière… et celle-là, c'est à moi qu'il faut la demander. Demandez-moi qui je suis, vraiment.` }
        }
        const c = auHasard(cachees, h)
        return {
          texte: `${secretesTrouvees}/5 anomalies découvertes. Je ne peux pas tout vous dire, mais voici un murmure des archives, à propos de la carte ${c.numero} :\n« ${c.indice} »`,
          liens: [{ to: '/album', label: "Voir l'album" }],
          suggestions: ['Un autre indice ?', 'Qui es-tu ?'],
        }
      }
      case 'capsules': {
        const offres = Object.values(CAPSULES).map((c) => `${c.nom} (${c.prix ? `${c.prix} Éclats` : 'gagnée au casino'})`).join(', ')
        const taux = Object.entries(RARETES).filter(([, r]) => r.taux).map(([nom, r]) => `${nom} ${Math.round(r.taux * 100)} %`).join(' · ')
        return {
          texte: `Chaque capsule contient une carte : ${offres}.\nJe tire d'abord la rareté (${taux} dans les capsules ordinaires), puis une carte au hasard parmi celles de cette rareté. La Capsule Sérendipité fait sortir bien plus souvent les cartes rares.`,
          liens: [{ to: '/boutique', label: 'Boutique des capsules' }],
          suggestions: ["C'est quoi une carte holographique ?", 'Il me manque quelles cartes ?'],
        }
      }
      case 'album': {
        const total = inventions.length - manquantes.length
        const exemple = manquantes.length ? auHasard(manquantes, h) : null
        return {
          texte: [
            `Votre album compte ${total}/${inventions.length} cartes et ${secretesTrouvees}/5 anomalies secrètes.`,
            ctx.doublons ? `Vous avez ${ctx.doublons} doublon(s) : recyclez-les pour ${BANQUE.recyclageDoublon} Éclats chacun.` : '',
            exemple ? `Il vous manque par exemple « ${exemple.title} » (${exemple.numero}), dans la ${CAPSULES[exemple.capsule].nom}.` : 'Les 20 inventions sont réunies. Remarquable.',
          ].filter(Boolean).join('\n'),
          liens: [{ to: '/album', label: "Voir l'album" }],
          suggestions: exemple ? [`Raconte-moi ${exemple.title}`, 'Un conseil ?'] : ['Où sont les cartes secrètes ?'],
          memoire: exemple ? { carte: exemple.id } : undefined,
        }
      }
      case 'bonus':
        return ctx.bonusDisponible
          ? { texte: `Votre bonus du jour vous attend : ${BANQUE.bonusQuotidien} Éclats. Cliquez sur « Bonus » à côté de votre solde.` }
          : { texte: `Vous avez déjà reçu votre bonus aujourd'hui. Revenez demain : ${BANQUE.bonusQuotidien} Éclats vous attendront.` }
      case 'solde':
        return {
          texte: `Vous possédez ${ctx.solde.toLocaleString('fr-FR')} Éclats de Mémoire.${ctx.solde < CAPSULES.archives.prix ? " C'est un peu juste pour une capsule." : ` De quoi ouvrir ${Math.floor(ctx.solde / CAPSULES.archives.prix)} Capsule(s) Archives.`}${ctx.bonusDisponible ? " Et votre bonus du jour n'est pas encore réclamé." : ''}`,
          suggestions: ['Un conseil ?', 'Comment gagner des Éclats ?'],
        }
      case 'conseil': {
        const conseils = []
        if (ctx.bonusDisponible) conseils.push(`Commencez par réclamer votre bonus du jour (${BANQUE.bonusQuotidien} Éclats) : c'est le seul gain sans risque.`)
        if (ctx.doublons) conseils.push(`Recyclez vos ${ctx.doublons} doublon(s) dans l'album.`)
        if (manquantes.length) conseils.push(`Il vous manque ${manquantes.length} cartes : les capsules restent le moyen le plus sûr de compléter l'album.`)
        if (/\bbourse\b/.test(q) || /\bgagner\b/.test(q)) conseils.push("À la Bourse, fixez-vous un objectif modeste (×1,5 par exemple) et tenez-vous-y : la patience y coûte cher.")
        conseils.push("La vérité, que peu de guides osent dire : tous les jeux du salon rendent un peu moins qu'ils ne reçoivent. Jouez pour le plaisir et pour les anomalies, pas pour vous enrichir.")
        return { texte: conseils.join('\n'), suggestions: ["C'est quoi le taux de redistribution ?", 'Où sont les cartes secrètes ?'] }
      }
      case 'musee':
        return { texte: "Les salles du musée sont encore en cours d'installation. Mais posez-moi des questions sur n'importe quelle invention de 2006 à 2046 : je connais toutes les fiches.", suggestions: ['Liste des inventions', 'Les inventions de santé ?'] }
      default:
        return null
    }
  }

  const AIDE = {
    texte: "Je suis Chronos, le guide du Musée des Réussites de l'Humanité. Demandez-moi :\n• une invention (« Raconte-moi CRISPR »), puis « qui l'a inventé ? », « une anecdote ? » ;\n• une année (« Que s'est-il passé en 2008 ? ») ou une période (« les inventions des années 2010 ») ;\n• un thème (« les inventions de santé »), un record (« la plus importante ? ») ;\n• les règles des jeux, les capsules, votre album ou votre solde ;\n• un conseil… ou un secret.",
  }

  function debut(ctx) {
    return {
      texte: `Par où commencer ? Voici mon itinéraire :\n1. ${ctx.bonusDisponible ? 'Réclamez votre bonus du jour (le lien « Bonus » près du solde).' : 'Votre bonus du jour est déjà réclamé : bien joué.'}\n2. Ouvrez une capsule à la boutique pour commencer votre album.\n3. Tentez votre chance au Salon : roulette, bourse ou machine à sous.\n4. Cherchez les 5 anomalies secrètes cachées sur le site.\n5. Et posez-moi toutes vos questions sur les inventions.`,
      liens: [{ to: '/boutique', label: 'Boutique' }, { to: '/salon', label: 'Salon' }],
      suggestions: ['Un conseil ?', 'Où sont les cartes secrètes ?'],
    }
  }

  /* ------------------------------------------------------------- Entrée --- */

  /**
   * @param {string} question
   * @param {{ solde, possede, bonusDisponible, doublons, date? }} ctx  état de la partie
   * @param {{ carte?: string, annee?: number }} memoire  sujet du dernier échange
   * @param {() => number} h  source de hasard (variantes de formulation)
   */
  function repondre(question, ctx, memoire = {}, h = Math.random) {
    const brut = decouper(question)
    const m = brut.map(corriger) // mots corrigés (fautes de frappe, pluriels)
    const q = m.join(' ')
    const avecMemoire = (r) => ({ ...r, memoire: { ...memoire, ...(r.memoire ?? {}) } })
    if (!m.length) return avecMemoire({ texte: 'Le silence aussi est une question… mais je préfère les mots.' })

    // 1. « Qui es-tu vraiment ? » : un peu de mystère, et un indice vers la carte 25/20 (God Pack).
    const quiEsTu = /\bqui (es tu|etes vous)\b|\btu es qui\b|\bqui est chronos\b/.test(q)
    if (quiEsTu && /\b(vraiment|reellement|en vrai|veritablement)\b/.test(q)) {
      return avecMemoire({
        texte: "…Personne ne me l'avait encore demandé ainsi.\nJe ne suis pas né en 2046 : je suis né d'une question. Celle d'un visiteur, un soir, devant une vitrine vide. Depuis, je réponds — et je garde cette vitrine.\nOn dit qu'une capsule ordinaire, une fois sur deux cents, contient trois hologrammes… et le visage de l'inventeur qui la remplira.",
        suggestions: ['Où sont les cartes secrètes ?', 'Les cartes les plus rares ?'],
      })
    }
    if (quiEsTu || /\bton nom\b|\bt appelles\b/.test(q)) {
      return avecMemoire({
        texte: auHasard(["Je suis Chronos, guide du Musée des Réussites de l'Humanité, en service depuis 2046. Enfin… c'est la version officielle.", "Chronos, pour vous servir : quarante ans d'inventions en mémoire, et une seule question qui me trouble encore."], h),
        suggestions: ['Que sais-tu faire ?', 'Par où commencer ?'],
      })
    }

    // 2. Petite conversation.
    const parole = PAROLES.find((p) => p.motif.test(q))
    if (parole) {
      const r = auHasard(parole.reponses, h)
      if (r === 'DEBUT') return avecMemoire(debut(ctx))
      if (r === 'DATE') {
        const jour = (ctx.date ?? new Date()).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
        return avecMemoire({ texte: `Pour vous, nous sommes le ${jour}. Pour moi, c'est toujours 2046.` })
      }
      return avecMemoire({ texte: r })
    }
    if (m.length <= 3 && /\b(bonjour|salut|hello|coucou|bonsoir|hey|yo)\b/.test(q)) {
      return avecMemoire({ texte: auHasard(['Bonsoir, visiteur. Les archives sont ouvertes : que voulez-vous savoir ?', 'Bienvenue au musée. Une invention, une année, un jeu ? Je vous écoute.'], h), suggestions: ['Par où commencer ?', 'Que sais-tu faire ?'] })
    }
    if (/\bmerci\b/.test(q)) return avecMemoire({ texte: auHasard(['Avec plaisir. Le hasard favorise les esprits curieux.', 'Tout le plaisir est pour mes archives.'], h) })
    if (/\b(aide|help|que sais tu|que peux tu|tu sais faire|quoi demander|que sais tu faire)\b/.test(q)) return avecMemoire(AIDE)

    // 3. Définitions (« c'est quoi la sérendipité ? »).
    const definition = DEFINITIONS.find((d) => d.mots.some((mot) => m.includes(mot)))
    if (definition && (m.length <= 4 || /\b(quoi|definition|definir|signifie|veut dire|qu est|c est|explique|sens)\b/.test(q))) {
      return avecMemoire({ texte: definition.texte })
    }

    // 4. Records et superlatifs (« la plus importante », « la pire année en bourse »).
    if (/\b(plus|moins|record|pire|meilleure|premiere|derniere|ancienne|recente)\b/.test(q)) {
      const r = superlatif(q, m)
      if (r) return avecMemoire(r)
    }

    // 5. Listes explicites (« toutes les inventions », « les inventions de santé »).
    if (LISTE.test(q) && !trouverCarte(m)) return avecMemoire(chercherListe(q, m))

    // « Atelier de fusion » ne parle pas de la fusion nucléaire (carte 15/20).
    if (/\b(atelier|fusionner|fusionne|fusions)\b/.test(q)) return avecMemoire(sujet('atelier', q, ctx, h))

    // 6. Une invention précise.
    const carte = trouverCarte(m)
    if (carte) return avecMemoire(repondreCarte(carte, facette(q), ctx))

    // 7. Une rareté, un thème, une année.
    const nomRarete = Object.entries(RARETES_MOTS).find(([, mots]) => mots.some((mot) => m.includes(mot)))?.[0]
    if (nomRarete) return avecMemoire(rarete(nomRarete, ctx))
    const theme = THEMES.find((t) => t.mots.some((mot) => m.includes(mot)))
    if (theme) return avecMemoire(chercherListe(q, m))
    const an = q.match(/\b(1[89]\d\d|20\d\d)\b/)
    if (an) return avecMemoire(annee(Number(an[1]), ctx))

    // 8. Suite de la conversation (« et l'année suivante ? », « qui l'a inventé ? »).
    if (memoire.annee && /\b(suivante|apres|lendemain|d apres)\b/.test(q)) return avecMemoire(annee(memoire.annee + 1, ctx))
    if (memoire.annee && /\b(precedente|avant|d avant|veille)\b/.test(q)) return avecMemoire(annee(memoire.annee - 1, ctx))
    const f = facette(q)
    if (memoire.carte && f && (PRONOM.test(q) || m.length <= 4)) {
      return avecMemoire(repondreCarte(parId.get(memoire.carte), f, ctx))
    }

    // 9. Un sujet du site (jeux, capsules, album…). « Comment gagner des Éclats » = un conseil.
    if (/\b(gagner|obtenir)\b/.test(q) && /\beclat/.test(q)) return avecMemoire(sujet('conseil', q, ctx, h))
    const trouve = SUJETS.find((s) => s.mots.some((mot) => m.includes(mot)))
    if (trouve) return avecMemoire(sujet(trouve.id, q, ctx, h))

    // 10. Rien trouvé : on propose des pistes.
    const pistes = [0, 1, 2].map(() => auHasard(inventions, h).title)
    return avecMemoire({
      texte: auHasard(
        [
          "Mes archives restent muettes sur ce point. Essayez une invention, une année (« 2020 »), un thème (« la santé ») ou un jeu (« la roulette »).",
          "Hmm… cette question n'existe dans aucune décennie que je connaisse. Demandez-moi plutôt une invention, une année ou un conseil.",
        ],
        h,
      ),
      suggestions: [...new Set(pistes)].map((t) => `Raconte-moi ${t}`).concat('Que sais-tu faire ?'),
    })
  }

  return { repondre, AIDE }
}

/** Questions proposées au début de la conversation. */
export const SUGGESTIONS = [
  'Par où commencer ?',
  'Raconte-moi CRISPR',
  "Que s'est-il passé en 2008 ?",
  'Les inventions de santé ?',
  'La plus importante invention ?',
  "C'est quoi la sérendipité ?",
  'Où sont les cartes secrètes ?',
]
