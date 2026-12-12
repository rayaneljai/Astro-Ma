/**
 * Night Sky Guide & Astronomical Constellations Ephemeris Data
 * Provides real-time celestial coordinate conversions (RA/Dec to Alt/Az),
 * star catalogs, constellation line geometry, and observing ephemerides.
 */

export interface StarPoint {
  name?: string;
  raHours: number; // Right Ascension in hours (0 - 24)
  decDeg: number;  // Declination in degrees (-90 to +90)
  magnitude: number; // Apparent magnitude (lower is brighter)
  spectralType?: 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M'; // Star color
}

export interface MessierObject {
  id: string; // e.g. "M42"
  name: string; // e.g. "Grande Nébuleuse d'Orion"
  type: 'Nébuleuse diffuse' | 'Galaxie spirale' | 'Amas ouvert' | 'Amas globulaire' | 'Nébuleuse planétaire';
  magnitude: number;
  distanceLightYears: string;
  description: string;
}

export interface ConstellationData {
  id: string;
  name: string; // French name
  latinName: string;
  abbreviation: string;
  englishName: string;
  raHoursCenter: number; // Center RA
  decDegCenter: number;  // Center Dec
  season: 'Hiver' | 'Printemps' | 'Été' | 'Automne' | 'Circumpolaire';
  difficulty: 'Facile (Œil nu)' | 'Moyenne (Ciel sombre)' | 'Avancée';
  brightestStar: {
    name: string;
    bayer: string;
    magnitude: number;
    distanceLightYears: number;
    spectralType: string;
    description: string;
  };
  summary: string;
  mythology: string;
  howToFind: string;
  messierObjects: MessierObject[];
  stars: StarPoint[];
  stickFigure: Array<[number, number]>; // Indices of stars to connect
  circumpolarNorthern: boolean; // Never sets for mid-northern latitudes (~45°N)
}

export interface ObservingLocation {
  id: string;
  name: string;
  country: string;
  latitude: number; // Degrees
  longitude: number; // Degrees (East positive)
  elevationM: number;
}

export const POPULAR_LOCATIONS: ObservingLocation[] = [
  { id: 'paris', name: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, elevationM: 35 },
  { id: 'montreal', name: 'Montréal', country: 'Canada (Québec)', latitude: 45.5017, longitude: -73.5673, elevationM: 70 },
  { id: 'quebec', name: 'Québec', country: 'Canada', latitude: 46.8139, longitude: -71.2080, elevationM: 98 },
  { id: 'toulouse', name: 'Toulouse (Cité de l\'Espace)', country: 'France', latitude: 43.6047, longitude: 1.4442, elevationM: 150 },
  { id: 'bruxelles', name: 'Bruxelles', country: 'Belgique', latitude: 50.8503, longitude: 4.3517, elevationM: 13 },
  { id: 'geneve', name: 'Genève', country: 'Suisse', latitude: 46.2044, longitude: 6.1432, elevationM: 375 },
  { id: 'pic_du_midi', name: 'Observatoire du Pic du Midi', country: 'France (Pyrénées)', latitude: 42.9367, longitude: 0.1417, elevationM: 2877 },
  { id: 'mont_megantic', name: 'Observatoire du Mont-Mégantic', country: 'Canada (Québec)', latitude: 45.4556, longitude: -71.1528, elevationM: 1111 },
  { id: 'marseille', name: 'Marseille', country: 'France', latitude: 43.2965, longitude: 5.3698, elevationM: 20 },
  { id: 'reunion', name: 'La Réunion (Hémisphère Sud)', country: 'France (Océan Indien)', latitude: -21.1151, longitude: 55.5364, elevationM: 500 }
];

export const CONSTELLATIONS_CATALOG: ConstellationData[] = [
  {
    id: 'ursa_major',
    name: 'La Grande Ourse',
    latinName: 'Ursa Major',
    abbreviation: 'UMa',
    englishName: 'Great Bear',
    raHoursCenter: 11.3,
    decDegCenter: 55.6,
    season: 'Circumpolaire',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: true,
    brightestStar: {
      name: 'Alioth',
      bayer: 'Epsilon Ursae Majoris',
      magnitude: 1.77,
      distanceLightYears: 81,
      spectralType: 'A1p (Étoile blanche particulière)',
      description: 'L\'étoile la plus brillante de la casserole, située au début de la queue de l\'Ourse.'
    },
    summary: 'La constellation la plus célèbre de l\'hémisphère Nord, reconnaissable à ses 7 étoiles formant la "Grande Casserole" ou le "Grand Chariot".',
    mythology: 'Dans la mythologie grecque, Callisto, nymphe d\'une grande beauté, fut transformée en ourse par Héra jalouse. Zeus la plaça au firmament avec son fils Arcas (la Petite Ourse).',
    howToFind: 'Repérable sans instrument même en ville. Reliez les deux étoiles du bord extérieur de la casserole (Merak et Dubhé) et prolongez de 5 fois leur distance vers le haut pour trouver l\'Étoile Polaire.',
    messierObjects: [
      { id: 'M81', name: 'Galaxie de Bode', type: 'Galaxie spirale', magnitude: 6.9, distanceLightYears: '11,8 millions d\'al', description: 'Splendide galaxie spirale grand angle visible aux jumelles.' },
      { id: 'M82', name: 'Galaxie du Cigare', type: 'Galaxie spirale', magnitude: 8.4, distanceLightYears: '12 millions d\'al', description: 'Galaxie à sursaut de formation stellaire vue par la tranche.' }
    ],
    stars: [
      { name: 'Dubhé', raHours: 11.06, decDeg: 61.75, magnitude: 1.79, spectralType: 'K' }, // 0
      { name: 'Merak', raHours: 11.03, decDeg: 56.38, magnitude: 2.37, spectralType: 'A' }, // 1
      { name: 'Phecda', raHours: 11.90, decDeg: 53.69, magnitude: 2.44, spectralType: 'A' }, // 2
      { name: 'Megrez', raHours: 12.25, decDeg: 57.03, magnitude: 3.31, spectralType: 'A' }, // 3
      { name: 'Alioth', raHours: 12.90, decDeg: 55.96, magnitude: 1.77, spectralType: 'A' }, // 4
      { name: 'Mizar', raHours: 13.40, decDeg: 54.92, magnitude: 2.23, spectralType: 'A' },  // 5 (avec Alcor)
      { name: 'Alkaid', raHours: 13.79, decDeg: 49.31, magnitude: 1.86, spectralType: 'B' }  // 6
    ],
    stickFigure: [
      [0, 1], [1, 2], [2, 3], [3, 0], // Casserole
      [3, 4], [4, 5], [5, 6]          // Manche
    ]
  },
  {
    id: 'ursa_minor',
    name: 'La Petite Ourse',
    latinName: 'Ursa Minor',
    abbreviation: 'UMi',
    englishName: 'Little Bear',
    raHoursCenter: 15.0,
    decDegCenter: 78.0,
    season: 'Circumpolaire',
    difficulty: 'Moyenne (Ciel sombre)',
    circumpolarNorthern: true,
    brightestStar: {
      name: 'Polaris (Étoile Polaire)',
      bayer: 'Alpha Ursae Minoris',
      magnitude: 1.98,
      distanceLightYears: 433,
      spectralType: 'F7Ib (Supergéante jaune-blanc)',
      description: 'L\'étoile repère universelle indiquant le pôle Nord céleste à moins de 0,7° près.'
    },
    summary: 'Constellation essentielle pour l\'orientation maritime et astronomique : l\'Étoile Polaire marque l\'extrémité de son manche.',
    mythology: 'Représente Arcas, fils de Zeus et de Callisto, transformé en ourson pour être réuni avec sa mère dans les cieux pour l\'éternité.',
    howToFind: 'Tracez une ligne droite partant de Merak vers Dubhé (les deux étoiles du bord de la Grande Casserole) et prolongez 5 fois cette distance : la première étoile brillante rencontrée est Polaris.',
    messierObjects: [],
    stars: [
      { name: 'Polaris', raHours: 2.53, decDeg: 89.26, magnitude: 1.98, spectralType: 'F' }, // 0
      { name: 'Yildun', raHours: 17.54, decDeg: 86.58, magnitude: 4.35, spectralType: 'A' },  // 1
      { name: 'Epsilon UMi', raHours: 16.76, decDeg: 82.03, magnitude: 4.21, spectralType: 'G' }, // 2
      { name: 'Anwar al Farkadain', raHours: 16.29, decDeg: 75.75, magnitude: 4.95, spectralType: 'F' }, // 3
      { name: 'Ahfa al Farkadain', raHours: 15.35, decDeg: 71.83, magnitude: 4.32, spectralType: 'A' }, // 4
      { name: 'Pherkad', raHours: 15.34, decDeg: 74.16, magnitude: 3.05, spectralType: 'A' }, // 5
      { name: 'Kochab', raHours: 14.85, decDeg: 74.16, magnitude: 2.08, spectralType: 'K' }   // 6
    ],
    stickFigure: [
      [0, 1], [1, 2], [2, 3],
      [3, 4], [4, 5], [5, 6], [6, 3] // Petite casserole
    ]
  },
  {
    id: 'cassiopeia',
    name: 'Cassiopée',
    latinName: 'Cassiopeia',
    abbreviation: 'Cas',
    englishName: 'Cassiopeia',
    raHoursCenter: 1.0,
    decDegCenter: 60.0,
    season: 'Circumpolaire',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: true,
    brightestStar: {
      name: 'Schedar',
      bayer: 'Alpha Cassiopeiae',
      magnitude: 2.24,
      distanceLightYears: 228,
      spectralType: 'K0III (Géante orange)',
      description: 'Étoile géante marquant l\'un des angles du grand W céleste.'
    },
    summary: 'Constellation circumpolaire boréale remarquable en forme de "W" (ou de "M" selon l\'heure), baignant au cœur de la Voie Lactée.',
    mythology: 'Reine vaniteuse d\'Éthiopie qui prétendait être plus belle que les Néréides (nymphes marines). Poséidon la condamna à tourner sans cesse autour du pôle céleste, parfois la tête en bas.',
    howToFind: 'Située à l\'opposé de la Grande Ourse par rapport à l\'Étoile Polaire. Très facile à repérer grâce à ses 5 étoiles éclatantes formant un grand "W".',
    messierObjects: [
      { id: 'M52', name: 'Amas du Scorpion de Sel', type: 'Amas ouvert', magnitude: 7.3, distanceLightYears: '5 000 al', description: 'Riche amas ouvert contenant près de 200 étoiles.' },
      { id: 'M103', name: 'Amas de Cassiopée', type: 'Amas ouvert', magnitude: 7.4, distanceLightYears: '9 400 al', description: 'Joli amas d\'étoiles en éventail observable aux jumelles.' }
    ],
    stars: [
      { name: 'Caph', raHours: 0.15, decDeg: 59.15, magnitude: 2.28, spectralType: 'F' },     // 0
      { name: 'Schedar', raHours: 0.68, decDeg: 56.54, magnitude: 2.24, spectralType: 'K' },  // 1
      { name: 'Navi (Gamma Cas)', raHours: 0.94, decDeg: 60.72, magnitude: 2.15, spectralType: 'B' }, // 2
      { name: 'Ruchbah', raHours: 1.43, decDeg: 60.23, magnitude: 2.68, spectralType: 'A' },  // 3
      { name: 'Segin', raHours: 1.90, decDeg: 63.67, magnitude: 3.35, spectralType: 'B' }    // 4
    ],
    stickFigure: [
      [0, 1], [1, 2], [2, 3], [3, 4] // Forme de W
    ]
  },
  {
    id: 'orion',
    name: 'Orion',
    latinName: 'Orion',
    abbreviation: 'Ori',
    englishName: 'The Hunter',
    raHoursCenter: 5.5,
    decDegCenter: 5.0,
    season: 'Hiver',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Rigel',
      bayer: 'Beta Orionis',
      magnitude: 0.13,
      distanceLightYears: 860,
      spectralType: 'B8Ia (Supergéante bleue)',
      description: '7e étoile la plus brillante du ciel, rayonnant comme 120 000 soleils.'
    },
    summary: 'Le géant chasseur, incontestablement la plus grandiose constellation du ciel d\'hiver, abritant la célèbre Nébuleuse d\'Orion (M42).',
    mythology: 'Orion était un chasseur géant d\'une force prodigieuse. Piqué mortellement par le Scorpion envoyé par Artémis, ils furent placés aux antipodes du ciel pour ne jamais se croiser.',
    howToFind: 'Impossible à manquer en hiver au Sud : cherchez le célèbre "Baudrier" ou "Ceinture d\'Orion" composé de 3 étoiles parfaitement alignées (Alnitak, Alnilam, Mintaka), encadré par la rouge Bételgeuse et la bleue Rigel.',
    messierObjects: [
      { id: 'M42', name: 'Grande Nébuleuse d\'Orion', type: 'Nébuleuse diffuse', magnitude: 4.0, distanceLightYears: '1 344 al', description: 'Maternité stellaire féerique visible à l\'œil nu sous l\'épée d\'Orion.' },
      { id: 'M43', name: 'Nébuleuse de De Mairan', type: 'Nébuleuse diffuse', magnitude: 9.0, distanceLightYears: '1 600 al', description: 'Prolongement nord de M42 entourant une étoile brillante.' },
      { id: 'M78', name: 'Nébuleuse par réflexion', type: 'Nébuleuse diffuse', magnitude: 8.3, distanceLightYears: '1 600 al', description: 'Nuage de poussière illuminé par de jeunes étoiles géantes.' }
    ],
    stars: [
      { name: 'Bételgeuse', raHours: 5.92, decDeg: 7.41, magnitude: 0.50, spectralType: 'M' }, // 0 (rouge/orange)
      { name: 'Bellatrix', raHours: 5.42, decDeg: 6.35, magnitude: 1.64, spectralType: 'B' },  // 1
      { name: 'Alnitak', raHours: 5.68, decDeg: -1.94, magnitude: 1.77, spectralType: 'O' },   // 2 (ceinture gauche)
      { name: 'Alnilam', raHours: 5.60, decDeg: -1.20, magnitude: 1.69, spectralType: 'B' },   // 3 (ceinture centre)
      { name: 'Mintaka', raHours: 5.53, decDeg: -0.30, magnitude: 2.23, spectralType: 'B' },   // 4 (ceinture droite)
      { name: 'Saiph', raHours: 5.79, decDeg: -9.67, magnitude: 2.07, spectralType: 'B' },     // 5 (pied gauche)
      { name: 'Rigel', raHours: 5.24, decDeg: -8.20, magnitude: 0.13, spectralType: 'B' },     // 6 (pied droit)
      { name: 'Meissa', raHours: 5.58, decDeg: 9.93, magnitude: 3.39, spectralType: 'O' }     // 7 (tête)
    ],
    stickFigure: [
      [7, 0], [7, 1], // Tête aux épaules
      [0, 2], [1, 4], // Épaules à ceinture
      [2, 3], [3, 4], // Les 3 de la ceinture
      [2, 5], [4, 6], // Ceinture aux genoux/pieds
      [5, 6]          // Base
    ]
  },
  {
    id: 'taurus',
    name: 'Le Taureau',
    latinName: 'Taurus',
    abbreviation: 'Tau',
    englishName: 'Taurus',
    raHoursCenter: 4.5,
    decDegCenter: 18.0,
    season: 'Hiver',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Aldébaran',
      bayer: 'Alpha Tauri',
      magnitude: 0.85,
      distanceLightYears: 65,
      spectralType: 'K5III (Géante rouge orangée)',
      description: 'L\'œil flamboyant du Taureau, l\'une des étoiles les plus éclatantes du ciel boréal.'
    },
    summary: 'Constellation zodiacale majeure, célèbre pour abriter les Pléiades (M45) et les Hyades.',
    mythology: 'Zeus prit la forme d\'un magnifique taureau blanc pour séduire la princesse Europe et l\'emporter sur l\'île de Crète.',
    howToFind: 'Prolongez la ligne formée par les trois étoiles de la ceinture d\'Orion vers le haut et la droite : vous tombez directement sur l\'œil rouge Aldébaran et le petit chariot bleuté des Pléiades.',
    messierObjects: [
      { id: 'M45', name: 'Amas des Pléiades (Les 7 Sœurs)', type: 'Amas ouvert', magnitude: 1.6, distanceLightYears: '444 al', description: 'Le plus splendide amas ouvert du ciel nocturne, éclatant à l\'œil nu.' },
      { id: 'M1', name: 'Nébuleuse du Crabe', type: 'Nébuleuse diffuse', magnitude: 8.4, distanceLightYears: '6 500 al', description: 'Reste de la supernova historique observée en l\'an 1054.' }
    ],
    stars: [
      { name: 'Aldébaran', raHours: 4.60, decDeg: 16.51, magnitude: 0.85, spectralType: 'K' }, // 0
      { name: 'Elnath', raHours: 5.44, decDeg: 28.61, magnitude: 1.65, spectralType: 'B' },    // 1 (corne)
      { name: 'Zeta Tauri', raHours: 5.63, decDeg: 21.14, magnitude: 3.01, spectralType: 'B' },// 2 (autre corne)
      { name: 'Ain (Epsilon Tau)', raHours: 4.48, decDeg: 19.18, magnitude: 3.53, spectralType: 'K' }, // 3
      { name: 'Gamma Tauri', raHours: 4.33, decDeg: 15.63, magnitude: 3.65, spectralType: 'K' }, // 4
      { name: 'Alcyone (Pléiades)', raHours: 3.79, decDeg: 24.11, magnitude: 2.87, spectralType: 'B' } // 5
    ],
    stickFigure: [
      [0, 1], [0, 4], [4, 3], [3, 2], [3, 0] // V des Hyades et cornes
    ]
  },
  {
    id: 'canis_major',
    name: 'Le Grand Chien',
    latinName: 'Canis Major',
    abbreviation: 'CMa',
    englishName: 'Greater Dog',
    raHoursCenter: 6.8,
    decDegCenter: -22.0,
    season: 'Hiver',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Sirius',
      bayer: 'Alpha Canis Majoris',
      magnitude: -1.46,
      distanceLightYears: 8.6,
      spectralType: 'A1V (Étoile blanche de la séquence principale)',
      description: 'L\'étoile la plus brillante de tout le ciel nocturne terrestre, scintillant de mille feux bleus et blancs.'
    },
    summary: 'Constellation du fidèle chien de chasse d\'Orion, dominée par l\'éblouissante Sirius.',
    mythology: 'L\'un des deux chiens de chasse accompagnant Orion. Les Égyptiens surveillaient le lever héliaque de Sirius ("Sothis") qui annonçait les crues fertilisantes du Nil.',
    howToFind: 'Prolongez la ceinture d\'Orion vers le bas et la gauche : Sirius est immanquable, c\'est le phare du ciel d\'hiver.',
    messierObjects: [
      { id: 'M41', name: 'Amas du Petit Cœur', type: 'Amas ouvert', magnitude: 4.5, distanceLightYears: '2 300 al', description: 'Amas ouvert étincelant visible à l\'œil nu sous Sirius.' }
    ],
    stars: [
      { name: 'Sirius', raHours: 6.75, decDeg: -16.72, magnitude: -1.46, spectralType: 'A' }, // 0
      { name: 'Mirzam', raHours: 6.38, decDeg: -17.96, magnitude: 1.98, spectralType: 'B' },  // 1
      { name: 'Wezen', raHours: 7.14, decDeg: -26.39, magnitude: 1.83, spectralType: 'F' },   // 2
      { name: 'Adhara', raHours: 6.98, decDeg: -28.97, magnitude: 1.50, spectralType: 'B' },  // 3
      { name: 'Aludra', raHours: 7.40, decDeg: -29.30, magnitude: 2.45, spectralType: 'B' }   // 4
    ],
    stickFigure: [
      [1, 0], [0, 2], [2, 3], [2, 4]
    ]
  },
  {
    id: 'cygnus',
    name: 'Le Cygne (Croix du Nord)',
    latinName: 'Cygnus',
    abbreviation: 'Cyg',
    englishName: 'The Swan',
    raHoursCenter: 20.6,
    decDegCenter: 42.0,
    season: 'Été',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Deneb',
      bayer: 'Alpha Cygni',
      magnitude: 1.25,
      distanceLightYears: 2600,
      spectralType: 'A2Ia (Supergéante blanche)',
      description: 'Supergéante titanesque, l\'un des trois sommets du Triangle d\'Été.'
    },
    summary: 'Oiseau majestueux volant le long de la Voie Lactée, formant une croix parfaite dans le ciel estival.',
    mythology: 'Forme prise par Zeus pour séduire Léda, reine de Sparte.',
    howToFind: 'Repérez le Triangle d\'Été (Deneb, Véga, Altaïr). Deneb marque la queue du Cygne et Albireo son bec.',
    messierObjects: [
      { id: 'M29', name: 'Amas de la Tour de Refroidissement', type: 'Amas ouvert', magnitude: 7.1, distanceLightYears: '4 000 al', description: 'Petit groupe dense d\'étoiles supergéantes.' },
      { id: 'M39', name: 'Grand Amas du Cygne', type: 'Amas ouvert', magnitude: 4.6, distanceLightYears: '1 010 al', description: 'Large amas triangulaire brillant aux jumelles.' }
    ],
    stars: [
      { name: 'Deneb', raHours: 20.69, decDeg: 45.28, magnitude: 1.25, spectralType: 'A' },   // 0
      { name: 'Sadr', raHours: 20.37, decDeg: 40.26, magnitude: 2.23, spectralType: 'F' },    // 1 (cœur de la croix)
      { name: 'Gienah', raHours: 20.77, decDeg: 33.97, magnitude: 2.48, spectralType: 'K' },  // 2 (aile)
      { name: 'Delta Cygni', raHours: 19.75, decDeg: 45.13, magnitude: 2.87, spectralType: 'B' }, // 3 (autre aile)
      { name: 'Albireo', raHours: 19.51, decDeg: 27.96, magnitude: 3.05, spectralType: 'K' }  // 4 (bec, sublime étoile double dorée et bleue)
    ],
    stickFigure: [
      [0, 1], [1, 4], // Corps (Deneb à Albireo)
      [2, 1], [1, 3]  // Envergure des ailes
    ]
  },
  {
    id: 'lyra',
    name: 'La Lyre',
    latinName: 'Lyra',
    abbreviation: 'Lyr',
    englishName: 'The Lyre',
    raHoursCenter: 18.9,
    decDegCenter: 36.0,
    season: 'Été',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Véga',
      bayer: 'Alpha Lyrae',
      magnitude: 0.03,
      distanceLightYears: 25,
      spectralType: 'A0V (Étoile blanche pure)',
      description: '5e étoile la plus brillante du ciel, reine incontestée du zénith estival.'
    },
    summary: 'Petite constellation compacte en forme de parallélogramme, dominée par l\'étincelante Véga.',
    mythology: 'L\'instrument de musique magique confectionné par Hermès et offert à Orphée, dont la musique charmait bêtes et dieux.',
    howToFind: 'En été, levez la tête vers le zénith : Véga est l\'étoile bleu-blanc éblouissante qui domine la voûte céleste.',
    messierObjects: [
      { id: 'M57', name: 'Nébuleuse de l\'Anneau', type: 'Nébuleuse planétaire', magnitude: 8.8, distanceLightYears: '2 570 al', description: 'Le "rond de fumée cosmique", cadavre gazeux d\'une étoile mourante.' },
      { id: 'M56', name: 'Amas globulaire de la Lyre', type: 'Amas globulaire', magnitude: 8.3, distanceLightYears: '32 900 al', description: 'Sphère dense de dizaines de milliers de vieilles étoiles.' }
    ],
    stars: [
      { name: 'Véga', raHours: 18.62, decDeg: 38.78, magnitude: 0.03, spectralType: 'A' },     // 0
      { name: 'Zeta Lyr', raHours: 18.75, decDeg: 37.60, magnitude: 4.34, spectralType: 'A' }, // 1
      { name: 'Delta Lyr', raHours: 18.90, decDeg: 36.90, magnitude: 4.22, spectralType: 'M' },// 2
      { name: 'Sheliak (Beta)', raHours: 18.83, decDeg: 33.36, magnitude: 3.52, spectralType: 'B' }, // 3
      { name: 'Sulafat (Gamma)', raHours: 18.98, decDeg: 32.69, magnitude: 3.25, spectralType: 'B' } // 4
    ],
    stickFigure: [
      [0, 1], [1, 2], [2, 4], [4, 3], [3, 1] // Triangle à Véga + parallélogramme
    ]
  },
  {
    id: 'aquila',
    name: 'L\'Aigle',
    latinName: 'Aquila',
    abbreviation: 'Aql',
    englishName: 'The Eagle',
    raHoursCenter: 19.8,
    decDegCenter: 3.0,
    season: 'Été',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Altaïr',
      bayer: 'Alpha Aquilae',
      magnitude: 0.77,
      distanceLightYears: 16.7,
      spectralType: 'A7V (Étoile blanche à rotation aplatie)',
      description: 'L\'un des sommets du Triangle d\'Été, encadrée par deux petites étoiles gardiennes.'
    },
    summary: 'Constellation de l\'équateur céleste, figurant l\'oiseau royal de Jupiter toutes ailes déployées.',
    mythology: 'L\'aigle qui portait la foudre de Zeus et enleva le jeune Ganymède pour en faire l\'échanson de l\'Olympe.',
    howToFind: 'Cherchez le Triangle d\'Été au Sud : Altaïr est l\'étoile la plus méridionale, facilement identifiable grâce à Tarazed et Alshain qui l\'entourent.',
    messierObjects: [],
    stars: [
      { name: 'Altaïr', raHours: 19.85, decDeg: 8.87, magnitude: 0.77, spectralType: 'A' },    // 0
      { name: 'Tarazed', raHours: 19.77, decDeg: 10.61, magnitude: 2.72, spectralType: 'K' }, // 1
      { name: 'Alshain', raHours: 19.92, decDeg: 6.41, magnitude: 3.71, spectralType: 'G' },  // 2
      { name: 'Deneb el Okab', raHours: 19.09, decDeg: 13.86, magnitude: 2.99, spectralType: 'B' }, // 3
      { name: 'Delta Aql', raHours: 19.42, decDeg: 3.11, magnitude: 3.36, spectralType: 'F' } // 4
    ],
    stickFigure: [
      [1, 0], [0, 2], [0, 4], [4, 3]
    ]
  },
  {
    id: 'pegasus',
    name: 'Pégase',
    latinName: 'Pegasus',
    abbreviation: 'Peg',
    englishName: 'The Winged Horse',
    raHoursCenter: 22.7,
    decDegCenter: 20.0,
    season: 'Automne',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Enif',
      bayer: 'Epsilon Pegasi',
      magnitude: 2.38,
      distanceLightYears: 670,
      spectralType: 'K2Ib (Supergéante orange)',
      description: 'Le museau du cheval ailé, sujette à de spectaculaires éruptions lumineuses.'
    },
    summary: 'Le célèbre "Grand Carré de Pégase", jalon d\'orientation fondamental du ciel d\'automne.',
    mythology: 'Le cheval ailé né du sang de la Méduse lorsque Persée lui trancha la tête, monté par Bellérophon.',
    howToFind: 'En automne au Sud-Est, cherchez un immense carré régulier formé de 4 étoiles presque identiques, grand comme la main tendue.',
    messierObjects: [
      { id: 'M15', name: 'Grand Amas de Pégase', type: 'Amas globulaire', magnitude: 6.2, distanceLightYears: '33 600 al', description: 'L\'un des amas globulaires les plus denses de notre galaxie.' }
    ],
    stars: [
      { name: 'Markab', raHours: 23.08, decDeg: 15.21, magnitude: 2.49, spectralType: 'B' },    // 0
      { name: 'Scheat', raHours: 23.06, decDeg: 28.08, magnitude: 2.44, spectralType: 'M' },    // 1
      { name: 'Algenib', raHours: 0.22, decDeg: 15.18, magnitude: 2.84, spectralType: 'B' },    // 2
      { name: 'Alpheratz', raHours: 0.14, decDeg: 29.09, magnitude: 2.07, spectralType: 'B' },  // 3 (étoile partagée avec Andromède)
      { name: 'Enif', raHours: 21.74, decDeg: 9.87, magnitude: 2.38, spectralType: 'K' }       // 4
    ],
    stickFigure: [
      [0, 1], [1, 3], [3, 2], [2, 0], // Le Grand Carré
      [0, 4] // Vers le museau
    ]
  },
  {
    id: 'andromeda',
    name: 'Andromède',
    latinName: 'Andromeda',
    abbreviation: 'And',
    englishName: 'Andromeda',
    raHoursCenter: 0.8,
    decDegCenter: 38.0,
    season: 'Automne',
    difficulty: 'Moyenne (Ciel sombre)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Alpheratz',
      bayer: 'Alpha Andromedae',
      magnitude: 2.07,
      distanceLightYears: 97,
      spectralType: 'B8IVp (Sous-géante blanc-bleu)',
      description: 'L\'étoile de tête d\'Andromède, reliée au coin nord-est du Grand Carré de Pégase.'
    },
    summary: 'Constellation mythique abritant la prodigieuse Galaxie d\'Andromède (M31), l\'objet le plus lointain visible à l\'œil nu sans instrument.',
    mythology: 'Princesse éthiopienne offerte en sacrifice au monstre marin Céto par son père Céphée, puis sauvée in extremis par le héros Persée.',
    howToFind: 'Partez du coin supérieur gauche du Carré de Pégase (Alpheratz) et suivez les deux lignes divergentes d\'étoiles vers l\'Est. La galaxie M31 apparaît comme une petite tache laiteuse ovale.',
    messierObjects: [
      { id: 'M31', name: 'Grande Galaxie d\'Andromède', type: 'Galaxie spirale', magnitude: 3.4, distanceLightYears: '2,54 millions d\'al', description: 'Galaxie jumelle géante de la Voie Lactée abritant 1 000 milliards d\'étoiles.' },
      { id: 'M32', name: 'Galaxie satellite naine', type: 'Galaxie spirale', magnitude: 8.1, distanceLightYears: '2,5 millions d\'al', description: 'Galaxie elliptique compacte en orbite autour de M31.' }
    ],
    stars: [
      { name: 'Alpheratz', raHours: 0.14, decDeg: 29.09, magnitude: 2.07, spectralType: 'B' }, // 0
      { name: 'Mirach', raHours: 1.16, decDeg: 35.62, magnitude: 2.07, spectralType: 'M' },    // 1 (guide vers M31)
      { name: 'Almach', raHours: 2.06, decDeg: 42.33, magnitude: 2.10, spectralType: 'K' },    // 2 (sublime double or et indigo)
      { name: 'Mu Andromedae', raHours: 0.94, decDeg: 38.50, magnitude: 3.86, spectralType: 'A' }, // 3
      { name: 'Nu Andromedae', raHours: 0.83, decDeg: 41.08, magnitude: 4.53, spectralType: 'B' }  // 4 (pointe directement M31)
    ],
    stickFigure: [
      [0, 1], [1, 2],
      [1, 3], [3, 4] // Vers la galaxie M31
    ]
  },
  {
    id: 'leo',
    name: 'Le Lion',
    latinName: 'Leo',
    abbreviation: 'Leo',
    englishName: 'The Lion',
    raHoursCenter: 10.7,
    decDegCenter: 15.0,
    season: 'Printemps',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Régulus',
      bayer: 'Alpha Leonis',
      magnitude: 1.36,
      distanceLightYears: 79,
      spectralType: 'B7V (Étoile bleu-blanc à rotation frénétique)',
      description: 'Le "Petit Roi" ou le Cœur du Lion, marquant la base de la faucille.'
    },
    summary: 'Constellation royale du printemps, célèbre pour sa "faucille" d\'étoiles couronnée par Régulus et son triplet de galaxies.',
    mythology: 'Le féroce Lion de Némée, dont la peau était invulnérable aux armes humaines, premier des douze travaux d\'Héraclès.',
    howToFind: 'En prolongeant vers le Sud la ligne passant par les étoiles du "fond" de la Grande Casserole (Megrez et Phecda), vous arrivez droit sur la crinière du Lion.',
    messierObjects: [
      { id: 'M65', name: 'Galaxie du Triplet du Lion', type: 'Galaxie spirale', magnitude: 9.3, distanceLightYears: '35 millions d\'al', description: 'Superbe galaxie spirale vue de profil.' },
      { id: 'M66', name: 'Grande Spirale du Triplet', type: 'Galaxie spirale', magnitude: 8.9, distanceLightYears: '36 millions d\'al', description: 'Spirale déformée par l\'interaction gravitationnelle avec ses voisines.' }
    ],
    stars: [
      { name: 'Régulus', raHours: 10.14, decDeg: 11.97, magnitude: 1.36, spectralType: 'B' }, // 0
      { name: 'Algieba', raHours: 10.33, decDeg: 19.84, magnitude: 2.01, spectralType: 'K' }, // 1 (crinière)
      { name: 'Adhafera', raHours: 10.28, decDeg: 23.42, magnitude: 3.44, spectralType: 'F' },// 2
      { name: 'Ras Elased', raHours: 9.76, decDeg: 23.77, magnitude: 2.98, spectralType: 'G' },// 3 (tête)
      { name: 'Zosma', raHours: 11.24, decDeg: 20.52, magnitude: 2.56, spectralType: 'A' },   // 4 (croupe)
      { name: 'Denebola', raHours: 11.82, decDeg: 14.57, magnitude: 2.14, spectralType: 'A' } // 5 (queue)
    ],
    stickFigure: [
      [0, 1], [1, 2], [2, 3], // Faucille
      [1, 4], [4, 5], [5, 0]  // Corps du lion
    ]
  },
  {
    id: 'bootes',
    name: 'Le Bouvier',
    latinName: 'Boötes',
    abbreviation: 'Boo',
    englishName: 'The Herdsman',
    raHoursCenter: 14.6,
    decDegCenter: 30.0,
    season: 'Printemps',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Arcturus',
      bayer: 'Alpha Boötis',
      magnitude: -0.05,
      distanceLightYears: 36.7,
      spectralType: 'K1.5III (Géante rouge orangée)',
      description: 'La 4e étoile la plus brillante du ciel et la plus lumineuse de l\'hémisphère boréal.'
    },
    summary: 'Constellation printanière en forme de cerf-volant, menée par la puissante lueur ambrée d\'Arcturus.',
    mythology: 'Le gardien des bœufs célestes (ou inventeur de la charrue), veillant sur les deux ourses célestes.',
    howToFind: 'Suivez la courbe de la queue de la Grande Casserole ("l\'arc de la casserole") qui vous propulse directement vers Arcturus.',
    messierObjects: [],
    stars: [
      { name: 'Arcturus', raHours: 14.26, decDeg: 19.18, magnitude: -0.05, spectralType: 'K' }, // 0
      { name: 'Muphrid', raHours: 13.91, decDeg: 18.39, magnitude: 2.68, spectralType: 'G' },  // 1
      { name: 'Izar (Epsilon)', raHours: 14.75, decDeg: 27.07, magnitude: 2.35, spectralType: 'K' }, // 2 ("La Beauté", double sublime)
      { name: 'Seginus', raHours: 14.53, decDeg: 38.31, magnitude: 3.04, spectralType: 'A' },  // 3
      { name: 'Nekkar', raHours: 15.03, decDeg: 40.39, magnitude: 3.49, spectralType: 'G' }    // 4
    ],
    stickFigure: [
      [0, 1], [0, 2], [2, 4], [4, 3], [3, 0] // Cerf-volant
    ]
  },
  {
    id: 'perseus',
    name: 'Persée',
    latinName: 'Perseus',
    abbreviation: 'Per',
    englishName: 'Perseus',
    raHoursCenter: 3.4,
    decDegCenter: 45.0,
    season: 'Automne',
    difficulty: 'Moyenne (Ciel sombre)',
    circumpolarNorthern: true,
    brightestStar: {
      name: 'Mirfak',
      bayer: 'Alpha Persei',
      magnitude: 1.79,
      distanceLightYears: 510,
      spectralType: 'F5Ib (Supergéante jaune-blanc)',
      description: 'L\'étoile maîtresse au centre du cortège d\'étoiles brillantes d\'Alpha Persei.'
    },
    summary: 'Le héros mythique qui terrassa Méduse, célèbre pour abriter le radiant des météores Perséides d\'août et l\'étoile variable Algol.',
    mythology: 'Fils de Zeus, il trancha la tête de la Gorgone Méduse et utilisa son regard pétrifiant pour vaincre le monstre marin et délivrer Andromède.',
    howToFind: 'Situé entre Cassiopée et le Taureau. Cherchez l\'arc d\'étoiles orienté vers les Pléiades.',
    messierObjects: [
      { id: 'M34', name: 'Amas ouvert de Persée', type: 'Amas ouvert', magnitude: 5.5, distanceLightYears: '1 500 al', description: 'Amas ouvert très étendu résolu facilement aux jumelles.' },
      { id: 'M76', name: 'Petite Nébuleuse de l\'Haltère', type: 'Nébuleuse planétaire', magnitude: 10.1, distanceLightYears: '2 500 al', description: 'Minuscule sablier cosmique émis par une naine blanche.' }
    ],
    stars: [
      { name: 'Mirfak', raHours: 3.40, decDeg: 49.86, magnitude: 1.79, spectralType: 'F' }, // 0
      { name: 'Algol', raHours: 3.14, decDeg: 40.96, magnitude: 2.12, spectralType: 'B' },  // 1 (l'Œil du Démon, étoile binaire à éclipses)
      { name: 'Atik', raHours: 3.90, decDeg: 35.79, magnitude: 3.83, spectralType: 'B' },   // 2
      { name: 'Delta Persei', raHours: 3.71, decDeg: 47.71, magnitude: 3.01, spectralType: 'B' } // 3
    ],
    stickFigure: [
      [1, 0], [0, 3], [0, 2]
    ]
  },
  {
    id: 'scorpius',
    name: 'Le Scorpion',
    latinName: 'Scorpius',
    abbreviation: 'Sco',
    englishName: 'The Scorpion',
    raHoursCenter: 16.9,
    decDegCenter: -30.0,
    season: 'Été',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Antarès',
      bayer: 'Alpha Scorpii',
      magnitude: 1.06,
      distanceLightYears: 550,
      spectralType: 'M1.5Iab (Supergéante rouge titanesque)',
      description: 'Le Cœur du Scorpion, supergéante rouge 700 fois plus volumineuse que le Soleil.'
    },
    summary: 'L\'une des constellations les plus reconnaissables du ciel d\'été méridional, avec sa queue recourbée en hameçon et son aiguillon.',
    mythology: 'Le scorpion géant envoyé pour châtier le chasseur Orion pour sa vanité démesurée.',
    howToFind: 'En été, rasez l\'horizon Sud : cherchez le puissant phare rougeoyant d\'Antarès encadré par trois étoiles en éventail (les pinces).',
    messierObjects: [
      { id: 'M4', name: 'Amas du Crabe', type: 'Amas globulaire', magnitude: 5.6, distanceLightYears: '7 200 al', description: 'L\'un des amas globulaires les plus proches de la Terre, juste à côté d\'Antarès.' },
      { id: 'M7', name: 'Amas de Ptolémée', type: 'Amas ouvert', magnitude: 3.3, distanceLightYears: '980 al', description: 'Splendide amas brillant à l\'œil nu près du dard du Scorpion.' }
    ],
    stars: [
      { name: 'Antarès', raHours: 16.49, decDeg: -26.43, magnitude: 1.06, spectralType: 'M' }, // 0
      { name: 'Graffias (Beta)', raHours: 16.09, decDeg: -19.80, magnitude: 2.56, spectralType: 'B' }, // 1 (pince)
      { name: 'Dschubba (Delta)', raHours: 16.00, decDeg: -22.62, magnitude: 2.29, spectralType: 'B' },// 2
      { name: 'Pi Scorpii', raHours: 15.98, decDeg: -26.11, magnitude: 2.89, spectralType: 'B' }, // 3
      { name: 'Sargas (Theta)', raHours: 17.62, decDeg: -42.99, magnitude: 1.86, spectralType: 'F' }, // 4 (queue)
      { name: 'Shaula (Lambda)', raHours: 17.56, decDeg: -37.10, magnitude: 1.62, spectralType: 'B' } // 5 (dard venimeux)
    ],
    stickFigure: [
      [1, 2], [2, 3], [2, 0], // Pinces au cœur Antarès
      [0, 4], [4, 5]          // Queue et aiguillon
    ]
  },
  {
    id: 'gemini',
    name: 'Les Gémeaux',
    latinName: 'Gemini',
    abbreviation: 'Gem',
    englishName: 'The Twins',
    raHoursCenter: 7.1,
    decDegCenter: 22.0,
    season: 'Hiver',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Pollux',
      bayer: 'Beta Geminorum',
      magnitude: 1.15,
      distanceLightYears: 34,
      spectralType: 'K0III (Géante orange)',
      description: 'L\'étoile la plus brillante des deux frères jumeaux, possédant une exoplanète confirmée.'
    },
    summary: 'Constellation zodiacale des deux héros jumeaux Castor et Pollux, radiant de la spectaculaire pluie des Géminides de décembre.',
    mythology: 'Castor (mortel) et Pollux (immortel fils de Zeus). À la mort de Castor, Pollux supplia Zeus de partager son immortalité, les unissant à jamais au ciel.',
    howToFind: 'En hiver, levez les yeux au-dessus et à gauche d\'Orion : Castor et Pollux brillent côte à côte comme deux phares dorés.',
    messierObjects: [
      { id: 'M35', name: 'Amas ouvert des Gémeaux', type: 'Amas ouvert', magnitude: 5.3, distanceLightYears: '2 800 al', description: 'Fourmillement de plusieurs centaines d\'étoiles bleutées.' }
    ],
    stars: [
      { name: 'Castor', raHours: 7.58, decDeg: 31.89, magnitude: 1.58, spectralType: 'A' }, // 0 (système sextuple !)
      { name: 'Pollux', raHours: 7.76, decDeg: 28.03, magnitude: 1.15, spectralType: 'K' }, // 1
      { name: 'Alhena', raHours: 6.63, decDeg: 16.40, magnitude: 1.93, spectralType: 'A' },  // 2 (pied)
      { name: 'Mebsuta', raHours: 6.73, decDeg: 25.13, magnitude: 3.06, spectralType: 'G' }, // 3
      { name: 'Tejat', raHours: 6.38, decDeg: 22.51, magnitude: 2.87, spectralType: 'M' }   // 4
    ],
    stickFigure: [
      [0, 3], [3, 4], // Ligne de Castor
      [1, 2]          // Ligne de Pollux
    ]
  },
  {
    id: 'auriga',
    name: 'Le Cocher',
    latinName: 'Auriga',
    abbreviation: 'Aur',
    englishName: 'The Charioteer',
    raHoursCenter: 6.0,
    decDegCenter: 42.0,
    season: 'Hiver',
    difficulty: 'Facile (Œil nu)',
    circumpolarNorthern: false,
    brightestStar: {
      name: 'Capella',
      bayer: 'Alpha Aurigae',
      magnitude: 0.08,
      distanceLightYears: 42.9,
      spectralType: 'G3III (Système quadruple dominé par deux géantes jaunes)',
      description: 'La 6e étoile la plus brillante du ciel terrestre, scintillant au zénith hivernal.'
    },
    summary: 'Grand pentagone remarquable d\'étoiles au nord d\'Orion, dominé par la brillante Capella.',
    mythology: 'Érichthonios, roi légendaire d\'Athènes élevé par Athéna, inventeur du char à quatre chevaux.',
    howToFind: 'Au nord d\'Orion et du Taureau, cherchez l\'éclat jaune doré de Capella qui domine le ciel.',
    messierObjects: [
      { id: 'M36', name: 'Amas du Moulinet', type: 'Amas ouvert', magnitude: 6.3, distanceLightYears: '4 100 al', description: 'Jeune amas compact riche en étoiles bleues.' },
      { id: 'M37', name: 'Amas d\'Auriga', type: 'Amas ouvert', magnitude: 6.2, distanceLightYears: '4 500 al', description: 'L\'amas le plus riche et le plus peuplé du Cocher.' },
      { id: 'M38', name: 'Amas de l\'Étoile de Mer', type: 'Amas ouvert', magnitude: 7.4, distanceLightYears: '4 200 al', description: 'Amas en forme de croix grecque ou d\'étoile de mer.' }
    ],
    stars: [
      { name: 'Capella', raHours: 5.28, decDeg: 45.99, magnitude: 0.08, spectralType: 'G' }, // 0
      { name: 'Menkalinan', raHours: 5.99, decDeg: 44.95, magnitude: 1.90, spectralType: 'A' }, // 1
      { name: 'Mahasim (Theta)', raHours: 5.99, decDeg: 37.21, magnitude: 2.65, spectralType: 'A' }, // 2
      { name: 'Elnath (Tau)', raHours: 5.44, decDeg: 28.61, magnitude: 1.65, spectralType: 'B' }, // 3 (partagée avec Taureau)
      { name: 'Hassaleh (Iota)', raHours: 4.95, decDeg: 33.17, magnitude: 2.69, spectralType: 'K' } // 4
    ],
    stickFigure: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 0] // Pentagone
    ]
  }
];

// Active and upcoming major annual meteor showers
export interface MeteorShower {
  id: string;
  name: string;
  radiantConstellation: string;
  peakMonth: number; // 1-12
  peakDay: number;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  zhr: number; // Zenithal Hourly Rate
  parentBody: string;
}

export const METEOR_SHOWERS: MeteorShower[] = [
  { id: 'quadrantids', name: 'Quadrantides', radiantConstellation: 'Bouvier', peakMonth: 1, peakDay: 3, startMonth: 12, startDay: 28, endMonth: 1, endDay: 12, zhr: 120, parentBody: 'Astéroïde 2003 EH1' },
  { id: 'lyrids', name: 'Lyrides', radiantConstellation: 'Lyre', peakMonth: 4, peakDay: 22, startMonth: 4, startDay: 16, endMonth: 4, endDay: 25, zhr: 18, parentBody: 'Comète Thatcher (C/1861 G1)' },
  { id: 'eta_aquariids', name: 'Êta Aquarides', radiantConstellation: 'Verseau', peakMonth: 5, peakDay: 6, startMonth: 4, startDay: 19, endMonth: 5, endDay: 28, zhr: 50, parentBody: 'Comète de Halley (1P/Halley)' },
  { id: 'perseids', name: 'Perséides', radiantConstellation: 'Persée', peakMonth: 8, peakDay: 12, startMonth: 7, startDay: 17, endMonth: 8, endDay: 24, zhr: 100, parentBody: 'Comète Swift-Tuttle' },
  { id: 'orionids', name: 'Orionides', radiantConstellation: 'Orion', peakMonth: 10, peakDay: 21, startMonth: 10, startDay: 2, endMonth: 11, endDay: 7, zhr: 25, parentBody: 'Comète de Halley (1P/Halley)' },
  { id: 'leonids', name: 'Léonides', radiantConstellation: 'Lion', peakMonth: 11, peakDay: 17, startMonth: 11, startDay: 6, endMonth: 11, endDay: 30, zhr: 15, parentBody: 'Comète Tempel-Tuttle' },
  { id: 'geminids', name: 'Géminides', radiantConstellation: 'Gémeaux', peakMonth: 12, peakDay: 14, startMonth: 12, startDay: 4, endMonth: 12, endDay: 17, zhr: 150, parentBody: 'Astéroïde 3200 Phaéton' },
  { id: 'ursids', name: 'Ursides', radiantConstellation: 'Petite Ourse', peakMonth: 12, peakDay: 22, startMonth: 12, startDay: 17, endMonth: 12, endDay: 26, zhr: 10, parentBody: 'Comète Tuttle' }
];

// -------------------------------------------------------------
// Real-time Astronomical Computations
// -------------------------------------------------------------

/**
 * Calculates Julian Date from a JavaScript Date object
 */
export function getJulianDate(date: Date): number {
  return (date.getTime() / 86400000) + 2440587.5;
}

/**
 * Calculates Local Sidereal Time (LST) in hours (0 to 24)
 * for a given date/time and geographic longitude (degrees East).
 */
export function calculateLocalSiderealTime(date: Date, longitudeDeg: number): number {
  const jd = getJulianDate(date);
  const d = jd - 2451545.0; // Days from J2000.0
  // Greenwich Mean Sidereal Time in hours
  let gmst = 18.697374558 + 24.06570982441908 * d;
  gmst = ((gmst % 24) + 24) % 24;
  
  // Local Sidereal Time = GMST + Longitude / 15
  let lst = gmst + (longitudeDeg / 15.0);
  lst = ((lst % 24) + 24) % 24;
  return lst;
}

/**
 * Converts celestial equatorial coordinates (RA, Dec) into local horizontal coordinates (Altitude, Azimuth).
 * @param raHours Right ascension in hours (0 to 24)
 * @param decDeg Declination in degrees (-90 to +90)
 * @param latDeg Observer latitude in degrees
 * @param lstHours Local Sidereal Time in hours (0 to 24)
 */
export function calculateAltAz(
  raHours: number,
  decDeg: number,
  latDeg: number,
  lstHours: number
): {
  altitudeDeg: number;
  azimuthDeg: number;
  isVisible: boolean;
  visibilityStatus: 'zenith' | 'optimal' | 'moderate' | 'low' | 'below_horizon';
  statusLabel: string;
  compassDirection: string;
} {
  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;

  // Hour Angle in radians
  let haHours = lstHours - raHours;
  if (haHours < -12) haHours += 24;
  if (haHours > 12) haHours -= 24;
  const haRad = haHours * 15 * DEG2RAD;

  const latRad = latDeg * DEG2RAD;
  const decRad = decDeg * DEG2RAD;

  // Sin(altitude) = Sin(lat) * Sin(dec) + Cos(lat) * Cos(dec) * Cos(ha)
  const sinAlt = Math.sin(latRad) * Math.sin(decRad) + Math.cos(latRad) * Math.cos(decRad) * Math.cos(haRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const altitudeDeg = altRad * RAD2DEG;

  // Azimuth calculation
  // Cos(azimuth) = (Sin(dec) - Sin(lat) * Sin(alt)) / (Cos(lat) * Cos(alt))
  const cosAlt = Math.cos(altRad);
  let azRad = 0;
  if (cosAlt > 0.0001) {
    const cosAz = (Math.sin(decRad) - Math.sin(latRad) * Math.sin(altRad)) / (Math.cos(latRad) * cosAlt);
    azRad = Math.acos(Math.max(-1, Math.min(1, cosAz)));
    if (Math.sin(haRad) > 0) {
      azRad = 2 * Math.PI - azRad;
    }
  }
  const azimuthDeg = azRad * RAD2DEG;

  // Compass direction
  const directions = ['Nord', 'Nord-Est', 'Est', 'Sud-Est', 'Sud', 'Sud-Ouest', 'Ouest', 'Nord-Ouest'];
  const dirIndex = Math.round(azimuthDeg / 45) % 8;
  const compassDirection = directions[dirIndex];

  // Visibility categorization
  const isVisible = altitudeDeg > 0;
  let visibilityStatus: 'zenith' | 'optimal' | 'moderate' | 'low' | 'below_horizon' = 'below_horizon';
  let statusLabel = 'Sous l\'horizon';

  if (altitudeDeg >= 60) {
    visibilityStatus = 'zenith';
    statusLabel = 'Au zénith (Excellente visibilité)';
  } else if (altitudeDeg >= 35) {
    visibilityStatus = 'optimal';
    statusLabel = 'Haute dans le ciel (Idéal)';
  } else if (altitudeDeg >= 15) {
    visibilityStatus = 'moderate';
    statusLabel = 'Visible (Moyenne élévation)';
  } else if (altitudeDeg > 0) {
    visibilityStatus = 'low';
    statusLabel = 'Basse sur l\'horizon';
  } else {
    visibilityStatus = 'below_horizon';
    statusLabel = 'Sous l\'horizon (Invisible)';
  }

  return {
    altitudeDeg,
    azimuthDeg,
    isVisible,
    visibilityStatus,
    statusLabel,
    compassDirection
  };
}

/**
 * Calculates real-time Moon phase, illumination, and impact on stargazing
 */
export function calculateMoonPhaseData(date: Date): {
  phaseName: string;
  illuminationPercent: number;
  ageDays: number;
  impactOnSeeing: 'Favorable (Ciel sombre)' | 'Modéré' | 'Gênant (Lumière lunaire intense)';
  emoji: string;
} {
  // Approximate synodic month formula from reference epoch
  const synodicMonth = 29.53058867;
  const refNewMoon = new Date('2000-01-06T18:14:00Z').getTime();
  const diffDays = (date.getTime() - refNewMoon) / (1000 * 60 * 60 * 24);
  const phaseCycle = ((diffDays % synodicMonth) + synodicMonth) % synodicMonth;
  const phaseNorm = phaseCycle / synodicMonth; // 0 to 1

  const illuminationPercent = Math.round((1 - Math.cos(phaseNorm * 2 * Math.PI)) / 2 * 100);

  let phaseName = 'Nouvelle lune';
  let emoji = '🌑';
  let impact: 'Favorable (Ciel sombre)' | 'Modéré' | 'Gênant (Lumière lunaire intense)' = 'Favorable (Ciel sombre)';

  if (phaseNorm < 0.03 || phaseNorm > 0.97) {
    phaseName = 'Nouvelle lune';
    emoji = '🌑';
    impact = 'Favorable (Ciel sombre)';
  } else if (phaseNorm < 0.22) {
    phaseName = 'Premier croissant';
    emoji = '🌒';
    impact = 'Favorable (Ciel sombre)';
  } else if (phaseNorm < 0.28) {
    phaseName = 'Premier quartier';
    emoji = '🌓';
    impact = 'Modéré';
  } else if (phaseNorm < 0.47) {
    phaseName = 'Gibbeuse croissante';
    emoji = '🌔';
    impact = 'Gênant (Lumière lunaire intense)';
  } else if (phaseNorm < 0.53) {
    phaseName = 'Pleine lune';
    emoji = '🌕';
    impact = 'Gênant (Lumière lunaire intense)';
  } else if (phaseNorm < 0.72) {
    phaseName = 'Gibbeuse décroissante';
    emoji = '🌖';
    impact = 'Gênant (Lumière lunaire intense)';
  } else if (phaseNorm < 0.78) {
    phaseName = 'Dernier quartier';
    emoji = '🌗';
    impact = 'Modéré';
  } else {
    phaseName = 'Dernier croissant';
    emoji = '🌘';
    impact = 'Favorable (Ciel sombre)';
  }

  return {
    phaseName,
    illuminationPercent,
    ageDays: Math.round(phaseCycle * 10) / 10,
    impactOnSeeing: impact,
    emoji
  };
}

/**
 * Calculates sun elevation to determine darkness conditions (day, civil, nautical, astronomical twilight, night)
 */
export function calculateSunAltitude(date: Date, latDeg: number, lonDeg: number): {
  altitudeDeg: number;
  skyState: 'Nuit noire astronomique' | 'Crépuscule astronomique' | 'Crépuscule nautique' | 'Crépuscule civil' | 'Jour';
  isNight: boolean;
} {
  const jd = getJulianDate(date);
  const d = jd - 2451545.0;

  // Approximate Sun coordinates
  const meanAnomaly = (357.529 + 0.98560028 * d) % 360;
  const meanLongitude = (280.459 + 0.98564736 * d) % 360;
  const eclipticLongitude = (meanLongitude + 1.915 * Math.sin(meanAnomaly * Math.PI / 180)) % 360;
  const obliquity = 23.439 - 0.00000036 * d;

  const sinDec = Math.sin(obliquity * Math.PI / 180) * Math.sin(eclipticLongitude * Math.PI / 180);
  const decRad = Math.asin(sinDec);
  const decDeg = decRad * 180 / Math.PI;

  const cosDec = Math.cos(decRad);
  const sinRA = (Math.cos(obliquity * Math.PI / 180) * Math.sin(eclipticLongitude * Math.PI / 180)) / cosDec;
  const cosRA = Math.cos(eclipticLongitude * Math.PI / 180) / cosDec;
  let raHours = (Math.atan2(sinRA, cosRA) * 180 / Math.PI) / 15;
  if (raHours < 0) raHours += 24;

  const lst = calculateLocalSiderealTime(date, lonDeg);
  const altAz = calculateAltAz(raHours, decDeg, latDeg, lst);
  const alt = altAz.altitudeDeg;

  let skyState: 'Nuit noire astronomique' | 'Crépuscule astronomique' | 'Crépuscule nautique' | 'Crépuscule civil' | 'Jour' = 'Jour';
  let isNight = false;

  if (alt < -18) {
    skyState = 'Nuit noire astronomique';
    isNight = true;
  } else if (alt < -12) {
    skyState = 'Crépuscule astronomique';
    isNight = true;
  } else if (alt < -6) {
    skyState = 'Crépuscule nautique';
    isNight = false;
  } else if (alt < 0) {
    skyState = 'Crépuscule civil';
    isNight = false;
  } else {
    skyState = 'Jour';
    isNight = false;
  }

  return {
    altitudeDeg: Math.round(alt * 10) / 10,
    skyState,
    isNight
  };
}

/**
 * Returns current meteor showers active for the provided date
 */
export function getActiveMeteorShowers(date: Date): Array<MeteorShower & { daysToPeak: number; isPeakingTonight: boolean }> {
  const month = date.getMonth() + 1; // 1-12
  const day = date.getDate();

  return METEOR_SHOWERS.map((shower) => {
    // Check if within date range (handling showers spanning new year)
    let isActive = false;
    if (shower.startMonth <= shower.endMonth) {
      isActive = (month > shower.startMonth || (month === shower.startMonth && day >= shower.startDay)) &&
                 (month < shower.endMonth || (month === shower.endMonth && day <= shower.endDay));
    } else {
      // Wraps around year end (e.g. Quadrantids Dec-Jan)
      isActive = (month === shower.startMonth && day >= shower.startDay) ||
                 (month === shower.endMonth && day <= shower.endDay);
    }

    const isPeakingTonight = shower.peakMonth === month && Math.abs(shower.peakDay - day) <= 1;
    const daysToPeak = Math.abs((shower.peakMonth - month) * 30 + (shower.peakDay - day));

    return {
      ...shower,
      daysToPeak,
      isPeakingTonight,
      isActive
    };
  }).filter((s) => s.isActive || s.daysToPeak < 15);
}
