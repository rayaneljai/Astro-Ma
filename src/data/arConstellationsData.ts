import * as Astronomy from 'astronomy-engine';

export type ArRenderFilter = 'spectral' | 'stellar-age' | 'cosmic-distance';

export interface ArStar {
  id: string;
  name: string;
  raHours: number; // Right Ascension in hours (0..24)
  decDeg: number; // Declination in degrees (-90..+90)
  magnitude: number;
  spectral: string;
  distanceLy: string;
  distanceValueLy: number; // Numeric distance in light-years
  ageMyr: number; // Estimated stellar age in Millions of Years (Ma)
  ageLabelFr: string;
  ageLabelEn: string;
  stageFr: string;
  stageEn: string;
  color: string;
  constellationId: string;
}

export interface ArConstellation {
  id: string;
  nameFr: string;
  nameEn: string;
  seasonFr: string;
  seasonEn: string;
  mythFr: string;
  mythEn: string;
  color: string;
  edges: Array<[string, string]>;
}

export interface ProjectedStar extends ArStar {
  azDeg: number;
  altDeg: number;
  screenX: number;
  screenY: number;
  visibleInFov: boolean;
  aboveHorizon: boolean;
}

export interface ObserverLocationPreset {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export const OBSERVER_LOCATION_PRESETS: ObserverLocationPreset[] = [
  { id: 'paris', name: 'Paris, France', lat: 48.8566, lng: 2.3522 },
  { id: 'montreal', name: 'Montréal, Canada', lat: 45.5017, lng: -73.5673 },
  { id: 'atacama', name: 'Désert d’Atacama, Chili', lat: -23.0234, lng: -67.7538 },
  { id: 'maunakea', name: 'Mauna Kea, Hawaï', lat: 19.8207, lng: -155.4681 },
  { id: 'tromso', name: 'Tromsø, Norvège', lat: 69.6492, lng: 18.9553 },
  { id: 'tokyo', name: 'Tokyo, Japon', lat: 35.6762, lng: 139.6503 },
];

export function getAgeCategoryColor(ageMyr: number): string {
  if (ageMyr < 150) return '#38bdf8'; // Young hot stars (< 150 Ma)
  if (ageMyr <= 2000) return '#34d399'; // Intermediate main sequence (150 Ma - 2 Ga)
  return '#fb923c'; // Evolved / older stars (> 2 Ga)
}

export function getDistanceCategoryColor(distanceValueLy: number): string {
  if (distanceValueLy < 100) return '#34d399'; // Solar neighborhood (< 100 ly)
  if (distanceValueLy <= 500) return '#38bdf8'; // Mid-range galactic (100 - 500 ly)
  return '#a78bfa'; // Deep stellar beacons (> 500 ly)
}

export const AR_CONSTELLATIONS: ArConstellation[] = [
  {
    id: 'ursa-major',
    nameFr: 'Grande Ourse',
    nameEn: 'Ursa Major',
    seasonFr: 'Circumpolaire (Nord)',
    seasonEn: 'Circumpolar (North)',
    mythFr: 'Ses 7 étoiles principales forment la Grande Casserole, pointant directement vers l’étoile Polaire.',
    mythEn: 'Its 7 bright stars form the Big Dipper, pointing straight toward Polaris.',
    color: '#38bdf8',
    edges: [
      ['dubhe', 'merak'],
      ['merak', 'phecda'],
      ['phecda', 'megrez'],
      ['megrez', 'dubhe'],
      ['megrez', 'alioth'],
      ['alioth', 'mizar'],
      ['mizar', 'alkaid'],
    ],
  },
  {
    id: 'ursa-minor',
    nameFr: 'Petite Ourse',
    nameEn: 'Ursa Minor',
    seasonFr: 'Toute l’année (Nord)',
    seasonEn: 'Year-round (North)',
    mythFr: 'Abrite Polaris, notre étoile Polaire alignée à moins d’un degré de l’axe de rotation terrestre.',
    mythEn: 'Home to Polaris, our North Star aligned within 1 degree of Earth’s rotational axis.',
    color: '#fde047',
    edges: [
      ['polaris', 'yildun'],
      ['yildun', 'epsilon-umi'],
      ['epsilon-umi', 'zeta-umi'],
      ['zeta-umi', 'eta-umi'],
      ['eta-umi', 'pherkad'],
      ['pherkad', 'kochab'],
      ['kochab', 'zeta-umi'],
    ],
  },
  {
    id: 'cassiopeia',
    nameFr: 'Cassiopée',
    nameEn: 'Cassiopeia',
    seasonFr: 'Automne / Circumpolaire',
    seasonEn: 'Autumn / Circumpolar',
    mythFr: 'Reconnaissable à son grand W céleste traversé par le bras stellaire de la Voie Lactée.',
    mythEn: 'Iconic W-shaped constellation embedded in the Milky Way plane.',
    color: '#c084fc',
    edges: [
      ['caph', 'schedar'],
      ['schedar', 'gamma-cas'],
      ['gamma-cas', 'ruchbah'],
      ['ruchbah', 'segin'],
    ],
  },
  {
    id: 'orion',
    nameFr: 'Orion',
    nameEn: 'Orion',
    seasonFr: 'Hiver',
    seasonEn: 'Winter',
    mythFr: 'Dominée par Bételgeuse, Rigel et les trois rois mages formant la célèbre ceinture d’Orion.',
    mythEn: 'Dominated by Betelgeuse, Rigel, and the iconic three-star Orion’s Belt.',
    color: '#fb923c',
    edges: [
      ['betelgeuse', 'bellatrix'],
      ['betelgeuse', 'alnitak'],
      ['bellatrix', 'mintaka'],
      ['alnitak', 'alnilam'],
      ['alnilam', 'mintaka'],
      ['alnitak', 'saiph'],
      ['mintaka', 'rigel'],
      ['saiph', 'rigel'],
    ],
  },
  {
    id: 'cygnus',
    nameFr: 'Cygne',
    nameEn: 'Cygnus',
    seasonFr: 'Été / Automne',
    seasonEn: 'Summer / Autumn',
    mythFr: 'La Croix du Nord : Deneb forme l’un des sommets du Triangle d’Été avec Véga et Altaïr.',
    mythEn: 'The Northern Cross: Deneb anchors the Summer Triangle alongside Vega and Altair.',
    color: '#2dd4bf',
    edges: [
      ['deneb', 'sadr'],
      ['sadr', 'albireo'],
      ['gienah-cyg', 'sadr'],
      ['sadr', 'fawaris'],
    ],
  },
  {
    id: 'lyra',
    nameFr: 'Lyre',
    nameEn: 'Lyra',
    seasonFr: 'Été',
    seasonEn: 'Summer',
    mythFr: 'Contient Véga, cinquième étoile la plus brillante du ciel nocturne et référence de magnitude 0.',
    mythEn: 'Contains Vega, the fifth-brightest star in the night sky and photometric zero reference.',
    color: '#60a5fa',
    edges: [
      ['vega', 'epsilon-lyr'],
      ['vega', 'zeta-lyr'],
      ['zeta-lyr', 'sheliak'],
      ['sheliak', 'sulafat'],
      ['sulafat', 'delta-lyr'],
      ['delta-lyr', 'zeta-lyr'],
    ],
  },
  {
    id: 'aquila',
    nameFr: 'Aigle',
    nameEn: 'Aquila',
    seasonFr: 'Été',
    seasonEn: 'Summer',
    mythFr: 'Altaïr est une étoile blanche en rotation si rapide qu’elle s’aplatit aux pôles.',
    mythEn: 'Altair spins so rapidly that its equatorial diameter bulges visibly outward.',
    color: '#34d399',
    edges: [
      ['tarazed', 'altair'],
      ['altair', 'alshain'],
      ['altair', 'delta-aql'],
      ['delta-aql', 'theta-aql'],
    ],
  },
  {
    id: 'taurus',
    nameFr: 'Taureau',
    nameEn: 'Taurus',
    seasonFr: 'Hiver',
    seasonEn: 'Winter',
    mythFr: 'Abrite l’œil orangé Aldébaran, l’amas des Hyades et les célèbres Pléiades.',
    mythEn: 'Features fiery Aldebaran, the Hyades cluster, and the Pleiades star cluster.',
    color: '#f87171',
    edges: [
      ['elnath', 'aldebaran'],
      ['aldebaran', 'ain'],
      ['ain', 'zeta-tau'],
      ['aldebaran', 'pleiades'],
    ],
  },
  {
    id: 'scorpius',
    nameFr: 'Scorpion',
    nameEn: 'Scorpius',
    seasonFr: 'Été (Sud)',
    seasonEn: 'Summer (South)',
    mythFr: 'Au cœur du bulbe galactique, guidée par la supergéante rouge Antarès.',
    mythEn: 'Lies near the Milky Way galactic core, led by the red supergiant Antares.',
    color: '#fb7185',
    edges: [
      ['graffias', 'dschubba'],
      ['dschubba', 'antares'],
      ['antares', 'epsilon-sco'],
      ['epsilon-sco', 'sargas'],
      ['sargas', 'shaula'],
    ],
  },
];

export const AR_STARS: ArStar[] = [
  // Ursa Major
  { id: 'dubhe', name: 'Dubhe', raHours: 11.062, decDeg: 61.751, magnitude: 1.79, spectral: 'K0 III', distanceLy: '123 al', distanceValueLy: 123, ageMyr: 2800, ageLabelFr: '~2,8 Ga', ageLabelEn: '~2.8 Gyr', stageFr: 'Géante orange évoluée', stageEn: 'Evolved orange giant', color: '#fed7aa', constellationId: 'ursa-major' },
  { id: 'merak', name: 'Merak', raHours: 11.031, decDeg: 56.382, magnitude: 2.37, spectral: 'A1 V', distanceLy: '79 al', distanceValueLy: 79, ageMyr: 500, ageLabelFr: '~500 Ma', ageLabelEn: '~500 Myr', stageFr: 'Séquence principale blanche', stageEn: 'White main sequence', color: '#e0f2fe', constellationId: 'ursa-major' },
  { id: 'phecda', name: 'Phecda', raHours: 11.897, decDeg: 53.695, magnitude: 2.44, spectral: 'A0 Ve', distanceLy: '83 al', distanceValueLy: 83, ageMyr: 300, ageLabelFr: '~300 Ma', ageLabelEn: '~300 Myr', stageFr: 'Étoile blanche rapide', stageEn: 'Rapid-rotator A star', color: '#e0f2fe', constellationId: 'ursa-major' },
  { id: 'megrez', name: 'Megrez', raHours: 12.257, decDeg: 57.033, magnitude: 3.31, spectral: 'A3 V', distanceLy: '80 al', distanceValueLy: 80, ageMyr: 300, ageLabelFr: '~300 Ma', ageLabelEn: '~300 Myr', stageFr: 'Courant Grande Ourse', stageEn: 'Ursa Major moving group', color: '#f8fafc', constellationId: 'ursa-major' },
  { id: 'alioth', name: 'Alioth', raHours: 12.900, decDeg: 55.960, magnitude: 1.77, spectral: 'A1 III', distanceLy: '82 al', distanceValueLy: 82, ageMyr: 300, ageLabelFr: '~300 Ma', ageLabelEn: '~300 Myr', stageFr: 'Étoile Ap magnétique', stageEn: 'Magnetic Ap star', color: '#dbeafe', constellationId: 'ursa-major' },
  { id: 'mizar', name: 'Mizar', raHours: 13.399, decDeg: 54.925, magnitude: 2.23, spectral: 'A2 V', distanceLy: '78 al', distanceValueLy: 78, ageMyr: 370, ageLabelFr: '~370 Ma', ageLabelEn: '~370 Myr', stageFr: 'Système quadruple', stageEn: 'Quadruple star system', color: '#e0f2fe', constellationId: 'ursa-major' },
  { id: 'alkaid', name: 'Alkaïd', raHours: 13.792, decDeg: 49.313, magnitude: 1.86, spectral: 'B3 V', distanceLy: '104 al', distanceValueLy: 104, ageMyr: 10, ageLabelFr: '~10 Ma', ageLabelEn: '~10 Myr', stageFr: 'Jeune étoile bleue B', stageEn: 'Young B-type blue star', color: '#bae6fd', constellationId: 'ursa-major' },

  // Ursa Minor
  { id: 'polaris', name: 'Polaris (Étoile Polaire)', raHours: 2.530, decDeg: 89.264, magnitude: 1.98, spectral: 'F7 Ib', distanceLy: '433 al', distanceValueLy: 433, ageMyr: 70, ageLabelFr: '~70 Ma', ageLabelEn: '~70 Myr', stageFr: 'Supergéante céphéide', stageEn: 'Cepheid supergiant', color: '#fef08a', constellationId: 'ursa-minor' },
  { id: 'yildun', name: 'Yildun', raHours: 17.537, decDeg: 86.586, magnitude: 4.35, spectral: 'A1 V', distanceLy: '172 al', distanceValueLy: 172, ageMyr: 250, ageLabelFr: '~250 Ma', ageLabelEn: '~250 Myr', stageFr: 'Séquence principale A1', stageEn: 'A1 main sequence', color: '#f1f5f9', constellationId: 'ursa-minor' },
  { id: 'epsilon-umi', name: 'Epsilon UMi', raHours: 16.766, decDeg: 82.037, magnitude: 4.21, spectral: 'G5 III', distanceLy: '347 al', distanceValueLy: 347, ageMyr: 1800, ageLabelFr: '~1,8 Ga', ageLabelEn: '~1.8 Gyr', stageFr: 'Binaire à éclipses G5', stageEn: 'G5 eclipsing binary', color: '#fef08a', constellationId: 'ursa-minor' },
  { id: 'zeta-umi', name: 'Alifa al Farkadain', raHours: 15.734, decDeg: 77.794, magnitude: 4.32, spectral: 'A3 V', distanceLy: '376 al', distanceValueLy: 376, ageMyr: 180, ageLabelFr: '~180 Ma', ageLabelEn: '~180 Myr', stageFr: 'Sous-géante blanche', stageEn: 'White subgiant', color: '#e2e8f0', constellationId: 'ursa-minor' },
  { id: 'eta-umi', name: 'Anwar al Farkadain', raHours: 16.292, decDeg: 75.755, magnitude: 4.95, spectral: 'F5 V', distanceLy: '97 al', distanceValueLy: 97, ageMyr: 2100, ageLabelFr: '~2,1 Ga', ageLabelEn: '~2.1 Gyr', stageFr: 'Naine jaune-blanche', stageEn: 'Yellow-white dwarf', color: '#fef9c3', constellationId: 'ursa-minor' },
  { id: 'pherkad', name: 'Pherkad', raHours: 15.345, decDeg: 71.834, magnitude: 3.05, spectral: 'A3 II', distanceLy: '487 al', distanceValueLy: 487, ageMyr: 110, ageLabelFr: '~110 Ma', ageLabelEn: '~110 Myr', stageFr: 'Géante lumineuse A3', stageEn: 'Bright A3 giant', color: '#e0f2fe', constellationId: 'ursa-minor' },
  { id: 'kochab', name: 'Kochab', raHours: 14.845, decDeg: 74.155, magnitude: 2.08, spectral: 'K4 III', distanceLy: '131 al', distanceValueLy: 131, ageMyr: 2950, ageLabelFr: '~2,95 Ga', ageLabelEn: '~2.95 Gyr', stageFr: 'Géante orange K4', stageEn: 'K4 orange giant', color: '#fdba74', constellationId: 'ursa-minor' },

  // Cassiopeia
  { id: 'caph', name: 'Caph', raHours: 0.153, decDeg: 59.150, magnitude: 2.28, spectral: 'F2 III', distanceLy: '54 al', distanceValueLy: 54, ageMyr: 1200, ageLabelFr: '~1,2 Ga', ageLabelEn: '~1.2 Gyr', stageFr: 'Sous-géante pulsante', stageEn: 'Delta Scuti subgiant', color: '#fef08a', constellationId: 'cassiopeia' },
  { id: 'schedar', name: 'Schedar', raHours: 0.675, decDeg: 56.537, magnitude: 2.24, spectral: 'K0 IIIa', distanceLy: '228 al', distanceValueLy: 228, ageMyr: 2500, ageLabelFr: '~2,5 Ga', ageLabelEn: '~2.5 Gyr', stageFr: 'Géante orange froide', stageEn: 'Cool orange giant', color: '#fdba74', constellationId: 'cassiopeia' },
  { id: 'gamma-cas', name: 'Gamma Cas (Navi)', raHours: 0.945, decDeg: 60.717, magnitude: 2.15, spectral: 'B0 IVe', distanceLy: '550 al', distanceValueLy: 550, ageMyr: 8, ageLabelFr: '~8 Ma', ageLabelEn: '~8 Myr', stageFr: 'Étoile Be éruptive', stageEn: 'Eruptive Be star', color: '#bae6fd', constellationId: 'cassiopeia' },
  { id: 'ruchbah', name: 'Ruchbah', raHours: 1.430, decDeg: 60.235, magnitude: 2.68, spectral: 'A5 V', distanceLy: '99 al', distanceValueLy: 99, ageMyr: 600, ageLabelFr: '~600 Ma', ageLabelEn: '~600 Myr', stageFr: 'Binaire à éclipses', stageEn: 'Eclipsing binary', color: '#e0f2fe', constellationId: 'cassiopeia' },
  { id: 'segin', name: 'Segin', raHours: 1.907, decDeg: 63.670, magnitude: 3.37, spectral: 'B3 III', distanceLy: '410 al', distanceValueLy: 410, ageMyr: 65, ageLabelFr: '~65 Ma', ageLabelEn: '~65 Myr', stageFr: 'Géante bleue chaude', stageEn: 'Hot blue giant', color: '#bae6fd', constellationId: 'cassiopeia' },

  // Orion
  { id: 'betelgeuse', name: 'Bételgeuse', raHours: 5.919, decDeg: 7.407, magnitude: 0.42, spectral: 'M1 Ia', distanceLy: '548 al', distanceValueLy: 548, ageMyr: 9, ageLabelFr: '~9 Ma', ageLabelEn: '~9 Myr', stageFr: 'Supergéante rouge pré-supernova', stageEn: 'Red supergiant (late stage)', color: '#fb7185', constellationId: 'orion' },
  { id: 'bellatrix', name: 'Bellatrix', raHours: 5.419, decDeg: 6.350, magnitude: 1.64, spectral: 'B2 III', distanceLy: '250 al', distanceValueLy: 250, ageMyr: 25, ageLabelFr: '~25 Ma', ageLabelEn: '~25 Myr', stageFr: 'Géante bleue massive', stageEn: 'Massive blue giant', color: '#bae6fd', constellationId: 'orion' },
  { id: 'mintaka', name: 'Mintaka', raHours: 5.533, decDeg: -0.299, magnitude: 2.23, spectral: 'O9.5 II', distanceLy: '1 200 al', distanceValueLy: 1200, ageMyr: 6, ageLabelFr: '~6 Ma', ageLabelEn: '~6 Myr', stageFr: 'Jeune supergéante O', stageEn: 'Young O-type supergiant', color: '#93c5fd', constellationId: 'orion' },
  { id: 'alnilam', name: 'Alnilam', raHours: 5.603, decDeg: -1.202, magnitude: 1.69, spectral: 'B0 Ia', distanceLy: '2 000 al', distanceValueLy: 2000, ageMyr: 5.7, ageLabelFr: '~5,7 Ma', ageLabelEn: '~5.7 Myr', stageFr: 'Supergéante bleue extrême', stageEn: 'Extreme blue supergiant', color: '#93c5fd', constellationId: 'orion' },
  { id: 'alnitak', name: 'Alnitak', raHours: 5.679, decDeg: -1.943, magnitude: 1.77, spectral: 'O9.7 Ib', distanceLy: '1 260 al', distanceValueLy: 1260, ageMyr: 6.4, ageLabelFr: '~6,4 Ma', ageLabelEn: '~6.4 Myr', stageFr: 'Système triple O/B', stageEn: 'Triple O/B system', color: '#93c5fd', constellationId: 'orion' },
  { id: 'saiph', name: 'Saïph', raHours: 5.796, decDeg: -9.670, magnitude: 2.09, spectral: 'B0.5 Ia', distanceLy: '650 al', distanceValueLy: 650, ageMyr: 11, ageLabelFr: '~11 Ma', ageLabelEn: '~11 Myr', stageFr: 'Supergéante bleue', stageEn: 'Blue supergiant', color: '#bae6fd', constellationId: 'orion' },
  { id: 'rigel', name: 'Rigel', raHours: 5.242, decDeg: -8.202, magnitude: 0.13, spectral: 'B8 Ia', distanceLy: '863 al', distanceValueLy: 863, ageMyr: 8, ageLabelFr: '~8 Ma', ageLabelEn: '~8 Myr', stageFr: 'Supergéante bleue brillante', stageEn: 'Luminous blue supergiant', color: '#7dd3fc', constellationId: 'orion' },

  // Cygnus
  { id: 'deneb', name: 'Deneb', raHours: 20.690, decDeg: 45.280, magnitude: 1.25, spectral: 'A2 Ia', distanceLy: '2 615 al', distanceValueLy: 2615, ageMyr: 10, ageLabelFr: '~10 Ma', ageLabelEn: '~10 Myr', stageFr: 'Supergéante blanche lointaine', stageEn: 'Distant white supergiant', color: '#f8fafc', constellationId: 'cygnus' },
  { id: 'sadr', name: 'Sadr', raHours: 20.370, decDeg: 40.257, magnitude: 2.23, spectral: 'F8 Ib', distanceLy: '1 800 al', distanceValueLy: 1800, ageMyr: 12, ageLabelFr: '~12 Ma', ageLabelEn: '~12 Myr', stageFr: 'Supergéante jaune', stageEn: 'Yellow supergiant', color: '#fef08a', constellationId: 'cygnus' },
  { id: 'albireo', name: 'Albiréo', raHours: 19.512, decDeg: 27.960, magnitude: 3.05, spectral: 'K3 II', distanceLy: '430 al', distanceValueLy: 430, ageMyr: 100, ageLabelFr: '~100 Ma', ageLabelEn: '~100 Myr', stageFr: 'Double or & saphir', stageEn: 'Gold & sapphire binary', color: '#fdba74', constellationId: 'cygnus' },
  { id: 'gienah-cyg', name: 'Gienah Cygni', raHours: 20.770, decDeg: 33.970, magnitude: 2.48, spectral: 'K0 III', distanceLy: '72 al', distanceValueLy: 72, ageMyr: 1400, ageLabelFr: '~1,4 Ga', ageLabelEn: '~1.4 Gyr', stageFr: 'Géante K0 proche', stageEn: 'Nearby K0 giant', color: '#fed7aa', constellationId: 'cygnus' },
  { id: 'fawaris', name: 'Fawaris (Delta Cyg)', raHours: 19.749, decDeg: 45.131, magnitude: 2.87, spectral: 'B9.5 III', distanceLy: '165 al', distanceValueLy: 165, ageMyr: 220, ageLabelFr: '~220 Ma', ageLabelEn: '~220 Myr', stageFr: 'Géante bleu-blanc', stageEn: 'Blue-white giant', color: '#e0f2fe', constellationId: 'cygnus' },

  // Lyra
  { id: 'vega', name: 'Véga', raHours: 18.616, decDeg: 38.784, magnitude: 0.03, spectral: 'A0 Va', distanceLy: '25 al', distanceValueLy: 25, ageMyr: 455, ageLabelFr: '~455 Ma', ageLabelEn: '~455 Myr', stageFr: 'Étoile étalon avec disque', stageEn: 'Zero-mag standard with debris disk', color: '#bae6fd', constellationId: 'lyra' },
  { id: 'epsilon-lyr', name: 'Epsilon Lyrae', raHours: 18.740, decDeg: 39.670, magnitude: 4.67, spectral: 'A4 V', distanceLy: '162 al', distanceValueLy: 162, ageMyr: 650, ageLabelFr: '~650 Ma', ageLabelEn: '~650 Myr', stageFr: 'Double-double stellaire', stageEn: 'Double-double star system', color: '#e2e8f0', constellationId: 'lyra' },
  { id: 'zeta-lyr', name: 'Zeta Lyrae', raHours: 18.746, decDeg: 37.605, magnitude: 4.34, spectral: 'Am', distanceLy: '154 al', distanceValueLy: 154, ageMyr: 720, ageLabelFr: '~720 Ma', ageLabelEn: '~720 Myr', stageFr: 'Étoile à raies métalliques', stageEn: 'Metallic-line Am star', color: '#f1f5f9', constellationId: 'lyra' },
  { id: 'sheliak', name: 'Sheliak', raHours: 18.835, decDeg: 33.363, magnitude: 3.52, spectral: 'B7 Ve', distanceLy: '960 al', distanceValueLy: 960, ageMyr: 22, ageLabelFr: '~22 Ma', ageLabelEn: '~22 Myr', stageFr: 'Binaire en transfert de masse', stageEn: 'Mass-transferring binary', color: '#bae6fd', constellationId: 'lyra' },
  { id: 'sulafat', name: 'Sulafat', raHours: 18.982, decDeg: 32.690, magnitude: 3.25, spectral: 'B9 III', distanceLy: '620 al', distanceValueLy: 620, ageMyr: 120, ageLabelFr: '~120 Ma', ageLabelEn: '~120 Myr', stageFr: 'Géante B9 rapide', stageEn: 'Fast-spinning B9 giant', color: '#e0f2fe', constellationId: 'lyra' },
  { id: 'delta-lyr', name: 'Delta² Lyrae', raHours: 18.908, decDeg: 36.899, magnitude: 4.22, spectral: 'M4 II', distanceLy: '900 al', distanceValueLy: 900, ageMyr: 75, ageLabelFr: '~75 Ma', ageLabelEn: '~75 Myr', stageFr: 'Géante rouge lumineuse', stageEn: 'Bright red giant', color: '#fca5a5', constellationId: 'lyra' },

  // Aquila
  { id: 'altair', name: 'Altaïr', raHours: 19.846, decDeg: 8.868, magnitude: 0.76, spectral: 'A7 V', distanceLy: '16,7 al', distanceValueLy: 16.7, ageMyr: 1200, ageLabelFr: '~1,2 Ga', ageLabelEn: '~1.2 Gyr', stageFr: 'Voisin solaire aplati', stageEn: 'Oblate solar-neighborhood A7V', color: '#f8fafc', constellationId: 'aquila' },
  { id: 'tarazed', name: 'Tarazed', raHours: 19.771, decDeg: 10.613, magnitude: 2.72, spectral: 'K3 II', distanceLy: '460 al', distanceValueLy: 460, ageMyr: 105, ageLabelFr: '~105 Ma', ageLabelEn: '~105 Myr', stageFr: 'Géante lumineuse orange', stageEn: 'Bright orange giant', color: '#fdba74', constellationId: 'aquila' },
  { id: 'alshain', name: 'Alshain', raHours: 19.922, decDeg: 6.407, magnitude: 3.71, spectral: 'G8 IV', distanceLy: '45 al', distanceValueLy: 45, ageMyr: 4300, ageLabelFr: '~4,3 Ga', ageLabelEn: '~4.3 Gyr', stageFr: 'Sous-géante type solaire', stageEn: 'Solar-analog subgiant', color: '#fef08a', constellationId: 'aquila' },
  { id: 'delta-aql', name: 'Delta Aquilae', raHours: 19.425, decDeg: 3.115, magnitude: 3.36, spectral: 'F0 IV', distanceLy: '50 al', distanceValueLy: 50, ageMyr: 1500, ageLabelFr: '~1,5 Ga', ageLabelEn: '~1.5 Gyr', stageFr: 'Sous-géante F0', stageEn: 'F0 subgiant', color: '#fef9c3', constellationId: 'aquila' },
  { id: 'theta-aql', name: 'Theta Aquilae', raHours: 20.188, decDeg: -0.821, magnitude: 3.24, spectral: 'B9.5 III', distanceLy: '287 al', distanceValueLy: 287, ageMyr: 200, ageLabelFr: '~200 Ma', ageLabelEn: '~200 Myr', stageFr: 'Binaire spectroscopique', stageEn: 'Spectroscopic binary', color: '#e0f2fe', constellationId: 'aquila' },

  // Taurus
  { id: 'aldebaran', name: 'Aldébaran', raHours: 4.599, decDeg: 16.509, magnitude: 0.86, spectral: 'K5 III', distanceLy: '65 al', distanceValueLy: 65, ageMyr: 6400, ageLabelFr: '~6,4 Ga', ageLabelEn: '~6.4 Gyr', stageFr: 'Vieille géante rouge-orange', stageEn: 'Ancient orange-red giant', color: '#fb923c', constellationId: 'taurus' },
  { id: 'elnath', name: 'Elnath', raHours: 5.438, decDeg: 28.607, magnitude: 1.65, spectral: 'B7 III', distanceLy: '134 al', distanceValueLy: 134, ageMyr: 100, ageLabelFr: '~100 Ma', ageLabelEn: '~100 Myr', stageFr: 'Géante bleue B7', stageEn: 'B7 blue giant', color: '#bae6fd', constellationId: 'taurus' },
  { id: 'ain', name: 'Ain (Hyades)', raHours: 4.477, decDeg: 19.180, magnitude: 3.53, spectral: 'G9.5 III', distanceLy: '146 al', distanceValueLy: 146, ageMyr: 625, ageLabelFr: '~625 Ma', ageLabelEn: '~625 Myr', stageFr: 'Géante des Hyades + exoplanète', stageEn: 'Hyades giant with exoplanet', color: '#fde047', constellationId: 'taurus' },
  { id: 'zeta-tau', name: 'Tianguan (Zeta Tau)', raHours: 5.627, decDeg: 21.143, magnitude: 2.97, spectral: 'B2 III', distanceLy: '440 al', distanceValueLy: 440, ageMyr: 25, ageLabelFr: '~25 Ma', ageLabelEn: '~25 Myr', stageFr: 'Étoile Be à disque gazeux', stageEn: 'Be star with gas disk', color: '#93c5fd', constellationId: 'taurus' },
  { id: 'pleiades', name: 'Les Pléiades (M45)', raHours: 3.790, decDeg: 24.117, magnitude: 1.60, spectral: 'Amas B', distanceLy: '444 al', distanceValueLy: 444, ageMyr: 115, ageLabelFr: '~115 Ma', ageLabelEn: '~115 Myr', stageFr: 'Jeune amas ouvert bleu', stageEn: 'Young blue open cluster', color: '#7dd3fc', constellationId: 'taurus' },

  // Scorpius
  { id: 'antares', name: 'Antarès', raHours: 16.490, decDeg: -26.432, magnitude: 0.96, spectral: 'M1 Iab', distanceLy: '550 al', distanceValueLy: 550, ageMyr: 11, ageLabelFr: '~11 Ma', ageLabelEn: '~11 Myr', stageFr: 'Supergéante rouge colossale', stageEn: 'Colossal red supergiant', color: '#f87171', constellationId: 'scorpius' },
  { id: 'graffias', name: 'Acrab (Graffias)', raHours: 16.091, decDeg: -19.805, magnitude: 2.56, spectral: 'B1 V', distanceLy: '400 al', distanceValueLy: 400, ageMyr: 10, ageLabelFr: '~10 Ma', ageLabelEn: '~10 Myr', stageFr: 'Système sextuple jeune', stageEn: 'Young sextuple star system', color: '#93c5fd', constellationId: 'scorpius' },
  { id: 'dschubba', name: 'Dschubba', raHours: 16.005, decDeg: -22.622, magnitude: 2.29, spectral: 'B0.3 IV', distanceLy: '490 al', distanceValueLy: 490, ageMyr: 10, ageLabelFr: '~10 Ma', ageLabelEn: '~10 Myr', stageFr: 'Sous-géante B active', stageEn: 'Active B subgiant', color: '#bae6fd', constellationId: 'scorpius' },
  { id: 'epsilon-sco', name: 'Larawag', raHours: 16.836, decDeg: -34.293, magnitude: 2.29, spectral: 'K1 III', distanceLy: '64 al', distanceValueLy: 64, ageMyr: 4500, ageLabelFr: '~4,5 Ga', ageLabelEn: '~4.5 Gyr', stageFr: 'Vieille géante orange', stageEn: 'Mature orange giant', color: '#fdba74', constellationId: 'scorpius' },
  { id: 'sargas', name: 'Sargas', raHours: 17.622, decDeg: -42.998, magnitude: 1.86, spectral: 'F0 II', distanceLy: '270 al', distanceValueLy: 270, ageMyr: 75, ageLabelFr: '~75 Ma', ageLabelEn: '~75 Myr', stageFr: 'Géante lumineuse F0', stageEn: 'Bright F0 giant', color: '#fef9c3', constellationId: 'scorpius' },
  { id: 'shaula', name: 'Shaula', raHours: 17.560, decDeg: -37.104, magnitude: 1.62, spectral: 'B1.5 IV', distanceLy: '570 al', distanceValueLy: 570, ageMyr: 12, ageLabelFr: '~12 Ma', ageLabelEn: '~12 Myr', stageFr: 'Triple stellaire massive', stageEn: 'Massive triple system', color: '#93c5fd', constellationId: 'scorpius' },
];

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/**
 * Greenwich Mean Sidereal Time (in degrees) from Date
 */
export function getLocalSiderealTimeDeg(date: Date, lngDeg: number): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const d = jd - 2451545.0;
  let gmst = 280.46061837 + 360.98564736629 * d;
  gmst = ((gmst % 360) + 360) % 360;
  return ((gmst + lngDeg) % 360 + 360) % 360;
}

/**
 * Converts J2000 RA/Dec to Horizon Altitude/Azimuth (degrees)
 */
export function equatorialToHorizontal(
  raHours: number,
  decDeg: number,
  latDeg: number,
  lstDeg: number
): { altDeg: number; azDeg: number } {
  const raDeg = raHours * 15;
  const haRad = ((lstDeg - raDeg + 360) % 360) * DEG2RAD;
  const decRad = decDeg * DEG2RAD;
  const latRad = latDeg * DEG2RAD;

  const sinAlt =
    Math.sin(decRad) * Math.sin(latRad) +
    Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const altDeg = altRad * RAD2DEG;

  const cosAlt = Math.max(1e-5, Math.cos(altRad));
  const cosAz =
    (Math.sin(decRad) - Math.sin(altRad) * Math.sin(latRad)) /
    (cosAlt * Math.cos(latRad));
  let azDeg = Math.acos(Math.max(-1, Math.min(1, cosAz))) * RAD2DEG;
  if (Math.sin(haRad) > 0) {
    azDeg = 360 - azDeg;
  }

  return { altDeg, azDeg };
}

export interface ProjectedSolarBody {
  id: string;
  nameFr: string;
  nameEn: string;
  symbol: string;
  color: string;
  azDeg: number;
  altDeg: number;
  raHours: number;
  decDeg: number;
  magnitude: number;
  phaseFraction?: number;
  screenX: number;
  screenY: number;
  visibleInFov: boolean;
  aboveHorizon: boolean;
}

/**
 * Local Sidereal Time in hours [0, 24) computed via astronomy-engine
 */
export function getLocalSiderealTimeHours(date: Date, lngDeg: number): number {
  const gstHours = Astronomy.SiderealTime(date);
  return (((gstHours + lngDeg / 15) % 24) + 24) % 24;
}

/**
 * Projects any horizontal (azDeg, altDeg) direction onto the camera viewport
 */
export function projectHorizontalToViewport(
  azDeg: number,
  altDeg: number,
  camAzDeg: number,
  camAltDeg: number,
  width: number,
  height: number,
  fovDeg = 68
): { screenX: number; screenY: number; visibleInFov: boolean; inFront: boolean } {
  const az0 = camAzDeg * DEG2RAD;
  const alt0 = camAltDeg * DEG2RAD;

  const lookX = Math.cos(alt0) * Math.sin(az0);
  const lookY = Math.cos(alt0) * Math.cos(az0);
  const lookZ = Math.sin(alt0);

  const rightX = Math.cos(az0);
  const rightY = -Math.sin(az0);
  const rightZ = 0;

  const upX = -Math.sin(alt0) * Math.sin(az0);
  const upY = -Math.sin(alt0) * Math.cos(az0);
  const upZ = Math.cos(alt0);

  const focalPx = (width * 0.5) / Math.tan((fovDeg * 0.5) * DEG2RAD);

  const alt = altDeg * DEG2RAD;
  const az = azDeg * DEG2RAD;
  const sx = Math.cos(alt) * Math.sin(az);
  const sy = Math.cos(alt) * Math.cos(az);
  const sz = Math.sin(alt);

  const depth = sx * lookX + sy * lookY + sz * lookZ;
  const xCam = sx * rightX + sy * rightY + sz * rightZ;
  const yCam = sx * upX + sy * upY + sz * upZ;

  const inFront = depth > 0.12;
  const screenX = width * 0.5 + (xCam / Math.max(0.12, depth)) * focalPx;
  const screenY = height * 0.5 - (yCam / Math.max(0.12, depth)) * focalPx;
  const visibleInFov =
    inFront &&
    screenX >= -80 &&
    screenX <= width + 80 &&
    screenY >= -80 &&
    screenY <= height + 80;

  return { screenX, screenY, visibleInFov, inFront };
}

/**
 * Projects sky coordinates onto camera viewport using astronomy-engine Horizon ephemeris
 */
export function projectStarsToViewport(
  stars: ArStar[],
  date: Date,
  observerLat: number,
  observerLng: number,
  camAzDeg: number,
  camAltDeg: number,
  width: number,
  height: number,
  fovDeg = 68,
  observerElevationM = 100
): Map<string, ProjectedStar> {
  const observer = new Astronomy.Observer(observerLat, observerLng, observerElevationM);
  const result = new Map<string, ProjectedStar>();

  for (const star of stars) {
    const hor = Astronomy.Horizon(date, observer, star.raHours, star.decDeg, 'normal');
    const altDeg = hor.altitude;
    const azDeg = hor.azimuth;

    const proj = projectHorizontalToViewport(
      azDeg,
      altDeg,
      camAzDeg,
      camAltDeg,
      width,
      height,
      fovDeg
    );

    result.set(star.id, {
      ...star,
      azDeg,
      altDeg,
      screenX: proj.screenX,
      screenY: proj.screenY,
      visibleInFov: proj.visibleInFov,
      aboveHorizon: altDeg > -2,
    });
  }

  return result;
}

const AR_SOLAR_BODIES: Array<{
  id: string;
  body: Astronomy.Body;
  nameFr: string;
  nameEn: string;
  symbol: string;
  color: string;
}> = [
  { id: 'moon', body: Astronomy.Body.Moon, nameFr: 'Lune', nameEn: 'Moon', symbol: '☾', color: '#fde68a' },
  { id: 'venus', body: Astronomy.Body.Venus, nameFr: 'Vénus', nameEn: 'Venus', symbol: '♀', color: '#fef08a' },
  { id: 'mars', body: Astronomy.Body.Mars, nameFr: 'Mars', nameEn: 'Mars', symbol: '♂', color: '#fb7185' },
  { id: 'jupiter', body: Astronomy.Body.Jupiter, nameFr: 'Jupiter', nameEn: 'Jupiter', symbol: '♃', color: '#fdba74' },
  { id: 'saturn', body: Astronomy.Body.Saturn, nameFr: 'Saturne', nameEn: 'Saturn', symbol: '♄', color: '#fde047' },
  { id: 'mercury', body: Astronomy.Body.Mercury, nameFr: 'Mercure', nameEn: 'Mercury', symbol: '☿', color: '#cbd5e1' },
  { id: 'sun', body: Astronomy.Body.Sun, nameFr: 'Soleil', nameEn: 'Sun', symbol: '☉', color: '#facc15' },
];

/**
 * Computes real-time horizontal positions of the Moon, Sun and bright planets via astronomy-engine
 */
export function projectSolarSystemBodies(
  date: Date,
  observerLat: number,
  observerLng: number,
  camAzDeg: number,
  camAltDeg: number,
  width: number,
  height: number,
  fovDeg = 68,
  observerElevationM = 100
): ProjectedSolarBody[] {
  const observer = new Astronomy.Observer(observerLat, observerLng, observerElevationM);
  const bodies: ProjectedSolarBody[] = [];

  for (const spec of AR_SOLAR_BODIES) {
    const eq = Astronomy.Equator(spec.body, date, observer, true, true);
    const hor = Astronomy.Horizon(date, observer, eq.ra, eq.dec, 'normal');
    const illum = Astronomy.Illumination(spec.body, date);
    const proj = projectHorizontalToViewport(
      hor.azimuth,
      hor.altitude,
      camAzDeg,
      camAltDeg,
      width,
      height,
      fovDeg
    );

    bodies.push({
      id: spec.id,
      nameFr: spec.nameFr,
      nameEn: spec.nameEn,
      symbol: spec.symbol,
      color: spec.color,
      azDeg: hor.azimuth,
      altDeg: hor.altitude,
      raHours: eq.ra,
      decDeg: eq.dec,
      magnitude: illum.mag,
      phaseFraction: illum.phase_fraction,
      screenX: proj.screenX,
      screenY: proj.screenY,
      visibleInFov: proj.visibleInFov,
      aboveHorizon: hor.altitude > -1,
    });
  }

  return bodies;
}

