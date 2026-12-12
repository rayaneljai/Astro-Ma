/**
 * Confirmed Exoplanets Discovery Hub Catalog
 * Used in SpaceResearchModal for habitability analysis (ESI) and Three.js 3D orbital visualization.
 */

export interface ExoplanetEntry {
  id: string;
  name: string;
  hostStarName: string;
  starSpectralClass: 'M' | 'K' | 'G' | 'F';
  starColorHex: string;
  planetColorHex: string;
  atmosphereColorHex: string;
  discoveryYear: number;
  discoveryMethod: string;
  constellationFr: string;
  distanceLy: number;
  esiIndex: number; // Earth Similarity Index 0.00 - 1.00
  habitabilityTierFr: 'Zone Habitable Optimale' | 'Zone Habitable Tempérée' | 'Monde Océan / Super-Terre' | 'Monde Extrême';
  habitabilityTierEn: 'Optimal Habitable Zone' | 'Temperate Habitable Zone' | 'Ocean Super-Earth' | 'Extreme World';
  planetRadiusEarth: number;
  planetMassEarth: number;
  orbitalPeriodDays: number;
  semiMajorAxisAu: number;
  eccentricity: number;
  habitableZoneInnerAu: number;
  habitableZoneOuterAu: number;
  equilibriumTempC: number;
  summaryFr: string;
  summaryEn: string;
  highlightsFr: string[];
  highlightsEn: string[];
}

export const EXOPLANETS_CATALOG: ExoplanetEntry[] = [
  {
    id: 'trappist-1e',
    name: 'TRAPPIST-1 e',
    hostStarName: 'TRAPPIST-1',
    starSpectralClass: 'M',
    starColorHex: '#ff5e3a',
    planetColorHex: '#38bdf8',
    atmosphereColorHex: '#7dd3fc',
    discoveryYear: 2017,
    discoveryMethod: 'Transit (Spitzer / TRAPPIST)',
    constellationFr: 'Verseau',
    distanceLy: 40.7,
    esiIndex: 0.85,
    habitabilityTierFr: 'Zone Habitable Optimale',
    habitabilityTierEn: 'Optimal Habitable Zone',
    planetRadiusEarth: 0.92,
    planetMassEarth: 0.69,
    orbitalPeriodDays: 6.1,
    semiMajorAxisAu: 0.029,
    eccentricity: 0.005,
    habitableZoneInnerAu: 0.024,
    habitableZoneOuterAu: 0.049,
    equilibriumTempC: -22,
    summaryFr:
      'Quatrième planète d’un système compact à sept mondes rocheux. Sa densité indique un cœur de fer semblable à la Terre et un potentiel sérieux d’eau liquide en surface.',
    summaryEn:
      'Fourth rocky world in the compact seven-planet TRAPPIST-1 system. Its Earth-like density and mild flux make it a top JWST atmospheric target.',
    highlightsFr: [
      'Cible prioritaire du télescope James Webb (JWST) pour la détection de CO₂ et d’ozone.',
      'Orbite synchrone : une face tournée en permanence vers son soleil nain rouge.',
      'Reçoit environ 66 % de l’éclairement solaire terrestre.',
    ],
    highlightsEn: [
      'Prime JWST spectroscopy target for CO₂ and potential biosignature gases.',
      'Tidally locked with a perpetual day side and eternal night hemisphere.',
      'Receives ~66% of Earth’s incident stellar flux.',
    ],
  },
  {
    id: 'proxima-b',
    name: 'Proxima Centauri b',
    hostStarName: 'Proxima Centauri',
    starSpectralClass: 'M',
    starColorHex: '#ff4d2e',
    planetColorHex: '#d97706',
    atmosphereColorHex: '#fdba74',
    discoveryYear: 2016,
    discoveryMethod: 'Vitesse radiale (HARPS / ESO)',
    constellationFr: 'Centaure',
    distanceLy: 4.24,
    esiIndex: 0.87,
    habitabilityTierFr: 'Zone Habitable Optimale',
    habitabilityTierEn: 'Optimal Habitable Zone',
    planetRadiusEarth: 1.03,
    planetMassEarth: 1.07,
    orbitalPeriodDays: 11.19,
    semiMajorAxisAu: 0.0485,
    eccentricity: 0.02,
    habitableZoneInnerAu: 0.042,
    habitableZoneOuterAu: 0.082,
    equilibriumTempC: -39,
    summaryFr:
      'L’exoplanète tempérée la plus proche de la Terre, à seulement 4,24 années-lumière. En dépit des éruptions X de son étoile hôte, une atmosphère dense pourrait préserver des océans.',
    summaryEn:
      'The closest known temperate exoplanet at 4.24 light-years. Despite frequent stellar flares from its red dwarf host, a robust atmosphere could support surface liquid water.',
    highlightsFr: [
      'Située à portée conceptuelle des sondes laser ultra-rapides (projet Breakthrough Starshot).',
      'Sa masse minimale de 1,07 Terre suggère une composition purement rocheuse.',
      'Subit un vent stellaire 2 000 fois plus intense que celui frappant la Terre.',
    ],
    highlightsEn: [
      'Nearest exoplanet target for future interstellar flyby probes.',
      'Minimum mass of 1.07 Earths strongly points to a rocky silicate mantle.',
      'Exposed to intense XUV stellar flares requiring a protective magnetosphere.',
    ],
  },
  {
    id: 'toi-700d',
    name: 'TOI-700 d',
    hostStarName: 'TOI-700',
    starSpectralClass: 'M',
    starColorHex: '#fb7185',
    planetColorHex: '#0ea5e9',
    atmosphereColorHex: '#bae6fd',
    discoveryYear: 2020,
    discoveryMethod: 'Transit (TESS)',
    constellationFr: 'Dorade',
    distanceLy: 101.4,
    esiIndex: 0.93,
    habitabilityTierFr: 'Zone Habitable Optimale',
    habitabilityTierEn: 'Optimal Habitable Zone',
    planetRadiusEarth: 1.07,
    planetMassEarth: 1.25,
    orbitalPeriodDays: 37.4,
    semiMajorAxisAu: 0.163,
    eccentricity: 0.03,
    habitableZoneInnerAu: 0.13,
    habitableZoneOuterAu: 0.25,
    equilibriumTempC: -4,
    summaryFr:
      'Première exoplanète de taille terrestre découverte par le satellite TESS dans la zone habitable d’une étoile remarquablement calme et peu éruptive.',
    summaryEn:
      'First Earth-sized exoplanet discovered by NASA’s TESS mission inside the habitable zone of an unusually calm M-dwarf host star.',
    highlightsFr: [
      'Son étoile hôte présente très peu d’éruptions violentes, favorisant la stabilité atmosphérique.',
      'Reçoit 86 % de l’énergie que la Terre reçoit du Soleil.',
      'Accompagnée d’une quatrième planète sœur tempérée encore plus petite (TOI-700 e).',
    ],
    highlightsEn: [
      'Quiet host star dramatically improves atmospheric retention odds.',
      'Receives 86% of Earth’s solar irradiance.',
      'Shares the system with habitable-zone sibling TOI-700 e.',
    ],
  },
  {
    id: 'k2-18b',
    name: 'K2-18 b',
    hostStarName: 'K2-18',
    starSpectralClass: 'M',
    starColorHex: '#f97316',
    planetColorHex: '#2563eb',
    atmosphereColorHex: '#60a5fa',
    discoveryYear: 2015,
    discoveryMethod: 'Transit (Kepler K2 / JWST)',
    constellationFr: 'Lion',
    distanceLy: 124,
    esiIndex: 0.73,
    habitabilityTierFr: 'Monde Océan / Super-Terre',
    habitabilityTierEn: 'Ocean Super-Earth',
    planetRadiusEarth: 2.61,
    planetMassEarth: 8.63,
    orbitalPeriodDays: 32.9,
    semiMajorAxisAu: 0.143,
    eccentricity: 0.09,
    habitableZoneInnerAu: 0.12,
    habitableZoneOuterAu: 0.23,
    equilibriumTempC: -8,
    summaryFr:
      'Archétype des planètes « Hycéan » : une sous-Neptune potentiellement recouverte d’un océan d’eau global sous une atmosphère riche en hydrogène, méthane et CO₂ confirmée par le JWST.',
    summaryEn:
      'Prime candidate “Hycean” world: a sub-Neptune potentially wrapped in a global ocean beneath a hydrogen-rich atmosphere containing methane and CO₂ detected by JWST.',
    highlightsFr: [
      'Spectre infrarouge JWST (2023) révélant du méthane (CH₄) et du dioxyde de carbone (CO₂).',
      'Absence marquée d’ammoniac, compatible avec un océan d’eau liquide sous-jacent.',
      'Gravité de surface estimée à ~1,27 g malgré un rayon 2,6 fois terrestre.',
    ],
    highlightsEn: [
      '2023 JWST transmission spectra confirmed atmospheric methane and carbon dioxide.',
      'Depleted ammonia signature matches expectations for a global liquid water ocean.',
      'Surface gravity roughly 1.27 g at 2.61 Earth radii.',
    ],
  },
  {
    id: 'kepler-186f',
    name: 'Kepler-186 f',
    hostStarName: 'Kepler-186',
    starSpectralClass: 'M',
    starColorHex: '#ef4444',
    planetColorHex: '#10b981',
    atmosphereColorHex: '#6ee7b7',
    discoveryYear: 2014,
    discoveryMethod: 'Transit (Kepler)',
    constellationFr: 'Cygne',
    distanceLy: 582,
    esiIndex: 0.64,
    habitabilityTierFr: 'Zone Habitable Tempérée',
    habitabilityTierEn: 'Temperate Habitable Zone',
    planetRadiusEarth: 1.17,
    planetMassEarth: 1.71,
    orbitalPeriodDays: 129.9,
    semiMajorAxisAu: 0.432,
    eccentricity: 0.04,
    habitableZoneInnerAu: 0.22,
    habitableZoneOuterAu: 0.46,
    equilibriumTempC: -85,
    summaryFr:
      'Première exoplanète de rayon comparable à la Terre jamais confirmée dans la zone habitable d’une autre étoile. Son orbite externe lui confère probablement une rotation libre.',
    summaryEn:
      'First validated Earth-radius planet found in another star’s habitable zone. Its wider 130-day orbit suggests stable axial tilt and non-locked day/night cycles.',
    highlightsFr: [
      'Découverte historique marquant un tournant de la planétologie moderne en 2014.',
      'Un effet de serre naturel de 1 à 5 bars de CO₂ suffirait à maintenir l’eau liquide.',
      'Quatre planètes rocheuses plus internes complètent ce système ordonné.',
    ],
    highlightsEn: [
      'Landmark 2014 discovery proving Earth-sized habitable-zone worlds exist.',
      'A moderate CO₂ greenhouse could keep surface water liquid across its seasons.',
      'Orbited interiorly by four compact rocky siblings.',
    ],
  },
  {
    id: 'lhs-1140b',
    name: 'LHS 1140 b',
    hostStarName: 'LHS 1140',
    starSpectralClass: 'M',
    starColorHex: '#fb923c',
    planetColorHex: '#0284c7',
    atmosphereColorHex: '#38bdf8',
    discoveryYear: 2017,
    discoveryMethod: 'Transit & Vitesse radiale',
    constellationFr: 'Baleine',
    distanceLy: 48.9,
    esiIndex: 0.78,
    habitabilityTierFr: 'Monde Océan / Super-Terre',
    habitabilityTierEn: 'Ocean Super-Earth',
    planetRadiusEarth: 1.73,
    planetMassEarth: 5.6,
    orbitalPeriodDays: 24.7,
    semiMajorAxisAu: 0.0946,
    eccentricity: 0.04,
    habitableZoneInnerAu: 0.068,
    habitableZoneOuterAu: 0.135,
    equilibriumTempC: -47,
    summaryFr:
      'Des mesures récentes du JWST (2024) montrent que LHS 1140 b n’est pas une mini-Neptune gazeuse, mais probablement une super-Terre « globe oculaire » abritant un océan d’eau liquide de 4 000 km au point subsolaire.',
    summaryEn:
      '2024 JWST observations indicate LHS 1140 b is likely an ice-and-water Super-Earth featuring a 4,000 km liquid bullseye ocean beneath a nitrogen atmosphere.',
    highlightsFr: [
      'Densité faible indiquant que 10 à 20 % de sa masse pourrait être composée d’eau.',
      'Indices d’atmosphère riche en azote (N₂) comme sur Terre.',
      'Étoile hôte calme idéale pour l’étude des biosignatures dans les années 2025-2030.',
    ],
    highlightsEn: [
      'Bulk density implies 10–20% of total planetary mass is water.',
      'JWST spectra hint at a nitrogen-dominated atmosphere rather than hydrogen.',
      'Quiet host star makes it a premier rocky ocean-world benchmark.',
    ],
  },
  {
    id: '55-cancri-e',
    name: '55 Cancri e (Janssen)',
    hostStarName: '55 Cancri A',
    starSpectralClass: 'G',
    starColorHex: '#fef08a',
    planetColorHex: '#f97316',
    atmosphereColorHex: '#ef4444',
    discoveryYear: 2004,
    discoveryMethod: 'Vitesse radiale & Transit',
    constellationFr: 'Cancer',
    distanceLy: 41.0,
    esiIndex: 0.31,
    habitabilityTierFr: 'Monde Extrême',
    habitabilityTierEn: 'Extreme World',
    planetRadiusEarth: 1.88,
    planetMassEarth: 7.99,
    orbitalPeriodDays: 0.74,
    semiMajorAxisAu: 0.0154,
    eccentricity: 0.05,
    habitableZoneInnerAu: 0.78,
    habitableZoneOuterAu: 1.37,
    equilibriumTempC: 1950,
    summaryFr:
      'Super-Terre infernale complétant une orbite en seulement 17 heures ! Sa face éclairée est un océan de magma en fusion à plus de 2 300 °C enveloppé d’une atmosphère riche en CO/CO₂.',
    summaryEn:
      'Ultra-short-period lava Super-Earth whipping around a Sun-like star in 17.7 hours, covered in molten magma oceans at 2,300+ °C.',
    highlightsFr: [
      'Observation JWST MIRI (2024) prouvant l’existence d’une atmosphère secondaire dégazée du magma.',
      'Année locale plus courte qu’une journée sur Terre.',
      'Pression extrême ayant inspiré l’hypothèse historique d’un manteau enrichi en carbone/diamant.',
    ],
    highlightsEn: [
      '2024 JWST infrared data confirmed a secondary outgassed atmosphere above magma.',
      'Orbital year lasts just 17.7 hours.',
      'Tidally locked magma hemisphere glows brightly in thermal infrared.',
    ],
  },
  {
    id: 'hd-189733b',
    name: 'HD 189733 b',
    hostStarName: 'HD 189733',
    starSpectralClass: 'K',
    starColorHex: '#fbbf24',
    planetColorHex: '#2563eb',
    atmosphereColorHex: '#3b82f6',
    discoveryYear: 2005,
    discoveryMethod: 'Transit & Vitesse radiale',
    constellationFr: 'Petit Renard',
    distanceLy: 64.5,
    esiIndex: 0.14,
    habitabilityTierFr: 'Monde Extrême',
    habitabilityTierEn: 'Extreme World',
    planetRadiusEarth: 12.7,
    planetMassEarth: 359,
    orbitalPeriodDays: 2.22,
    semiMajorAxisAu: 0.031,
    eccentricity: 0.004,
    habitableZoneInnerAu: 0.52,
    habitableZoneOuterAu: 0.94,
    equilibriumTempC: 920,
    summaryFr:
      'Célèbre Jupiter chaud d’un bleu cobalt profond : sa couleur ne vient pas d’océans, mais de particules de verre silicaté soufflées horizontalement à 8 700 km/h !',
    summaryEn:
      'Iconic cobalt-blue Hot Jupiter whose vivid hue comes not from water, but from molten silicate glass rain whipped sideways by 8,700 km/h winds.',
    highlightsFr: [
      'Premier exoplanète dont la couleur visible réelle a été mesurée directement par Hubble.',
      'Détection confirmée d’eau, de monoxyde de carbone et de sulfure d’hydrogène (JWST 2024).',
      'Vents supersoniques atteignant 7 fois la vitesse du son.',
    ],
    highlightsEn: [
      'First exoplanet to have its true visible blue color directly measured by Hubble.',
      'JWST confirmed water vapor, CO, and hydrogen sulfide (“rotten egg” trace gas).',
      'Supersonic equatorial jet streams exceeding 2 km/s.',
    ],
  },
];
