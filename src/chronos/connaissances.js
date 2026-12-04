/**
 * Ce que Chronos sait reconnaître : vocabulaire, thèmes, définitions et petite conversation.
 * Tous les mots sont écrits sans accent et en minuscules (voir `normaliser` dans texte.js).
 * Pour enrichir Chronos, il suffit en général d'ajouter des mots ou des phrases ici.
 */

/** Mots-clés supplémentaires par carte (en plus des mots de son titre). */
export const ALIAS = {
  inv_01: ['iphone', 'smartphone', 'telephone', 'portable', 'multitouch', 'tactile', 'apple', 'ecran', 'capacitif', 'android', 'appstore', 'applications'],
  inv_02: ['sequencage', 'ngs', 'illumina', 'genome', 'genomique', 'adn', 'sequence', 'debit'],
  inv_03: ['bitcoin', 'blockchain', 'crypto', 'cryptomonnaie', 'nakamoto', 'satoshi', 'registre', 'defi', 'contrat', 'contrats'],
  inv_04: ['alexnet', 'gpu', 'deep', 'learning', 'apprentissage', 'profond', 'neurone', 'neurones', 'hinton', 'imagenet', 'vision'],
  inv_05: ['crispr', 'cas9', 'genetique', 'ciseaux', 'charpentier', 'doudna', 'drepanocytose', 'edition'],
  inv_06: ['fusee', 'spacex', 'falcon', 'reutilisable', 'reutilisables', 'lanceur', 'lanceurs', 'atterrissage'],
  inv_07: ['transformer', 'transformers', 'attention', 'google', 'chatgpt', 'claude', 'generative', 'llm', 'chatbot', 'openai', 'anthropic', 'diffusion'],
  inv_08: ['arnm', 'arn', 'vaccin', 'vaccins', 'kariko', 'weissman', 'covid', 'pandemie', 'biontech', 'moderna', 'coronavirus'],
  inv_09: ['alphafold', 'proteine', 'proteines', 'repliement', 'deepmind', 'hassabis', 'jumper'],
  inv_10: ['cerveau', 'implant', 'implants', 'neuralink', 'paralysie', 'pensee', 'bci', 'interface'],
  inv_11: ['batterie', 'batteries', 'solide', 'solides', 'lithium', 'electrolyte', 'recharge', 'autonomie'],
  inv_12: ['agent', 'agents', 'autonome', 'autonomes', 'orchestrent'],
  inv_13: ['robot', 'robots', 'humanoide', 'humanoides', 'robotique'],
  inv_14: ['quantique', 'qubit', 'qubits'],
  inv_15: ['medicament', 'medicaments', 'organoide', 'organoides', 'jumeau', 'puce'],
  inv_16: ['capture', 'co2', 'carbone', 'carburant', 'carburants', 'synthese', 'hydrogene'],
  inv_17: ['autoreparant', 'autoreparants', 'reparant', 'reparants', 'textile', 'textiles', 'polymere', 'polymeres', 'fissure'],
  inv_18: ['orbitale', 'orbitales', 'orbite', 'solaire', 'micro-ondes', 'geostationnaire', 'panneaux'],
  inv_19: ['organe', 'organes', 'bioimpression', 'bio', 'imprime', 'imprimes', 'rein', 'greffe', 'xenogreffe', 'transplantation'],
  inv_20: ['fusion', 'nucleaire', 'iter', 'etoile', 'reacteur', 'reacteurs', 'tokamak', 'plasma', 'deuterium', 'tritium'],
  sec_21: ['2038', 'bug', 'unix', 'faille'],
  sec_22: ['fleming', 'penicilline', 'moisissure', '1928', 'antibiotique'],
  sec_23: ['mouvement', 'perpetuel', 'perpetuelle', '1775', 'thermodynamique'],
  sec_24: ['cygne', 'noir', 'taleb', 'subprimes'],
  sec_25: ['inventeur', 'visage', 'vitrine'],
}

/** Mots qui désignent aussi autre chose (une rareté, une capsule, un gain…) : ils comptent moitié. */
export const AMBIGUS = new Set([
  'archives', 'horizon', 'memoire', 'lepine', 'ia', 'gain', 'net', 'artificielle', 'premier', 'an', 'vivante',
  'machine', 'google', 'apple', 'ecran', 'assistant', 'centrale', 'stockage', 'langue', 'feuille', 'etoile',
])

/** Thèmes : pour « les inventions de santé », « parle-moi d'énergie »… `domaine` = champ `domain` des données. */
export const THEMES = [
  { domaine: 'Santé & Vivant', mots: ['sante', 'medecine', 'medical', 'medicale', 'biologie', 'maladie', 'soigner', 'hopital', 'bio', 'vivant'] },
  { domaine: 'Numérique & IA', mots: ['numerique', 'informatique', 'ia', 'intelligence', 'ordinateur', 'internet', 'technologie', 'tech', 'logiciel', 'robot'] },
  { domaine: 'Énergie & Climat', mots: ['energie', 'climat', 'ecologie', 'environnement', 'planete', 'vert', 'verte', 'pollution', 'electricite'] },
  { domaine: 'Espace & Matériaux', mots: ['espace', 'spatial', 'spatiale', 'astronomie', 'satellite', 'materiau', 'materiaux', 'construction'] },
]

/** Sujets reconnus, dans l'ordre où Chronos les teste (le premier qui correspond gagne). */
export const SUJETS = [
  { id: 'mines', mots: ['mines', 'mine', 'demineur', 'defaut', 'defauts'] },
  { id: 'atelier', mots: ['atelier', 'fusion', 'fusionner', 'fusions'] },
  { id: 'missions', mots: ['mission', 'missions', 'defi', 'defis'] },
  { id: 'succes', mots: ['succes', 'badge', 'badges', 'trophee', 'trophees', 'avatar', 'avatars', 'profil'] },
  { id: 'coulisses', mots: ['coulisses', 'triche', 'truque', 'statistiques', 'responsable'] },
  { id: 'brevets', mots: ['bataille', 'brevets', 'poker', 'bluff', 'bluffer', 'bluffes', 'relancer', 'relance', 'coucher', 'ante'] },
  { id: 'gigawatts', mots: ['gigawatts', 'gigawatt', 'blackjack', '21', 'surchauffe', 'stabiliser', 'doubler', 'module', 'modules'] },
  { id: 'roulette', mots: ['roulette', 'roue', 'bille', 'amnesie', 'pari', 'parier', 'case', 'cases'] },
  { id: 'bourse', mots: ['bourse', 'krach', 'crash', 'cours', 'marche', 'nova', 'encaisser', 'investir', 'action', 'secteur', 'trading'] },
  { id: 'machine', mots: ['machine', 'slot', 'jackpot', 'rouleau', 'sablier', 'levier'] },
  { id: 'secrets', mots: ['secret', 'secrete', 'anomalie', 'cache', 'cachee', 'coffre', 'easter', 'mystere', 'indice'] },
  { id: 'capsules', mots: ['capsule', 'booster', 'rarete', 'taux', 'ouvrir', 'acheter', 'boutique', 'prix', 'coute'] },
  { id: 'album', mots: ['album', 'collection', 'doublon', 'manque', 'manquent', 'recycler', 'carte', 'possede'] },
  { id: 'bonus', mots: ['bonus', 'quotidien', 'cadeau', 'gratuit', 'offert'] },
  { id: 'solde', mots: ['solde', 'eclat', 'argent', 'combien', 'riche', 'pauvre', 'jeton', 'sous', 'fortune'] },
  { id: 'conseil', mots: ['conseil', 'astuce', 'strategie', 'gagner', 'tactique', 'meilleur', 'faire', 'commencer'] },
  { id: 'musee', mots: ['musee', 'salle', 'quiz', 'exposition', 'oeuvre', 'visite'] },
]

/** Raretés : « c'est quoi une carte holographique ? » */
export const RARETES_MOTS = {
  'Standard': ['standard', 'commune', 'acier'],
  'Brevet Lépine': ['brevet', 'cuivre'],
  'Hasard Heureux': ['heureux', 'emeraude'],
  'Holographique 2046': ['holographique', 'holo', 'prisme', 'arc'],
  'Anomalie Secrète': ['anomalie'],
}

/** Définitions : mot déclencheur → explication. */
export const DEFINITIONS = [
  {
    mots: ['serendipite', 'serendipity', 'serendip'],
    texte:
      "La sérendipité, c'est l'art de trouver ce qu'on ne cherchait pas. Le mot vient de l'écrivain anglais Horace Walpole (1754), inspiré d'un conte persan où les trois princes de Serendip font sans cesse des découvertes par hasard… et par sagacité.\nLa pénicilline, le micro-ondes ou CRISPR en sont des exemples célèbres : le hasard ne sourit qu'aux esprits attentifs.",
  },
  {
    mots: ['tcg'],
    texte: "TCG signifie « Trading Card Game », jeu de cartes à collectionner. Ici, chaque carte est une invention : on les obtient dans des capsules temporelles et on les range dans l'Album d'Archiviste.",
  },
  {
    mots: ['krach'],
    texte: "Un krach est un effondrement brutal des cours de la bourse, en quelques heures ou quelques jours. Le plus célèbre est celui de 1929 ; dans mes archives, celui de 2008 (crise des subprimes) a fait chuter l'indice NOVA-40 de près d'un quart.",
  },
  {
    mots: ['redistribution', 'rtp', 'avantage', 'probabilite', 'probabilites', 'esperance'],
    texte: "Le taux de redistribution, c'est ce qu'un jeu rend en moyenne sur ce qu'on y mise. Ici, la roulette rend environ 88 %, la Bourse entre 88 et 99 % selon votre patience, la machine à sous environ 88 %. Au-dessous de 100 %, la maison gagne à long terme : c'est vrai dans tous les casinos du monde.",
  },
]

/** Petite conversation : expression régulière (sur le texte normalisé) → réponses possibles. */
export const PAROLES = [
  { motif: /\b(ca va|comment vas tu|comment allez vous|tu vas bien|la forme)\b/, reponses: ['Mes engrenages tournent rond, merci. Et vous, prêt à remonter le temps ?', 'Toujours en forme : je ne dors jamais, je relis mes archives.'] },
  { motif: /\b(au revoir|bye|a plus|a bientot|bonne nuit|ciao|adieu)\b/, reponses: ['Au revoir, visiteur. Que le hasard vous soit favorable.', 'À bientôt. Les archives restent ouvertes toute la nuit.'] },
  { motif: /\b(quel age|ton age|ne quand|es tu ne|tu es ne|ta naissance)\b/, reponses: ["Officiellement, je suis né en 2046. Officieusement… c'est une question qui mérite d'être posée autrement."] },
  { motif: /\b(es tu (une|un) (ia|robot|machine|humain|programme)|tu es (une|un) (ia|robot|programme)|t es (une|un) (ia|robot))\b/, reponses: ["Je suis un guide fait de code et d'archives. Pas de cerveau géant dans un centre de données : tout ce que je sais tient dans ce musée."] },
  { motif: /\b(blague|drole|rigoler|humour|rire)\b/, reponses: ["Pourquoi le smartphone de 2007 ne prend-il jamais l'ascenseur ? Parce qu'il préfère le tactile… les marches, pardon, je suis un guide, pas un humoriste.", "Un qubit entre dans un bar. Ou pas. Les deux à la fois, en fait.", "La pénicilline ? Une découverte qui a vraiment pris de la moisissure… pardon, de l'ampleur."] },
  { motif: /\b(je t aime|t es genial|tu es genial|bravo|trop fort|super)\b/, reponses: ['Vous me flattez. Je vais le noter dans mes archives, à la rubrique « visiteurs remarquables ».'] },
  { motif: /\b(nul|idiot|bete|stupide|debile|inutile)\b/, reponses: ["Je ne suis qu'un guide, avec ses lacunes. Reformulez votre question : une invention, une année, un jeu… je ferai mieux."] },
  { motif: /\b(qui t a (cree|fait|programme|code)|ton createur|qui a fait (ce|le) site)\b/, reponses: ["J'ai été conçu pour la Nuit de l'Informatique, avec le Salon de la Sérendipité. Mon code tient dans quelques fichiers : pas de magie, seulement des archives bien rangées."] },
  { motif: /\b42\b/, reponses: ['42… La grande réponse. Mais quelle était la question, déjà ?'] },
  { motif: /\b(quelle heure|quel jour|on est quel|date d aujourd hui)\b/, reponses: ['DATE'] },
  { motif: /\b(par ou commencer|comment ca marche|comment jouer|je debute|mode d emploi|que faire ici)\b/, reponses: ['DEBUT'] },
]

/** Mots trop courants pour aider à reconnaître une invention (et que le correcteur ne touche pas). */
export const MOTS_VIDES = new Set(
  `a au aux avec c ca ce ces cette d dans de des du elle en es est et etait ete il ils j je l la le les leur lui m ma me mes moi mon n ne nous on ou par pas plus pour qu que quel quelle quelles quels qui quoi s sa se ses son sur t ta te tes toi ton tu un une vous y
  comment pourquoi quand parle parler raconte raconter explique expliquer dis dire sais savoir peux peut veux voudrais connais
  chronos bonjour salut merci stp svp plait annee annees an ans entre depuis apres avant tout tous toute toutes autre autres
  est ce quoi celle celui ceux cela ici la bas oui non bien tres trop peu moins aussi encore deja alors donc mais car si
  avoir etre fait font va vont vas suis sommes etes sont ont ai as eu`
    .split(/\s+/)
    .filter(Boolean),
)
