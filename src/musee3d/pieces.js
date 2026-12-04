/**
 * Contenu du labyrinthe : tableaux détournés, reliques en vitrine et répliques du guide.
 * Les tableaux « inspirés de » renvoient à des œuvres du domaine public (artistes morts
 * depuis plus de 70 ans) ; ils sont repeints ici par le code, rien n'est copié.
 */

export const TABLEAUX = [
  {
    id: 'joconde',
    titre: 'La Joconde au casque',
    artiste: 'Léonard de Wi-Fi',
    annee: 'vers 1503 (mise à jour 2026)',
    technique: 'Huile sur peuplier, casque en option',
    inspire: 'La Joconde, Léonard de Vinci (domaine public)',
    texte:
      'Son sourire énigmatique s’explique enfin : elle a lu tes commits. Le casque noir, lui, ne s’explique pas. Les restaurateurs jurent qu’il n’était pas là la semaine dernière.',
  },
  {
    id: 'nuit',
    titre: 'La Nuit étoilée du serveur',
    artiste: 'Vincent van Log',
    annee: '1889 · redémarré en 2026',
    technique: 'Huile sur toile, ventilateurs à fond',
    inspire: 'La Nuit étoilée, Vincent van Gogh (domaine public)',
    texte:
      'Le cyprès a été remplacé par une baie de serveurs qui clignote. Les tourbillons du ciel sont, selon les experts, des barres de chargement qui n’ont jamais fini.',
  },
  {
    id: 'cri',
    titre: 'Le Cri (erreur 404)',
    artiste: 'Edvard Munch-Munch',
    annee: '1893 · page introuvable depuis',
    technique: 'Tempera et pastel sur carton, panique sur écran',
    inspire: 'Le Cri, Edvard Munch (domaine public)',
    texte:
      'Le personnage vient de comprendre que la démo est dans dix minutes et que la page d’accueil renvoie une 404. Le ciel, lui, a compris depuis longtemps.',
  },
  {
    id: 'vague',
    titre: 'La Grande Vague de Wi-Fi',
    artiste: 'Hokusai-Fi',
    annee: 'vers 1831 · signal faible',
    technique: 'Estampe sur bois, débit variable',
    inspire: 'La Grande Vague de Kanagawa, Hokusai (domaine public)',
    texte:
      'L’écume dessine des barres de réseau. Plus la vague monte, plus le signal baisse : c’est la première loi de la physique des salons de hackathon.',
  },
  {
    id: 'manette',
    titre: 'La Jeune Fille à la manette',
    artiste: 'Johannes Vermeer-Lag',
    annee: 'vers 1665 · 200 ms de latence',
    technique: 'Huile sur toile, boucle d’oreille USB',
    inspire: 'La Jeune Fille à la perle, Johannes Vermeer (domaine public)',
    texte:
      'La perle était trop discrète : elle a été remplacée par une clé USB, insérée dans le bon sens du premier coup. C’est ce détail qui en fait une œuvre de fiction.',
  },
  {
    id: 'liberte',
    titre: 'La Liberté guidant le réseau',
    artiste: 'Eugène Delacroix-Ethernet',
    annee: '1830 · 200 OK',
    technique: 'Huile sur toile, câble catégorie 6',
    inspire: 'La Liberté guidant le peuple, Eugène Delacroix (domaine public)',
    texte:
      'Elle brandit un câble réseau au-dessus des barricades de cartons de pizza. Derrière elle, le peuple réclame une seule chose : le mot de passe du Wi-Fi.',
  },
  {
    id: 'pizzas',
    titre: 'Nature morte aux pizzas froides',
    artiste: 'École de la Nuit de l’Info',
    annee: 'nuit du 3 au 4 décembre 2026',
    technique: 'Carton, fromage figé et canettes vides',
    inspire: 'Œuvre imaginée (aucun modèle)',
    texte:
      'Le genre de la nature morte atteint ici son sommet : rien ne bouge, sauf le curseur. On remarquera la part restante, que personne n’ose prendre depuis 4 h du matin.',
  },
]

export const RELIQUES = [
  {
    id: 'cartouche',
    titre: 'La Cartouche soufflée',
    epoque: 'Âge du 16 bits',
    texte:
      'On ignore toujours si souffler dedans servait à quelque chose. Les archéologues ont retrouvé des traces de souffle sur 98 % des exemplaires. Garantie 100 % pas officielle, sans logo et sans jeu dedans.',
  },
  {
    id: 'sabre',
    titre: 'Le Sabre-néon',
    epoque: 'Galaxie lointaine, rayon bricolage',
    texte:
      'Lame lumineuse alimentée par deux piles AA, non fournies. Fait « vvvoum » quand on le secoue, mais uniquement si on fait le bruit soi-même.',
  },
  {
    id: 'disquette',
    titre: 'La Disquette originelle',
    epoque: '1,44 Mo, ère pré-cloud',
    texte:
      'Elle contient le seul fichier que personne n’a sauvegardé. Aujourd’hui encore, elle sert d’icône « Enregistrer » à des gens qui n’en ont jamais vu.',
  },
  {
    id: 'anneau',
    titre: 'L’Anneau de la clé unique',
    epoque: 'Terre du Milieu de la salle serveur',
    texte:
      'Un port pour les gouverner tous. Il faut toujours trois essais pour le brancher : le premier à l’envers, le deuxième à l’envers aussi, le troisième dans le bon sens.',
  },
  {
    id: 'de',
    titre: 'Le Dé à vingt faces de Lunk',
    epoque: 'Donjon de Zelbo, vers le tour 12',
    texte:
      'Il a fait un 1 au pire moment de l’histoire du jeu de rôle. Depuis, il est exposé sous verre, pour sa propre sécurité.',
  },
  {
    id: 'tasse',
    titre: 'La Tasse de café n° 14',
    epoque: 'Nuit de l’Info, 4 h 12 du matin',
    texte:
      'Quatorzième tasse de la nuit, toujours tiède, toujours pleine. Les spécialistes pensent qu’elle se remplit toute seule dès que quelqu’un écrit « // TODO ».',
  },
]

/** Le guide du labyrinthe : un espion en smoking, archétype des films de casino.
 *  Personnage original : aucun acteur, nom ou logo repris. */
export const AGENT = {
  nom: 'Agent 00-Info',
  role: 'Guide du musée et de son aile secrète, au service d’Ada',
  entree: 'Je vous ai devancé : je vous attends dans la Rotonde, au centre du labyrinthe. Les œuvres vivantes dorment au fond des impasses. E pour entrer dedans.',
  retour: 'Bon retour dans l’aile, agent. Les impasses n’ont pas bougé. Moi non plus.',
  /** Répliques dans le musée d'Helios (il accompagne le visiteur d'un tableau à l'autre). */
  musee: {
    accueil: [
      'Mon nom est Info. Agent Zéro-Zéro-Info. Je serai votre guide.',
      'Bienvenue au Musée des Réussites de l’Humanité : vingt inventions, deux galeries. Approchez-vous d’un tableau, je vous fais le briefing.',
      'Et tout au fond de la Galerie II, une double porte mène à une aile que le musée préfère taire. Nous y viendrons.',
    ],
    retour: 'Revenu de l’aile secrète, et en un seul morceau. Le musée vous attendait.',
    aile: 'Voici la porte de l’Aile des contrefaçons. Avancez, elle s’ouvre toute seule. Je vous rejoins à l’intérieur.',
    // Accroches en tête de chaque briefing (tirées dans l'ordre des tableaux)
    briefing: ['Dossier n° {n}.', 'Pièce à conviction n° {n}.', 'Rapport n° {n}, classé «\u00a0à voir absolument\u00a0».', 'Fiche n° {n}, lue et approuvée.'],
    futur: 'Et en 2046 ? Mes sources disent ceci : ',
    defi: 'Ce tableau cache un défi. Réussissez-le et son archive secrète s’ouvre.',
  },
  accueil: [
    'Mon nom est Info. Agent Zéro-Zéro-Info.',
    'Là-haut, le Musée des Réussites de l’Humanité expose les vraies inventions. Ici, c’est son aile secrète : les contrefaçons. Toutes garanties 100 % pas officielles. Ada, la conservatrice, m’a chargé de vous y guider.',
    'Les toiles vivantes dorment au fond des impasses, dans leurs cadres dorés : appuyez sur E et entrez dedans. Quand elles seront toutes tombées, la dernière porte, tout au bout, s’ouvrira.',
  ],
  choix: [
    {
      id: 'cocktail',
      question: 'Un cocktail ?',
      reponse: 'Jus de pomme, olive, glaçon. Secoué, pas remué : comme vous à 4 h du matin pendant la Nuit de l’Info.',
    },
    {
      id: 'table',
      question: 'Et cette table de jeu ?',
      reponse:
        'Le Salon des Hasards ouvre bientôt, son tableau dort encore sous un drap. En attendant, je ne joue qu’au solitaire… avec des tests unitaires.',
    },
    {
      id: 'sortie',
      question: 'Comment je m’oriente ?',
      reponse:
        'Main gauche contre la cloison, et ne la lâchez jamais. Vieille technique d’espion : elle marche dans presque tous les labyrinthes. Et la carte en haut à droite aide un peu : la porte bleue ramène au musée, la rouge est la dernière.',
    },
  ],
  progression: 'Rapport de mission : {n} œuvre(s) vivante(s) terminée(s) sur {total}.',
  fin: 'Mission accomplie, agent. Toutes les œuvres sont tombées. La dernière porte vous attend.',
  scellee: 'Scellée, agent. Encore {n} œuvre(s) vivante(s) à terminer. À moins que vous ne connaissiez le mot de passe de la nuit…',
  aurevoir: 'À votre service. Et rappelez-vous : on ne vit que deux fois… sauf si on sauvegarde.',
  bientot: 'Ce tableau est encore sous un drap. Mes sources disent que l’équipe y installe un casino. Revenez plus tard.',
}
