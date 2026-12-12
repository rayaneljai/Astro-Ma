export type GlossaryCategory =
  | 'mécanique-orbitale'
  | 'astrophysique'
  | 'exploration'
  | 'planétologie'
  | 'astronautique';

export type GlossaryDifficulty = 'Débutant' | 'Intermédiaire' | 'Avancé';

export interface GlossaryTerm {
  id: string;
  term: string;
  pronunciation?: string;
  category: GlossaryCategory;
  difficulty: GlossaryDifficulty;
  shortDefinition: string;
  beginnerExplanation: string;
  everydayAnalogy: string;
  inAstroMaExample: string;
  relatedIds: string[];
  mastered?: boolean;
  bookmarked?: boolean;
  isCustom?: boolean;
  updatedAt: number;
}

export const GLOSSARY_CATEGORIES: Array<{
  id: GlossaryCategory;
  label: string;
  description: string;
}> = [
  {
    id: 'mécanique-orbitale',
    label: 'Mécanique Orbitale',
    description: 'Trajectoires, gravité et déplacements dans l’espace',
  },
  {
    id: 'astrophysique',
    label: 'Astrophysique',
    description: 'Lumière, distances cosmiques et physique des astres',
  },
  {
    id: 'exploration',
    label: 'Missions & Fusées',
    description: 'Propulsion, sondes, rovers et technologies d’observation',
  },
  {
    id: 'planétologie',
    label: 'Planètes & Ciel',
    description: 'Atmosphères, lunes, éclipses et phénomènes observables',
  },
  {
    id: 'astronautique',
    label: 'Vie dans l’Espace',
    description: 'Vol habité, impesanteur et survie en orbite',
  },
];

const SEED_TIMESTAMP = 1764400000000;

export const INITIAL_GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'ua',
    term: 'Unité Astronomique (UA)',
    pronunciation: '1 UA ≈ 149,6 millions de km',
    category: 'astrophysique',
    difficulty: 'Débutant',
    shortDefinition:
      'La distance moyenne entre la Terre et le Soleil, utilisée comme mètre-étalon dans le Système Solaire.',
    beginnerExplanation:
      'Dans l’espace, les kilomètres deviennent vite illisibles avec des dizaines de zéros. Les astronomes utilisent donc la distance Terre-Soleil comme unité simple : Mars est à 1,52 UA, Jupiter à 5,2 UA et Neptune à 30 UA.',
    everydayAnalogy:
      'C’est comme mesurer un trajet entre deux pays en « heures d’avion » plutôt qu’en millimètres : les chiffres restent courts et faciles à comparer.',
    inAstroMaExample:
      'Affichée en direct dans le tableau de bord du menu principal et dans les fiches du module Information.',
    relatedIds: ['annee-lumiere', 'parsec', 'apoapside-periapside'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'annee-lumiere',
    term: 'Année-lumière (al)',
    pronunciation: '1 al ≈ 9 460 milliards de km',
    category: 'astrophysique',
    difficulty: 'Débutant',
    shortDefinition:
      'La distance parcourue par la lumière dans le vide pendant une année entière, et non une unité de temps.',
    beginnerExplanation:
      'La lumière voyage à près de 300 000 km par seconde. En un an, elle traverse un vide gigantesque. Dire qu’une étoile est à 4,2 années-lumière signifie qu’il faut 4,2 ans à sa lumière pour atteindre nos yeux.',
    everydayAnalogy:
      'Quand vous dites qu’un village est à « 10 minutes à pied », vous utilisez un temps de trajet pour décrire une distance. L’année-lumière fait pareil avec la vitesse de la lumière.',
    inAstroMaExample:
      'Indiquée sur les étoiles brillantes du mode Réalité Augmentée (AR) et du Guide du Ciel Nocturne.',
    relatedIds: ['ua', 'parsec', 'decalage-rouge'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'parsec',
    term: 'Parsec (pc)',
    pronunciation: '1 pc ≈ 3,26 années-lumière',
    category: 'astrophysique',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Unité de distance astronomique basée sur le léger décalage apparent d’une étoile lorsque la Terre tourne autour du Soleil.',
    beginnerExplanation:
      'Lorsque la Terre passe d’un côté du Soleil à l’autre en six mois, les étoiles proches semblent bouger très légèrement devant le fond étoilé plus lointain. Un objet situé à 1 parsec montre un angle minuscule d’une seconde d’arc.',
    everydayAnalogy:
      'Tendez le pouce devant vous et fermez un œil, puis l’autre : votre pouce semble sauter par rapport au mur du fond. Plus le pouce est loin, moins il saute. Les astronomes font la même chose avec la Terre !',
    inAstroMaExample:
      'Utilisé pour cataloguer les étoiles lointaines et galaxies dans les dossiers de Recherches Spatiales.',
    relatedIds: ['annee-lumiere', 'ua'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'point-lagrange',
    term: 'Point de Lagrange (L1 à L5)',
    pronunciation: 'Zones d’équilibre gravitationnel',
    category: 'mécanique-orbitale',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Cinq positions précises dans l’espace où la gravité de deux astres et la force centrifuge s’équilibrent pour garder une sonde stable.',
    beginnerExplanation:
      'Entre le Soleil et la Terre, il existe cinq « parkings spatiaux » naturels. En y plaçant un télescope comme James Webb (au point L2, à 1,5 million de km derrière la Terre), il accompagne notre planète autour du Soleil en consommant très peu de carburant.',
    everydayAnalogy:
      'Imaginez un col plat entre deux montagnes : si vous y posez une bille avec soin, elle ne roule ni vers la gauche ni vers la droite.',
    inAstroMaExample:
      'Observez l’orbite du télescope James Webb (JWST) au point L2 dans le Schéma 3D du Système Solaire.',
    relatedIds: ['fronde-gravitationnelle', 'orbite-geostationnaire', 'delta-v'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'delta-v',
    term: 'Delta-v (Δv)',
    pronunciation: 'Variation totale de vitesse (m/s ou km/s)',
    category: 'mécanique-orbitale',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Le « budget de manœuvre » d’une fusée ou d’une sonde : la quantité totale de changement de vitesse qu’elle peut réaliser avec son carburant.',
    beginnerExplanation:
      'Dans l’espace, on ne mesure pas un voyage en kilomètres de carburant, mais en changements de vitesse nécessaires pour changer d’orbite, accélérer vers Mars ou freiner avant l’atterrissage.',
    everydayAnalogy:
      'Voyez le Delta-v comme les « jetons d’accélération » dans la réserve d’un vaisseau : chaque virage ou freinage coûte un certain nombre de jetons.',
    inAstroMaExample:
      'Essentiel pour comprendre les transferts vers la Lune (Apollo 11) et Mars (Perseverance) en vue 3D.',
    relatedIds: ['impulsion-specifique', 'fronde-gravitationnelle', 'vitesse-liberation'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'vitesse-liberation',
    term: 'Vitesse de libération',
    pronunciation: 'Terre : 11,2 km/s (40 320 km/h)',
    category: 'mécanique-orbitale',
    difficulty: 'Débutant',
    shortDefinition:
      'La vitesse minimale qu’un objet doit atteindre pour échapper définitivement à l’attraction gravitationnelle d’une planète sans retomber.',
    beginnerExplanation:
      'Plus une planète est massive, plus sa gravité retient les fusées au sol. Sur Terre, il faut dépasser 11,2 km/s pour partir vers d’autres planètes, alors que sur la Lune, plus petite, 2,4 km/s suffisent.',
    everydayAnalogy:
      'Si vous lancez un caillou en l’air, il retombe. La vitesse de libération est la force de lancer exacte pour que le caillou continue sa route pour toujours sans jamais retomber.',
    inAstroMaExample:
      'Comparez les gravités planétaires dans le module Exploration 360° et les fiches d’Information.',
    relatedIds: ['delta-v', 'orbite-geostationnaire', 'micropesanteur'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'apoapside-periapside',
    term: 'Apoapside & Périapside (Aphélie / Périhélie)',
    pronunciation: 'Points extrêmes d’une orbite elliptique',
    category: 'mécanique-orbitale',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Le point le plus éloigné (apoapside) et le point le plus proche (périapside) d’un objet tournant autour d’un autre.',
    beginnerExplanation:
      'Les orbites ne sont presque jamais des cercles parfaits : ce sont des ovales (ellipses). Autour du Soleil, on parle d’aphélie (loin) et de périhélie (près) ; autour de la Terre, d’apogée et de périgée.',
    everydayAnalogy:
      'Pensez à un coureur sur une piste ovale où un des virages passe tout près de la tribune (périapside) et l’autre très loin (apoapside).',
    inAstroMaExample:
      'La distance Terre-Soleil affichée dans les statistiques temps réel varie chaque jour entre périhélie et aphélie.',
    relatedIds: ['excentricite', 'inclinaison-orbitale', 'ua'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'excentricite',
    term: 'Excentricité orbitale',
    pronunciation: 'Nombre compris entre 0 (cercle) et 1',
    category: 'mécanique-orbitale',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Mesure à quel point une orbite est aplatie par rapport à un cercle parfait.',
    beginnerExplanation:
      'Une excentricité de 0 désigne un cercle parfait (comme Vénus, à 0,007). Plus elle approche de 1, plus la trajectoire devient allongée, comme celle de Pluton ou des comètes qui frôlent le Soleil puis repartent très loin.',
    everydayAnalogy:
      'Prenez un élastique rond (excentricité 0) et étirez-le progressivement entre vos doigts : plus vous tirez, plus son excentricité augmente.',
    inAstroMaExample:
      'Visible en comparant l’orbite presque ronde de la Terre avec celle plus allongée de Pluton en vue 3D.',
    relatedIds: ['apoapside-periapside', 'inclinaison-orbitale'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'inclinaison-orbitale',
    term: 'Inclinaison orbitale',
    pronunciation: 'Angle en degrés (°)',
    category: 'mécanique-orbitale',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'L’angle d’inclinaison du trajet d’une planète ou d’un satellite par rapport au plan principal du Système Solaire.',
    beginnerExplanation:
      'La majorité des planètes tournent presque sur un même « disque plat » appelé écliptique. Pluton et les comètes ont une forte inclinaison : elles passent au-dessus et en dessous de ce plateau.',
    everydayAnalogy:
      'Imaginez plusieurs voitures roulant sur un même circuit plat, tandis qu’un drone survole la piste en biais en montant et en descendant.',
    inAstroMaExample:
      'Basculez la caméra du Schéma 3D sur la tranche pour voir les orbites inclinées de Pluton et Éris.',
    relatedIds: ['excentricite', 'orbite-geostationnaire'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'fronde-gravitationnelle',
    term: 'Fronde gravitationnelle (Assistance)',
    pronunciation: 'Manœuvre d’accélération gratuite',
    category: 'mécanique-orbitale',
    difficulty: 'Débutant',
    shortDefinition:
      'Technique consistant à faire passer une sonde très près d’une planète en mouvement pour gagner de la vitesse sans dépenser de carburant.',
    beginnerExplanation:
      'Pour atteindre les planètes externes comme Saturne ou Uranus, les fusées n’ont pas assez de carburant en ligne droite. En rasant Vénus ou Jupiter, la sonde « emprunte » une infime fraction de leur vitesse orbitale et repart beaucoup plus vite.',
    everydayAnalogy:
      'C’est comme un patineur qui attrape la main d’un ami lancé à pleine vitesse pour se projeter en avant sans pousser sur ses jambes.',
    inAstroMaExample:
      'Visualisable sur le « Grand Tour » des sondes Voyager 1 et Voyager 2 dans le module Système Solaire 3D.',
    relatedIds: ['delta-v', 'point-lagrange'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'orbite-geostationnaire',
    term: 'Orbite géostationnaire (GEO)',
    pronunciation: 'Altitude fixe : 35 786 km',
    category: 'mécanique-orbitale',
    difficulty: 'Débutant',
    shortDefinition:
      'Orbite au-dessus de l’équateur où un satellite tourne exactement au même rythme que la Terre et semble immobile dans le ciel.',
    beginnerExplanation:
      'À 35 786 km d’altitude, un satellite met 23 h 56 min pour faire un tour complet — exactement le temps que met la Terre à tourner sur elle-même. Parfait pour les satellites météo et de télécommunication qui surveillent toujours la même région.',
    everydayAnalogy:
      'Si vous marchez exactement à la même vitesse qu’un cheval de manège à côté de vous, vous aurez l’impression qu’il reste figé en face de vous.',
    inAstroMaExample:
      'Retrouvez les satellites météo et de communication en orbite haute dans Recherches Spatiales.',
    relatedIds: ['vitesse-liberation', 'telemetrie'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'spectroscopie',
    term: 'Spectroscopie',
    pronunciation: 'Analyse de l’arc-en-ciel d’un astre',
    category: 'astrophysique',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Méthode scientifique qui décompose la lumière d’une étoile ou d’une planète pour connaître sa composition chimique à distance.',
    beginnerExplanation:
      'Chaque gaz (hydrogène, oxygène, méthane, eau) absorbe des couleurs très précises dans la lumière. En observant les fines raies manquantes dans la lumière analysée par un télescope, on découvre de quoi est faite une atmosphère à des années-lumière.',
    everydayAnalogy:
      'Chaque élément chimique laisse un « code-barres » lumineux unique, comme une empreinte digitale sur une scène d’observation.',
    inAstroMaExample:
      'Technique centrale du télescope James Webb présentée dans les dossiers de Recherches Spatiales.',
    relatedIds: ['decalage-rouge', 'albedo', 'zone-habitable'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'decalage-rouge',
    term: 'Décalage vers le rouge (Redshift)',
    pronunciation: 'Effet Doppler cosmique',
    category: 'astrophysique',
    difficulty: 'Avancé',
    shortDefinition:
      'Étirement des ondes lumineuses d’une galaxie qui s’éloigne de nous, décalant sa couleur vers le rouge et l’infrarouge.',
    beginnerExplanation:
      'Comme l’Univers est en expansion, plus une galaxie est lointaine, plus elle s’éloigne vite. Sa lumière s’étire en chemin : la lumière bleue devient rouge, et la lumière visible devient infrarouge.',
    everydayAnalogy:
      'C’est l’équivalent lumineux d’une sirène d’ambulance dont le son devient plus grave lorsqu’elle s’éloigne de vous.',
    inAstroMaExample:
      'Explique pourquoi James Webb observe dans l’infrarouge pour voir les toutes premières galaxies.',
    relatedIds: ['spectroscopie', 'annee-lumiere'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'vent-solaire',
    term: 'Vent solaire',
    pronunciation: 'Flux constant à ~400–800 km/s',
    category: 'astrophysique',
    difficulty: 'Débutant',
    shortDefinition:
      'Un flux permanent de particules électriques brûlantes projetées dans toutes les directions par la couronne du Soleil.',
    beginnerExplanation:
      'Le Soleil ne nous envoie pas que de la lumière et de la chaleur : il souffle en permanence un gaz électrifié appelé plasma. C’est lui qui pousse la queue des comètes à l’opposé du Soleil et déclenche les aurores sur Terre.',
    everydayAnalogy:
      'Imaginez un gigantesque sèche-cheveux cosmique soufflant des particules invisibles à travers tout le Système Solaire.',
    inAstroMaExample:
      'La vitesse du vent solaire en temps réel est affichée dans la bannière d’activité aurorale du menu principal.',
    relatedIds: ['magnetosphere', 'ovale-auroral', 'rayonnement-cosmique'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'magnetosphere',
    term: 'Magnétosphère',
    pronunciation: 'Bouclier magnétique planétaire',
    category: 'astrophysique',
    difficulty: 'Débutant',
    shortDefinition:
      'La bulle magnétique invisible qui entoure la Terre (et certaines planètes) et dévie la majorité des particules dangereuses du Soleil.',
    beginnerExplanation:
      'Grâce à son noyau de fer liquide en rotation, la Terre agit comme un immense aimant. Cette cage magnétique protège notre atmosphère contre l’érosion par le vent solaire et préserve la vie en surface.',
    everydayAnalogy:
      'C’est le pare-brise invisible d’une voiture ou le bouclier déflecteur d’un vaisseau spatial face à la tempête solaire.',
    inAstroMaExample:
      'Explorez le noyau terrestre générateur de ce champ dans le module Structure 3D des Planètes.',
    relatedIds: ['vent-solaire', 'ovale-auroral', 'rayonnement-cosmique'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ovale-auroral',
    term: 'Ovale auroral & Indice Kp',
    pronunciation: 'Échelle Kp de 0 (calme) à 9 (tempête)',
    category: 'planétologie',
    difficulty: 'Débutant',
    shortDefinition:
      'Anneau autour des pôles magnétiques où les particules solaires illuminent la haute atmosphère, mesuré par l’indice géomagnétique Kp.',
    beginnerExplanation:
      'Lorsque l’indice Kp monte (5 à 9), l’anneau des aurores boréales et australes s’élargit vers des latitudes plus basses (France, Canada, États-Unis). L’oxygène brille en vert et rouge, tandis que l’azote brille en violet.',
    everydayAnalogy:
      'Comme une enseigne au néon dans le ciel : des particules électriques excitent les gaz de l’air qui se mettent à briller en couleurs.',
    inAstroMaExample:
      'Testez votre latitude ou n’importe quel pays dans la carte interactive des aurores du menu principal.',
    relatedIds: ['vent-solaire', 'magnetosphere'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'rayonnement-cosmique',
    term: 'Rayonnement cosmique',
    pronunciation: 'Particules de très haute énergie',
    category: 'astrophysique',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Particules voyageant presque à la vitesse de la lumière depuis des étoiles explosées (supernovas) ou des trous noirs lointains.',
    beginnerExplanation:
      'En dehors du bouclier de l’atmosphère terrestre, ces particules peuvent endommager l’électronique des satellites et la santé des astronautes lors des longs voyages vers Mars.',
    everydayAnalogy:
      'C’est une pluie microscopique de grains ultra-rapides venue des confins de la galaxie dont nos toits atmosphériques et magnétiques nous abritent.',
    inAstroMaExample:
      'Sujet clé de protection des équipages expliqué dans le module Le Métier d’Astronaute.',
    relatedIds: ['magnetosphere', 'bouclier-thermique'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'zenith-azimut',
    term: 'Azimut & Élévation (Zénith)',
    pronunciation: 'Coordonnées locales du ciel (0°–360°)',
    category: 'planétologie',
    difficulty: 'Débutant',
    shortDefinition:
      'Système simple pour pointer n’importe quelle étoile : l’azimut donne la direction boussole (Nord, Est…) et l’élévation la hauteur au-dessus de l’horizon.',
    beginnerExplanation:
      'Un azimut de 0° indique le Nord, 90° l’Est, 180° le Sud et 270° l’Ouest. Une élévation de 0° se trouve exactement sur l’horizon, tandis que 90° pointe au Zénith, droit au-dessus de votre tête.',
    everydayAnalogy:
      'Pour montrer un avion à un ami, vous dites d’abord dans quelle direction regarder (boussole = azimut), puis à quelle hauteur lever la tête (angle = élévation).',
    inAstroMaExample:
      'Affichés en temps réel en bas du viseur Caméra AR Constellations dans le HUD Astrophotographie.',
    relatedIds: ['magnitude-apparente', 'limbe-planetaire'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'magnitude-apparente',
    term: 'Magnitude apparente',
    pronunciation: 'Plus le chiffre est bas, plus l’astre brille',
    category: 'planétologie',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Échelle mesurant la brillance d’un astre tel qu’on le voit depuis la Terre, où les nombres négatifs sont les plus éclatants.',
    beginnerExplanation:
      'À l’inverse de ce qu’on imagine, une étoile de magnitude 0 (comme Véga) est plus brillante qu’une étoile de magnitude 2 (comme Polaris). Le Soleil atteint -26,7 et Vénus brille jusqu’à -4,6.',
    everydayAnalogy:
      'C’est comme un classement sportif : la 1ère place (ou -1) bat la 6e place (à la limite de ce que l’œil nu peut voir la nuit).',
    inAstroMaExample:
      'Consultez la magnitude de Sirius, Véga, Bételgeuse ou Polaris en cliquant sur une étoile en mode AR.',
    relatedIds: ['zenith-azimut', 'albedo'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'albedo',
    term: 'Albédo',
    pronunciation: 'Valeur de 0 (noir pur) à 1 (miroir)',
    category: 'planétologie',
    difficulty: 'Débutant',
    shortDefinition:
      'Proportion de lumière solaire réfléchie par la surface ou les nuages d’une planète ou d’une lune.',
    beginnerExplanation:
      'Vénus, couverte d’épais nuages blancs, réfléchit environ 76 % de la lumière (albédo 0,76) : c’est pourquoi elle brille tant au crépuscule. La Lune, faite de roche grise sombre, n’a qu’un albédo de 0,12.',
    everydayAnalogy:
      'Par une journée ensoleillée, un t-shirt blanc réfléchit la lumière (haut albédo) tandis que l’asphalte noir l’absorbe et chauffe (bas albédo).',
    inAstroMaExample:
      'Explique pourquoi Encelade et Vénus apparaissent si lumineux dans le Système Solaire 3D et les fiches planétaires.',
    relatedIds: ['magnitude-apparente', 'spectroscopie'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'rotation-synchrone',
    term: 'Rotation synchrone (Verrouillage)',
    pronunciation: '1 rotation = 1 orbite complète',
    category: 'planétologie',
    difficulty: 'Débutant',
    shortDefinition:
      'Phénomène de marée qui oblige une lune ou une planète à présenter toujours la même face vers l’astre autour duquel elle tourne.',
    beginnerExplanation:
      'La Lune met exactement le même temps (~27,3 jours) pour tourner sur elle-même que pour faire le tour de la Terre. Résultat : nous voyons toujours la même face visible, tandis que sa face cachée regarde toujours l’espace profond.',
    everydayAnalogy:
      'Tournez autour d’une table en gardant toujours votre ventre face au centre de la table : vous faites un tour complet sur vous-même à chaque tour de table.',
    inAstroMaExample:
      'Expliqué sur la fiche de la Lune et des lunes galiléennes de Jupiter (Io, Europe).',
    relatedIds: ['apoapside-periapside', 'zone-habitable'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'tellurique-vs-gazeuse',
    term: 'Planète tellurique vs Géante gazeuse / de glace',
    pronunciation: 'Les deux grandes familles du Système Solaire',
    category: 'planétologie',
    difficulty: 'Débutant',
    shortDefinition:
      'Distinction entre les mondes rocheux compacts proches du Soleil et les géantes fluides externes sans sol solide.',
    beginnerExplanation:
      'Mercure, Vénus, la Terre et Mars sont telluriques : petites, rocheuses, avec un sol où marcher. Jupiter et Saturne sont des géantes gazeuses (hydrogène/hélium), tandis qu’Uranus et Neptune sont des géantes de glaces (eau, ammoniac, méthane sous pression).',
    everydayAnalogy:
      'Les telluriques ressemblent à des billes en pierre avec une fine peau d’air, et les géantes à d’immenses nuages sphériques entourant un cœur profond.',
    inAstroMaExample:
      'Comparez leurs coupes internes couche par couche dans le module Structure 3D.',
    relatedIds: ['zone-habitable', 'exoplanete'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'exoplanete',
    term: 'Exoplanète',
    pronunciation: 'Planète extrasolaire',
    category: 'planétologie',
    difficulty: 'Débutant',
    shortDefinition:
      'Toute planète située en dehors de notre Système Solaire et qui tourne autour d’une autre étoile.',
    beginnerExplanation:
      'Depuis 1995, plus de 5 700 exoplanètes ont été confirmées par des télescopes comme Kepler, TESS et James Webb. Certaines sont géantes et brûlantes (« Jupiters chauds »), d’autres sont rocheuses et tempérées.',
    everydayAnalogy:
      'Si notre Soleil et ses planètes sont une maison, les exoplanètes sont les jardins situés autour des milliards d’autres maisons de notre galaxie.',
    inAstroMaExample:
      'Objet central des Défis d’Équipe (« Cartographie Exoplanètes ») et des fiches JWST.',
    relatedIds: ['transit-eclipse', 'zone-habitable', 'spectroscopie'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'zone-habitable',
    term: 'Zone habitable (Zone Boucle d’Or)',
    pronunciation: 'Ni trop chaude, ni trop froide',
    category: 'planétologie',
    difficulty: 'Débutant',
    shortDefinition:
      'Région autour d’une étoile où la température permet à l’eau de rester liquide à la surface d’une planète rocheuse.',
    beginnerExplanation:
      'Trop près de son étoile, l’eau bout et s’évapore (comme sur Vénus). Trop loin, elle gèle définitivement. Des lunes lointaines comme Europe ou Encelade possèdent toutefois des océans liquides souterrains réchauffés par les marées.',
    everydayAnalogy:
      'Exactement comme le bol de soupe de Boucle d’Or : pas brûlant, pas glacé, juste à la bonne température.',
    inAstroMaExample:
      'Concept abordé dans les fiches Terre, Mars et les défis scientifiques sur les exoplanètes.',
    relatedIds: ['exoplanete', 'tellurique-vs-gazeuse', 'spectroscopie'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'transit-eclipse',
    term: 'Transit & Occultation',
    pronunciation: 'Passage d’un astre devant un autre',
    category: 'planétologie',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Passage d’une planète devant son étoile (qui baisse légèrement sa luminosité) ou d’un petit astre devant un grand vu depuis la Terre.',
    beginnerExplanation:
      'C’est la méthode championne pour repérer des exoplanètes ! Lorsque la planète passe entre son étoile et notre télescope, la lumière de l’étoile faiblit régulièrement d’un minuscule pourcentage.',
    everydayAnalogy:
      'Si un moucheron passe devant le phare d’une voiture la nuit, vous ne voyez pas le moucheron, mais vous notez une micro-baisse de lumière.',
    inAstroMaExample:
      'Complémentaire du calendrier d’éclipses et de conjonctions de la bannière astronomique.',
    relatedIds: ['exoplanete', 'spectroscopie'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'limbe-planetaire',
    term: 'Limbe planétaire',
    pronunciation: 'Bord apparent du disque d’un astre',
    category: 'planétologie',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Le contour extérieur circulaire d’une planète, du Soleil ou de la Lune vu depuis l’espace ou un télescope.',
    beginnerExplanation:
      'C’est sur le limbe que l’on distingue la fine lueur bleutée ou dorée de l’atmosphère d’une planète (comme l’atmosphère azotée de Pluton photographiée par New Horizons).',
    everydayAnalogy:
      'Si une planète était une pièce de monnaie vue de face, le limbe serait tout son rebord extérieur.',
    inAstroMaExample:
      'Observez le halo atmosphérique sur le limbe des planètes en ajustant le curseur Opacité dans l’Exploration 360°.',
    relatedIds: ['albedo', 'zenith-azimut'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'ergol-propulsion',
    term: 'Ergol (Carburant + Comburant)',
    pronunciation: 'Mélange réactif des moteurs-fusées',
    category: 'exploration',
    difficulty: 'Débutant',
    shortDefinition:
      'Substance liquide ou solide embarquée par une fusée pour brûler même dans le vide spatial, où il n’y a aucun oxygène.',
    beginnerExplanation:
      'Un avion aspire l’oxygène de l’air pour brûler son kérosène. Dans le vide, une fusée doit emporter à la fois son carburant (ex. hydrogène ou méthane liquide) ET son oxygène liquide (comburant) dans d’immenses réservoirs.',
    everydayAnalogy:
      'C’est comme un plongeur qui descend sous l’eau avec ses propres bouteilles d’air parce qu’il ne peut pas respirer dans l’eau.',
    inAstroMaExample:
      'Comparé entre Ariane 6, Falcon 9 et Starship dans les fiches Fusées de Recherches Spatiales.',
    relatedIds: ['impulsion-specifique', 'delta-v'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'impulsion-specifique',
    term: 'Impulsion spécifique (Isp)',
    pronunciation: 'Exprimée en secondes (s)',
    category: 'exploration',
    difficulty: 'Avancé',
    shortDefinition:
      'Mesure du rendement d’un moteur-fusée : combien de temps 1 kg d’ergol peut produire 1 kg de poussée.',
    beginnerExplanation:
      'Une Isp élevée signifie un moteur très économe. Les fusées chimiques atteignent environ 300 à 450 s, tandis que les propulseurs ioniques (utilisés par des sondes lointaines) dépassent 3 000 s avec très peu de poussée mais pendant des mois.',
    everydayAnalogy:
      'C’est l’équivalent spatial de la faible consommation en litres aux 100 km pour une voiture.',
    inAstroMaExample:
      'Indicateur présent sur les dossiers techniques des lanceurs spatiaux.',
    relatedIds: ['ergol-propulsion', 'delta-v'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'charge-utile',
    term: 'Charge utile (Payload)',
    pronunciation: 'Masse transportée utilement',
    category: 'exploration',
    difficulty: 'Débutant',
    shortDefinition:
      'Ce que la fusée a réellement pour mission de livrer dans l’espace : un satellite, un télescope, un rover ou un équipage.',
    beginnerExplanation:
      'Une fusée pèse souvent plus de 90 % de réservoirs et de carburant juste pour arracher les derniers 2 à 4 % de sa masse à la gravité terrestre : cette précieuse cargaison au sommet est la charge utile.',
    everydayAnalogy:
      'Dans un camion de déménagement, tout le châssis, le moteur et le plein d’essence servent uniquement à transporter vos cartons : les cartons sont la charge utile.',
    inAstroMaExample:
      'Détaillée sur chaque lanceur (Ariane 6, SLS, Falcon Heavy) dans Recherches Spatiales.',
    relatedIds: ['ergol-propulsion', 'vitesse-liberation'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'bouclier-thermique',
    term: 'Bouclier thermique & Rentrée atmosphérique',
    pronunciation: 'Protection jusqu’à ~1 650 à 2 800 °C',
    category: 'exploration',
    difficulty: 'Débutant',
    shortDefinition:
      'Revêtement résistant aux températures extrêmes protégeant une capsule ou un rover qui freine brutalement dans l’air d’une planète.',
    beginnerExplanation:
      'En revenant de la Lune ou en entrant sur Mars à plus de 20 000 km/h, le vaisseau comprime si violemment l’air devant lui qu’il crée un plasma brûlant. Le bouclier absorbe et évacue cette chaleur pour sauver l’équipage ou les instruments.',
    everydayAnalogy:
      'Frottez vos mains très fort l’une contre l’autre : elles chauffent. Maintenant imaginez ce frottement à trente fois la vitesse du son contre des molécules d’air !',
    inAstroMaExample:
      'Crucial pour Apollo 11, Perseverance (« les 7 minutes de terreur ») et Orion sur Artemis II.',
    relatedIds: ['lander-rover', 'rayonnement-cosmique'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'rtg',
    term: 'RTG (Générateur nucléaire spatial)',
    pronunciation: 'Radioisotope Thermoelectric Generator',
    category: 'exploration',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Batterie spatiale durable transformant directement la chaleur naturelle du plutonium-238 en électricité sans panneaux solaires.',
    beginnerExplanation:
      'Loin du Soleil (Jupiter, Saturne, Pluton) ou pendant les tempêtes de poussière sur Mars, la lumière solaire devient trop faible. Curiosity, Perseverance, Voyager et New Horizons utilisent un RTG qui fournit du courant pendant des décennies.',
    everydayAnalogy:
      'C’est une bouillotte ultra-compacte et sécurisée qui reste chaude pendant 50 ans et alimente une petite dynamo en électricité continue.',
    inAstroMaExample:
      'Équipe les rovers Curiosity/Perseverance et les sondes Voyager visibles dans le module 3D.',
    relatedIds: ['lander-rover', 'telemetrie'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'telemetrie',
    term: 'Télémétrie',
    pronunciation: 'Mesures envoyées par radio à distance',
    category: 'exploration',
    difficulty: 'Débutant',
    shortDefinition:
      'Ensemble des données de santé et de mesure (température, batterie, vitesse, position) transmises en continu par un vaisseau vers la Terre.',
    beginnerExplanation:
      'Des antennes géantes sur Terre (comme le Deep Space Network) captent de minuscules signaux radio envoyés à des milliards de kilomètres pour vérifier si un rover ou une sonde fonctionne normalement.',
    everydayAnalogy:
      'Comme votre montre connectée qui envoie votre rythme cardiaque et votre vitesse vers votre téléphone pendant une course.',
    inAstroMaExample:
      'Présente dans le module Recherches Spatiales, les fiches sondes et les panneaux du Schéma 3D.',
    relatedIds: ['rtg', 'orbite-geostationnaire'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'lander-rover',
    term: 'Atterrisseur (Lander) vs Rover',
    pronunciation: 'Station fixe vs Véhicule mobile',
    category: 'exploration',
    difficulty: 'Débutant',
    shortDefinition:
      'Un atterrisseur reste posé sur ses pieds au même endroit, tandis qu’un rover possède des roues pour rouler et explorer plusieurs kilomètres.',
    beginnerExplanation:
      'La sonde InSight était un atterrisseur muni d’un sismomètre fixe pour écouter les séismes de Mars. Perseverance et Curiosity sont des rovers équipés de roues en aluminium, de caméras et de foreuses mobiles.',
    everydayAnalogy:
      'L’atterrisseur est une station météo posée dans un champ ; le rover est un robot tout-terrain téléguidé qui visite plusieurs collines.',
    inAstroMaExample:
      'Observez les modèles de rovers et explorez leurs paysages dans le module Exploration 360°.',
    relatedIds: ['bouclier-thermique', 'rtg', 'telemetrie'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'micropesanteur',
    term: 'Micropesanteur (Impesanteur)',
    pronunciation: 'Chute libre permanente en orbite',
    category: 'astronautique',
    difficulty: 'Débutant',
    shortDefinition:
      'État dans lequel flottent les astronautes en orbite, non pas par absence de gravité, mais parce que la station et eux tombent ensemble en permanence.',
    beginnerExplanation:
      'À 400 km d’altitude (ISS), la gravité terrestre vaut encore environ 89 % de celle du sol ! Mais comme la station file latéralement à 27 600 km/h, elle rate perpétuellement la Terre en suivant sa courbure, donnant l’illusion de flotter.',
    everydayAnalogy:
      'Imaginez un ascenseur très rapide en chute libre sans frottement : vous et une pomme posée en l’air flotteriez côte à côte à l’intérieur.',
    inAstroMaExample:
      'Détaillé dans le guide Le Métier d’Astronaute et les effets physiologiques en station.',
    relatedIds: ['eva', 'eclss', 'vitesse-liberation'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'eva',
    term: 'Sortie Extravéhiculaire (EVA)',
    pronunciation: 'Marche dans le vide en scaphandre',
    category: 'astronautique',
    difficulty: 'Débutant',
    shortDefinition:
      'Opération durant laquelle un astronaute quitte la sécurité de sa station spatiale en combinaison pressurisée pour réparer ou installer des équipements.',
    beginnerExplanation:
      'Une combinaison EVA fonctionne comme un mini-vaisseau personnel : elle fournit de l’oxygène, régule la température de -120 °C à +120 °C et protège des micrométéorites pendant 6 à 8 heures.',
    everydayAnalogy:
      'C’est comme enfiler un sous-marin miniature épousant la forme du corps pour réparer la coque extérieure d’un navire.',
    inAstroMaExample:
      'Retrace l’histoire depuis Alexeï Leonov jusqu’aux sorties de Thomas Pesquet sur l’ISS.',
    relatedIds: ['micropesanteur', 'eclss'],
    updatedAt: SEED_TIMESTAMP,
  },
  {
    id: 'eclss',
    term: 'Système de Support de Vie (ECLSS)',
    pronunciation: 'Recyclage de l’air et de l’eau en boucle fermée',
    category: 'astronautique',
    difficulty: 'Intermédiaire',
    shortDefinition:
      'Réseau d’appareils d’un vaisseau spatial qui fabrique l’oxygène, élimine le CO₂ et recycle plus de 93 % de l’eau consommée.',
    beginnerExplanation:
      'Envoyer chaque litre d’eau depuis la Terre coûte des milliers d’euros. À bord de l’ISS, la sueur, la condensation de l’air et les urines sont purifiées à un degré plus pur que l’eau potable terrestre.',
    everydayAnalogy:
      'C’est le poumon, le rein et l’usine de recyclage miniatures d’un sous-marin fermé pour plusieurs mois.',
    inAstroMaExample:
      'Expliqué dans les formations techniques du Métier d’Astronaute et l’architecture de la future station lunaire Gateway.',
    relatedIds: ['micropesanteur', 'eva'],
    updatedAt: SEED_TIMESTAMP,
  },
];
