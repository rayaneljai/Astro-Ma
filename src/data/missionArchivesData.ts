export type MissionEra =
  | '1957-1975'
  | '1976-1999'
  | '2000-present';

export type SpacecraftCategory =
  | 'satellite'
  | 'capsule'
  | 'rover'
  | 'probe'
  | 'telescope';

export interface MissionTechnicalSpec {
  label: string;
  value: string;
}

export interface MissionArchiveRecord {
  id: string;
  name: string;
  year: number;
  dateRange: string;
  agency: string;
  era: MissionEra;
  destination: string;
  status: 'Mission Accomplie' | 'Active / Prolongée' | 'En cours de déploiement';
  launcher: string;
  launchSite: string;
  mass: string;
  distanceOrOrbit: string;
  duration: string;
  spacecraftType: SpacecraftCategory;
  accentColor: string;
  solarSystemMissionId?: string;
  summary: string;
  keySuccesses: string[];
  technicalSpecs: MissionTechnicalSpec[];
  historicalQuote?: {
    text: string;
    author: string;
  };
}

export const MISSION_ERA_LABELS: Array<{ id: 'all' | MissionEra; label: string }> = [
  { id: 'all', label: 'Toutes les époques' },
  { id: '1957-1975', label: '1957–1975 · Pionniers' },
  { id: '1976-1999', label: '1976–1999 · Grands Survols' },
  { id: '2000-present', label: '2000–Présent · Ère Moderne' },
];

export const MISSION_ARCHIVES_DATA: MissionArchiveRecord[] = [
  {
    id: 'sputnik-1',
    name: 'Spoutnik 1',
    year: 1957,
    dateRange: '4 octobre 1957 – 4 janvier 1958',
    agency: 'URSS (OKB-1)',
    era: '1957-1975',
    destination: 'Orbite Terrestre Basse (LEO)',
    status: 'Mission Accomplie',
    launcher: 'R-7 Semiorka (8K71PS)',
    launchSite: 'Cosmodrome de Baïkonour',
    mass: '83,6 kg',
    distanceOrOrbit: '215 × 939 km (inclinaison 65,1°)',
    duration: '92 jours (1 440 orbites)',
    spacecraftType: 'satellite',
    accentColor: '#38bdf8',
    summary:
      'Premier satellite artificiel de l’Histoire humaine. Cette sphère d’alliage d’aluminium polie de 58 cm munie de quatre antennes fouet a inauguré l’ère spatiale en émettant ses célèbres signaux radio « bip-bip » captés dans le monde entier.',
    keySuccesses: [
      'Première satellisation réussie d’un objet fabriqué par l’Homme autour de la Terre.',
      'Mesure directe de la densité des couches supérieures de l’atmosphère par suivi du freinage orbital.',
      'Validation de la propagation des ondes radio à travers l’ionosphère sur deux fréquences (20,005 et 40,002 MHz).',
    ],
    technicalSpecs: [
      { label: 'Diamètre sphère', value: '58 cm' },
      { label: 'Période orbitale', value: '96,2 minutes' },
      { label: 'Puissance émetteur', value: '1 Watt (batteries argent-zinc)' },
      { label: 'Vitesse orbitale', value: '28 800 km/h' },
    ],
  },
  {
    id: 'vostok-1',
    name: 'Vostok 1',
    year: 1961,
    dateRange: '12 avril 1961',
    agency: 'URSS',
    era: '1957-1975',
    destination: 'Orbite Terrestre Basse',
    status: 'Mission Accomplie',
    launcher: 'Vostok-K (8K72K)',
    launchSite: 'Baïkonour (Aire 1)',
    mass: '4 725 kg',
    distanceOrOrbit: '169 × 327 km',
    duration: '1 h 48 min (1 orbite complète)',
    spacecraftType: 'capsule',
    accentColor: '#f59e0b',
    summary:
      'Premier vol spatial habité de l’Histoire avec à son bord le cosmonaute Youri Gagarine. Piloté automatiquement depuis le sol, Vostok 1 prouva que le corps humain pouvait survivre au lancement à forte accélération et à l’impesanteur.',
    keySuccesses: [
      'Premier être humain à atteindre l’espace et à boucler une orbite terrestre complète.',
      'Démonstration du fonctionnement de la régénération d’air et de la télémétrie médicale en vol.',
      'Retour sain et sauf sur Terre par éjection du siège et descente sous parachute à 7 km d’altitude.',
    ],
    technicalSpecs: [
      { label: 'Équipage', value: 'Youri Gagarine (Indicatif Kedr)' },
      { label: 'Apogée max', value: '327 km' },
      { label: 'Facteur de charge rentrée', value: '8 G' },
      { label: 'Inclinaison orbitale', value: '64,95°' },
    ],
    historicalQuote: {
      text: 'La Terre est bleue… Quel spectacle magnifique !',
      author: 'Youri Gagarine, 12 avril 1961',
    },
  },
  {
    id: 'mariner-4',
    name: 'Mariner 4',
    year: 1964,
    dateRange: '28 nov. 1964 – 21 déc. 1967',
    agency: 'NASA / JPL',
    era: '1957-1975',
    destination: 'Survol de Mars',
    status: 'Mission Accomplie',
    launcher: 'Atlas-Agena D',
    launchSite: 'Cap Canaveral (LC-12)',
    mass: '260,8 kg',
    distanceOrOrbit: 'Survol à 9 846 km de Mars',
    duration: '3 ans de télémétrie interplanétaire',
    spacecraftType: 'probe',
    accentColor: '#fb7185',
    summary:
      'Première sonde à réussir le survol de la planète Mars et à transmettre les toutes premières images rapprochées d’une autre planète depuis l’espace profond.',
    keySuccesses: [
      'Transmission de 22 photographies numériques en noir et blanc révélant les cratères martiens.',
      'Mesure par occultation radio de la très faible pression atmosphérique martienne (4 à 7 hPa).',
      'Détection de l’absence de champ magnétique global fort sur Mars.',
    ],
    technicalSpecs: [
      { label: 'Panneaux solaires', value: '4 ailes (173 W à Mars)' },
      { label: 'Débit radio', value: '8,33 bits/s' },
      { label: 'Résolution caméra', value: '200 × 200 pixels' },
      { label: 'Vitesse de croisière', value: '25,8 km/s' },
    ],
  },
  {
    id: 'apollo-11',
    name: 'Apollo 11',
    year: 1969,
    dateRange: '16 – 24 juillet 1969',
    agency: 'NASA',
    era: '1957-1975',
    destination: 'Lune (Mer de la Tranquillité)',
    status: 'Mission Accomplie',
    launcher: 'Saturn V (SA-506)',
    launchSite: 'Kennedy Space Center (LC-39A)',
    mass: '45 702 kg (Train lunaire CSM + LM)',
    distanceOrOrbit: '384 400 km (Orbite sélène 110 km)',
    duration: '8 j 03 h 18 min',
    spacecraftType: 'capsule',
    accentColor: '#fbbf24',
    solarSystemMissionId: 'apollo11',
    summary:
      'Première mission habitée à poser des êtres humains sur la Lune et à les ramener sur Terre. Neil Armstrong et Buzz Aldrin ont exploré la Mer de la Tranquillité pendant que Michael Collins assurait le rendez-vous en orbite lunaire.',
    keySuccesses: [
      'Premier alunissage habité (Module Eagle, 20 juillet 1969 à 20h17 UTC).',
      'Collecte et retour de 21,55 kg de roches basaltiques et de régolithe lunaire.',
      'Déploiement de rétroréflecteurs laser toujours utilisés aujourd’hui pour mesurer la distance Terre-Lune.',
    ],
    technicalSpecs: [
      { label: 'Équipage', value: 'N. Armstrong, B. Aldrin, M. Collins' },
      { label: 'Sortie lunaire (EVA)', value: '2 h 31 min 40 s' },
      { label: 'Poussée Saturn V', value: '34,5 MN (7,6 millions lbf)' },
      { label: 'Échantillons ramenés', value: '21,55 kg' },
    ],
    historicalQuote: {
      text: 'C’est un petit pas pour un homme, mais un bond de géant pour l’humanité.',
      author: 'Neil Armstrong, 21 juillet 1969',
    },
  },
  {
    id: 'luna-17-lunokhod',
    name: 'Luna 17 / Lunokhod 1',
    year: 1970,
    dateRange: '10 nov. 1970 – 14 sept. 1971',
    agency: 'URSS',
    era: '1957-1975',
    destination: 'Lune (Mer des Pluies)',
    status: 'Mission Accomplie',
    launcher: 'Proton-K / D',
    launchSite: 'Baïkonour (Aire 81)',
    mass: '756 kg (Rover Lunokhod 1)',
    distanceOrOrbit: '10,54 km parcourus sur la Lune',
    duration: '322 jours terrestres (11 jours lunaires)',
    spacecraftType: 'rover',
    accentColor: '#94a3b8',
    summary:
      'Premier astromobile téléguidé de l’Histoire à rouler sur un autre monde. Piloté en direct depuis la Terre avec un délai radio de 2,6 secondes, Lunokhod 1 a fonctionné trois fois plus longtemps que prévu.',
    keySuccesses: [
      'Première locomotion robotisée à 8 roues indépendantes sur le sol lunaire.',
      'Transmission de plus de 20 000 images TV et 206 panoramas haute résolution.',
      'Réalisation de 500 essais de résistance mécanique et 25 analyses chimiques du régolithe.',
    ],
    technicalSpecs: [
      { label: 'Mobilité', value: '8 roues motrices électriques' },
      { label: 'Chauffage nuit lunaire', value: 'Source isotopique Polonium-210' },
      { label: 'Distance parcourue', value: '10 540 mètres' },
      { label: 'Énergie jour', value: 'Couvercle photovoltaïque ouvrant' },
    ],
  },
  {
    id: 'viking-1',
    name: 'Viking 1',
    year: 1975,
    dateRange: '20 août 1975 – 13 nov. 1982',
    agency: 'NASA / JPL',
    era: '1957-1975',
    destination: 'Mars (Chryse Planitia)',
    status: 'Mission Accomplie',
    launcher: 'Titan IIIE / Centaur',
    launchSite: 'Cap Canaveral (LC-41)',
    mass: '3 527 kg (Orbiteur + Atterrisseur)',
    distanceOrOrbit: 'Surface martienne (22,48° N)',
    duration: '6 ans et 116 jours au sol (record longtemps tenu)',
    spacecraftType: 'rover',
    accentColor: '#ef4444',
    summary:
      'Premier engin américain à se poser intact sur Mars et à y mener une mission scientifique de longue durée. Le duo Orbiteur-Atterrisseur a livré la première carte complète de la planète rouge et les premières photos couleur prises depuis sa surface.',
    keySuccesses: [
      'Premières photographies couleur nettes des rochers et du ciel rose poussiéreux de Mars.',
      'Trois expériences automatisées d’exobiologie cherchant des traces de métabolisme microbien dans le sol.',
      'Cartographie de 97 % de la surface martienne par l’orbiteur pendant 1 485 révolutions.',
    ],
    technicalSpecs: [
      { label: 'Alimentation atterrisseur', value: '2 RTG Plutonium-238 (70 W)' },
      { label: 'Atterrissage', value: '20 juillet 1976' },
      { label: 'Température mesurée', value: '-86 °C à -17 °C' },
      { label: 'Images transmises', value: '> 52 000 (orbiteur + sol)' },
    ],
  },
  {
    id: 'voyager-grand-tour',
    name: 'Voyager 1 & 2',
    year: 1977,
    dateRange: '20 août / 5 sept. 1977 – En cours',
    agency: 'NASA / JPL',
    era: '1976-1999',
    destination: 'Géantes Gazeuses → Espace Interstellaire',
    status: 'Active / Prolongée',
    launcher: 'Titan IIIE / Centaur',
    launchSite: 'Cap Canaveral (LC-41)',
    mass: '721,9 kg (par sonde)',
    distanceOrOrbit: '> 24,5 milliards km (Voyager 1 · 165 UA)',
    duration: '49 ans et plus (toujours actives)',
    spacecraftType: 'probe',
    accentColor: '#22d3ee',
    solarSystemMissionId: 'voyager1',
    summary:
      'Les ambassadrices les plus lointaines de l’humanité. Profitant d’un alignement géométrique rare survenant tous les 176 ans, Voyager 1 et 2 ont révolutionné notre connaissance de Jupiter, Saturne, Uranus et Neptune avant de franchir l’héliopause.',
    keySuccesses: [
      'Découverte des volcans actifs sur Io, des anneaux complexes de Saturne et des geysers de Triton.',
      'Voyager 2 demeure l’unique vaisseau à avoir survolé Uranus (1986) et Neptune (1989).',
      'Entrée dans le milieu interstellaire en 2012 (Voyager 1) et 2018 (Voyager 2) avec le Golden Record.',
    ],
    technicalSpecs: [
      { label: 'Mémoire embarquée', value: '69,6 kilo-octets seulement' },
      { label: 'Délai signal radio', value: '> 22 h 45 min (aller simple)' },
      { label: 'Énergie', value: '3 générateurs MHW-RTG' },
      { label: 'Vitesse héliocentrique', value: '17,0 km/s (Voyager 1)' },
    ],
  },
  {
    id: 'hubble-hst',
    name: 'Télescope Spatial Hubble (HST)',
    year: 1990,
    dateRange: '24 avril 1990 – En cours',
    agency: 'NASA / ESA',
    era: '1976-1999',
    destination: 'Orbite Terrestre Basse (540 km)',
    status: 'Active / Prolongée',
    launcher: 'Navette Spatiale Discovery (STS-31)',
    launchSite: 'Kennedy Space Center (LC-39B)',
    mass: '11 110 kg',
    distanceOrOrbit: '535 × 540 km (inclinaison 28,47°)',
    duration: '36 ans+ (5 missions de maintenance en orbite)',
    spacecraftType: 'telescope',
    accentColor: '#60a5fa',
    summary:
      'Libéré de la turbulence de l’atmosphère terrestre, Hubble a transformé l’astrophysique moderne : mesure de l’âge de l’Univers, découverte de l’accélération de l’expansion cosmique et champs profonds révélant des milliers de galaxies.',
    keySuccesses: [
      'Plus de 1,6 million d’observations et 21 000 publications scientifiques revues par les pairs.',
      'Champs ultra-profonds remontant à moins de 500 millions d’années après le Big Bang.',
      'Précision de pointage équivalente à maintenir un faisceau laser fixe sur une pièce de monnaie à 320 km.',
    ],
    technicalSpecs: [
      { label: 'Miroir primaire', value: '2,4 mètres (UV, Visible, proche IR)' },
      { label: 'Panneaux solaires', value: '2 800 W' },
      { label: 'Vitesse orbitale', value: '27 300 km/h (15 tours/jour)' },
      { label: 'Précision de pointage', value: '0,007 seconde d’arc' },
    ],
  },
  {
    id: 'cassini-huygens',
    name: 'Cassini-Huygens',
    year: 1997,
    dateRange: '15 oct. 1997 – 15 sept. 2017',
    agency: 'NASA / ESA / ASI',
    era: '1976-1999',
    destination: 'Système de Saturne & Titan',
    status: 'Mission Accomplie',
    launcher: 'Titan IVB / Centaur',
    launchSite: 'Cap Canaveral (LC-40)',
    mass: '5 712 kg (avec carburant)',
    distanceOrOrbit: '294 orbites autour de Saturne',
    duration: '19 ans 11 mois (dont 13 ans autour de Saturne)',
    spacecraftType: 'probe',
    accentColor: '#eab308',
    summary:
      'Coopération internationale exemplaire ayant étudié Saturne, ses anneaux et ses lunes pendant 13 ans. L’atterrisseur européen Huygens s’est posé sur Titan en 2005, marquant le premier atterrissage dans le Système Solaire externe.',
    keySuccesses: [
      'Atterrissage réussi de la sonde Huygens sur la surface boueuse et glacée de Titan (14 janvier 2005).',
      'Découverte des geysers d’eau salée jaillissant d’un océan global souterrain sur Encelade.',
      'Grand Finale : 22 plongées audacieuses entre Saturne et ses anneaux avant désintégration contrôlée.',
    ],
    technicalSpecs: [
      { label: 'Instruments', value: '12 sur Cassini + 6 sur Huygens' },
      { label: 'Données envoyées', value: '635 Go (453 048 images)' },
      { label: 'Distance Titan', value: '1,2 à 1,6 milliard km' },
      { label: 'Alimentation', value: '3 RTG (885 W initiaux)' },
    ],
  },
  {
    id: 'rosetta-philae',
    name: 'Rosetta & Philae',
    year: 2004,
    dateRange: '2 mars 2004 – 30 sept. 2016',
    agency: 'ESA',
    era: '2000-present',
    destination: 'Comète 67P/Tchourioumov-Guérassimenko',
    status: 'Mission Accomplie',
    launcher: 'Ariane 5 G+',
    launchSite: 'Centre Spatial Guyanais (Kourou)',
    mass: '3 000 kg (Philae : 100 kg)',
    distanceOrOrbit: 'Escorte en orbite cométaire à 10–30 km',
    duration: '12 ans 6 mois (6,4 milliards km parcourus)',
    spacecraftType: 'probe',
    accentColor: '#a78bfa',
    summary:
      'Première sonde spatiale à escorter une comète sur son orbite autour du Soleil et à y déposer un atterrisseur robotisé. Rosetta a dévoilé la chimie primitive du Système Solaire conservée dans la glace depuis 4,6 milliards d’années.',
    keySuccesses: [
      'Première mise en orbite autour d’un noyau cométaire actif (août 2014).',
      'Premier posé historique de l’atterrisseur Philae sur une comète (12 novembre 2014).',
      'Détection d’acides aminés (glycine) et d’eau isotopiquement distincte des océans terrestres.',
    ],
    technicalSpecs: [
      { label: 'Frondes grav.', value: '3× Terre + 1× Mars' },
      { label: 'Envergure solaire', value: '32 mètres (record en espace profond à l’époque)' },
      { label: 'Gravité sur 67P', value: '1/100 000e de la Terre' },
      { label: 'Survols astéroïdes', value: 'Šteins (2008) & Lutèce (2010)' },
    ],
  },
  {
    id: 'new-horizons',
    name: 'New Horizons',
    year: 2006,
    dateRange: '19 janv. 2006 – En cours',
    agency: 'NASA / JHU-APL',
    era: '2000-present',
    destination: 'Pluton-Charon & Ceinture de Kuiper',
    status: 'Active / Prolongée',
    launcher: 'Atlas V 551',
    launchSite: 'Cap Canaveral (LC-41)',
    mass: '478 kg',
    distanceOrOrbit: '60+ UA (Ceinture de Kuiper)',
    duration: '20 ans+ (mission étendue KEM2)',
    spacecraftType: 'probe',
    accentColor: '#c084fc',
    solarSystemMissionId: 'newhorizons',
    summary:
      'Propulsée à la plus grande vitesse de départ jamais donnée à une sonde, New Horizons a complété la reconnaissance initiale des mondes classiques en révélant la géologie étonnamment active de Pluton et du petit corps binaire Arrokoth.',
    keySuccesses: [
      'Survol à 12 500 km de Pluton le 14 juillet 2015 révélant les glaciers d’azote de Sputnik Planitia.',
      'Découverte de montagnes de glace d’eau de 3 500 m d’altitude et d’une atmosphère bleutée en couches.',
      'Survol le plus lointain de l’Histoire humaine sur Arrokoth (2019, à 6,6 milliards de km).',
    ],
    technicalSpecs: [
      { label: 'Vitesse lancement', value: '58 536 km/h (16,26 km/s)' },
      { label: 'Passage orbite Lune', value: '8 heures 35 minutes' },
      { label: 'Alimentation', value: '1 RTG GPHS (~200 W)' },
      { label: 'Instrumentation', value: '7 instruments scientifiques (LORRI, Ralph…)' },
    ],
  },
  {
    id: 'perseverance-ingenuity',
    name: 'Perseverance & Ingenuity (Mars 2020)',
    year: 2020,
    dateRange: '30 juillet 2020 – En cours sur Mars',
    agency: 'NASA / JPL (avec CNES/ISAE)',
    era: '2000-present',
    destination: 'Mars (Cratère Jezero)',
    status: 'Active / Prolongée',
    launcher: 'Atlas V 541',
    launchSite: 'Cap Canaveral (SLC-41)',
    mass: '1 025 kg (Ingenuity : 1,8 kg)',
    distanceOrOrbit: 'Surface martienne (Delta de Jezero)',
    duration: '5 ans+ (72 vols d’hélicoptère accomplis)',
    spacecraftType: 'rover',
    accentColor: '#fb7185',
    solarSystemMissionId: 'perseverance',
    summary:
      'Astrobiologiste à six roues équipé du laser franco-américain SuperCam et accompagné du mini-hélicoptère Ingenuity. Perseverance explore un ancien delta de rivière lacustre à la recherche de biosignatures fossiles.',
    keySuccesses: [
      'Premier vol propulsé et contrôlé dans l’atmosphère d’une autre planète (Ingenuity, 19 avril 2021).',
      'Production réussie d’oxygène pur à partir du CO₂ martien via l’expérience MOXIE.',
      'Forage et scellement de plus de 24 tubes d’échantillons géologiques prêts pour un retour sur Terre.',
    ],
    technicalSpecs: [
      { label: 'Énergie rover', value: 'MMRTG Plutonium-238 (110 W)' },
      { label: 'Pales Ingenuity', value: '2 537 tours/min (atmosphère 1%)' },
      { label: 'Instruments clés', value: 'SuperCam, SHERLOC, PIXL, RIMFAX' },
      { label: 'Vitesse max rover', value: '152 m/h en autonomie' },
    ],
  },
  {
    id: 'jwst',
    name: 'Télescope Spatial James Webb (JWST)',
    year: 2021,
    dateRange: '25 décembre 2021 – En cours',
    agency: 'NASA / ESA / ASC (CSA)',
    era: '2000-present',
    destination: 'Point de Lagrange L2 (Soleil-Terre)',
    status: 'Active / Prolongée',
    launcher: 'Ariane 5 ECA (VA256)',
    launchSite: 'Centre Spatial Guyanais (ELA-3)',
    mass: '6 161 kg',
    distanceOrOrbit: '1,5 million de km au-delà de la Terre',
    duration: 'Prévue 20 ans+ (grâce au lancement précis d’Ariane 5)',
    spacecraftType: 'telescope',
    accentColor: '#fde047',
    solarSystemMissionId: 'jwst',
    summary:
      'Le plus grand observatoire infrarouge jamais envoyé dans l’espace. Son miroir segmenté en béryllium doré de 6,5 mètres et son pare-soleil à 5 couches permettent d’analyser l’aube cosmique et les atmosphères d’exoplanètes.',
    keySuccesses: [
      'Exécution parfaite de 344 manœuvres critiques de déploiement en route vers le point L2.',
      'Observation directe des galaxies les plus anciennes connues (< 300 millions d’années après le Big Bang).',
      'Spectroscopie détectant CO₂, méthane et vapeur d’eau sur des exoplanètes rocheuses et géantes.',
    ],
    technicalSpecs: [
      { label: 'Miroir primaire', value: '6,5 m (18 hexagones plaqués or)' },
      { label: 'Température côté froid', value: '-233 °C (40 K) ; MIRI à 6,7 K' },
      { label: 'Pare-soleil', value: '21 × 14 m (5 couches Kapton)' },
      { label: 'Contribution Canada', value: 'Capteur FGS et spectrographe NIRISS' },
    ],
  },
  {
    id: 'artemis-program',
    name: 'Programme Artemis (Artemis I & II)',
    year: 2022,
    dateRange: 'Novembre 2022 – 2026+',
    agency: 'NASA / ESA / ASC / JAXA',
    era: '2000-present',
    destination: 'Orbite Lunaire & Pôle Sud de la Lune',
    status: 'En cours de déploiement',
    launcher: 'Space Launch System (SLS Block 1)',
    launchSite: 'Kennedy Space Center (LC-39B)',
    mass: '26 520 kg (Orion + Module de Service Européen)',
    distanceOrOrbit: 'Jusqu’à 432 210 km (record vaisseau habitable)',
    duration: '25,5 jours (Artemis I) · 10 jours (Artemis II)',
    spacecraftType: 'capsule',
    accentColor: '#34d399',
    summary:
      'Le grand retour de l’exploration humaine au-delà de l’orbite terrestre basse. Artemis I a qualifié le duo SLS/Orion sur une orbite lunaire rétrograde lointaine avant le vol habité Artemis II réunissant États-Unis et Canada.',
    keySuccesses: [
      'Artemis I (2022) : record de distance d’un vaisseau conçu pour un équipage (432 210 km de la Terre).',
      'Validation complète du Module de Service Européen (ESM) et du bouclier thermique à Mach 32.',
      'Artemis II : équipage de 4 astronautes dont le Canadien Jeremy Hansen survolant la face cachée lunaire.',
    ],
    technicalSpecs: [
      { label: 'Poussée SLS', value: '39,1 MN au décollage' },
      { label: 'Équipage Artemis II', value: 'R. Wiseman, V. Glover, C. Koch, J. Hansen' },
      { label: 'Vitesse rentrée Orion', value: '39 900 km/h (~11 km/s)' },
      { label: 'Propulsion ESM', value: 'Airbus / ESA (4 panneaux en X)' },
    ],
  },
];
