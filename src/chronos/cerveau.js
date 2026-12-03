/**
 * Cerveau de Chronos, le guide du musée. Aucune IA externe : il reconnaît le sujet de la
 * question par mots-clés, puis compose sa réponse à partir des données du musée, de la bourse,
 * des règles des jeux et de la partie du joueur.
 *
 * Fonction pure : elle reçoit les données en paramètre (ce qui permet de la tester avec Node).
 *   const chronos = creerChronos({ inventions, secretes, historique, evenements })
 *   chronos.repondre('Raconte-moi CRISPR', contexte) → { texte, liens?, carte?, debloquer? }
 */
import { ALIAS, MOTS_VIDES, SUJETS } from './connaissances.js'
import { CAPSULES } from '../config/capsules.js'
import { RARETES } from '../config/rarities.js'
import { BANQUE, BOURSE, MACHINE, ROULETTE } from '../config/casino.js'

// Mots qui désignent aussi autre chose (une rareté, une capsule, un gain…) : ils comptent moitié.
const AMBIGUS = new Set([
  'archives', 'horizon', 'memoire', 'lepine', 'ia', 'gain', 'net', 'artificielle', 'premier', 'an', 'vivante', 'machine',
])

/** Minuscules, sans accents ni ponctuation : « Qu'est-ce que CRISPR ? » → « qu est ce que crispr » */
export function normaliser(texte) {
  return texte
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

const mots = (texte) => normaliser(texte).split(' ').filter(Boolean)
const auHasard = (liste, h) => liste[Math.floor(h() * liste.length)]

export function creerChronos({ inventions, secretes, historique, evenements }) {
  const cartes = [...inventions, ...secretes]

  // Pour chaque carte : les mots de son titre + ses alias.
  const index = cartes.map((c) => ({
    carte: c,
    mots: new Set([...mots(c.title).filter((m) => m.length > 1 && !MOTS_VIDES.has(m)), ...(ALIAS[c.id] ?? [])]),
  }))

  /** Carte la plus proche de la question (score ≥ 1), ou null. */
  function trouverCarte(motsQuestion) {
    let meilleure = null
    let meilleurScore = 0
    for (const { carte, mots: cles } of index) {
      let score = 0
      for (const m of motsQuestion) if (cles.has(m)) score += AMBIGUS.has(m) ? 0.5 : 1
      if (score > meilleurScore) {
        meilleure = carte
        meilleurScore = score
      }
    }
    return meilleurScore >= 1 ? meilleure : null
  }

  /* ----------------------------------------------------------- Réponses --- */

  function ficheCarte(carte, ctx) {
    if (carte.rarity === 'Anomalie Secrète' && !ctx.possede(carte.id)) {
      return {
        texte: `Cette archive est scellée. Je n'ai pas le droit d'en parler… pas encore.\nUn indice circule pourtant : « ${carte.indice} »`,
        liens: [{ to: '/album', label: "Voir l'album" }],
      }
    }
    const statut = carte.statut === 'projection' ? 'une projection de mes archives futures' : 'un fait historique'
    const possede = ctx.possede(carte.id)
      ? 'Cette carte est déjà dans votre album.'
      : carte.capsule
        ? `Vous ne l'avez pas encore : cherchez-la dans une ${CAPSULES[carte.capsule].nom}.`
        : ''
    return {
      texte: [
        `${carte.title} — ${carte.year}${carte.numero ? `, fiche ${carte.numero}` : ''}.`,
        carte.description ?? carte.public_summary,
        carte.origine ? `Origine : ${carte.origine} (${statut}).` : '',
        `Rareté : ${carte.rarity}. Impact humain ${carte.stats.impact}/100, sérendipité ${carte.stats.serendipity}/100. ${possede}`,
      ].filter(Boolean).join('\n'),
      carte: ctx.possede(carte.id) ? carte : null,
      liens: ctx.possede(carte.id) ? [{ to: '/album', label: "Voir l'album" }] : [{ to: '/boutique', label: 'Ouvrir des capsules' }],
    }
  }

  function annee(a, ctx) {
    const secrete = secretes.find((c) => c.year === a && c.id !== 'sec_25')
    if (a < 2006) {
      if (secrete) return ficheCarte(secrete, ctx)
      return { texte: `${a}… Mes archives commencent en 2006. Avant, tout n'est que brume — sauf quelques anomalies que je ne peux pas nommer.` }
    }
    if (a > 2046) return { texte: `${a} ? Je ne vois pas au-delà de 2046. Même un guide du futur a son horizon.` }
    const ligne = historique.find((x) => x.annee === a)
    const evt = evenements.find((e) => e.annee === a)
    const inv = inventions.filter((c) => c.year === a)
    const precedente = historique.find((x) => x.annee === a - 1)
    const variation = precedente ? Math.round((ligne.nova / precedente.nova - 1) * 100) : 0
    const lignes = [
      a >= 2026 ? `${a} appartient encore au futur pour vous ; voici ce que mes projections en disent.` : `${a}, je m'en souviens bien.`,
      inv.length
        ? `Au musée : ${inv.map((c) => `${c.title} (${c.numero})`).join(', ')}.`
        : `Aucune invention de la collection ne date exactement de ${a}.`,
      evt
        ? `En bourse : ${evt.titre}. ${evt.description}`
        : `L'indice NOVA-40 termine l'année à ${ligne.nova.toLocaleString('fr-FR')} points (${variation >= 0 ? '+' : ''}${variation} % sur un an).`,
    ]
    return { texte: lignes.join('\n'), liens: [{ to: '/salon/bourse', label: "Bourse de l'Innovation" }] }
  }

  function sujet(id, ctx, h) {
    const manquantes = inventions.filter((c) => !ctx.possede(c.id))
    const secretesTrouvees = secretes.filter((c) => ctx.possede(c.id)).length
    switch (id) {
      case 'roulette': {
        const paris = Object.values(ROULETTE.paris).map((p) => `${p.nom} ×${p.gain}`).join(' · ')
        return {
          texte: `La Roulette Temporelle compte ${ROULETTE.cases.length} cases : 6 années Archives, 6 années Horizon, la case Sérendipité ★, le Sceau Lépine et la redoutable case Amnésie ∅, qui efface toutes les mises.\nParis : ${paris}.\nUn conseil d'ami : en moyenne, la roue rend environ 88 % des mises. La case ★ rapporte moins… mais elle offre une Capsule Sérendipité, et la bille qui s'y arrête réveille une anomalie.`,
          liens: [{ to: '/salon/roulette', label: 'Aller à la roulette' }],
        }
      }
      case 'bourse':
        return {
          texte: `À la Bourse de l'Innovation, le cours de votre mise monte et descend au hasard, avec une tendance à la hausse. Mais à chaque instant (toutes les ${BOURSE.pasMs / 1000} s), un krach a environ ${Math.round(BOURSE.pKrach * 1000) / 10} % de chances d'éclater et d'emporter toute la mise.\nPlus vous attendez, plus le gain possible grandit… et plus le risque s'accumule. Encaisser tôt rend en moyenne presque toute la mise ; viser ×3 n'en rend qu'environ 88 %.\nOn murmure qu'encaisser pile à ×${BOURSE.cibleSecrete} porte chance. Le champ « encaissement automatique » pourrait vous aider.`,
          liens: [{ to: '/salon/bourse', label: 'Aller à la Bourse' }],
        }
      case 'machine': {
        const meilleur = MACHINE.symboles.at(-1)
        return {
          texte: `La machine à sous coûte ${MACHINE.mise} Éclats par tirage. Trois symboles identiques paient de ×${MACHINE.symboles[0].gain3} à ×${meilleur.gain3} (trois sabliers ${meilleur.glyphe}), deux identiques ×${MACHINE.gain2}.\nEt deux sabliers n'importe où ouvrent une faille temporelle… Elle se cache aussi sur les pages qui n'existent pas.`,
          liens: [{ to: '/salon/machine', label: 'Aller à la machine' }],
        }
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
        }
      }
      case 'capsules': {
        const offres = Object.values(CAPSULES)
          .map((c) => `${c.nom} (${c.prix ? `${c.prix} Éclats` : 'gagnée au casino'})`)
          .join(', ')
        const raretes = Object.entries(RARETES)
          .filter(([, r]) => r.taux)
          .map(([nom, r]) => `${nom} ${Math.round(r.taux * 100)} %`)
          .join(' · ')
        return {
          texte: `Chaque capsule contient une carte : ${offres}.\nJe tire d'abord la rareté (${raretes} dans les capsules ordinaires), puis une carte au hasard parmi celles de cette rareté. La Capsule Sérendipité fait sortir bien plus souvent les cartes rares.`,
          liens: [{ to: '/boutique', label: 'Boutique des capsules' }],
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
        }
      }
      case 'bonus':
        return ctx.bonusDisponible
          ? { texte: `Votre bonus du jour vous attend : ${BANQUE.bonusQuotidien} Éclats. Cliquez sur le petit cadeau 🎁 à côté de votre solde.` }
          : { texte: `Vous avez déjà reçu votre bonus aujourd'hui. Revenez demain : ${BANQUE.bonusQuotidien} Éclats vous attendront.` }
      case 'solde':
        return {
          texte: `Vous possédez ${ctx.solde.toLocaleString('fr-FR')} Éclats de Mémoire.${ctx.solde < CAPSULES.archives.prix ? ' C\'est un peu juste pour une capsule.' : ` De quoi ouvrir ${Math.floor(ctx.solde / CAPSULES.archives.prix)} Capsule(s) Archives.`}${ctx.bonusDisponible ? ' Et votre bonus du jour n\'est pas encore réclamé.' : ''}`,
        }
      case 'conseil': {
        const conseils = []
        if (ctx.bonusDisponible) conseils.push(`Commencez par réclamer votre bonus du jour (${BANQUE.bonusQuotidien} Éclats) : c'est le seul gain sans risque.`)
        if (ctx.doublons) conseils.push(`Recyclez vos ${ctx.doublons} doublon(s) dans l'album.`)
        if (manquantes.length) conseils.push(`Il vous manque ${manquantes.length} cartes : les capsules restent le moyen le plus sûr de compléter l'album.`)
        conseils.push("La vérité, que peu de guides osent dire : tous les jeux du salon rendent un peu moins qu'ils ne reçoivent. Jouez pour le plaisir et pour les anomalies, pas pour vous enrichir.")
        return { texte: conseils.join('\n') }
      }
      case 'musee':
        return { texte: "Les salles du musée sont encore en cours d'installation. Mais posez-moi des questions sur n'importe quelle invention de 2006 à 2046 : je connais toutes les fiches." }
      default:
        return null
    }
  }

  const AIDE = {
    texte: "Je suis Chronos, le guide du Musée des Réussites de l'Humanité. Demandez-moi :\n• une invention (« Raconte-moi CRISPR », « Parle-moi de la fusion ») ;\n• une année (« Que s'est-il passé en 2008 ? ») ;\n• les règles des jeux, les capsules, votre album ou votre solde ;\n• un conseil… ou un secret.",
  }

  /* ------------------------------------------------------------- Entrée --- */

  /**
   * @param {string} question
   * @param {{ solde:number, possede:(id)=>boolean, bonusDisponible:boolean, doublons:number }} ctx
   * @param {() => number} h source de hasard (variantes de formulation)
   */
  function repondre(question, ctx, h = Math.random) {
    const q = normaliser(question)
    const m = q.split(' ').filter(Boolean)
    if (!m.length) return { texte: 'Le silence aussi est une question… mais je préfère les mots.' }

    // 1. La question secrète : « Qui es-tu vraiment ? » débloque la carte 25/20.
    const quiEsTu = /\bqui (es tu|etes vous)\b|\btu es qui\b|\bqui est chronos\b/.test(q)
    if (quiEsTu && /\bvraiment\b|\breellement\b|\ben vrai\b/.test(q)) {
      if (ctx.possede('sec_25')) {
        return { texte: 'Vous connaissez déjà la réponse : elle est dans votre album, carte 25/20. Certaines questions ne se posent qu\'une fois.' }
      }
      return {
        texte: "…Personne ne me l'avait encore demandé ainsi.\nJe ne suis pas né en 2046 : je suis né d'une question. Celle d'un visiteur, un soir, devant une vitrine vide. Depuis, je réponds — et je cherche encore laquelle c'était.\nAnomalie de récursion détectée : le guide vient de se trouver lui-même dans les archives.",
        debloquer: 'question_chronos',
      }
    }
    if (quiEsTu || /\bton nom\b|\bt appelles\b/.test(q)) {
      return {
        texte: auHasard(
          [
            "Je suis Chronos, guide du Musée des Réussites de l'Humanité, en service depuis 2046. Enfin… c'est la version officielle.",
            "Chronos, pour vous servir : quarante ans d'inventions en mémoire, et une seule question qui me trouble encore.",
          ],
          h,
        ),
      }
    }

    // 2. Politesses.
    if (m.length <= 3 && /\b(bonjour|salut|hello|coucou|bonsoir|hey)\b/.test(q)) {
      return { texte: auHasard(['Bonsoir, visiteur. Les archives sont ouvertes : que voulez-vous savoir ?', 'Bienvenue au musée. Une invention, une année, un jeu ? Je vous écoute.'], h) }
    }
    if (/\bmerci\b/.test(q)) return { texte: auHasard(['Avec plaisir. Le hasard favorise les esprits curieux.', 'Tout le plaisir est pour mes archives.'], h) }
    if (/\b(aide|help|que sais tu|que peux tu|tu sais faire|quoi demander)\b/.test(q)) return AIDE

    // 3. Une invention ou une carte précise.
    const carte = trouverCarte(m)
    if (carte) return ficheCarte(carte, ctx)

    // 4. Une année.
    const an = q.match(/\b(1[89]\d\d|20\d\d)\b/)
    if (an) return annee(Number(an[1]), ctx)

    // 5. Un sujet (jeux, capsules, album…).
    const trouve = SUJETS.find((s) => s.mots.some((mot) => m.includes(mot)))
    if (trouve) return sujet(trouve.id, ctx, h)

    // 6. Rien trouvé.
    return {
      texte: auHasard(
        [
          "Mes archives restent muettes sur ce point. Essayez une invention (« le vaccin à ARNm »), une année (« 2020 ») ou un jeu (« la roulette »).",
          "Hmm… cette question n'existe dans aucune décennie que je connaisse. Demandez-moi plutôt une invention, une année ou un conseil.",
        ],
        h,
      ),
    }
  }

  return { repondre, AIDE }
}

/** Questions proposées sous forme de boutons. */
export const SUGGESTIONS = [
  'Qui es-tu ?',
  'Raconte-moi CRISPR',
  "Que s'est-il passé en 2008 ?",
  'Comment marche la Bourse ?',
  'Il me manque quelles cartes ?',
  'Un conseil ?',
  'Où sont les cartes secrètes ?',
]
