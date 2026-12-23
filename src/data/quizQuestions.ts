export type QuizDifficulty = 'easy' | 'medium' | 'expert';
export type QuizCategory = 'all' | 'planets' | 'missions' | 'curiosities' | 'mythology';
export type QuizQuestionCategory = Exclude<QuizCategory, 'all'>;

export interface QuizQuestion {
  id: number;
  category: QuizQuestionCategory;
  difficulty: QuizDifficulty;
  question: string;
  options: string[];
  correct: number;
  hint: string;
  explanation: string;
}

export const QUESTIONS_DATABASE_FR: QuizQuestion[] = [
  // === PLANÈTES & LUNES (10) ===
  {
    id: 1,
    category: 'planets',
    difficulty: 'easy',
    question: 'Quelle est la plus grande planète du Système solaire ?',
    options: ['Saturne', 'Jupiter', 'Neptune', 'Uranus'],
    correct: 1,
    hint: 'Cette géante gazeuse abrite la célèbre Grande Tache Rouge.',
    explanation:
      'Jupiter est si volumineuse qu’elle pourrait contenir plus de 1 300 Terres et représente plus du double de la masse de toutes les autres planètes réunies.',
  },
  {
    id: 2,
    category: 'planets',
    difficulty: 'easy',
    question: 'Quelle planète est surnommée la « Planète Rouge » ?',
    options: ['Vénus', 'Mercure', 'Mars', 'Jupiter'],
    correct: 2,
    hint: 'Les rovers Curiosity et Perseverance explorent sa surface poussiéreuse.',
    explanation:
      'Sa couleur rougeâtre vient de l’abondance d’oxyde de fer (rouille) recouvrant ses roches et son régolithe.',
  },
  {
    id: 3,
    category: 'planets',
    difficulty: 'easy',
    question: 'Quelle est la planète la plus chaude du Système solaire ?',
    options: ['Mercure', 'Vénus', 'Mars', 'Jupiter'],
    correct: 1,
    hint: 'Ce n’est pas la plus proche du Soleil : son atmosphère piège la chaleur.',
    explanation:
      'Vénus subit un effet de serre emballé provoqué par son épaisse atmosphère de CO₂ (92 bars), maintenant une moyenne de 465 °C.',
  },
  {
    id: 4,
    category: 'planets',
    difficulty: 'easy',
    question: 'Quelle planète possède les anneaux les plus spectaculaires faits de glace et de roche ?',
    options: ['Uranus', 'Neptune', 'Saturne', 'Jupiter'],
    correct: 2,
    hint: 'Sixième planète à partir du Soleil, sa densité moyenne est inférieure à celle de l’eau.',
    explanation:
      'Les anneaux de Saturne s’étendent sur 282 000 km de large et sont composés à 99 % de particules de glace d’eau presque pure.',
  },
  {
    id: 5,
    category: 'planets',
    difficulty: 'medium',
    question: 'Quelle est la plus grande lune du Système solaire (plus grande que Mercure) ?',
    options: ['Titan (Saturne)', 'Ganymède (Jupiter)', 'Europe (Jupiter)', 'Triton (Neptune)'],
    correct: 1,
    hint: 'Elle tourne autour de Jupiter et possède son propre champ magnétique.',
    explanation:
      'Ganymède mesure 5 268 km de diamètre, dépassant Mercure (4 879 km), et est la seule lune connue à générer une magnétosphère intrinsèque.',
  },
  {
    id: 6,
    category: 'planets',
    difficulty: 'medium',
    question: 'Quelle planète tourne sur elle-même presque couchée sur son orbite ?',
    options: ['Uranus', 'Neptune', 'Vénus', 'Pluton'],
    correct: 0,
    hint: 'Cette géante de glaces bleu-cyan est inclinée à environ 98°.',
    explanation:
      'L’axe de rotation d’Uranus est incliné à 97,8°, probablement après une collision géante, provoquant des saisons de 21 ans terrestres.',
  },
  {
    id: 7,
    category: 'planets',
    difficulty: 'medium',
    question: 'Sur quelle planète se trouve Olympus Mons, le plus grand volcan du Système solaire ?',
    options: ['Vénus', 'La Terre', 'Mars', 'Mercure'],
    correct: 2,
    hint: 'Ce volcan bouclier domine la région de Tharsis.',
    explanation:
      'Olympus Mons culmine à près de 22 à 26 km au-dessus des plaines martiennes, soit environ trois fois l’altitude de l’Everest.',
  },
  {
    id: 8,
    category: 'planets',
    difficulty: 'expert',
    question: 'Quelle planète présente les vents atmosphériques les plus violents mesurés (jusqu’à 2 000 km/h) ?',
    options: ['Jupiter', 'Saturne', 'Uranus', 'Neptune'],
    correct: 3,
    hint: 'C’est la planète majeure la plus éloignée du Soleil.',
    explanation:
      'Neptune génère des vents supersoniques pouvant dépasser 2 000 km/h grâce à une importante source de chaleur interne et à la faible friction atmosphérique.',
  },
  {
    id: 9,
    category: 'planets',
    difficulty: 'expert',
    question: 'Quelle lune de Saturne possède des lacs et des rivières d’hydrocarbures liquides ?',
    options: ['Encelade', 'Titan', 'Rhéa', 'Japet'],
    correct: 1,
    hint: 'C’est la seule lune dotée d’une atmosphère dense riche en azote.',
    explanation:
      'Sous son épaisse brume orangée, Titan abrite un cycle hydrologique complet basé sur le méthane et l’éthane liquides à -179 °C.',
  },
  {
    id: 10,
    category: 'planets',
    difficulty: 'expert',
    question: 'Sur quelle planète un jour sidéral dure-t-il plus longtemps qu’une année orbitale ?',
    options: ['Mercure', 'Vénus', 'Mars', 'Uranus'],
    correct: 1,
    hint: 'Sa rotation est en plus rétrograde (dans le sens inverse de la Terre).',
    explanation:
      'Vénus met 243 jours terrestres pour faire un tour sur elle-même contre 225 jours pour accomplir une révolution complète autour du Soleil.',
  },

  // === MISSIONS & EXPLORATION (8) ===
  {
    id: 11,
    category: 'missions',
    difficulty: 'easy',
    question: 'En quelle année l’être humain a-t-il marché pour la première fois sur la Lune (Apollo 11) ?',
    options: ['1961', '1969', '1972', '1975'],
    correct: 1,
    hint: 'C’était à la toute fin des années 1960, le 20 juillet.',
    explanation:
      'Le 20 juillet 1969, Neil Armstrong et Buzz Aldrin ont foulé la Mer de la Tranquillité tandis que Michael Collins restait en orbite lunaire.',
  },
  {
    id: 12,
    category: 'missions',
    difficulty: 'easy',
    question: 'Quel rover de la NASA a atterri sur Mars en février 2021 avec l’hélicoptère Ingenuity ?',
    options: ['Curiosity', 'Opportunity', 'Perseverance', 'Spirit'],
    correct: 2,
    hint: 'Il explore le cratère Jezero à la recherche de biosignatures anciennes.',
    explanation:
      'Perseverance prélève des carottes de roche destinées à être rapportées sur Terre, et Ingenuity a réalisé 72 vols historiques dans l’air ténu de Mars.',
  },
  {
    id: 13,
    category: 'missions',
    difficulty: 'medium',
    question: 'Quelle sonde lancée en 1977 est la première à être entrée dans l’espace interstellaire ?',
    options: ['Voyager 1', 'Pioneer 10', 'New Horizons', 'Cassini'],
    correct: 0,
    hint: 'Elle transporte le célèbre Disque d’or (Golden Record).',
    explanation:
      'Voyager 1 a franchi l’héliopause en août 2012 et communique toujours avec la Terre depuis plus de 24 milliards de kilomètres.',
  },
  {
    id: 14,
    category: 'missions',
    difficulty: 'medium',
    question: 'Quelle mission de l’ESA a posé l’atterrisseur Philae sur la comète 67P en 2014 ?',
    options: ['Rosetta', 'Hayabusa 2', 'Dawn', 'Juno'],
    correct: 0,
    hint: 'Son nom rappelle la pierre qui permit de déchiffrer les hiéroglyphes.',
    explanation:
      'Rosetta et Philae ont réalisé le tout premier atterrissage contrôlé de l’histoire sur un noyau cométaire.',
  },
  {
    id: 15,
    category: 'missions',
    difficulty: 'medium',
    question: 'Quel télescope spatial infrarouge orbite autour du point de Lagrange L2 à 1,5 million de km ?',
    options: ['Hubble', 'James Webb (JWST)', 'Kepler', 'Spitzer'],
    correct: 1,
    hint: 'Son miroir segmenté plaqué or mesure 6,5 mètres de diamètre.',
    explanation:
      'Lancé en décembre 2021, le JWST observe les galaxies primitives et les atmosphères d’exoplanètes protégé de la chaleur par un pare-soleil géant.',
  },
  {
    id: 16,
    category: 'missions',
    difficulty: 'expert',
    question: 'Quelle sonde de la NASA a effectué le premier survol historique de Pluton en juillet 2015 ?',
    options: ['Cassini', 'New Horizons', 'Pioneer 11', 'Voyager 2'],
    correct: 1,
    hint: 'Elle a révélé la plaine glaciaire en forme de cœur Tombaugh Regio.',
    explanation:
      'Lancée en 2006 à grande vitesse, New Horizons a photographié Pluton et Charon avant de survoler l’objet de Kuiper Arrokoth en 2019.',
  },
  {
    id: 17,
    category: 'missions',
    difficulty: 'expert',
    question: 'Quel astronaute canadien est sélectionné pour participer au vol lunaire Artemis II ?',
    options: ['Chris Hadfield', 'Jeremy Hansen', 'Marc Garneau', 'David Saint-Jacques'],
    correct: 1,
    hint: 'Il sera le premier non-Américain à s’éloigner au-delà de l’orbite terrestre basse.',
    explanation:
      'Jeremy Hansen représente l’Agence Spatiale Canadienne (ASC/CSA) à bord d’Orion pour le tour complet de la Lune d’Artemis II.',
  },
  {
    id: 18,
    category: 'missions',
    difficulty: 'medium',
    question: 'Quel satellite artificiel lancé en 1958 est le plus ancien encore en orbite autour de la Terre ?',
    options: ['Spoutnik 1', 'Vanguard 1', 'Explorer 1', 'Alouette 1'],
    correct: 1,
    hint: 'Surnommé « le pamplemousse » par Khrouchtchev, il est désormais silencieux.',
    explanation:
      'Bien qu’inactif depuis 1964, Vanguard 1 suit une orbite elliptique élevée qui devrait le maintenir autour de la Terre pendant encore environ 240 ans.',
  },

  // === CURIOSITÉS & PHYSIQUE SPATIALE (8) ===
  {
    id: 19,
    category: 'curiosities',
    difficulty: 'easy',
    question: 'Combien de temps environ la lumière du Soleil met-elle pour atteindre la Terre ?',
    options: ['8 secondes', '8 minutes', '8 heures', 'Instantané'],
    correct: 1,
    hint: 'Divisez 150 millions de km par 300 000 km/s.',
    explanation:
      'À 299 792 km/s, les photons solaires voyagent pendant environ 8 minutes et 20 secondes avant d’atteindre notre planète.',
  },
  {
    id: 20,
    category: 'curiosities',
    difficulty: 'easy',
    question: 'Où se situe la ceinture principale d’astéroïdes du Système solaire ?',
    options: ['Entre la Terre et Mars', 'Entre Mars et Jupiter', 'Au-delà de Neptune', 'Autour du Soleil'],
    correct: 1,
    hint: 'La gravité de la plus grande planète a empêché ces roches de s’agréger.',
    explanation:
      'Située entre 2,1 et 3,3 UA du Soleil, cette région abrite des millions de fragments rocheux ainsi que la planète naine Cérès.',
  },
  {
    id: 21,
    category: 'curiosities',
    difficulty: 'easy',
    question: 'Quel astre représente à lui seul environ 99,86 % de la masse totale du Système solaire ?',
    options: ['Jupiter', 'La Terre', 'Le Soleil', 'Saturne'],
    correct: 2,
    hint: 'Son immense gravité retient toutes les planètes sur leurs orbites.',
    explanation:
      'Le Soleil concentre presque toute la matière du Système solaire ; toutes les planètes réunies pèsent à peine 0,14 % du total.',
  },
  {
    id: 22,
    category: 'curiosities',
    difficulty: 'medium',
    question: 'En quelle année Pluton a-t-elle été reclassée en « planète naine » par l’UAI ?',
    options: ['1998', '2006', '2012', '2018'],
    correct: 1,
    hint: 'La décision a été votée lors de l’assemblée de Prague.',
    explanation:
      'En 2006, l’Union Astronomique Internationale a fixé trois critères pour une planète : orbiter le Soleil, être quasi sphérique et avoir nettoyé son voisinage orbital.',
  },
  {
    id: 23,
    category: 'curiosities',
    difficulty: 'medium',
    question: 'De quoi est principalement composée la queue lumineuse d’une comète ?',
    options: ['De lave en fusion', 'De gaz et de poussières sublimés', 'D’électricité statique', 'De métaux liquides'],
    correct: 1,
    hint: 'Elle pointe toujours à l’opposé du Soleil.',
    explanation:
      'La chaleur solaire sublime les glaces du noyau cométaire ; le vent solaire et la pression de radiation repoussent alors gaz et poussières en deux queues distinctes.',
  },
  {
    id: 24,
    category: 'curiosities',
    difficulty: 'expert',
    question: 'Quelle vitesse minimale faut-il atteindre depuis la surface terrestre pour échapper à sa gravité ?',
    options: ['7,9 km/s', '11,2 km/s', '29,8 km/s', '42,1 km/s'],
    correct: 1,
    hint: 'C’est environ 40 300 km/h (la deuxième vitesse cosmique).',
    explanation:
      'La vitesse de libération de la Terre est de 11,2 km/s, contre 7,9 km/s pour la simple mise en orbite basse circulaire.',
  },
  {
    id: 25,
    category: 'curiosities',
    difficulty: 'expert',
    question: 'Quelle planète naine de la ceinture de Kuiper a une forme d’ellipsoïde allongé à cause de sa rotation rapide (3,9 h) ?',
    options: ['Cérès', 'Éris', 'Hauméa', 'Makémaké'],
    correct: 2,
    hint: 'Elle possède même un fin anneau de débris glacés.',
    explanation:
      'Hauméa tourne sur elle-même en moins de 4 heures, ce qui l’étire nettement comme un ballon de rugby glacé.',
  },
  {
    id: 26,
    category: 'curiosities',
    difficulty: 'expert',
    question: 'Comment appelle-t-on le point de l’orbite d’une planète le plus proche du Soleil ?',
    options: ['Aphélie', 'Périhélie', 'Apogée', 'Périgée'],
    correct: 1,
    hint: 'Le préfixe grec « péri- » signifie « près de » et « hélios » signifie Soleil.',
    explanation:
      'Au périhélie (début janvier pour la Terre, à 147,1 millions de km), la vitesse orbitale de la planète atteint son maximum selon la deuxième loi de Kepler.',
  },

  // === MYTHOLOGIE & CONSTELLATIONS (6) ===
  {
    id: 27,
    category: 'mythology',
    difficulty: 'easy',
    question: 'Dans la mythologie grecque, quelle divinité correspond à la planète Mars ?',
    options: ['Hermès', 'Arès', 'Poséidon', 'Apollon'],
    correct: 1,
    hint: 'C’est le dieu grec de la guerre, associé à la couleur du sang.',
    explanation:
      'Les Romains ont repris le lien grec entre l’astre rougeoyant et le dieu de la guerre (Arès chez les Grecs, Mars chez les Romains).',
  },
  {
    id: 28,
    category: 'mythology',
    difficulty: 'easy',
    question: 'Quelle constellation célèbre est facilement reconnaissable à la ceinture alignée de 3 étoiles ?',
    options: ['Cassiopée', 'Orion', 'Le Cygne', 'Pégase'],
    correct: 1,
    hint: 'Elle représente un chasseur géant avec Bételgeuse et Rigel.',
    explanation:
      'Alnitak, Alnilam et Mintaka forment le baudrier d’Orion, l’un des repères les plus visibles du ciel hivernal boréal.',
  },
  {
    id: 29,
    category: 'mythology',
    difficulty: 'medium',
    question: 'Quelle constellation en forme de « W » porte le nom d’une reine vaniteuse de la mythologie ?',
    options: ['Andromède', 'Cassiopée', 'Persée', 'La Lyre'],
    correct: 1,
    hint: 'Elle est circumpolaire sous nos latitudes nord, opposée à la Grande Ourse.',
    explanation:
      'Cassiopée, mère d’Andromède, fut punie par Poséidon pour son orgueil et placée dans le ciel où elle semble tourner éternellement la tête en bas la moitié de la nuit.',
  },
  {
    id: 30,
    category: 'mythology',
    difficulty: 'medium',
    question: 'Quel messager ailé des dieux a donné son nom grec à la planète la plus rapide autour du Soleil ?',
    options: ['Hermès (Mercure)', 'Zeus (Jupiter)', 'Chronos (Saturne)', 'Aphrodite (Vénus)'],
    correct: 0,
    hint: 'Cette planète ne met que 88 jours à faire le tour du Soleil.',
    explanation:
      'Les anciens observaient que Mercure changeait très rapidement de position dans le ciel crépusculaire, évoquant la célérité d’Hermès.',
  },
  {
    id: 31,
    category: 'mythology',
    difficulty: 'expert',
    question: 'Quelle constellation représente le centaure sage qui aurait guidé les héros et dont Proxima Centauri fait partie ?',
    options: ['Le Sagittaire', 'Le Centaure', 'Le Bouvier', 'Hercule'],
    correct: 1,
    hint: 'Visible surtout dans l’hémisphère Sud, elle abrite le système stellaire le plus proche de nous.',
    explanation:
      'La constellation du Centaure est liée au centaure Chiron ; elle contient Alpha et Proxima Centauri, à seulement 4,24 années-lumière du Soleil.',
  },
  {
    id: 32,
    category: 'mythology',
    difficulty: 'expert',
    question: 'Quel titan de la mythologie grecque soutient la voûte céleste et prête son nom à une étoile des Pléiades ?',
    options: ['Prométhée', 'Atlas', 'Hypérion', 'Océan'],
    correct: 1,
    hint: 'Il est le père des sept sœurs Pléiades.',
    explanation:
      'L’étoile Atlas brille dans l’amas ouvert des Pléiades (M45) aux côtés de Pléioné et de leurs sept filles dans la constellation du Taureau.',
  },
];

export const QUESTIONS_DATABASE_EN: QuizQuestion[] = [
  // === PLANETS & MOONS (10) ===
  {
    id: 1,
    category: 'planets',
    difficulty: 'easy',
    question: 'What is the largest planet in the Solar System?',
    options: ['Saturn', 'Jupiter', 'Neptune', 'Uranus'],
    correct: 1,
    hint: 'This gas giant hosts the famous Great Red Spot.',
    explanation:
      'Jupiter is so immense that more than 1,300 Earths could fit inside it, and it outweighs all other planets combined by more than two to one.',
  },
  {
    id: 2,
    category: 'planets',
    difficulty: 'easy',
    question: 'Which planet is nicknamed the "Red Planet"?',
    options: ['Venus', 'Mercury', 'Mars', 'Jupiter'],
    correct: 2,
    hint: 'Rovers Curiosity and Perseverance roam its dusty plains.',
    explanation:
      'Its reddish tint comes from abundant iron oxide (rust) covering its rocks and dusty regolith.',
  },
  {
    id: 3,
    category: 'planets',
    difficulty: 'easy',
    question: 'Which is the hottest planet in the Solar System?',
    options: ['Mercury', 'Venus', 'Mars', 'Jupiter'],
    correct: 1,
    hint: 'Not the closest to the Sun—its dense atmosphere traps intense heat.',
    explanation:
      'Venus suffers a runaway greenhouse effect from its 92-bar CO₂ atmosphere, averaging 465 °C.',
  },
  {
    id: 4,
    category: 'planets',
    difficulty: 'easy',
    question: 'Which planet has the most spectacular rings of ice and rock?',
    options: ['Uranus', 'Neptune', 'Saturn', 'Jupiter'],
    correct: 2,
    hint: 'The sixth planet from the Sun, with an average density lower than water.',
    explanation:
      'Saturn’s ring system spans 282,000 km across and is made of about 99% nearly pure water ice.',
  },
  {
    id: 5,
    category: 'planets',
    difficulty: 'medium',
    question: 'What is the largest moon in our Solar System (larger than Mercury)?',
    options: ['Titan (Saturn)', 'Ganymede (Jupiter)', 'Europa (Jupiter)', 'Triton (Neptune)'],
    correct: 1,
    hint: 'It orbits Jupiter and generates its own magnetic field.',
    explanation:
      'Ganymede spans 5,268 km across—larger than Mercury (4,879 km)—and is the only known moon with an intrinsic magnetosphere.',
  },
  {
    id: 6,
    category: 'planets',
    difficulty: 'medium',
    question: 'Which planet rotates nearly sideways on its orbital plane?',
    options: ['Uranus', 'Neptune', 'Venus', 'Pluto'],
    correct: 0,
    hint: 'This pale cyan ice giant has an axial tilt around 98°.',
    explanation:
      'Uranus is tilted at 97.8°, likely due to a giant ancient collision, creating 21-year-long seasons.',
  },
  {
    id: 7,
    category: 'planets',
    difficulty: 'medium',
    question: 'On which planet is Olympus Mons, the largest volcano in the Solar System?',
    options: ['Venus', 'Earth', 'Mars', 'Mercury'],
    correct: 2,
    hint: 'This shield volcano rises over the Tharsis bulge.',
    explanation:
      'Olympus Mons towers roughly 22–26 km high—nearly three times the elevation of Mount Everest.',
  },
  {
    id: 8,
    category: 'planets',
    difficulty: 'expert',
    question: 'Which planet drives the fastest measured atmospheric winds (up to 2,000 km/h)?',
    options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    correct: 3,
    hint: 'It is the farthest major planet from the Sun.',
    explanation:
      'Neptune’s internal heat and low friction fuel supersonic jet streams exceeding 2,000 km/h.',
  },
  {
    id: 9,
    category: 'planets',
    difficulty: 'expert',
    question: 'Which moon of Saturn hosts liquid hydrocarbon lakes and rivers?',
    options: ['Enceladus', 'Titan', 'Rhea', 'Iapetus'],
    correct: 1,
    hint: 'It is the only moon with a dense nitrogen-rich atmosphere.',
    explanation:
      'Beneath its orange haze, Titan maintains a full weather cycle powered by liquid methane and ethane at -179 °C.',
  },
  {
    id: 10,
    category: 'planets',
    difficulty: 'expert',
    question: 'On which planet does a single sidereal rotation last longer than its orbital year?',
    options: ['Mercury', 'Venus', 'Mars', 'Uranus'],
    correct: 1,
    hint: 'It also spins backwards (retrograde) compared to Earth.',
    explanation:
      'Venus takes 243 Earth days to rotate once, versus 225 Earth days to complete one orbit around the Sun.',
  },

  // === MISSIONS & EXPLORATION (8) ===
  {
    id: 11,
    category: 'missions',
    difficulty: 'easy',
    question: 'In which year did humans first walk on the Moon (Apollo 11)?',
    options: ['1961', '1969', '1972', '1975'],
    correct: 1,
    hint: 'At the very end of the 1960s, on July 20.',
    explanation:
      'On July 20, 1969, Neil Armstrong and Buzz Aldrin walked on the Sea of Tranquility while Michael Collins orbited above.',
  },
  {
    id: 12,
    category: 'missions',
    difficulty: 'easy',
    question: 'Which NASA rover landed on Mars in February 2021 with the Ingenuity helicopter?',
    options: ['Curiosity', 'Opportunity', 'Perseverance', 'Spirit'],
    correct: 2,
    hint: 'It investigates Jezero Crater for ancient biosignatures.',
    explanation:
      'Perseverance collects rock cores for future Earth return, while Ingenuity completed 72 historic flights in the thin Martian air.',
  },
  {
    id: 13,
    category: 'missions',
    difficulty: 'medium',
    question: 'Which probe launched in 1977 became the first to enter interstellar space?',
    options: ['Voyager 1', 'Pioneer 10', 'New Horizons', 'Cassini'],
    correct: 0,
    hint: 'It carries the famous Golden Record.',
    explanation:
      'Voyager 1 crossed the heliopause in August 2012 and still communicates from over 24 billion km away.',
  },
  {
    id: 14,
    category: 'missions',
    difficulty: 'medium',
    question: 'Which ESA mission landed Philae on comet 67P in 2014?',
    options: ['Rosetta', 'Hayabusa 2', 'Dawn', 'Juno'],
    correct: 0,
    hint: 'Named after the stone that unlocked Egyptian hieroglyphs.',
    explanation:
      'Rosetta and Philae achieved humanity’s first controlled touchdown on a comet nucleus.',
  },
  {
    id: 15,
    category: 'missions',
    difficulty: 'medium',
    question: 'Which infrared space telescope orbits the Sun-Earth L2 point 1.5 million km away?',
    options: ['Hubble', 'James Webb (JWST)', 'Kepler', 'Spitzer'],
    correct: 1,
    hint: 'Its gold-plated segmented primary mirror spans 6.5 meters.',
    explanation:
      'Launched in December 2021, JWST studies the earliest galaxies and exoplanet atmospheres shielded by a five-layer sunshield.',
  },
  {
    id: 16,
    category: 'missions',
    difficulty: 'expert',
    question: 'Which NASA probe completed the first flyby of Pluto in July 2015?',
    options: ['Cassini', 'New Horizons', 'Pioneer 11', 'Voyager 2'],
    correct: 1,
    hint: 'It imaged the heart-shaped nitrogen glacier Tombaugh Regio.',
    explanation:
      'New Horizons studied Pluto and Charon up close before flying past Kuiper Belt object Arrokoth in 2019.',
  },
  {
    id: 17,
    category: 'missions',
    difficulty: 'expert',
    question: 'Which Canadian astronaut is assigned to fly around the Moon on Artemis II?',
    options: ['Chris Hadfield', 'Jeremy Hansen', 'Marc Garneau', 'David Saint-Jacques'],
    correct: 1,
    hint: 'He will be the first non-American to travel beyond low Earth orbit.',
    explanation:
      'Jeremy Hansen represents the Canadian Space Agency aboard Orion for the historic Artemis II lunar flyby.',
  },
  {
    id: 18,
    category: 'missions',
    difficulty: 'medium',
    question: 'Which satellite launched in 1958 is the oldest artificial object still orbiting Earth?',
    options: ['Sputnik 1', 'Vanguard 1', 'Explorer 1', 'Alouette 1'],
    correct: 1,
    hint: 'Nicknamed "the grapefruit", it is silent but still high overhead.',
    explanation:
      'Silent since 1964, Vanguard 1’s high elliptical orbit is expected to keep it aloft for roughly another 240 years.',
  },

  // === CURIOSITIES & SPACE PHYSICS (8) ===
  {
    id: 19,
    category: 'curiosities',
    difficulty: 'easy',
    question: 'About how long does sunlight take to travel from the Sun to Earth?',
    options: ['8 seconds', '8 minutes', '8 hours', 'Instant'],
    correct: 1,
    hint: 'Divide 150 million km by 300,000 km/s.',
    explanation:
      'At 299,792 km/s, photons take roughly 8 minutes and 20 seconds to reach Earth.',
  },
  {
    id: 20,
    category: 'curiosities',
    difficulty: 'easy',
    question: 'Where is the Solar System’s main asteroid belt located?',
    options: ['Between Earth and Mars', 'Between Mars and Jupiter', 'Beyond Neptune', 'Around the Sun'],
    correct: 1,
    hint: 'Jupiter’s gravity kept these rocks from forming a planet.',
    explanation:
      'Between 2.1 and 3.3 AU, millions of rocky bodies orbit alongside the dwarf planet Ceres.',
  },
  {
    id: 21,
    category: 'curiosities',
    difficulty: 'easy',
    question: 'Which body accounts for about 99.86% of the Solar System’s total mass?',
    options: ['Jupiter', 'Earth', 'The Sun', 'Saturn'],
    correct: 2,
    hint: 'Its gravity governs every planetary orbit.',
    explanation:
      'The Sun dominates the system’s mass; all planets combined make up barely 0.14%.',
  },
  {
    id: 22,
    category: 'curiosities',
    difficulty: 'medium',
    question: 'In what year was Pluto reclassified as a "dwarf planet" by the IAU?',
    options: ['1998', '2006', '2012', '2018'],
    correct: 1,
    hint: 'The vote took place at the Prague General Assembly.',
    explanation:
      'In 2006, the IAU established three criteria for a planet, placing Pluto in the dwarf planet category.',
  },
  {
    id: 23,
    category: 'curiosities',
    difficulty: 'medium',
    question: 'What is a comet’s glowing tail primarily made of?',
    options: ['Molten lava', 'Sublimated gas and dust', 'Static electricity', 'Liquid metal'],
    correct: 1,
    hint: 'It always points away from the Sun.',
    explanation:
      'Solar heating sublimates cometary ice; solar wind and radiation pressure push the gas and dust into distinct glowing tails.',
  },
  {
    id: 24,
    category: 'curiosities',
    difficulty: 'expert',
    question: 'What minimum speed from Earth’s surface is needed to escape its gravity completely?',
    options: ['7.9 km/s', '11.2 km/s', '29.8 km/s', '42.1 km/s'],
    correct: 1,
    hint: 'Roughly 40,300 km/h (second cosmic velocity).',
    explanation:
      'Earth’s escape velocity is 11.2 km/s, compared with 7.9 km/s required for circular low Earth orbit.',
  },
  {
    id: 25,
    category: 'curiosities',
    difficulty: 'expert',
    question: 'Which Kuiper Belt dwarf planet is stretched into an ellipsoid by its rapid 3.9-hour spin?',
    options: ['Ceres', 'Eris', 'Haumea', 'Makemake'],
    correct: 2,
    hint: 'It even possesses a thin icy ring system.',
    explanation:
      'Haumea spins faster than once every 4 hours, pulling it into a distinct rugby-ball shape.',
  },
  {
    id: 26,
    category: 'curiosities',
    difficulty: 'expert',
    question: 'What is the point in a planet’s orbit closest to the Sun called?',
    options: ['Aphelion', 'Perihelion', 'Apogee', 'Perigee'],
    correct: 1,
    hint: 'From Greek "peri-" (near) and "helios" (Sun).',
    explanation:
      'At perihelion (early January for Earth, 147.1 million km), orbital speed peaks per Kepler’s second law.',
  },

  // === MYTHOLOGY & CONSTELLATIONS (6) ===
  {
    id: 27,
    category: 'mythology',
    difficulty: 'easy',
    question: 'Which Greek deity corresponds to the planet Mars?',
    options: ['Hermes', 'Ares', 'Poseidon', 'Apollo'],
    correct: 1,
    hint: 'The god of war, linked to the planet’s blood-red color.',
    explanation:
      'Romans adapted the Greek association between the crimson planet and the god of war (Ares / Mars).',
  },
  {
    id: 28,
    category: 'mythology',
    difficulty: 'easy',
    question: 'Which constellation is famous for its three aligned belt stars?',
    options: ['Cassiopeia', 'Orion', 'Cygnus', 'Pegasus'],
    correct: 1,
    hint: 'It depicts a giant hunter framed by Betelgeuse and Rigel.',
    explanation:
      'Alnitak, Alnilam, and Mintaka form Orion’s Belt, one of the night sky’s easiest landmarks.',
  },
  {
    id: 29,
    category: 'mythology',
    difficulty: 'medium',
    question: 'Which W-shaped constellation honors a boastful queen from Greek myth?',
    options: ['Andromeda', 'Cassiopeia', 'Perseus', 'Lyra'],
    correct: 1,
    hint: 'It sits opposite the Big Dipper across the North Star.',
    explanation:
      'Cassiopeia, mother of Andromeda, was placed in the northern sky rotating upside down half of each night.',
  },
  {
    id: 30,
    category: 'mythology',
    difficulty: 'medium',
    question: 'Which winged messenger god matches the fastest-moving planet around the Sun?',
    options: ['Hermes (Mercury)', 'Zeus (Jupiter)', 'Cronus (Saturn)', 'Aphrodite (Venus)'],
    correct: 0,
    hint: 'This planet finishes a full solar orbit in just 88 days.',
    explanation:
      'Ancient skywatchers noticed Mercury’s swift changes in the twilight sky, recalling speedy Hermes.',
  },
  {
    id: 31,
    category: 'mythology',
    difficulty: 'expert',
    question: 'Which constellation depicts the wise centaur and contains Proxima Centauri?',
    options: ['Sagittarius', 'Centaurus', 'Bootes', 'Hercules'],
    correct: 1,
    hint: 'Prominent in the southern sky, holding the nearest star system to the Sun.',
    explanation:
      'Centaurus honors Chiron and hosts Alpha and Proxima Centauri just 4.24 light-years away.',
  },
  {
    id: 32,
    category: 'mythology',
    difficulty: 'expert',
    question: 'Which Titan holds up the heavens and shares his name with a star in the Pleiades?',
    options: ['Prometheus', 'Atlas', 'Hyperion', 'Oceanus'],
    correct: 1,
    hint: 'He is the mythological father of the Seven Sisters.',
    explanation:
      'Atlas shines alongside Pleione and the seven sisters inside the M45 Pleiades open cluster in Taurus.',
  },
];
