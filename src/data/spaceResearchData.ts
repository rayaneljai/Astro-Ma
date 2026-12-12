export type ResearchCategory = 'satellites' | 'rovers' | 'rockets' | 'planets';
export type ResearchStatus = 'Actif' | 'Historique' | 'En développement';

export interface ResearchMetric {
  label: string;
  value: string;
  unit?: string;
}

export interface SpaceResearchEntry {
  id: string;
  category: ResearchCategory;
  name: string;
  agency: string;
  year: string;
  status: ResearchStatus;
  targetOrOrbit: string;
  summary: string;
  scientificObjectives: string[];
  keyDiscoveries: string[];
  specs: ResearchMetric[];
  accentColor: string;
  officialUrl: string;
}

export const RESEARCH_CATEGORIES: Array<{
  id: ResearchCategory;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'satellites',
    label: 'Satellites',
    subtitle: 'Télescopes spatiaux, sondes d’observation et stations orbitales',
  },
  {
    id: 'rovers',
    label: 'Rovers',
    subtitle: 'Laboratoires mobiles autonomes sur Mars et la Lune',
  },
  {
    id: 'rockets',
    label: 'Fusées',
    subtitle: 'Lanceurs lourds, fusées réutilisables et propulsion spatiale',
  },
  {
    id: 'planets',
    label: 'Planètes',
    subtitle: 'Programmes de recherche planétaire, océans glacés et exoplanètes',
  },
];

export const SPACE_RESEARCH_DATA: SpaceResearchEntry[] = [
  // ===================== SATELLITES =====================
  {
    id: 'jwst',
    category: 'satellites',
    name: 'Télescope Spatial James Webb (JWST)',
    agency: 'NASA / ESA / ASC (CSA)',
    year: '2021',
    status: 'Actif',
    targetOrOrbit: 'Point de Lagrange L2 (1,5 million km)',
    summary:
      "Observatoire spatial infrarouge le plus puissant jamais déployé. Doté d'un miroir segmenté en béryllium doré de 6,5 m et d'instruments canadiens (NIRISS et capteur FGS), il sonde les premières galaxies de l'Univers et l'atmosphère des exoplanètes.",
    scientificObjectives: [
      'Observer les premières étoiles et galaxies formées après le Big Bang (z > 10).',
      'Analyser la composition chimique (H₂O, CO₂, CH₄) d’exoplanètes par spectroscopie de transit.',
      'Étudier la naissance des systèmes protoplanétaires à travers les nuages de poussière.',
    ],
    keyDiscoveries: [
      'Détection claire de dioxyde de carbone et de méthane dans l’atmosphère de l’exoplanète K2-18 b.',
      'Identification de galaxies massives précoces formées moins de 300 millions d’années après le Big Bang.',
      'Cartographie thermique inédite des panaches de vapeur d’eau d’Encelade.',
    ],
    specs: [
      { label: 'Miroir primaire', value: '6,50', unit: 'm (18 segments)' },
      { label: 'Masse au lancement', value: '6 161', unit: 'kg' },
      { label: 'Température cryogénique', value: '-233', unit: '°C (40 K)' },
      { label: 'Distance L2', value: '1 500 000', unit: 'km' },
    ],
    accentColor: '#f59e0b',
    officialUrl: 'https://www.asc-csa.gc.ca/fra/satellites/jwst/',
  },
  {
    id: 'hubble',
    category: 'satellites',
    name: 'Télescope Spatial Hubble (HST)',
    agency: 'NASA / ESA',
    year: '1990',
    status: 'Actif',
    targetOrOrbit: 'Orbite terrestre basse (540 km)',
    summary:
      "Télescope optique et ultraviolet en orbite depuis plus de trois décennies. En s'affranchissant des turbulences de l'atmosphère terrestre, Hubble a révolutionné la cosmologie moderne et permis de dater précisément l'âge de l'Univers.",
    scientificObjectives: [
      'Mesurer avec précision la constante de Hubble et le taux d’expansion cosmique.',
      'Réaliser des champs profonds (Hubble Ultra Deep Field) révélant des milliers de galaxies.',
      'Suivre la dynamique météorologique des planètes géantes et les aurores joviennes.',
    ],
    keyDiscoveries: [
      'Preuve observationnelle de l’accélération de l’expansion de l’Univers (énergie noire).',
      'Confirmation de la présence de trous noirs supermassifs au cœur de la quasi-totalité des galaxies.',
      'Mesure de l’âge de l’Univers à environ 13,8 milliards d’années.',
    ],
    specs: [
      { label: 'Miroir primaire', value: '2,40', unit: 'm' },
      { label: 'Altitude orbitale', value: '540', unit: 'km' },
      { label: 'Période orbitale', value: '95,4', unit: 'min' },
      { label: 'Masse', value: '11 110', unit: 'kg' },
    ],
    accentColor: '#38bdf8',
    officialUrl: 'https://science.nasa.gov/mission/hubble/',
  },
  {
    id: 'euclid',
    category: 'satellites',
    name: 'Mission Spatiale Euclid',
    agency: 'ESA (Consortium Européen)',
    year: '2023',
    status: 'Actif',
    targetOrOrbit: 'Point de Lagrange L2',
    summary:
      "Télescope grand champ de l'Agence Spatiale Européenne dédié à la cartographie en 3D de milliards de galaxies sur un tiers du ciel, afin de percer les mystères de la matière noire et de l'énergie noire.",
    scientificObjectives: [
      'Mesurer le cisaillement gravitationnel faible causé par la distribution de matière noire.',
      'Quantifier les oscillations acoustiques baryoniques sur 10 milliards d’années d’histoire cosmique.',
      'Tester la validité de la relativité générale aux plus grandes échelles de l’Univers.',
    ],
    keyDiscoveries: [
      'Premières images grand champ haute résolution de l’amas de Persée (plus de 100 000 galaxies en un cliché).',
      'Détection de planètes errantes libres dans la nébuleuse d’Orion (M78).',
    ],
    specs: [
      { label: 'Miroir Korsch', value: '1,20', unit: 'm' },
      { label: 'Capteur VIS', value: '600', unit: 'Mpx' },
      { label: 'Masse', value: '2 100', unit: 'kg' },
      { label: 'Couverture ciel', value: '15 000', unit: 'deg²' },
    ],
    accentColor: '#a855f7',
    officialUrl: 'https://www.esa.int/Science_Exploration/Space_Science/Euclid',
  },
  {
    id: 'rcm-radarsat',
    category: 'satellites',
    name: 'Constellation RADARSAT (RCM)',
    agency: 'Agence Spatiale Canadienne (ASC / CSA)',
    year: '2019',
    status: 'Actif',
    targetOrOrbit: 'Orbite héliosynchrone (600 km)',
    summary:
      "Trio de satellites radar à synthèse d'ouverture (RSO) canadiens capables d'imager la Terre de jour comme de nuit et à travers les nuages. Essentiels pour la surveillance des glaces arctiques, des océans et des catastrophes naturelles.",
    scientificObjectives: [
      'Surveiller quotidiennement la fonte de la banquise arctique et le passage du Nord-Ouest.',
      'Détecter les déversements d’hydrocarbures et suivre le trafic maritime mondial via AIS.',
      'Mesurer les déformations millimétriques des sols (volcans, glissements de terrain).',
    ],
    keyDiscoveries: [
      'Cartographie interférométrique haute précision du recul des glaciers canadiens.',
      'Support temps réel aux interventions d’urgence lors des inondations et feux de forêt.',
    ],
    specs: [
      { label: 'Satellites en vol', value: '3', unit: 'unités' },
      { label: 'Fréquence radar', value: '5,405', unit: 'GHz (Bande C)' },
      { label: 'Altitude', value: '600', unit: 'km' },
      { label: 'Résolution max', value: '3', unit: 'mètres' },
    ],
    accentColor: '#06b6d4',
    officialUrl: 'https://www.asc-csa.gc.ca/fra/satellites/radarsat/',
  },
  {
    id: 'voyager1',
    category: 'satellites',
    name: 'Sonde Interstellaire Voyager 1',
    agency: 'NASA / JPL',
    year: '1977',
    status: 'Actif',
    targetOrOrbit: 'Espace interstellaire (~24,6 milliards km)',
    summary:
      "Objet fabriqué par l'humanité le plus éloigné de la Terre. Après ses survols historiques de Jupiter et Saturne, Voyager 1 a franchi l'héliopause en 2012 et transmet toujours des mesures du plasma interstellaire.",
    scientificObjectives: [
      'Mesurer la densité du plasma et des rayons cosmiques hors de la bulle magnétique solaire.',
      'Étudier les ondes de choc provoquées par les éjections coronales solaires lointaines.',
    ],
    keyDiscoveries: [
      'Découverte des volcans actifs sur Io et de la structure complexe des anneaux de Saturne.',
      'Premier passage confirmé dans le milieu interstellaire (août 2012).',
    ],
    specs: [
      { label: 'Distance Terre', value: '165', unit: 'UA' },
      { label: 'Délai signal radio', value: '22 h 50', unit: 'aller simple' },
      { label: 'Vitesse', value: '61 200', unit: 'km/h' },
      { label: 'Alimentation', value: 'RTG', unit: 'Pu-238' },
    ],
    accentColor: '#10b981',
    officialUrl: 'https://science.nasa.gov/mission/voyager/',
  },

  // ===================== ROVERS =====================
  {
    id: 'perseverance',
    category: 'rovers',
    name: 'Rover Perseverance (Mars 2020)',
    agency: 'NASA / JPL (avec CNES pour SuperCam)',
    year: '2021',
    status: 'Actif',
    targetOrOrbit: 'Mars — Cratère Jezero (Delta ancien)',
    summary:
      "Laboratoire astromobile nucléaire de la taille d'une voiture explorant l'ancien delta fluvial du cratère Jezero. Il recherche des biosignatures microbiennes fossilisées et scelle des carottes rocheuses destinées à être rapportées sur Terre.",
    scientificObjectives: [
      'Identifier des environnements anciens ayant pu abriter une vie microbienne martienne.',
      'Collecter et sceller des échantillons géologiques dans des tubes en titane ultra-propres.',
      'Produire de l’oxygène respirable à partir du CO₂ martien (expérience MOXIE).',
    ],
    keyDiscoveries: [
      'Confirmation que le cratère Jezero abritait un lac profond et un delta actif il y a 3,5 milliards d’années.',
      'Première production réussie d’oxygène pur sur une autre planète via MOXIE.',
      '72 vols historiques réalisés en tandem avec le drone hélicoptère Ingenuity.',
    ],
    specs: [
      { label: 'Masse', value: '1 025', unit: 'kg' },
      { label: 'Instruments', value: '7', unit: 'suites (SuperCam, SHERLOC)' },
      { label: 'Propulsion', value: 'MMRTG', unit: '110 W électrique' },
      { label: 'Distance parcourue', value: '30+', unit: 'km' },
    ],
    accentColor: '#ef4444',
    officialUrl: 'https://science.nasa.gov/mission/mars-2020-perseverance/',
  },
  {
    id: 'curiosity',
    category: 'rovers',
    name: 'Rover Curiosity (MSL)',
    agency: 'NASA / JPL',
    year: '2012',
    status: 'Actif',
    targetOrOrbit: 'Mars — Cratère Gale (Mont Sharp)',
    summary:
      "En service depuis plus de 12 ans sur les pentes du mont Sharp, Curiosity a démontré que Mars réunissait jadis l'ensemble des conditions chimiques et hydriques nécessaires à l'habitabilité.",
    scientificObjectives: [
      'Analyser la stratigraphie des couches sédimentaires du mont Sharp.',
      'Mesurer les isotopes organiques et le cycle du méthane atmosphérique via le laboratoire SAM.',
      'Évaluer le rayonnement cosmique à la surface pour préparer les futures missions humaines.',
    ],
    keyDiscoveries: [
      'Découverte de molécules organiques complexes préservées dans des argiles lacustres âgées de 3 milliards d’années.',
      'Mise en évidence de variations saisonnières récurrentes de méthane dans le cratère Gale.',
    ],
    specs: [
      { label: 'Masse', value: '899', unit: 'kg' },
      { label: 'Distance parcourue', value: '32,8', unit: 'km' },
      { label: 'Laser ChemCam', value: '7,0', unit: 'm portée' },
      { label: 'Roues titane/alu', value: '6', unit: 'motrices' },
    ],
    accentColor: '#f97316',
    officialUrl: 'https://science.nasa.gov/mission/msl-curiosity/',
  },
  {
    id: 'yutu2',
    category: 'rovers',
    name: 'Rover Lunaire Yutu-2 (Chang’e 4)',
    agency: 'CNSA (Administration Spatiale Chinoise)',
    year: '2019',
    status: 'Actif',
    targetOrOrbit: 'Lune — Cratère Von Kármán (Face cachée)',
    summary:
      "Premier rover de l'histoire à avoir roulé sur la face cachée de la Lune, relayé vers la Terre par le satellite Queqiao au point L2 Terre-Lune. Il sonde le régolithe et le sous-sol du plus grand bassin d'impact du Système Solaire.",
    scientificObjectives: [
      'Explorer la composition du manteau lunaire excavée dans le bassin Pôle Sud-Aitken.',
      'Sonder les couches géologiques jusqu’à 40 mètres de profondeur par radar pénétrant.',
    ],
    keyDiscoveries: [
      'Identification de minéraux riches en olivine et pyroxène provenant probablement du manteau profond.',
      'Cartographie stratigraphique détaillée de plusieurs strates d’éjectas d’impacts anciens.',
    ],
    specs: [
      { label: 'Masse', value: '140', unit: 'kg' },
      { label: 'Énergie', value: 'Solaire', unit: '+ RHU thermique' },
      { label: 'Profondeur radar', value: '40', unit: 'm (haute fréq.)' },
      { label: 'Distance', value: '1,6+', unit: 'km' },
    ],
    accentColor: '#94a3b8',
    officialUrl: 'https://www.cnsa.gov.cn/',
  },
  {
    id: 'zhurong',
    category: 'rovers',
    name: 'Rover Martien Zhurong (Tianwen-1)',
    agency: 'CNSA',
    year: '2021',
    status: 'Historique',
    targetOrOrbit: 'Mars — Utopia Planitia',
    summary:
      "Premier rover chinois sur Mars, déployé dans les plaines basses d'Utopia Planitia où d'anciennes lignes côtières suggèrent la présence passée d'un vaste océan boréal.",
    scientificObjectives: [
      'Rechercher des couches de glace d’eau souterraine via le radar RoPeR.',
      'Mesurer les anomalies magnétiques locales et la météorologie des tempêtes de poussière.',
    ],
    keyDiscoveries: [
      'Détection radar de structures polygonales enfouies témoignant d’anciens cycles gel-dégel.',
      'Observations directes de la migration des dunes barchanes sous les vents martiens.',
    ],
    specs: [
      { label: 'Masse', value: '240', unit: 'kg' },
      { label: 'Instruments', value: '6', unit: 'modules' },
      { label: 'Distance', value: '1,92', unit: 'km' },
      { label: 'Panneaux solaires', value: '4', unit: 'ailes papillon' },
    ],
    accentColor: '#eab308',
    officialUrl: 'https://www.cnsa.gov.cn/',
  },
  {
    id: 'exomars-rosalind',
    category: 'rovers',
    name: 'Rover Rosalind Franklin (ExoMars)',
    agency: 'ESA / Partenariat International',
    year: '2028',
    status: 'En développement',
    targetOrOrbit: 'Mars — Oxia Planum',
    summary:
      "Rover exobiologique européen équipé d'une foreuse capable de prélever des carottes jusqu'à 2 mètres sous la surface martienne, à l'abri des radiations ultraviolettes et oxydants qui détruisent les biomolécules en surface.",
    scientificObjectives: [
      'Forer jusqu’à 2 mètres de profondeur pour atteindre des couches géologiques préservées.',
      'Analyser les échantillons dans le spectromètre organique embarqué MOMA.',
    ],
    keyDiscoveries: [
      'Site d’atterrissage sélectionné : Oxia Planum, riche en minéraux argileux formés en présence d’eau liquide.',
    ],
    specs: [
      { label: 'Profondeur de forage', value: '2,00', unit: 'm' },
      { label: 'Masse', value: '310', unit: 'kg' },
      { label: 'Énergie', value: 'Solaire', unit: '2 panneaux déployables' },
      { label: 'Caméras', value: 'PanCam', unit: 'stéréo haute déf.' },
    ],
    accentColor: '#22d3ee',
    officialUrl: 'https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/Exploration/ExoMars',
  },

  // ===================== FUSÉES =====================
  {
    id: 'saturn-v',
    category: 'rockets',
    name: 'Lanceur Super-Lourd Saturn V',
    agency: 'NASA (Conception Wernher von Braun)',
    year: '1967 – 1973',
    status: 'Historique',
    targetOrOrbit: 'Orbite terrestre & Trajectoire Trans-Lunaire',
    summary:
      "Lanceur mythique à trois étages du programme Apollo. Avec 110,6 mètres de hauteur et cinq moteurs F-1 au décollage, Saturn V reste l'engin le plus puissant ayant envoyé des êtres humains au-delà de l'orbite terrestre basse.",
    scientificObjectives: [
      'Propulser le train lunaire Apollo (45 tonnes) vers la Lune.',
      'Mettre en orbite la première station spatiale américaine Skylab en un seul lancement (1973).',
    ],
    keyDiscoveries: [
      '13 lancements réussis sur 13 (100 % de fiabilité opérationnelle en vol habité).',
      'A permis les 6 alunissages habités Apollo et le retour de 382 kg de roches lunaires.',
    ],
    specs: [
      { label: 'Hauteur', value: '110,6', unit: 'm' },
      { label: 'Poussée au décollage', value: '34,5', unit: 'MN (3 510 t)' },
      { label: 'Charge LEO', value: '140', unit: 'tonnes' },
      { label: 'Charge TLI (Lune)', value: '48,6', unit: 'tonnes' },
    ],
    accentColor: '#f59e0b',
    officialUrl: 'https://www.nasa.gov/reference/saturn-v/',
  },
  {
    id: 'ariane-6',
    category: 'rockets',
    name: 'Lanceur Européen Ariane 6 (A62 / A64)',
    agency: 'ESA / CNES / ArianeGroup',
    year: '2024',
    status: 'Actif',
    targetOrOrbit: 'LEO, GTO, Héliosynchrone & L2',
    summary:
      "Nouveau lanceur modulable européen opéré depuis le Centre Spatial Guyanais à Kourou. Équipé du moteur réallumable Vinci sur son étage supérieur, Ariane 6 déploie des constellations, sondes scientifiques et satellites institutionnels.",
    scientificObjectives: [
      'Garantir l’accès autonome de l’Europe à l’espace pour les missions scientifiques (PLATO, LISA).',
      'Désorbiter proprement son étage supérieur en fin de mission pour limiter les débris spatiaux.',
    ],
    keyDiscoveries: [
      'Vol inaugural réussi en juillet 2024 démontrant la polyvalence du moteur Vulcain 2.1.',
      'Capacité d’injections multi-orbites grâce aux multiples rallumages de l’étage supérieur.',
    ],
    specs: [
      { label: 'Hauteur', value: '63,0', unit: 'm' },
      { label: 'Charge GTO (A64)', value: '11,5', unit: 'tonnes' },
      { label: 'Charge LEO (A64)', value: '21,6', unit: 'tonnes' },
      { label: 'Boosters P120C', value: '2 ou 4', unit: 'configurations' },
    ],
    accentColor: '#3b82f6',
    officialUrl: 'https://www.esa.int/Enabling_Support/Space_Transportation/Ariane',
  },
  {
    id: 'falcon-9-heavy',
    category: 'rockets',
    name: 'Falcon 9 & Falcon Heavy',
    agency: 'SpaceX',
    year: '2010 / 2018',
    status: 'Actif',
    targetOrOrbit: 'LEO, GTO, Orbite Lunaire & Interplanétaire',
    summary:
      "Première famille de lanceurs orbitaux partiellement réutilisables à grande échelle. L'atterrissage propulsif des premiers étages sur barges autonomes ou zones terrestres a radicalement transformé l'économie de l'accès à l'espace.",
    scientificObjectives: [
      'Lancer les vaisseaux habités Crew Dragon vers l’ISS et la sonde Europa Clipper vers Jupiter.',
      'Réduire drastiquement le coût par kilogramme mis en orbite grâce à la réutilisation rapide.',
    ],
    keyDiscoveries: [
      'Plus de 350 atterrissages réussis de premiers étages orbitaux, avec des propulseurs réutilisés plus de 20 fois.',
      'Propulsion de la mission Europa Clipper (Falcon Heavy) en octobre 2024.',
    ],
    specs: [
      { label: 'Hauteur', value: '70,0', unit: 'm' },
      { label: 'Poussée Heavy', value: '22,8', unit: 'MN (27 Merlin)' },
      { label: 'Charge LEO (Heavy)', value: '63,8', unit: 'tonnes' },
      { label: 'Ergols', value: 'LOX / RP-1', unit: 'sous-refroidis' },
    ],
    accentColor: '#06b6d4',
    officialUrl: 'https://www.spacex.com/vehicles/falcon-9/',
  },
  {
    id: 'sls-artemis',
    category: 'rockets',
    name: 'Space Launch System (SLS)',
    agency: 'NASA (Programme Artemis)',
    year: '2022',
    status: 'Actif',
    targetOrOrbit: 'Orbite Lunaire (Artemis I, II, III)',
    summary:
      "Lanceur super-lourd du programme Artemis conçu pour transporter la capsule habitée Orion (avec l'astronaute canadien Jeremy Hansen sur Artemis II) et les modules de la future station lunaire Gateway vers la Lune.",
    scientificObjectives: [
      'Envoyer les équipages d’Artemis II et III autour puis à la surface du pôle Sud lunaire.',
      'Déployer des CubeSats de recherche lunaire et solaire en orbite profonde.',
    ],
    keyDiscoveries: [
      'Succès complet du vol sans équipage Artemis I en novembre 2022 autour de la Lune.',
      'Validation du bouclier thermique d’Orion lors de la rentrée atmosphérique à 40 000 km/h.',
    ],
    specs: [
      { label: 'Hauteur (Block 1)', value: '98,1', unit: 'm' },
      { label: 'Poussée décollage', value: '39,1', unit: 'MN (RS-25 + SRB)' },
      { label: 'Charge TLI (Block 1)', value: '27', unit: 'tonnes (Orion)' },
      { label: 'Charge LEO', value: '95', unit: 'tonnes' },
    ],
    accentColor: '#f97316',
    officialUrl: 'https://www.nasa.gov/humans-in-space/space-launch-system/',
  },
  {
    id: 'starship',
    category: 'rockets',
    name: 'Système Starship & Super Heavy',
    agency: 'SpaceX',
    year: '2023 – Présent',
    status: 'En développement',
    targetOrOrbit: 'Orbite terrestre, Lune (HLS) & Mars',
    summary:
      "Plus grand lanceur jamais construit (121 mètres), conçu pour une réutilisation intégrale des deux étages en acier inoxydable propulsés au méthane liquide (Raptor). Sélectionné comme atterrisseur lunaire d'Artemis III.",
    scientificObjectives: [
      'Permettre le déploiement de télescopes géants monolithiques et de charges lourdes de 100+ tonnes.',
      'Servir de module d’alunissage humain (Starship HLS) puis de transport interplanétaire martien.',
    ],
    keyDiscoveries: [
      'Récupération spectaculaire du booster Super Heavy directement par les bras mécaniques de la tour « Mechazilla » (Vol 5, 2024).',
    ],
    specs: [
      { label: 'Hauteur totale', value: '121', unit: 'm' },
      { label: 'Poussée (33 Raptor)', value: '74,4', unit: 'MN' },
      { label: 'Ergols', value: 'Méthalox', unit: 'CH₄ / LOX' },
      { label: 'Charge visée LEO', value: '100–150', unit: 'tonnes réutilisable' },
    ],
    accentColor: '#e2e8f0',
    officialUrl: 'https://www.spacex.com/vehicles/starship/',
  },

  // ===================== PLANÈTES & CORPS ÉTUDIÉS =====================
  {
    id: 'research-mars',
    category: 'planets',
    name: 'Mars — Paléoclimat & Astrobiologie',
    agency: 'NASA / ESA / ASC / CNSA',
    year: 'Programme Continu',
    status: 'Actif',
    targetOrOrbit: 'Planète tellurique (1,52 UA)',
    summary:
      "Mars constitue le laboratoire prioritaire d'astrobiologie du Système Solaire. Les missions orbitales (MRO, Mars Express, TGO) et de surface étudient la transition climatique qui a transformé une planète humide en désert glacé.",
    scientificObjectives: [
      'Déterminer comment Mars a perdu l’essentiel de son atmosphère dense et son champ magnétique.',
      'Préparer le retour d’échantillons martiens (Mars Sample Return) vers les laboratoires terrestres.',
      'Cartographier les aquifères de glace peu profonds utilisables par les futurs équipages.',
    ],
    keyDiscoveries: [
      'Détection par la sonde InSight de séismes martiens révélant la taille réelle du noyau liquide de fer-soufre.',
      'Preuve d’écoulements d’eau douce anciens durables dans les cratères Jezero et Gale.',
    ],
    specs: [
      { label: 'Gravité surface', value: '3,72', unit: 'm/s² (0,38 g)' },
      { label: 'Pression atmosph.', value: '6,1', unit: 'hPa (95% CO₂)' },
      { label: 'Température moy.', value: '-63', unit: '°C' },
      { label: 'Sondes actives', value: '9', unit: '(orbiters + rovers)' },
    ],
    accentColor: '#ef4444',
    officialUrl: 'https://www.asc-csa.gc.ca/fra/astronomie/systeme-solaire/mars.asp',
  },
  {
    id: 'research-europa-enceladus',
    category: 'planets',
    name: 'Europe & Encelade — Océans Subglaciaires',
    agency: 'NASA / ESA (Europa Clipper & JUICE)',
    year: '2023 – 2031',
    status: 'Actif',
    targetOrOrbit: 'Systèmes de Jupiter et Saturne',
    summary:
      "Sous des banquises de plusieurs kilomètres d'épaisseur, les lunes Europe (Jupiter) et Encelade (Saturne) abritent de gigantesques océans d'eau liquide salée maintenus chauds par les forces de marée gravitationnelles.",
    scientificObjectives: [
      'Sonder l’épaisseur de la croûte de glace d’Europe et la salinité de son océan (Europa Clipper).',
      'Rechercher des acides aminés complexes et des signatures hydrothermales dans les geysers glacés.',
    ],
    keyDiscoveries: [
      'Cassini a détecté de l’hydrogène moléculaire et des sels organiques dans les panaches d’Encelade, signe de sources hydrothermales actives.',
      'Lancement réussi de la sonde européenne JUICE (2023) et américaine Europa Clipper (2024).',
    ],
    specs: [
      { label: 'Océan d’Europe', value: '~100', unit: 'km profondeur' },
      { label: 'Volume eau Europe', value: '2×', unit: 'océans terrestres' },
      { label: 'Arrivée Clipper', value: '2030', unit: 'système jovien' },
      { label: 'Arrivée JUICE', value: '2031', unit: 'Ganymède / Europe' },
    ],
    accentColor: '#38bdf8',
    officialUrl: 'https://europa.nasa.gov/',
  },
  {
    id: 'research-jupiter',
    category: 'planets',
    name: 'Jupiter — Dynamique Interne & Magnétosphère (Juno)',
    agency: 'NASA / JPL',
    year: '2016 – Présent',
    status: 'Actif',
    targetOrOrbit: 'Orbite polaire jovienne (5,20 UA)',
    summary:
      "La sonde solaire Juno plonge en orbite polaire rase au-dessus des sommets nuageux de Jupiter pour mesurer son champ gravitationnel, son champ magnétique colossal et la teneur en eau profonde de l'atmosphère géante.",
    scientificObjectives: [
      'Déterminer si Jupiter possède un noyau solide compact ou un « cœur dilué » diffus.',
      'Cartographier les courants-jets et les cyclones polaires polygonaux persistants.',
    ],
    keyDiscoveries: [
      'Découverte de grappes géométriques stables de 8 cyclones au pôle Nord et 5 au pôle Sud.',
      'Révélation d’un noyau dilué s’étendant sur près de la moitié du rayon jovien.',
    ],
    specs: [
      { label: 'Champ magnétique', value: '14×', unit: 'celui de la Terre' },
      { label: 'Racines Grande Tache', value: '300+', unit: 'km profondeur' },
      { label: 'Orbite polaire', value: '33', unit: 'jours' },
      { label: 'Panneaux solaires', value: '3×9', unit: 'mètres' },
    ],
    accentColor: '#fb923c',
    officialUrl: 'https://science.nasa.gov/mission/juno/',
  },
  {
    id: 'research-titan',
    category: 'planets',
    name: 'Titan — Chimie Prébiotique & Mission Dragonfly',
    agency: 'NASA / Johns Hopkins APL',
    year: '2028 (Lancement)',
    status: 'En développement',
    targetOrOrbit: 'Lune de Saturne (9,5 UA)',
    summary:
      "Seule lune du Système Solaire dotée d'une atmosphère dense et de mers liquides de méthane et d'éthane à la surface. La future mission giravion nucléaire Dragonfly volera de dune en cratère pour étudier la chimie organique prébiotique.",
    scientificObjectives: [
      'Analyser la chimie des tholins et des molécules carbonées complexes au fond du cratère Selk.',
      'Mesurer l’activité sismique pour caractériser l’océan d’eau liquide profond sous la croûte.',
    ],
    keyDiscoveries: [
      'La sonde Huygens (ESA, 2005) a révélé des réseaux de rivières et des galets de glace d’eau arrondis.',
      'Cassini a cartographié Kraken Mare, plus vaste que la mer Caspienne.',
    ],
    specs: [
      { label: 'Pression surface', value: '1,45', unit: 'bar (azote N₂)' },
      { label: 'Température', value: '-179', unit: '°C' },
      { label: 'Drone Dragonfly', value: '8', unit: 'rotors (octocoptère)' },
      { label: 'Arrivée prévue', value: '2034', unit: 'sur Titan' },
    ],
    accentColor: '#eab308',
    officialUrl: 'https://science.nasa.gov/mission/dragonfly/',
  },
  {
    id: 'research-exoplanets',
    category: 'planets',
    name: 'Exoplanètes & Système TRAPPIST-1',
    agency: 'ESA / NASA / ASC / Observatoire de Liège',
    year: '2017 – Présent',
    status: 'Actif',
    targetOrOrbit: '40 années-lumière (Constellation du Verseau)',
    summary:
      "Système exceptionnel composé de sept planètes rocheuses de la taille de la Terre orbitant autour d'une étoile naine rouge ultrafroide, dont trois dans la zone habitable tempérée. Cible majeure de spectroscopie atmosphérique pour JWST.",
    scientificObjectives: [
      'Vérifier si les planètes rocheuses autour des naines rouges conservent une atmosphère stable.',
      'Rechercher des biosignatures potentielles dans les spectres de transmission infrarouge.',
    ],
    keyDiscoveries: [
      'JWST a confirmé l’absence d’atmosphère épaisse sur la planète la plus interne TRAPPIST-1 b.',
      'Plus de 5 700 exoplanètes confirmées à ce jour dans notre galaxie.',
    ],
    specs: [
      { label: 'Distance', value: '40,7', unit: 'années-lumière' },
      { label: 'Planètes rocheuses', value: '7', unit: '(b à h)' },
      { label: 'Zone habitable', value: '3', unit: 'mondes (e, f, g)' },
      { label: 'Exoplanètes connues', value: '5 700+', unit: 'confirmées' },
    ],
    accentColor: '#a855f7',
    officialUrl: 'https://science.nasa.gov/exoplanets/',
  },
];
