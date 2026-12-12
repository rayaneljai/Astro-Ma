export type SatelliteOperationalStatus =
  | 'active'
  | 'deactivated-in-orbit'
  | 'deactivated-deorbited';

export type SatelliteMissionCategory =
  | 'science'
  | 'observation'
  | 'telecom'
  | 'navigation'
  | 'station';

export type OrbitRegime =
  | 'LEO'
  | 'SSO'
  | 'MEO'
  | 'GEO'
  | 'HEO'
  | 'L1 / L2'
  | 'Espace Lointain';

export interface SatelliteCatalogEntry {
  id: string;
  name: string;
  cosparId: string;
  agency: string;
  country: string;
  launchYear: number;
  decommissionedYear?: number;
  endDateNote?: string;
  launcher: string;
  status: SatelliteOperationalStatus;
  category: SatelliteMissionCategory;
  orbitRegime: OrbitRegime;
  altitudeKm: string;
  altitudeNumericKm: number;
  speedKmH: number;
  massKg: number;
  inclinationDeg: string;
  summary: string;
  achievements: string[];
  currentLocation: string;
  recordHighlight?: string;
}

export interface SatelliteLifecycleStage {
  step: string;
  phaseCode: string;
  title: string;
  durationTypical: string;
  summary: string;
  engineeringTasks: string[];
  keyMetrics: Array<{ label: string; value: string }>;
}

export interface OrbitDisposalPreset {
  id: string;
  label: string;
  regime: OrbitRegime;
  altitudeKm: number;
  naturalDecay: string;
  endOfLifeProtocol: string;
  deltaVRequiredMs: number;
  thermalFate: string;
}

export interface SatelliteRecordItem {
  id: string;
  recordTitle: string;
  winnerName: string;
  agency: string;
  metricValue: string;
  metricUnit: string;
  yearEstablished: string;
  explanation: string;
  comparisonNote: string;
  categoryTag: string;
}

export const GLOBAL_SATELLITE_SUMMARY = {
  totalLaunchedSince1957: 19680,
  currentlyActiveInOrbit: 10542,
  deactivatedStillInOrbit: 3420,
  deorbitedOrReentered: 5718,
  trackedDebrisObjects: 36840,
  starlinkActiveCount: 6980,
};

export const SATELLITES_CATALOG: SatelliteCatalogEntry[] = [
  // ===================== ACTIFS ENCORE DANS L'ESPACE =====================
  {
    id: 'iss',
    name: 'Station Spatiale Internationale (ISS)',
    cosparId: '1998-067A',
    agency: 'NASA / Roscosmos / ESA / JAXA / ASC (CSA)',
    country: 'Partenariat International',
    launchYear: 1998,
    launcher: 'Proton-K & Navettes Spatiales',
    status: 'active',
    category: 'station',
    orbitRegime: 'LEO',
    altitudeKm: '408 – 418 km',
    altitudeNumericKm: 418,
    speedKmH: 27580,
    massKg: 419725,
    inclinationDeg: '51,6°',
    summary:
      'Plus grand complexe orbital habité en continu depuis novembre 2000, doté du bras robotique canadien Canadarm2 et du laboratoire européen Columbus.',
    achievements: [
      'Plus de 275 astronautes accueillis de plus de 20 pays.',
      'Reboostée régulièrement pour compenser le freinage atmosphérique en LEO.',
      'Désorbitation contrôlée prévue vers le Point Némo vers 2030-2031.',
    ],
    currentLocation: 'En orbite terrestre basse (LEO), 16 orbites par jour.',
    recordHighlight: 'Objet artificiel le plus massif et vaste jamais assemblé en orbite (~420 tonnes).',
  },
  {
    id: 'jwst',
    name: 'Télescope Spatial James Webb (JWST)',
    cosparId: '2021-130A',
    agency: 'NASA / ESA / ASC (CSA)',
    country: 'USA / Europe / Canada',
    launchYear: 2021,
    launcher: 'Ariane 5 ECA',
    status: 'active',
    category: 'science',
    orbitRegime: 'L1 / L2',
    altitudeKm: '1 500 000 km (Point L2)',
    altitudeNumericKm: 1500000,
    speedKmH: 3670,
    massKg: 6161,
    inclinationDeg: 'Orbite de Halo L2',
    summary:
      'Observatoire infrarouge doté d’un miroir segmenté en béryllium doré de 6,5 m et d’un pare-soleil à 5 couches maintenant ses capteurs à -233 °C.',
    achievements: [
      'Spectroscopie atmosphérique d’exoplanètes et observation des premières galaxies.',
      'Lancement Ariane 5 si précis qu’il économise assez d’ergols pour ~20 ans de service.',
    ],
    currentLocation: 'Orbite de halo autour du point de Lagrange Terre-Soleil L2.',
    recordHighlight: 'Plus grand miroir télescopique jamais déployé dans l’espace (6,5 m).',
  },
  {
    id: 'hubble',
    name: 'Télescope Spatial Hubble (HST)',
    cosparId: '1990-037B',
    agency: 'NASA / ESA',
    country: 'USA / Europe',
    launchYear: 1990,
    launcher: 'Navette Discovery (STS-31)',
    status: 'active',
    category: 'science',
    orbitRegime: 'LEO',
    altitudeKm: '528 – 540 km',
    altitudeNumericKm: 535,
    speedKmH: 27300,
    massKg: 11110,
    inclinationDeg: '28,5°',
    summary:
      'Télescope optique et ultraviolet emblématique entretenu lors de 5 missions de navette, ayant livré plus de 1,6 million d’observations scientifiques.',
    achievements: [
      'Mesure précise de l’âge de l’Univers (~13,8 milliards d’années).',
      'Toujours opérationnel après plus de 36 ans en orbite terrestre basse.',
    ],
    currentLocation: 'En orbite terrestre basse (LEO), période 95 minutes.',
  },
  {
    id: 'voyager-1',
    name: 'Sonde Voyager 1',
    cosparId: '1977-084A',
    agency: 'NASA / JPL',
    country: 'États-Unis',
    launchYear: 1977,
    launcher: 'Titan IIIE / Centaur',
    status: 'active',
    category: 'science',
    orbitRegime: 'Espace Lointain',
    altitudeKm: '24,6 milliards km (> 165 UA)',
    altitudeNumericKm: 24600000000,
    speedKmH: 61200,
    massKg: 721,
    inclinationDeg: 'Trajectoire hyperbolique (+35°)',
    summary:
      'Objet fabriqué par l’humanité le plus éloigné de la Terre, opérant désormais dans le milieu interstellaire au-delà de l’héliopause.',
    achievements: [
      'A photographié le célèbre « Un point bleu pâle » en 1990.',
      'Communique encore avec le Deep Space Network à plus de 22 heures-lumière.',
    ],
    currentLocation: 'Milieu interstellaire (constellation d’Ophiuchus).',
    recordHighlight: 'Objet humain le plus lointain et l’un des plus anciens systèmes actifs (49+ ans).',
  },
  {
    id: 'voyager-2',
    name: 'Sonde Voyager 2',
    cosparId: '1977-076A',
    agency: 'NASA / JPL',
    country: 'États-Unis',
    launchYear: 1977,
    launcher: 'Titan IIIE / Centaur',
    status: 'active',
    category: 'science',
    orbitRegime: 'Espace Lointain',
    altitudeKm: '20,5 milliards km (~137 UA)',
    altitudeNumericKm: 20500000000,
    speedKmH: 55340,
    massKg: 721,
    inclinationDeg: 'Trajectoire hyperbolique (-48°)',
    summary:
      'Seule sonde spatiale à avoir effectué le « Grand Tour » en survolant Jupiter, Saturne, Uranus et Neptune grâce à un alignement survenant tous les 176 ans.',
    achievements: [
      'Seule exploration rapprochée d’Uranus (1986) et Neptune (1989).',
      'Active dans l’espace interstellaire depuis novembre 2018.',
    ],
    currentLocation: 'Milieu interstellaire sud (constellation du Paon).',
  },
  {
    id: 'parker-solar',
    name: 'Parker Solar Probe',
    cosparId: '2018-065A',
    agency: 'NASA / Johns Hopkins APL',
    country: 'États-Unis',
    launchYear: 2018,
    launcher: 'Delta IV Heavy',
    status: 'active',
    category: 'science',
    orbitRegime: 'Espace Lointain',
    altitudeKm: '6,1 millions km du Soleil (périhélie)',
    altitudeNumericKm: 143000000,
    speedKmH: 692000,
    massKg: 685,
    inclinationDeg: 'Orbite héliocentrique rase',
    summary:
      'Sonde solaire protégée par un bouclier carbone-carbone de 11,4 cm plongeant directement dans la couronne solaire pour percer l’origine du vent solaire.',
    achievements: [
      'A atteint 692 000 km/h (192 km/s), soit Paris–New York en moins de 31 secondes.',
      'Premier engin à « toucher » l’atmosphère magnétique du Soleil.',
    ],
    currentLocation: 'Orbite héliocentrique très elliptique à travers la couronne solaire.',
    recordHighlight: 'Objet le plus rapide jamais fabriqué par l’humanité (~692 000 km/h).',
  },
  {
    id: 'gaia',
    name: 'Observatoire Spatial Gaia',
    cosparId: '2013-074A',
    agency: 'ESA',
    country: 'Europe',
    launchYear: 2013,
    launcher: 'Soyouz ST-B',
    status: 'active',
    category: 'science',
    orbitRegime: 'L1 / L2',
    altitudeKm: '1 500 000 km (Point L2)',
    altitudeNumericKm: 1500000,
    speedKmH: 3650,
    massKg: 2029,
    inclinationDeg: 'Orbite de Lissajous L2',
    summary:
      'Cartographe astrométrique mesurant la position, la distance et le mouvement propre de près de deux milliards d’étoiles de la Voie lactée.',
    achievements: [
      'Catalogue 3D de 1,8 milliard d’étoiles avec une précision de quelques microsecondes d’arc.',
      'Découverte de plusieurs trous noirs stellaires proches (Gaia BH1, BH3).',
    ],
    currentLocation: 'Orbite autour du point L2 Soleil-Terre (fin des opérations prévue 2025-2026).',
    recordHighlight: 'Plus grand recensement stellaire en 3D jamais réalisé (~1,8 milliard d’étoiles).',
  },
  {
    id: 'euclid',
    name: 'Télescope Euclid',
    cosparId: '2023-092A',
    agency: 'ESA',
    country: 'Europe',
    launchYear: 2023,
    launcher: 'Falcon 9 Block 5',
    status: 'active',
    category: 'science',
    orbitRegime: 'L1 / L2',
    altitudeKm: '1 500 000 km (Point L2)',
    altitudeNumericKm: 1500000,
    speedKmH: 3660,
    massKg: 2160,
    inclinationDeg: 'Orbite de Halo L2',
    summary:
      'Cartographie 15 000 degrés carrés du ciel extragalactique sur 10 milliards d’années de temps cosmique pour étudier l’énergie noire et la matière noire.',
    achievements: [
      'Caméra VIS de 600 mégapixels révélant des centaines de milliers de galaxies par cliché.',
    ],
    currentLocation: 'Opérationnel au point de Lagrange L2.',
  },
  {
    id: 'rcm-radarsat',
    name: 'Constellation RADARSAT (RCM 1–3)',
    cosparId: '2019-033A',
    agency: 'ASC / CSA (Canada)',
    country: 'Canada',
    launchYear: 2019,
    launcher: 'Falcon 9',
    status: 'active',
    category: 'observation',
    orbitRegime: 'SSO',
    altitudeKm: '600 km',
    altitudeNumericKm: 600,
    speedKmH: 27200,
    massKg: 4290,
    inclinationDeg: '97,7°',
    summary:
      'Trio de satellites radar canadiens observant la banquise arctique, les littoraux, l’agriculture et les navires par tous les temps, jour et nuit.',
    achievements: [
      'Couverture radar quotidienne complète de l’ensemble du territoire canadien et des océans.',
      'Suivi AIS maritime mondial et gestion des urgences climatiques.',
    ],
    currentLocation: 'Orbite héliosynchrone polaire à 600 km d’altitude.',
  },
  {
    id: 'sentinel-2',
    name: 'Sentinel-2 (Programme Copernicus)',
    cosparId: '2015-028A',
    agency: 'ESA / Commission Européenne',
    country: 'Europe',
    launchYear: 2015,
    launcher: 'Vega / Vega-C',
    status: 'active',
    category: 'observation',
    orbitRegime: 'SSO',
    altitudeKm: '786 km',
    altitudeNumericKm: 786,
    speedKmH: 26850,
    massKg: 1140,
    inclinationDeg: '98,6°',
    summary:
      'Constellation d’imagerie optique multispectrale à 13 bandes utilisée pour la déforestation, l’agriculture, la fonte des glaciers et l’urbanisme.',
    achievements: [
      'Passage complet de toute la surface terrestre tous les 5 jours à 10 m de résolution.',
      'Données ouvertes gratuitement aux chercheurs et citoyens du monde entier.',
    ],
    currentLocation: 'Orbite héliosynchrone (2A, 2B, 2C actifs).',
  },
  {
    id: 'swot',
    name: 'Satellite SWOT (Surface Water & Ocean Topography)',
    cosparId: '2022-173A',
    agency: 'NASA / CNES / ASC / UKSA',
    country: 'USA / France / Canada',
    launchYear: 2022,
    launcher: 'Falcon 9',
    status: 'active',
    category: 'observation',
    orbitRegime: 'LEO',
    altitudeKm: '891 km',
    altitudeNumericKm: 891,
    speedKmH: 26640,
    massKg: 2000,
    inclinationDeg: '77,6°',
    summary:
      'Satellite d’altimétrie radar interférométrique franco-américain mesurant avec une précision centimétrique le niveau de 90 % des eaux douces et océans de la Terre.',
    achievements: [
      'Première cartographie globale à haute résolution des lacs, rivières et tourbillons océaniques.',
    ],
    currentLocation: 'En orbite terrestre à 891 km d’altitude.',
  },
  {
    id: 'goes-18',
    name: 'Satellite Météo GOES-18 (GOES-West)',
    cosparId: '2022-021A',
    agency: 'NOAA / NASA',
    country: 'États-Unis',
    launchYear: 2022,
    launcher: 'Atlas V 541',
    status: 'active',
    category: 'observation',
    orbitRegime: 'GEO',
    altitudeKm: '35 786 km',
    altitudeNumericKm: 35786,
    speedKmH: 11070,
    massKg: 5192,
    inclinationDeg: '0,04° (Géostationnaire)',
    summary:
      'Sentinelle météorologique géostationnaire surveillant en continu les ouragans du Pacifique, la foudre et les éruptions solaires.',
    achievements: [
      'Imagerie multi-bandes toutes les 30 secondes sur les tempêtes sévères et incendies.',
    ],
    currentLocation: 'Orbite géostationnaire à 137° Ouest au-dessus du Pacifique.',
  },
  {
    id: 'galileo-foc',
    name: 'Constellation Galileo (GNSS Européen)',
    cosparId: '2014-050A',
    agency: 'ESA / EUSPA',
    country: 'Union Européenne',
    launchYear: 2014,
    launcher: 'Soyouz / Ariane 5 / Falcon 9',
    status: 'active',
    category: 'navigation',
    orbitRegime: 'MEO',
    altitudeKm: '23 222 km',
    altitudeNumericKm: 23222,
    speedKmH: 13200,
    massKg: 733,
    inclinationDeg: '56°',
    summary:
      'Système civil européen de navigation par satellite offrant une précision métrique à décimétrique et un service de recherche et sauvetage mondial.',
    achievements: [
      'Service High Accuracy (HAS) gratuit à ~20 cm de précision.',
      'Horloges atomiques au rubidium et masers à hydrogène embarqués.',
    ],
    currentLocation: 'Orbite terrestre moyenne (MEO), 3 plans orbitaux à 23 222 km.',
  },
  {
    id: 'gps-iii',
    name: 'Constellation GPS Block III',
    cosparId: '2018-109A',
    agency: 'US Space Force / Lockheed Martin',
    country: 'États-Unis',
    launchYear: 2018,
    launcher: 'Falcon 9 / Delta IV',
    status: 'active',
    category: 'navigation',
    orbitRegime: 'MEO',
    altitudeKm: '20 200 km',
    altitudeNumericKm: 20200,
    speedKmH: 13940,
    massKg: 3880,
    inclinationDeg: '55°',
    summary:
      'Nouvelle génération du réseau Global Positioning System délivrant un signal trois fois plus précis et huit fois plus résistant au brouillage.',
    achievements: [
      'Synchronise les réseaux électriques, financiers et télécoms mondiaux à la nanoseconde près.',
    ],
    currentLocation: 'Orbite terrestre moyenne (MEO), 20 200 km (période 11h58).',
  },
  {
    id: 'starlink-constellation',
    name: 'Méga-Constellation Starlink',
    cosparId: '2019-029A',
    agency: 'SpaceX',
    country: 'États-Unis',
    launchYear: 2019,
    launcher: 'Falcon 9',
    status: 'active',
    category: 'telecom',
    orbitRegime: 'LEO',
    altitudeKm: '525 – 560 km',
    altitudeNumericKm: 550,
    speedKmH: 27360,
    massKg: 800,
    inclinationDeg: '43° – 97,6°',
    summary:
      'Plus vaste réseau de satellites de l’histoire fournissant un accès internet haut débit à faible latence sur les océans, zones polaires et régions isolées.',
    achievements: [
      'Liaisons inter-satellites par laser optique et désorbitation propulsive automatique en fin de vie.',
    ],
    currentLocation: 'Plusieurs couches orbitales en LEO (environ 7 000 satellites actifs).',
    recordHighlight: 'Plus grande constellation jamais déployée (~65 % de tous les satellites actifs).',
  },
  {
    id: 'tiangong',
    name: 'Station Spatiale Tiangong (CSS)',
    cosparId: '2021-035A',
    agency: 'CMSA / CNSA',
    country: 'Chine',
    launchYear: 2021,
    launcher: 'Longue Marche 5B',
    status: 'active',
    category: 'station',
    orbitRegime: 'LEO',
    altitudeKm: '390 – 400 km',
    altitudeNumericKm: 395,
    speedKmH: 27610,
    massKg: 100000,
    inclinationDeg: '41,5°',
    summary:
      'Station spatiale modulaire chinoise à trois modules (Tianhe, Wentian, Mengtian) hébergeant en permanence des équipages de trois taïkonautes.',
    achievements: [
      'Plus de 100 expériences scientifiques actives en biologie, physique des fluides et matériaux.',
    ],
    currentLocation: 'Orbite terrestre basse à 395 km d’altitude.',
  },
  {
    id: 'chandra',
    name: 'Observatoire à Rayons X Chandra',
    cosparId: '1999-040B',
    agency: 'NASA / SAO',
    country: 'États-Unis',
    launchYear: 1999,
    launcher: 'Navette Columbia (STS-93)',
    status: 'active',
    category: 'science',
    orbitRegime: 'HEO',
    altitudeKm: '16 000 × 133 000 km',
    altitudeNumericKm: 74500,
    speedKmH: 7200,
    massKg: 4790,
    inclinationDeg: 'Orbite très elliptique (64h)',
    summary:
      'Télescope à rayons X observant les trous noirs supermassifs, restes de supernovæ et gaz chauds des amas de galaxies depuis plus de 26 ans.',
    achievements: [
      'Miroirs d’iridium polis à l’échelle atomique permettant une résolution de 0,5 seconde d’arc.',
    ],
    currentLocation: 'Orbite haute elliptique (jusqu’à un tiers de la distance Terre-Lune).',
  },
  {
    id: 'landsat-9',
    name: 'Landsat 9',
    cosparId: '2021-088A',
    agency: 'NASA / USGS',
    country: 'États-Unis',
    launchYear: 2021,
    launcher: 'Atlas V 401',
    status: 'active',
    category: 'observation',
    orbitRegime: 'SSO',
    altitudeKm: '705 km',
    altitudeNumericKm: 705,
    speedKmH: 27000,
    massKg: 2711,
    inclinationDeg: '98,2°',
    summary:
      'Poursuit la plus longue archive continue d’observation de la surface terrestre commencée en 1972 (forêts, déserts, villes, calottes polaires).',
    achievements: [
      'Plus de 50 ans d’archives continues du programme Landsat sur l’évolution de la planète.',
    ],
    currentLocation: 'Orbite héliosynchrone à 705 km d’altitude.',
  },

  // ===================== DÉSACTIVÉS ENCORE EN ORBITE / CIMETIÈRE =====================
  {
    id: 'vanguard-1',
    name: 'Vanguard 1',
    cosparId: '1958-002B',
    agency: 'US Naval Research Laboratory',
    country: 'États-Unis',
    launchYear: 1958,
    decommissionedYear: 1964,
    endDateNote: 'Dernier signal radio reçu en mai 1964',
    launcher: 'Vanguard TV-4',
    status: 'deactivated-in-orbit',
    category: 'science',
    orbitRegime: 'HEO',
    altitudeKm: '653 × 3 838 km',
    altitudeNumericKm: 2245,
    speedKmH: 24500,
    massKg: 1.47,
    inclinationDeg: '34,2°',
    summary:
      'Quatrième satellite lancé dans l’histoire et premier à utiliser des cellules solaires photovoltaïques. Muet depuis 1964, sa sphère d’aluminium de 16 cm continue de tourner.',
    achievements: [
      'A démontré que la Terre est légèrement aplatie aux pôles (« en forme de poire »).',
      'Son orbite moyenne très haute lui assure une durée de vie estimée à ~240 ans.',
    ],
    currentLocation: 'Toujours en orbite elliptique terrestre (muet depuis 1964).',
    recordHighlight: 'Plus vieil objet artificiel encore présent dans l’espace (lancé le 17 mars 1958).',
  },
  {
    id: 'alouette-1',
    name: 'Alouette 1',
    cosparId: '1962-049A',
    agency: 'DRTE / Agence Spatiale Canadienne (ASC)',
    country: 'Canada',
    launchYear: 1962,
    decommissionedYear: 1972,
    endDateNote: 'Désactivé le 30 septembre 1972 après 10 ans de service',
    launcher: 'Thor-Agena B',
    status: 'deactivated-in-orbit',
    category: 'science',
    orbitRegime: 'LEO',
    altitudeKm: '995 × 1 025 km',
    altitudeNumericKm: 1010,
    speedKmH: 26450,
    massKg: 145,
    inclinationDeg: '80,5°',
    summary:
      'Premier satellite canadien — faisant du Canada le 3e pays de l’histoire à concevoir et exploiter son propre satellite après l’URSS et les États-Unis.',
    achievements: [
      'Prévu pour durer 1 an, a fonctionné pendant 10 années complètes à étudier l’ionosphère.',
      'Plus de 2 millions d’ionogrammes transmis aux stations terrestres.',
    ],
    currentLocation: 'Toujours en orbite polaire (~1 000 km), devrait y rester plusieurs siècles.',
    recordHighlight: 'Satellite pionnier canadien ayant dépassé de 10× sa durée de vie prévue.',
  },
  {
    id: 'telstar-1',
    name: 'Telstar 1',
    cosparId: '1962-029A',
    agency: 'AT&T Bell Labs / NASA',
    country: 'États-Unis',
    launchYear: 1962,
    decommissionedYear: 1963,
    endDateNote: 'Hors service en février 1963 (radiations des ceintures de Van Allen)',
    launcher: 'Thor-Delta',
    status: 'deactivated-in-orbit',
    category: 'telecom',
    orbitRegime: 'MEO',
    altitudeKm: '952 × 5 632 km',
    altitudeNumericKm: 3290,
    speedKmH: 22600,
    massKg: 77,
    inclinationDeg: '44,8°',
    summary:
      'Premier satellite actif de télécommunications transatlantiques ayant permis la toute première diffusion télévisée en direct entre l’Europe et l’Amérique du Nord.',
    achievements: [
      'Premiers appels téléphoniques, fac-similés et émissions TV en direct via l’espace (juillet 1962).',
      'Endommagé par les radiations artificielles de l’essai nucléaire Starfish Prime.',
    ],
    currentLocation: 'Toujours en orbite elliptique moyenne (MEO), hors service depuis 1963.',
  },
  {
    id: 'asterix-a1',
    name: 'Astérix (A-1)',
    cosparId: '1965-096A',
    agency: 'CNES / SEREB',
    country: 'France',
    launchYear: 1965,
    decommissionedYear: 1965,
    endDateNote: 'Batterie épuisée après 2 jours (antennes endommagées au largage)',
    launcher: 'Diamant-A (Hammaguir)',
    status: 'deactivated-in-orbit',
    category: 'science',
    orbitRegime: 'LEO',
    altitudeKm: '527 × 1 697 km',
    altitudeNumericKm: 1110,
    speedKmH: 26300,
    massKg: 42,
    inclinationDeg: '34,3°',
    summary:
      'Premier satellite français lancé par une fusée nationale (Diamant-A), faisant de la France la troisième puissance spatiale autonome par lanceur propre.',
    achievements: [
      'A validé avec succès la fusée Diamant et l’insertion orbitale autonome française.',
    ],
    currentLocation: 'Toujours en orbite terrestre elliptique (silencieux depuis novembre 1965).',
  },
  {
    id: 'envisat',
    name: 'Envisat (Environmental Satellite)',
    cosparId: '2002-009A',
    agency: 'ESA',
    country: 'Europe',
    launchYear: 2002,
    decommissionedYear: 2012,
    endDateNote: 'Perte brutale de contact le 8 avril 2012 après 10 ans de mission',
    launcher: 'Ariane 5 G',
    status: 'deactivated-in-orbit',
    category: 'observation',
    orbitRegime: 'SSO',
    altitudeKm: '765 km',
    altitudeNumericKm: 765,
    speedKmH: 26900,
    massKg: 8211,
    inclinationDeg: '98,5°',
    summary:
      'Plus gros satellite civil d’observation de la Terre jamais construit par l’ESA. Tombé en panne avant sa désorbitation prévue, il reste un géant inerte sous haute surveillance radar.',
    achievements: [
      '10 instruments climatiques surveillant la couche d’ozone, le niveau des mers et les glaces.',
      'Pourrait rester ~150 ans en orbite sans mission active de retrait de débris.',
    ],
    currentLocation: 'Toujours en orbite héliosynchrone à ~765 km (inerte, suivi par NORAD).',
    recordHighlight: 'Plus massif satellite civil d’observation désactivé encore en orbite (8,2 tonnes).',
  },
  {
    id: 'amsat-oscar-7',
    name: 'AMSAT-OSCAR 7 (AO-7)',
    cosparId: '1974-089B',
    agency: 'AMSAT / NASA',
    country: 'États-Unis / International',
    launchYear: 1974,
    decommissionedYear: 1981,
    endDateNote: 'En panne de batterie en 1981… puis réveillé au soleil en 2002 !',
    launcher: 'Delta 2310',
    status: 'deactivated-in-orbit',
    category: 'telecom',
    orbitRegime: 'SSO',
    altitudeKm: '1 440 km',
    altitudeNumericKm: 1440,
    speedKmH: 25680,
    massKg: 28.6,
    inclinationDeg: '101,7°',
    summary:
      'Célèbre « satellite zombie » radioamateur déclaré mort en 1981 suite au court-circuit de sa batterie, qui s’est remis à émettre 21 ans plus tard dès qu’il est éclairé par le Soleil.',
    achievements: [
      'Fonctionne encore par intermittence en mode solaire direct après plus de 50 ans en orbite !',
    ],
    currentLocation: 'Orbite polaire à 1 440 km (satellite semi-zombie historique).',
    recordHighlight: 'Plus long « réveil » orbital après 21 ans de silence complet.',
  },
  {
    id: 'spitzer',
    name: 'Télescope Spatial Spitzer',
    cosparId: '2003-038A',
    agency: 'NASA / JPL',
    country: 'États-Unis',
    launchYear: 2003,
    decommissionedYear: 2020,
    endDateNote: 'Désactivé officiellement le 30 janvier 2020',
    launcher: 'Delta II 7920H',
    status: 'deactivated-in-orbit',
    category: 'science',
    orbitRegime: 'Espace Lointain',
    altitudeKm: 'Orbite héliocentrique (dérive derrière la Terre)',
    altitudeNumericKm: 280000000,
    speedKmH: 106000,
    massKg: 865,
    inclinationDeg: 'Orbite solaire (~1 UA)',
    summary:
      'Grand observatoire infrarouge ayant révélé les sept planètes rocheuses de TRAPPIST-1 et cartographié les régions froides de formation stellaire.',
    achievements: [
      'A dépassé de plus de 11 ans sa mission cryogénique initiale de 2,5 ans (phase chaude).',
      'Mis en mode veille sécurisé en orbite solaire, s’éloignant lentement de la Terre.',
    ],
    currentLocation: 'Désactivé, toujours dans l’espace en orbite héliocentrique derrière la Terre.',
  },
  {
    id: 'kepler',
    name: 'Télescope Spatial Kepler',
    cosparId: '2009-011A',
    agency: 'NASA',
    country: 'États-Unis',
    launchYear: 2009,
    decommissionedYear: 2018,
    endDateNote: 'Épuisement complet des ergols en octobre 2018',
    launcher: 'Delta II 7925',
    status: 'deactivated-in-orbit',
    category: 'science',
    orbitRegime: 'Espace Lointain',
    altitudeKm: 'Orbite héliocentrique (~151 millions km du Soleil)',
    altitudeNumericKm: 151000000,
    speedKmH: 105000,
    massKg: 1052,
    inclinationDeg: 'Orbite solaire (~1 UA)',
    summary:
      'Chasseur d’exoplanètes pionnier ayant prouvé statistiquement qu’il existe plus de planètes que d’étoiles dans la Voie lactée.',
    achievements: [
      'A découvert plus de 2 700 exoplanètes confirmées par la méthode des transits.',
      'Désactivé proprement loin de la Terre afin de ne jamais perturber l’orbite terrestre.',
    ],
    currentLocation: 'Passivé, toujours en dérive sûre autour du Soleil.',
  },
  {
    id: 'goes-7',
    name: 'GOES-7 (Orbite Cimetière GEO)',
    cosparId: '1987-022A',
    agency: 'NOAA / NASA',
    country: 'États-Unis',
    launchYear: 1987,
    decommissionedYear: 2012,
    endDateNote: 'Relocalisé en orbite cimetière puis désactivé en avril 2012',
    launcher: 'Delta 3914',
    status: 'deactivated-in-orbit',
    category: 'observation',
    orbitRegime: 'GEO',
    altitudeKm: '36 100+ km (Cimetière +315 km)',
    altitudeNumericKm: 36100,
    speedKmH: 11020,
    massKg: 835,
    inclinationDeg: 'Orbite cimetière super-synchrone',
    summary:
      'Ancien satellite météo géostationnaire réaffecté en relai Pacifique avant d’être rehaussé de plus de 300 km au-dessus de la ceinture GEO pour protéger les satellites actifs.',
    achievements: [
      '25 ans de service (météo + télécommunications PEACESAT), exemple type de mise au cimetière GEO.',
    ],
    currentLocation: 'Orbite cimetière au-dessus de l’arc géostationnaire (~36 100 km).',
  },

  // ===================== DÉSACTIVÉS & DÉSORBITÉS (RENTRÉE ATMOSPHÉRIQUE) =====================
  {
    id: 'spoutnik-1',
    name: 'Spoutnik 1 (PS-1)',
    cosparId: '1957-001B',
    agency: 'Programme Spatial Soviétique (OKB-1)',
    country: 'URSS',
    launchYear: 1957,
    decommissionedYear: 1958,
    endDateNote: 'Rentrée atmosphérique et désintégration le 4 janvier 1958',
    launcher: 'Fusée R-7 Semiorka',
    status: 'deactivated-deorbited',
    category: 'science',
    orbitRegime: 'LEO',
    altitudeKm: '215 × 939 km (à l’origine)',
    altitudeNumericKm: 577,
    speedKmH: 29000,
    massKg: 83.6,
    inclinationDeg: '65,1°',
    summary:
      'Tout premier satellite artificiel de l’humanité, lancé le 4 octobre 1957. Sa sphère polie munie de 4 antennes a inauguré l’ère spatiale par ses célèbres « bip-bip » radio.',
    achievements: [
      'A effectué 1 440 orbites en 92 jours avant de se consumer dans l’atmosphère.',
      'A permis la première mesure directe de la densité de la haute atmosphère.',
    ],
    currentLocation: 'Désorbité — détruit lors de sa rentrée atmosphérique en janvier 1958.',
    recordHighlight: 'Tout premier objet artificiel placé en orbite terrestre (4 octobre 1957).',
  },
  {
    id: 'explorer-1',
    name: 'Explorer 1',
    cosparId: '1958-001A',
    agency: 'US Army / JPL',
    country: 'États-Unis',
    launchYear: 1958,
    decommissionedYear: 1970,
    endDateNote: 'Émetteur épuisé mai 1958 · Rentrée atmosphérique le 31 mars 1970',
    launcher: 'Juno I',
    status: 'deactivated-deorbited',
    category: 'science',
    orbitRegime: 'LEO',
    altitudeKm: '358 × 2 550 km',
    altitudeNumericKm: 1450,
    speedKmH: 28000,
    massKg: 13.97,
    inclinationDeg: '33,2°',
    summary:
      'Premier satellite américain lancé le 1er février 1958. Son compteur Geiger embarqué par James Van Allen a réalisé la première grande découverte spatiale.',
    achievements: [
      'Découverte des ceintures de radiations magnétiques terrestres (ceintures de Van Allen).',
    ],
    currentLocation: 'Désorbité au-dessus de l’océan Pacifique après 12 ans en orbite.',
  },
  {
    id: 'mir',
    name: 'Station Spatiale Mir',
    cosparId: '1986-017A',
    agency: 'URSS / Roscosmos',
    country: 'Russie / URSS',
    launchYear: 1986,
    decommissionedYear: 2001,
    endDateNote: 'Rentrée contrôlée le 23 mars 2001 au Point Némo',
    launcher: 'Proton-K',
    status: 'deactivated-deorbited',
    category: 'station',
    orbitRegime: 'LEO',
    altitudeKm: '385 km (opérationnelle)',
    altitudeNumericKm: 385,
    speedKmH: 27700,
    massKg: 129700,
    inclinationDeg: '51,6°',
    summary:
      'Première station spatiale assemblée de manière modulaire en orbite. A servi de laboratoire humain pendant 15 ans et validé les vols spatiaux de très longue durée.',
    achievements: [
      'Valeri Poliakov y établit le record d’un seul séjour humain dans l’espace (437 jours).',
      'Première grande rentrée atmosphérique guidée vers le cimetière marin du Point Némo.',
    ],
    currentLocation: 'Désorbitée de façon contrôlée au fond du Pacifique Sud (Point Némo, 2001).',
  },
  {
    id: 'cgro',
    name: 'Compton Gamma Ray Observatory (CGRO)',
    cosparId: '1991-027B',
    agency: 'NASA',
    country: 'États-Unis',
    launchYear: 1991,
    decommissionedYear: 2000,
    endDateNote: 'Désorbitation contrôlée le 4 juin 2000 suite à la perte d’un gyroscope',
    launcher: 'Navette Atlantis (STS-37)',
    status: 'deactivated-deorbited',
    category: 'science',
    orbitRegime: 'LEO',
    altitudeKm: '450 km',
    altitudeNumericKm: 450,
    speedKmH: 27480,
    massKg: 16300,
    inclinationDeg: '28,5°',
    summary:
      'Deuxième des « Grands Observatoires » de la NASA. Après 9 ans d’observations des sursauts gamma, il fut volontairement désorbité par mesure de précaution.',
    achievements: [
      'A cartographié des milliers de sursauts gamma révélant leur origine extragalactique.',
    ],
    currentLocation: 'Désorbité dans l’océan Pacifique en juin 2000.',
  },
  {
    id: 'ers-2',
    name: 'Satellite Européen ERS-2',
    cosparId: '1995-021A',
    agency: 'ESA',
    country: 'Europe',
    launchYear: 1995,
    decommissionedYear: 2024,
    endDateNote: 'Retiré en 2011 · Rentrée naturelle dans le Pacifique le 21 février 2024',
    launcher: 'Ariane 40',
    status: 'deactivated-deorbited',
    category: 'observation',
    orbitRegime: 'SSO',
    altitudeKm: '785 km (abaissé à 573 km en 2011)',
    altitudeNumericKm: 573,
    speedKmH: 27100,
    massKg: 2516,
    inclinationDeg: '98,5°',
    summary:
      'Pionnier européen de la télédétection radar ayant abaissé son orbite en fin de mission pour garantir une désorbitation naturelle en moins de 15 ans.',
    achievements: [
      '16 ans d’observation climatique des océans, forêts et calottes polaires.',
      'Désorbité complètement en février 2024 au-dessus du Pacifique Nord.',
    ],
    currentLocation: 'Désorbité le 21 février 2024.',
  },
  {
    id: 'aeolus',
    name: 'Satellite Météo Vent Aeolus',
    cosparId: '2018-066A',
    agency: 'ESA',
    country: 'Europe',
    launchYear: 2018,
    decommissionedYear: 2023,
    endDateNote: 'Première rentrée atmosphérique assistée au monde le 28 juillet 2023',
    launcher: 'Vega',
    status: 'deactivated-deorbited',
    category: 'observation',
    orbitRegime: 'SSO',
    altitudeKm: '320 km',
    altitudeNumericKm: 320,
    speedKmH: 27800,
    massKg: 1360,
    inclinationDeg: '96,7°',
    summary:
      'Premier satellite muni d’un lidar laser ultraviolet mesurant les profils de vents planétaires du sol jusqu’à la stratosphère.',
    achievements: [
      'Bien que conçu avant les normes actuelles, l’ESA a utilisé ses dernières gouttes de carburant pour guider sa chute au-dessus de l’Antarctique.',
    ],
    currentLocation: 'Désorbité volontairement en juillet 2023 (Atlantique / Antarctique).',
    recordHighlight: '1re rentrée atmosphérique assistée de l’histoire pour un satellite passif.',
  },
  {
    id: 'tiangong-1',
    name: 'Laboratoire Spatial Tiangong-1',
    cosparId: '2011-053A',
    agency: 'CMSA / CNSA',
    country: 'Chine',
    launchYear: 2011,
    decommissionedYear: 2018,
    endDateNote: 'Fin télémétrie 2016 · Rentrée naturelle le 2 avril 2018',
    launcher: 'Longue Marche 2F',
    status: 'deactivated-deorbited',
    category: 'station',
    orbitRegime: 'LEO',
    altitudeKm: '350 km',
    altitudeNumericKm: 350,
    speedKmH: 27720,
    massKg: 8506,
    inclinationDeg: '42,8°',
    summary:
      'Premier prototype de station spatiale chinoise ayant validé les rendez-vous orbitaux automatiques et accueilli les missions habitées Shenzhou 9 et 10.',
    achievements: [
      'Première femme taïkonaute (Liu Yang) accueillie à bord en 2012.',
    ],
    currentLocation: 'Désintégrée au-dessus du Pacifique Sud en avril 2018.',
  },
  {
    id: 'rosetta-philae',
    name: 'Sonde Rosetta & Atterrisseur Philae',
    cosparId: '2004-006A',
    agency: 'ESA',
    country: 'Europe',
    launchYear: 2004,
    decommissionedYear: 2016,
    endDateNote: 'Posée volontairement sur la comète 67P le 30 septembre 2016',
    launcher: 'Ariane 5 G+',
    status: 'deactivated-deorbited',
    category: 'science',
    orbitRegime: 'Espace Lointain',
    altitudeKm: 'Comète 67P/Tchourioumov-Guérassimenko',
    altitudeNumericKm: 520000000,
    speedKmH: 54000,
    massKg: 2900,
    inclinationDeg: 'Orbite cométaire',
    summary:
      'Première mission à escorter une comète sur son orbite solaire et à y poser un atterrisseur robotique (Philae). Achevée par un impact doux contrôlé sur la comète.',
    achievements: [
      'Détection de glycine (acide aminé) et de phosphore sur la comète 67P.',
    ],
    currentLocation: 'Reposant sur la surface glacée de la comète 67P depuis 2016.',
  },
];

export const SATELLITE_LIFECYCLE_STAGES: SatelliteLifecycleStage[] = [
  {
    step: '01',
    phaseCode: 'A / C-D',
    title: 'Conception, Salle Blanche & Tests Environnementaux',
    durationTypical: '2 à 6 ans au sol',
    summary:
      'Assemblage des panneaux solaires, calculateurs durcis aux radiations et charges utiles optiques/radar en salle blanche ISO-5, suivi d’essais extrêmes avant le vol.',
    engineeringTasks: [
      'Tests sur pot vibrant simulant les 6 à 12 G acoustiques du décollage.',
      'Chambres à vide thermique cyclant de -170 °C à +120 °C durant plusieurs semaines.',
      'Tests de compatibilité électromagnétique (CEM) pour éviter tout brouillage interne.',
    ],
    keyMetrics: [
      { label: 'Propreté salle blanche', value: 'ISO 5 (< 3 520 part./m³)' },
      { label: 'Chocs thermiques', value: '-170 °C à +120 °C' },
    ],
  },
  {
    step: '02',
    phaseCode: 'LANCEMENT',
    title: 'Intégration sous Coiffe & Mise en Orbite',
    durationTypical: '8 min à 4 heures',
    summary:
      'Le satellite est arrimé sur l’adaptateur de charge utile de la fusée. L’étage supérieur effectue un ou plusieurs allumages pour atteindre l’apogée et larguer l’engin.',
    engineeringTasks: [
      'Largage de la coiffe vers 110 km d’altitude dès la sortie de l’atmosphère dense.',
      'Séparation pyrotechnique à faible vitesse (quelques cm/s) via ressorts calibrés.',
      'Contrôle d’attitude initial pour stopper la rotation résiduelle (detumbling).',
    ],
    keyMetrics: [
      { label: 'Vitesse LEO requise', value: '7,8 km/s (~28 000 km/h)' },
      { label: 'Accélération pic', value: '4 à 6 G axiaux' },
    ],
  },
  {
    step: '03',
    phaseCode: 'LEOP',
    title: 'Déploiement & Recette en Orbite (LEOP)',
    durationTypical: '48 heures à 3 mois',
    summary:
      'Phase critique de premiers pas orbitaux : déploiement des panneaux solaires et antennes, mise sous tension des roues à réaction et calibration des instruments.',
    engineeringTasks: [
      'Acquisition du premier signal (Beacon) et pointage solaire d’urgence.',
      'Tir d’apogée (cas GEO ou L2) pour circulariser ou rejoindre l’orbite finale.',
      'Étalonnage optique/radiométrique au-dessus de cibles terrestres ou stellaires connues.',
    ],
    keyMetrics: [
      { label: 'Panneaux solaires', value: 'Déployés en < 15 min' },
      { label: 'Précision de pointage', value: '< 0,01° (roue à réaction)' },
    ],
  },
  {
    step: '04',
    phaseCode: 'NOMINAL',
    title: 'Opérations Nominales & Maintien d’Orbite',
    durationTypical: '3 à 20+ ans',
    summary:
      'Le satellite collecte ses mesures scientifiques ou relaie des télécommunications 24h/24 tout en effectuant de légères manœuvres périodiques de maintien à poste.',
    engineeringTasks: [
      'Corrections Δv régulières contre le freinage atmosphérique (LEO) ou dérive lunaire/solaire (GEO).',
      'Manœuvres d’évitement de collision lorsque NORAD alerte d’un rapprochement (< 1 km).',
      'Gestion des saisons d’éclipses sur batteries lithium-ion lors des passages dans l’ombre.',
    ],
    keyMetrics: [
      { label: 'Cycles batterie LEO', value: '~5 800 cycles / an' },
      { label: 'Budget Δv maintien', value: '20 à 55 m/s / an' },
    ],
  },
  {
    step: '05',
    phaseCode: 'PASSIVATION',
    title: 'Fin de Vie & Passivation Énergétique',
    durationTypical: '1 à 4 semaines',
    summary:
      'Avant de couper définitivement la télémétrie, les opérateurs doivent rendre le satellite chimiquement et électriquement inerte afin qu’il n’explose jamais en orbite.',
    engineeringTasks: [
      'Vidange complète des ergols résiduels et gaz sous pression (hydrazine, hélium).',
      'Déconnexion permanente des batteries et arrêt des panneaux solaires ou décharge.',
      'Arrêt des roues à réaction pour éviter toute fragmentation mécanique ultérieure.',
    ],
    keyMetrics: [
      { label: 'Réserve carburant finale', value: '≈ 0 bar résiduel' },
      { label: 'Objectif clé', value: 'Zéro explosion orbitale' },
    ],
  },
  {
    step: '06',
    phaseCode: 'ÉLIMINATION',
    title: 'Désorbitation Atmosphérique ou Orbite Cimetière',
    durationTypical: 'Quelques heures à < 5 ans (LEO)',
    summary:
      'Deux stratégies selon l’altitude : descendre dans l’atmosphère (règle stricte des 5 ans FCC / 25 ans internationale) ou remonter vers une orbite cimetière sûre.',
    engineeringTasks: [
      'LEO (< 2 000 km) : Freinage rétrograde pour forcer la rentrée vers 75–80 km ou chute contrôlée au Point Némo.',
      'GEO (35 786 km) : Dernier allumage prograde élevant l’orbite de +235 à +300 km en zone cimetière.',
      'Design for Demise : Utilisation de matériaux à bas point de fusion pour vaporisation complète.',
    ],
    keyMetrics: [
      { label: 'Température rentrée', value: '> 1 650 °C (plasma)' },
      { label: 'Surélévation GEO', value: '+235 à +300 km' },
    ],
  },
];

export const ORBIT_DISPOSAL_PRESETS: OrbitDisposalPreset[] = [
  {
    id: 'leo-400',
    label: 'Orbite Basse ISS (400 km)',
    regime: 'LEO',
    altitudeKm: 400,
    naturalDecay: '1 à 2 ans (selon l’activité solaire)',
    endOfLifeProtocol: 'Freinage rétrograde modéré · Rentrée rapide dans la thermosphère',
    deltaVRequiredMs: 92,
    thermalFate: 'Désintégration majeure vers 78 km ; gros blocs guidés vers le Point Némo.',
  },
  {
    id: 'sso-780',
    label: 'Orbite Polaire Observation (780 km)',
    regime: 'SSO',
    altitudeKm: 780,
    naturalDecay: '80 à 150 ans sans manœuvre active !',
    endOfLifeProtocol: 'Désorbitation propulsive obligatoire (abaissement du périgée à ~350 km)',
    deltaVRequiredMs: 120,
    thermalFate: 'Conformité à la règle des 5–25 ans ; vaporisation des panneaux et structure aluminium.',
  },
  {
    id: 'meo-20200',
    label: 'Orbite Moyenne Navigation (20 200 km)',
    regime: 'MEO',
    altitudeKm: 20200,
    naturalDecay: '> 100 000 ans (quasi éternelle)',
    endOfLifeProtocol: 'Transfert vers une orbite cimetière stable entre les couches GNSS (~+500 km)',
    deltaVRequiredMs: 42,
    thermalFate: 'Reste intact en orbite cimetière à l’écart des satellites actifs.',
  },
  {
    id: 'geo-35786',
    label: 'Orbite Géostationnaire (35 786 km)',
    regime: 'GEO',
    altitudeKm: 35786,
    naturalDecay: 'Millions d’années',
    endOfLifeProtocol: 'Transfert vers l’Orbite Cimetière (+300 km au-dessus de l’arc GEO) + passivation',
    deltaVRequiredMs: 11,
    thermalFate: 'Ne rentre jamais sur Terre ; stationné en sécurité hors de l’anneau géostationnaire.',
  },
];

export const SATELLITE_RECORDS: SatelliteRecordItem[] = [
  {
    id: 'rec-oldest',
    recordTitle: 'Plus ancien satellite toujours dans l’espace',
    winnerName: 'Vanguard 1',
    agency: 'NRL / États-Unis',
    metricValue: '1958',
    metricUnit: '68+ ans en orbite',
    yearEstablished: '17 mars 1958',
    explanation:
      'Contrairement à Spoutnik 1–3 et Explorer 1 désintégrés dans l’atmosphère il y a des décennies, Vanguard 1 orbite toujours entre 653 et 3 838 km d’altitude.',
    comparisonNote: 'Muet depuis 1964, il restera en orbite jusqu’au XXIIIe siècle environ.',
    categoryTag: 'Longévité Orbitale',
  },
  {
    id: 'rec-farthest',
    recordTitle: 'Objet humain le plus éloigné',
    winnerName: 'Voyager 1',
    agency: 'NASA / JPL',
    metricValue: '24,6 Md',
    metricUnit: 'km (> 165 UA)',
    yearEstablished: 'Lancé en 1977',
    explanation:
      'Voyager 1 file dans l’espace interstellaire à 17 km/s. Un ordre radio met près de 23 heures à l’atteindre à la vitesse de la lumière.',
    comparisonNote: 'Deux fois plus loin de nous que Pluton et toujours en communication active.',
    categoryTag: 'Distance Record',
  },
  {
    id: 'rec-fastest',
    recordTitle: 'Engin spatial le plus rapide jamais construit',
    winnerName: 'Parker Solar Probe',
    agency: 'NASA / APL',
    metricValue: '692 000',
    metricUnit: 'km/h (192 km/s)',
    yearEstablished: 'Décembre 2024',
    explanation:
      'Accélérée par sept assistances gravitationnelles de Vénus et la gravité solaire, la sonde frôle le Soleil à 0,064 % de la vitesse de la lumière.',
    comparisonNote: 'Soit ~25× la vitesse de l’ISS et ~500× celle d’un avion de ligne.',
    categoryTag: 'Vitesse Absolue',
  },
  {
    id: 'rec-heaviest',
    recordTitle: 'Objet orbital le plus massif',
    winnerName: 'Station Spatiale Internationale (ISS)',
    agency: 'Partenariat International',
    metricValue: '420',
    metricUnit: 'tonnes en LEO',
    yearEstablished: '1998 – Présent',
    explanation:
      'Assemblage de plus de 40 lancements totalisant 109 mètres d’envergure — l’équivalent d’un terrain de football en orbite.',
    comparisonNote: 'Côté satellites non habités d’observation, Envisat détient la masse record (8 211 kg).',
    categoryTag: 'Masse & Envergure',
  },
  {
    id: 'rec-smallest',
    recordTitle: 'Plus petit satellite fonctionnel envoyé en orbite',
    winnerName: 'KickSat Sprite ChipSat',
    agency: 'Université Cornell / NASA',
    metricValue: '4',
    metricUnit: 'grammes (3,5 × 3,5 cm)',
    yearEstablished: '2019',
    explanation:
      'Carte électronique complète avec cellules solaires, microcontrôleur et émetteur radio pesant moins d’une pièce de monnaie.',
    comparisonNote: 'Plus d’un million de fois plus léger que le télescope Hubble (11,1 t).',
    categoryTag: 'Miniaturisation',
  },
  {
    id: 'rec-constellation',
    recordTitle: 'Plus grande constellation active de l’histoire',
    winnerName: 'Starlink',
    agency: 'SpaceX',
    metricValue: '6 980+',
    metricUnit: 'satellites actifs',
    yearEstablished: '2019 – Présent',
    explanation:
      'Représente environ deux tiers de l’ensemble des satellites actifs aujourd’hui en orbite terrestre basse.',
    comparisonNote: 'Lancements par grappes de 20+ unités réutilisant des boosters Falcon 9.',
    categoryTag: 'Flotte Orbitale',
  },
  {
    id: 'rec-astrometry',
    recordTitle: 'Plus grande carte galactique 3D réalisée depuis l’orbite',
    winnerName: 'Observatoire Gaia',
    agency: 'ESA',
    metricValue: '1,8 Md',
    metricUnit: 'étoiles mesurées',
    yearEstablished: '2013 – Présent',
    explanation:
      'Capable de mesurer l’angle correspondant à une pièce d’un euro vue sur la Lune depuis la Terre (~24 microsecondes d’arc).',
    comparisonNote: 'Révolutionne l’étude de la dynamique et du passé de la Voie lactée.',
    categoryTag: 'Précision Scientifique',
  },
  {
    id: 'rec-reentry',
    recordTitle: 'Première rentrée atmosphérique assistée pour un satellite non conçu pour',
    winnerName: 'Mission Aeolus',
    agency: 'ESA',
    metricValue: '2023',
    metricUnit: 'manœuvre pionnière',
    yearEstablished: '28 juillet 2023',
    explanation:
      'Les ingénieurs de l’ESOC ont reprogrammé l’ordinateur de bord pour guider activement la chute du satellite météo au-dessus de zones inhabitées.',
    comparisonNote: 'Nouveau standard mondial d’ingénierie responsable des débris spatiaux.',
    categoryTag: 'Éco-Ingénierie Orbitale',
  },
];
