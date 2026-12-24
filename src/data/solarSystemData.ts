export interface PlanetData {
  id: string;
  name: string;
  frenchName: string;
  type: 'tellurique' | 'gazeuse' | 'glace' | 'naine';
  image: string;
  diameterRatio: string;
  diameterRatioEn?: string;
  massRatio: string;
  massRatioEn?: string;
  yearDuration: string;
  yearDurationEn?: string;
  dayDuration: string;
  dayDurationEn?: string;
  avgTemp: string;
  tempRange?: string;
  distanceFromSunMillionKm: number;
  distanceFromEarthStr: string;
  distanceFromEarthStrEn?: string;
  moonsCount: number;
  featuredMoons: string[];
  ringsCount: number;
  windSpeed?: string;
  windSpeedEn?: string;
  rotationType: 'prograde' | 'retrograde';
  axialTilt: string;
  highlights: string[];
  highlightsEn?: string[];
  ascUrl: string;
  ascUrlEn?: string;
  surfaceFeatures: string;
  surfaceFeaturesEn?: string;
  colors: {
    primary: string;
    secondary: string;
    glow: string;
  };
  // Three.js rendering parameters
  radius3D: number;
  orbitRadius3D: number;
  orbitSpeed: number;
  rotationSpeed: number;
  textureType: 'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'pluto' | 'dwarf';
}

export interface DwarfPlanetData {
  id: string;
  name: string;
  discoveryYear: number;
  location: string;
  diameterKm: number;
  distanceAU: number;
  orbitalPeriodYears: number;
  moonsCount: number;
  featuredMoons: string[];
  description: string;
  color: string;
  radius3D: number;
  orbitRadius3D: number;
  orbitSpeed: number;
  inclinationDeg: number;
}

export interface MoonCatalogItem {
  id: string;
  name: string;
  parentPlanet: string;
  diameterKm: number;
  orbitRadiusRelative: number;
  speed: number;
  color: string;
  notableFact: string;
}

export interface RoverData {
  id: string;
  name: string;
  target: string;
  agency: string;
  launchYear: number;
  landingDate: string;
  status: 'Actif' | 'Mission terminée';
  kilometersTraveled: string;
  description: string;
  keyDiscovery: string;
  equipment: string[];
}

export interface AsteroidBeltData {
  id: string;
  name: string;
  nameFr: string;
  rangeAU: string;
  innerRadius3D: number;
  outerRadius3D: number;
  particleCount: number;
  color: string;
  description: string;
}

export const PLANETS_DATA: PlanetData[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    frenchName: 'Mercure',
    type: 'tellurique',
    image: '/assets/aistudio/mercure_20048b7a.jpg',
    diameterRatio: '2/5 de la taille de la Terre',
    diameterRatioEn: '2/5 the size of Earth',
    massRatio: '1/20 de la masse de la Terre',
    massRatioEn: '1/20 the mass of Earth',
    yearDuration: '88 jours terrestres',
    yearDurationEn: '88 Earth days',
    dayDuration: '59 jours terrestres',
    dayDurationEn: '59 Earth days',
    avgTemp: '178 °C',
    tempRange: '-180 °C (nuit) à 430 °C (jour)',
    distanceFromSunMillionKm: 58,
    distanceFromEarthStr: 'De 77 à 222 millions de km',
    distanceFromEarthStrEn: 'From 77 to 222 million km',
    moonsCount: 0,
    featuredMoons: [],
    ringsCount: 0,
    rotationType: 'prograde',
    axialTilt: '0.03°',
    highlights: [
      'Plus petite planète du Système solaire (seulement ~40% plus grosse que la Lune).',
      'Le Soleil y semble jusqu\'à trois fois plus gros que sur Terre.',
      'Dépourvue d\'atmosphère substantielle, les écarts thermiques sont les plus violents du Système solaire.',
      'N\'a aucune lune naturelle en orbite.'
    ],
    highlightsEn: [
      'Smallest planet in the Solar System (only ~40% larger than the Moon).',
      'The Sun appears up to three times larger than seen from Earth.',
      'Lacking a substantial atmosphere, it experiences the most extreme temperature swings in the Solar System.',
      'Has zero natural moons in orbit.'
    ],
    ascUrl: 'https://www.asc-csa.gc.ca/fra/astronomie/systeme-solaire/mercure.asp',
    ascUrlEn: 'https://www.asc-csa.gc.ca/eng/astronomy/solar-system/mercury.asp',
    surfaceFeatures: 'Plaines basaltiques sombres et cratères d\'impact géants (bassin Caloris), falaises de contraction tectonique.',
    surfaceFeaturesEn: 'Dark basaltic plains and giant impact craters (Caloris basin), dramatic lobate scarps formed by tectonic shrinkage.',
    colors: {
      primary: '#9e9e9e',
      secondary: '#616161',
      glow: '#38bdf8'
    },
    radius3D: 1.2,
    orbitRadius3D: 24,
    orbitSpeed: 0.024,
    rotationSpeed: 0.004,
    textureType: 'mercury'
  },
  {
    id: 'venus',
    name: 'Venus',
    frenchName: 'Vénus',
    type: 'tellurique',
    image: '/assets/aistudio/v_nus_1154bdc6.jpg',
    diameterRatio: '19/20 de la taille de la Terre',
    diameterRatioEn: '19/20 the size of Earth',
    massRatio: '4/5 de la masse de la Terre',
    massRatioEn: '4/5 the mass of Earth',
    yearDuration: '225 jours terrestres',
    yearDurationEn: '225 Earth days',
    dayDuration: '243 jours terrestres',
    dayDurationEn: '243 Earth days',
    avgTemp: '465 °C',
    tempRange: 'Constante à ~465 °C jour et nuit (assez pour fondre le plomb)',
    distanceFromSunMillionKm: 108,
    distanceFromEarthStr: 'De 38 à 261 millions de km',
    distanceFromEarthStrEn: 'From 38 to 261 million km',
    moonsCount: 0,
    featuredMoons: [],
    ringsCount: 0,
    windSpeed: '360 km/h en haute atmosphère',
    windSpeedEn: '360 km/h in upper atmosphere',
    rotationType: 'retrograde',
    axialTilt: '177.3°',
    highlights: [
      'Planète la plus chaude du Système solaire par effet de serre emballé.',
      'Rotation rétrograde : le Soleil se lève à l\'ouest et se couche à l\'est.',
      'Un jour y est plus long qu\'une année vénusienne !',
      'Atmosphère dense de CO2 et nuages d\'acide sulfurique, des milliers de volcans.'
    ],
    highlightsEn: [
      'Hottest planet in the Solar System due to an intense runaway greenhouse effect.',
      'Retrograde rotation: the Sun rises in the west and sets in the east.',
      'One Venusian day is longer than a full Venusian year!',
      'Dense CO2 atmosphere with corrosive sulfuric acid clouds and thousands of volcanoes.'
    ],
    ascUrl: 'https://www.asc-csa.gc.ca/fra/astronomie/systeme-solaire/venus.asp',
    ascUrlEn: 'https://www.asc-csa.gc.ca/eng/astronomy/solar-system/venus.asp',
    surfaceFeatures: 'Plaines volcaniques vallonnées, dômes de lave, pression écrasante de 92 bars équivalant à 900 m sous l\'océan terrestre.',
    surfaceFeaturesEn: 'Rolling volcanic plains, vast pancake lava domes, and crushing surface pressure of 92 bars (equivalent to 900 m underwater on Earth).',
    colors: {
      primary: '#eab308',
      secondary: '#ca8a04',
      glow: '#f97316'
    },
    radius3D: 1.8,
    orbitRadius3D: 36,
    orbitSpeed: 0.018,
    rotationSpeed: -0.002,
    textureType: 'venus'
  },
  {
    id: 'earth',
    name: 'Earth',
    frenchName: 'La Terre',
    type: 'tellurique',
    image: '/assets/aistudio/terre_c57bf8d6.jpg',
    diameterRatio: '1x (Taille de référence, 12 742 km)',
    diameterRatioEn: '1x (Reference size, 12,742 km)',
    massRatio: '1x (Masse de référence, 5.97 × 10²⁴ kg)',
    massRatioEn: '1x (Reference mass, 5.97 × 10²⁴ kg)',
    yearDuration: '365,26 jours',
    yearDurationEn: '365.26 Earth days',
    dayDuration: '23 heures 56 minutes',
    dayDurationEn: '23 hours 56 minutes',
    avgTemp: '15 °C',
    tempRange: '-89 °C à 57 °C',
    distanceFromSunMillionKm: 149.6,
    distanceFromEarthStr: '0 km (Notre berceau spatial)',
    distanceFromEarthStrEn: '0 km (Our home cradle)',
    moonsCount: 1,
    featuredMoons: ['La Lune'],
    ringsCount: 0,
    rotationType: 'prograde',
    axialTilt: '23,4° (responsable des saisons)',
    highlights: [
      'Seule planète connue abritant la vie organique et de l\'eau liquide permanente (71% de la surface).',
      'La plus grosse et la plus dense des planètes telluriques.',
      'Forme d\'ellipsoïde aplati aux pôles sous l\'effet de la force centrifuge.',
      'Protégée par une magnétosphère puissante générant les aurores boréales polaires.'
    ],
    highlightsEn: [
      'Only known planet harboring organic life and permanent liquid surface water (covering 71% of the surface).',
      'Largest and densest of the terrestrial rocky planets.',
      'Oblate spheroid shape slightly flattened at the poles by centrifugal rotation.',
      'Shielded by a dynamic magnetosphere producing brilliant polar auroras.'
    ],
    ascUrl: 'https://www.asc-csa.gc.ca/fra/astronomie/systeme-solaire/terre.asp',
    ascUrlEn: 'https://www.asc-csa.gc.ca/eng/astronomy/solar-system/earth.asp',
    surfaceFeatures: 'Océans bleus profonds, masses continentales verdoyantes et déserts ocre, calottes polaires de glace.',
    surfaceFeaturesEn: 'Deep blue oceans, lush green continental landmasses, ochre deserts, and expansive polar ice sheets.',
    colors: {
      primary: '#38bdf8',
      secondary: '#16a34a',
      glow: '#06b6d4'
    },
    radius3D: 2.0,
    orbitRadius3D: 50,
    orbitSpeed: 0.015,
    rotationSpeed: 0.01,
    textureType: 'earth'
  },
  {
    id: 'mars',
    name: 'Mars',
    frenchName: 'Mars',
    type: 'tellurique',
    image: '/assets/aistudio/mars_73eb0e1d.jpg',
    diameterRatio: '2 fois plus petite que la Terre',
    diameterRatioEn: 'Half the size of Earth',
    massRatio: '10 fois plus légère que la Terre',
    massRatioEn: '10 times lighter than Earth',
    yearDuration: '687 jours terrestres',
    yearDurationEn: '687 Earth days',
    dayDuration: '24 heures 39 minutes 35 secondes',
    dayDurationEn: '24 hours 39 minutes 35 seconds',
    avgTemp: '-55 °C',
    tempRange: 'Jusqu\'à 20 °C l\'été à l\'équateur, jusqu\'à -100 °C la nuit',
    distanceFromSunMillionKm: 228,
    distanceFromEarthStr: 'De 55,7 à 401 millions de km',
    distanceFromEarthStrEn: 'From 55.7 to 401 million km',
    moonsCount: 2,
    featuredMoons: ['Phobos', 'Deimos'],
    ringsCount: 0,
    windSpeed: 'Jusqu\'à 144 km/h (tempêtes de poussière planétaires)',
    windSpeedEn: 'Up to 144 km/h (global dust storms)',
    rotationType: 'prograde',
    axialTilt: '25.2°',
    highlights: [
      'Olympus Mons : plus haut volcan bouclier du Système solaire (26 km d\'altitude, 3x l\'Everest).',
      'Valles Marineris : canyon de 4 000 km de long et 7 km de profondeur.',
      'Présence avérée d\'eau sous forme de glace, givre et vapeur.',
      'Terrain de prédilection des rovers de recherche astrobiologique (Perseverance, Curiosity).'
    ],
    highlightsEn: [
      'Olympus Mons: highest shield volcano in the Solar System (26 km high, 3x Mount Everest).',
      'Valles Marineris: colossal canyon 4,000 km long and up to 7 km deep.',
      'Confirmed presence of water ice, seasonal frost, and atmospheric vapor.',
      'Prime exploration target for astrobiology robotic rovers (Perseverance, Curiosity).'
    ],
    ascUrl: 'https://www.asc-csa.gc.ca/fra/astronomie/systeme-solaire/mars.asp',
    ascUrlEn: 'https://www.asc-csa.gc.ca/eng/astronomy/solar-system/mars.asp',
    surfaceFeatures: 'Déserts de poussière d\'oxyde de fer (rouille), lits d\'anciens fleuves asséchés, calottes polaires de dioxyde de carbone et glace d\'eau.',
    surfaceFeaturesEn: 'Red iron oxide (rust) dust deserts, ancient dry river valley networks, and frozen polar caps of CO2 and water ice.',
    colors: {
      primary: '#ef4444',
      secondary: '#b91c1c',
      glow: '#f87171'
    },
    radius3D: 1.4,
    orbitRadius3D: 68,
    orbitSpeed: 0.012,
    rotationSpeed: 0.009,
    textureType: 'mars'
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    frenchName: 'Jupiter',
    type: 'gazeuse',
    image: '/assets/aistudio/jupiter_a68b5055.jpg',
    diameterRatio: '11 fois la taille de la Terre',
    diameterRatioEn: '11 times the size of Earth',
    massRatio: '318 fois la masse de la Terre',
    massRatioEn: '318 times the mass of Earth',
    yearDuration: '12 années terrestres',
    yearDurationEn: '12 Earth years',
    dayDuration: '9 heures 56 minutes',
    dayDurationEn: '9 hours 56 minutes',
    avgTemp: '-145 °C',
    tempRange: '-145 °C au sommet des nuages, des milliers de degrés au cœur',
    distanceFromSunMillionKm: 778,
    distanceFromEarthStr: 'De 588 à 928 millions de km',
    distanceFromEarthStrEn: 'From 588 to 928 million km',
    moonsCount: 95,
    featuredMoons: ['Ganymède', 'Callisto', 'Io', 'Europe'],
    ringsCount: 4,
    rotationType: 'prograde',
    axialTilt: '3.1°',
    highlights: [
      'Plus grosse planète du Système solaire (plus volumineuse que toutes les autres combinées × 1,5).',
      'Grande Tache Rouge : anticyclone titanesque actif depuis plus de 350 ans, plus large que la Terre.',
      'Rotation sur son axe la plus rapide de tout le Système solaire (~10h).',
      'Ganymède est la plus grosse lune du Système solaire, plus grande que Mercure.'
    ],
    highlightsEn: [
      'Largest planet in the Solar System (more voluminous than all other planets combined × 1.5).',
      'Great Red Spot: colossal anticyclone storm active for over 350 years, wider than Earth.',
      'Fastest axial rotation in the entire Solar System (~10 hours).',
      'Ganymede is the largest moon in the Solar System, larger even than Mercury.'
    ],
    ascUrl: 'https://www.asc-csa.gc.ca/fra/astronomie/systeme-solaire/jupiter.asp',
    ascUrlEn: 'https://www.asc-csa.gc.ca/eng/astronomy/solar-system/jupiter.asp',
    surfaceFeatures: 'Bandes nuageuses équatoriales de nuances ocre et blanc crème, panaches convectifs d\'ammoniac et vortex orageux.',
    surfaceFeaturesEn: 'Swirling equatorial cloud belts of ochre and cream, convective ammonia plumes, and turbulent storm vortices.',
    colors: {
      primary: '#d97706',
      secondary: '#78350f',
      glow: '#fbbf24'
    },
    radius3D: 4.5,
    orbitRadius3D: 94,
    orbitSpeed: 0.007,
    rotationSpeed: 0.02,
    textureType: 'jupiter'
  },
  {
    id: 'saturn',
    name: 'Saturn',
    frenchName: 'Saturne',
    type: 'gazeuse',
    image: '/assets/aistudio/saturne_9868a2bf.jpg',
    diameterRatio: '9 fois la taille de la Terre',
    diameterRatioEn: '9 times the size of Earth',
    massRatio: '95 fois la masse de la Terre',
    massRatioEn: '95 times the mass of Earth',
    yearDuration: '29 années terrestres',
    yearDurationEn: '29 Earth years',
    dayDuration: '10 heures 42 minutes',
    dayDurationEn: '10 hours 42 minutes',
    avgTemp: '-178 °C',
    tempRange: '-178 °C dans les strates nuageuses',
    distanceFromSunMillionKm: 1427,
    distanceFromEarthStr: 'De 1,2 à 1,7 milliard de km',
    distanceFromEarthStrEn: 'From 1.2 to 1.7 billion km',
    moonsCount: 274,
    featuredMoons: ['Titan', 'Encelade', 'Mimas', 'Japet', 'Rhéa', 'Dioné'],
    ringsCount: 7,
    rotationType: 'prograde',
    axialTilt: '26.7°',
    highlights: [
      'Système d\'anneaux spectaculaire constitué de 99% de particules de glace d\'eau et roche.',
      'Densité inférieure à l\'eau : elle flotterait si on trouvait un océan assez grand !',
      'Détient le record officiel de 274 lunes répertoriées en orbite.',
      'Titan possède une atmosphère dense d\'azote et des mers d\'hydrocarbures liquides.'
    ],
    highlightsEn: [
      'Spectacular ring system composed of 99% water ice particles and rocky debris.',
      'Lower density than water: it would float if placed in a large enough ocean!',
      'Holds the official record of 274 confirmed moons in orbit.',
      'Titan features a dense nitrogen atmosphere and liquid methane-ethane hydrocarbon lakes.'
    ],
    ascUrl: 'https://www.asc-csa.gc.ca/fra/astronomie/systeme-solaire/saturne.asp',
    ascUrlEn: 'https://www.asc-csa.gc.ca/eng/astronomy/solar-system/saturne.asp',
    surfaceFeatures: 'Spectacle d\'anneaux s\'étendant sur 282 000 km avec quelques dizaines de mètres d\'épaisseur seulement, hexagone géant au pôle nord.',
    surfaceFeaturesEn: 'Breathtaking ring system spanning 282,000 km but merely tens of meters thick, colossal hexagonal storm at the north pole.',
    colors: {
      primary: '#f59e0b',
      secondary: '#b45309',
      glow: '#fde047'
    },
    radius3D: 3.8,
    orbitRadius3D: 122,
    orbitSpeed: 0.005,
    rotationSpeed: 0.018,
    textureType: 'saturn'
  },
  {
    id: 'uranus',
    name: 'Uranus',
    frenchName: 'Uranus',
    type: 'glace',
    image: '/assets/aistudio/uranus_2d3f179c.jpg',
    diameterRatio: '4 fois la taille de la Terre',
    diameterRatioEn: '4 times the size of Earth',
    massRatio: '15 fois la masse de la Terre',
    massRatioEn: '15 times the mass of Earth',
    yearDuration: '84 années terrestres',
    yearDurationEn: '84 Earth years',
    dayDuration: '17 heures 14 minutes',
    dayDurationEn: '17 hours 14 minutes',
    avgTemp: '-197 °C',
    tempRange: 'Jusqu\'à -224 °C (l\'atmosphère la plus glaciale du Système solaire)',
    distanceFromSunMillionKm: 2871,
    distanceFromEarthStr: 'De 2,58 à 3,15 milliards de km',
    distanceFromEarthStrEn: 'From 2.58 to 3.15 billion km',
    moonsCount: 28,
    featuredMoons: ['Titania', 'Obéron', 'Umbriel', 'Ariel', 'Miranda'],
    ringsCount: 13,
    rotationType: 'retrograde',
    axialTilt: '-98° (roule littéralement sur son plan orbital)',
    highlights: [
      'Axe de rotation incliné à 98°, elle orbite "sur le flanc" avec des saisons durant 21 ans.',
      'Couleur cyan-bleu pâle due à l\'absorption du rouge par le méthane gazeux.',
      'Entourée de 13 anneaux étroits et sombres.',
      'Lunes nommées d\'après des œuvres de William Shakespeare et Alexander Pope.'
    ],
    highlightsEn: [
      'Extreme 98° axial tilt: it orbits on its side with seasons each lasting 21 Earth years.',
      'Pale cyan-blue hue resulting from red light absorption by atmospheric methane gas.',
      'Encircled by 13 dark, narrow planetary rings.',
      'Moons named after characters from William Shakespeare and Alexander Pope.'
    ],
    ascUrl: 'https://www.asc-csa.gc.ca/fra/astronomie/systeme-solaire/uranus.asp',
    ascUrlEn: 'https://www.asc-csa.gc.ca/eng/astronomy/solar-system/uranus.asp',
    surfaceFeatures: 'Manteau d\'eau, ammoniac et glaces de méthane au-dessus d\'un cœur rocheux, atmosphère limpide et vaporeuse.',
    surfaceFeaturesEn: 'Icy mantle of water, ammonia, and methane over a rocky core, wrapped in an ethereal and featureless pale cyan haze.',
    colors: {
      primary: '#06b6d4',
      secondary: '#0891b2',
      glow: '#22d3ee'
    },
    radius3D: 2.8,
    orbitRadius3D: 148,
    orbitSpeed: 0.0035,
    rotationSpeed: -0.012,
    textureType: 'uranus'
  },
  {
    id: 'neptune',
    name: 'Neptune',
    frenchName: 'Neptune',
    type: 'glace',
    image: '/assets/aistudio/naptune_ca95acd9.jpg',
    diameterRatio: '4 fois la taille de la Terre',
    diameterRatioEn: '4 times the size of Earth',
    massRatio: '17 fois la masse de la Terre',
    massRatioEn: '17 times the mass of Earth',
    yearDuration: '165 années terrestres',
    yearDurationEn: '165 Earth years',
    dayDuration: '16 heures',
    dayDurationEn: '16 hours',
    avgTemp: '-201 °C',
    tempRange: '-201 °C moyen, jusqu\'à -218 °C',
    distanceFromSunMillionKm: 4495,
    distanceFromEarthStr: 'De 4,32 à 4,71 milliards de km',
    distanceFromEarthStrEn: 'From 4.32 to 4.71 billion km',
    moonsCount: 16,
    featuredMoons: ['Triton', 'Protée', 'Néréide'],
    ringsCount: 5,
    windSpeed: 'Jusqu\'à 2 000 km/h (les plus violents du Système solaire)',
    windSpeedEn: 'Up to 2,000 km/h (supersonic gales, highest in the Solar System)',
    rotationType: 'prograde',
    axialTilt: '28.3°',
    highlights: [
      'Planète la plus venteuse : bourrasques supersoniques propulsant les nuages de méthane gelé.',
      'Seule planète découverte par le calcul mathématique (par Le Verrier en 1846) avant observation visuelle.',
      'Triton est une lune géante rétrograde couverte de cryovolcans et geysers d\'azote liquide.',
      'Bleu azur profond éclatant causé par une chimie atmosphérique encore partiellement mystérieuse.'
    ],
    highlightsEn: [
      'Windiest world: supersonic winds exceeding 2,000 km/h whipping through frozen methane clouds.',
      'First planet predicted mathematically (by Urbain Le Verrier in 1846) before visual confirmation.',
      'Triton is an active retrograde moon featuring active nitrogen cryovolcanoes and geysers.',
      'Brilliant deep cobalt azure hue driven by upper atmospheric photochemical reactions.'
    ],
    ascUrl: 'https://www.asc-csa.gc.ca/fra/astronomie/systeme-solaire/neptune.asp',
    ascUrlEn: 'https://www.asc-csa.gc.ca/eng/astronomy/solar-system/neptune.asp',
    surfaceFeatures: 'Grande Tache Sombre cyclonique, cirrus blancs de méthane étirés par des vents supersoniques.',
    surfaceFeaturesEn: 'Giant cyclonic Great Dark Spot, fleeting white methane cirrus cloud streaks driven by supersonic winds.',
    colors: {
      primary: '#2563eb',
      secondary: '#1d4ed8',
      glow: '#60a5fa'
    },
    radius3D: 2.7,
    orbitRadius3D: 172,
    orbitSpeed: 0.0028,
    rotationSpeed: 0.014,
    textureType: 'neptune'
  }
];

export const DWARF_PLANETS: DwarfPlanetData[] = [
  {
    id: 'pluto',
    name: 'Pluton',
    discoveryYear: 1930,
    location: 'Ceinture de Kuiper (Plutino en résonance 2:3 avec Neptune)',
    diameterKm: 2376,
    distanceAU: 39.5,
    orbitalPeriodYears: 248,
    moonsCount: 5,
    featuredMoons: ['Charon', 'Styx', 'Nix', 'Kerberos', 'Hydra'],
    description: 'Ancienne neuvième planète reclassifiée en 2006. Célèbre pour sa plaine glaciaire en forme de cœur (Tombaugh Regio) et son système binaire avec Charon.',
    color: '#d4b896',
    radius3D: 0.9,
    orbitRadius3D: 198,
    orbitSpeed: 0.0022,
    inclinationDeg: 17.1
  },
  {
    id: 'ceres',
    name: 'Cérès',
    discoveryYear: 1801,
    location: 'Ceinture principale d\'astéroïdes (entre Mars et Jupiter)',
    diameterKm: 940,
    distanceAU: 2.77,
    orbitalPeriodYears: 4.6,
    moonsCount: 0,
    featuredMoons: [],
    description: 'La plus proche de la Terre et la seule planète naine située dans la ceinture d\'astéroïdes intérieure. Elle possède de la glace d\'eau et des dépôts de carbonate de sodium (spots d\'Occator).',
    color: '#a3a3a3',
    radius3D: 0.65,
    orbitRadius3D: 80,
    orbitSpeed: 0.010,
    inclinationDeg: 10.6
  },
  {
    id: 'eris',
    name: 'Éris',
    discoveryYear: 2005,
    location: 'Disque dispersé transneptunien',
    diameterKm: 2326,
    distanceAU: 67.8,
    orbitalPeriodYears: 559,
    moonsCount: 1,
    featuredMoons: ['Dysnomie'],
    description: 'Planète naine massive découverte par Mike Brown, dont la taille quasi-égale à Pluton a motivé l\'Union Astronomique Internationale à définir le statut de planète naine.',
    color: '#e2e8f0',
    radius3D: 0.88,
    orbitRadius3D: 220,
    orbitSpeed: 0.0016,
    inclinationDeg: 44.0
  },
  {
    id: 'haumea',
    name: 'Hauméa',
    discoveryYear: 2004,
    location: 'Ceinture de Kuiper',
    diameterKm: 1560,
    distanceAU: 43.1,
    orbitalPeriodYears: 283,
    moonsCount: 2,
    featuredMoons: ['Hiʻiaka', 'Namaka'],
    description: 'Remarquable par sa forme de ballon de rugby très aplatie, étirée par une rotation vertigineuse de moins de 4 heures. Elle possède son propre anneau circumplanétaire.',
    color: '#cbd5e1',
    radius3D: 0.75,
    orbitRadius3D: 204,
    orbitSpeed: 0.0020,
    inclinationDeg: 28.2
  },
  {
    id: 'makemake',
    name: 'Makémaké',
    discoveryYear: 2005,
    location: 'Ceinture de Kuiper classique',
    diameterKm: 1430,
    distanceAU: 45.4,
    orbitalPeriodYears: 306,
    moonsCount: 1,
    featuredMoons: ['MK2'],
    description: 'Monde gelé d\'un rouge profond tapissé de glaces d\'éthane et de méthane. Nommée en hommage au dieu créateur de la mythologie de l\'Île de Pâques.',
    color: '#ea580c',
    radius3D: 0.72,
    orbitRadius3D: 212,
    orbitSpeed: 0.0019,
    inclinationDeg: 29.0
  },
  {
    id: 'sedna',
    name: 'Sedna',
    discoveryYear: 2003,
    location: 'Nuage d\'Oort interne / Objet détaché',
    diameterKm: 995,
    distanceAU: 84.0,
    orbitalPeriodYears: 11400,
    moonsCount: 0,
    featuredMoons: [],
    description: 'L\'un des corps les plus distants et mystérieux du Système solaire. Son orbite ultra-elliptique l\'emmène jusqu\'à 937 UA du Soleil.',
    color: '#b91c1c',
    radius3D: 0.6,
    orbitRadius3D: 242,
    orbitSpeed: 0.0011,
    inclinationDeg: 11.9
  },
  {
    id: 'quaoar',
    name: 'Quaoar',
    discoveryYear: 2002,
    location: 'Ceinture de Kuiper classique',
    diameterKm: 1110,
    distanceAU: 43.7,
    orbitalPeriodYears: 289,
    moonsCount: 1,
    featuredMoons: ['Weywot'],
    description: 'Possède un anneau inhomogène situé bien au-delà de sa limite théorique de Roche, un phénomène astrophysique qui défie les modèles d\'accrétion habituels.',
    color: '#78716c',
    radius3D: 0.62,
    orbitRadius3D: 206,
    orbitSpeed: 0.0020,
    inclinationDeg: 8.0
  },
  {
    id: 'gonggong',
    name: 'Gonggong',
    discoveryYear: 2007,
    location: 'Disque dispersé (résonance 3:10 avec Neptune)',
    diameterKm: 1230,
    distanceAU: 67.5,
    orbitalPeriodYears: 554,
    moonsCount: 1,
    featuredMoons: ['Xiangliu'],
    description: 'Monde lointain à la teinte rouge prononcée couverte de tholines et de glace d\'eau. Porte le nom du démon chinois de l\'eau.',
    color: '#dc2626',
    radius3D: 0.66,
    orbitRadius3D: 226,
    orbitSpeed: 0.0015,
    inclinationDeg: 30.7
  },
  {
    id: 'orcus',
    name: 'Orcus',
    discoveryYear: 2004,
    location: 'Plutino (résonance 2:3 avec Neptune)',
    diameterKm: 910,
    distanceAU: 39.4,
    orbitalPeriodYears: 247,
    moonsCount: 1,
    featuredMoons: ['Vanth'],
    description: 'Considérée comme l\'« anti-Pluton », car son orbite est presque identique à celle de Pluton mais en opposition de phase permanente.',
    color: '#94a3b8',
    radius3D: 0.58,
    orbitRadius3D: 196,
    orbitSpeed: 0.0022,
    inclinationDeg: 20.6
  },
  {
    id: 'salacia',
    name: 'Salacia',
    discoveryYear: 2004,
    location: 'Ceinture de Kuiper classique',
    diameterKm: 850,
    distanceAU: 42.2,
    orbitalPeriodYears: 274,
    moonsCount: 1,
    featuredMoons: ['Actaea'],
    description: 'Objet transneptunien à albédo sombre et très faible densité, témoignant d\'une structure poreuse interne composée de roches et de glace sale.',
    color: '#64748b',
    radius3D: 0.55,
    orbitRadius3D: 202,
    orbitSpeed: 0.0021,
    inclinationDeg: 23.9
  },
  {
    id: 'varuna',
    name: 'Varuna',
    discoveryYear: 2000,
    location: 'Ceinture de Kuiper classique',
    diameterKm: 670,
    distanceAU: 42.9,
    orbitalPeriodYears: 281,
    moonsCount: 0,
    featuredMoons: [],
    description: 'Grand objet classique de Kuiper à rotation très rapide (6,34 heures) lui conférant une forme de sphéroïde oblate étirée.',
    color: '#a1a1aa',
    radius3D: 0.52,
    orbitRadius3D: 208,
    orbitSpeed: 0.0020,
    inclinationDeg: 17.2
  }
];

export const ASTEROID_BELTS: AsteroidBeltData[] = [
  {
    id: 'main-belt',
    name: 'Main Asteroid Belt',
    nameFr: 'Ceinture Principale d\'Astéroïdes',
    rangeAU: '2.2 à 3.2 UA',
    innerRadius3D: 74,
    outerRadius3D: 86,
    particleCount: 1800,
    color: '#d4d4d8',
    description: 'Zone dense située entre Mars et Jupiter, regroupant des millions de débris primordiaux dont les proto-planètes Vesta, Pallas et Hygiea.'
  },
  {
    id: 'kuiper-belt',
    name: 'Kuiper Belt',
    nameFr: 'Ceinture de Kuiper',
    rangeAU: '30 à 50 UA',
    innerRadius3D: 185,
    outerRadius3D: 230,
    particleCount: 2400,
    color: '#93c5fd',
    description: 'Vaste tore glacé s\'étendant au-delà de Neptune, berceau des comètes à courte période et des planètes naines comme Pluton et Makémaké.'
  },
  {
    id: 'trojans',
    name: 'Jupiter Trojans',
    nameFr: 'Astéroïdes Troyens de Jupiter',
    rangeAU: '5.2 UA (Points L4 et L5)',
    innerRadius3D: 91,
    outerRadius3D: 97,
    particleCount: 900,
    color: '#fbbf24',
    description: 'Deux essaims d\'astéroïdes piégés gravitationnellement à 60° en avant (camp grec) et en arrière (camp troyen) de Jupiter sur son orbite.'
  },
  {
    id: 'centaurs',
    name: 'Centaurs & Inner Oort',
    nameFr: 'Ceinture des Centaures & Nuage d\'Oort Interne',
    rangeAU: '50 à 100+ UA',
    innerRadius3D: 235,
    outerRadius3D: 270,
    particleCount: 1200,
    color: '#c084fc',
    description: 'Corps hybrides glacés à orbites instables naviguant entre les géantes gazeuses et les confins glacés du réservoir cométaire.'
  }
];

// Catalogue of 50+ Moons
export const MOONS_CATALOG: MoonCatalogItem[] = [
  // Terre
  { id: 'moon', name: 'La Lune', parentPlanet: 'earth', diameterKm: 3474, orbitRadiusRelative: 3.5, speed: 0.05, color: '#e2e8f0', notableFact: 'Rotation synchrone avec la Terre, le seul astre visité par des humains.' },
  // Mars
  { id: 'phobos', name: 'Phobos', parentPlanet: 'mars', diameterKm: 22.2, orbitRadiusRelative: 2.2, speed: 0.08, color: '#a8a29e', notableFact: 'Orbite si proche de Mars qu\'elle s\'écrasera ou se désagrégera en anneau dans 30-50 Ma.' },
  { id: 'deimos', name: 'Deimos', parentPlanet: 'mars', diameterKm: 12.4, orbitRadiusRelative: 3.1, speed: 0.04, color: '#78716c', notableFact: 'Plus petite et plus éloignée, ressemble à un astéroïde capturé très lisse.' },
  // Jupiter (16 principales parmi 95)
  { id: 'ganymede', name: 'Ganymède', parentPlanet: 'jupiter', diameterKm: 5268, orbitRadiusRelative: 7.2, speed: 0.035, color: '#cbd5e1', notableFact: 'Plus grosse lune du Système solaire, possède son propre champ magnétique.' },
  { id: 'callisto', name: 'Callisto', parentPlanet: 'jupiter', diameterKm: 4820, orbitRadiusRelative: 9.0, speed: 0.025, color: '#64748b', notableFact: 'Surface la plus intensément cratérisée du Système solaire.' },
  { id: 'io', name: 'Io', parentPlanet: 'jupiter', diameterKm: 3643, orbitRadiusRelative: 5.2, speed: 0.06, color: '#facc15', notableFact: 'Monde le plus actif volcaniquement, crachant des geysers de soufre en continu.' },
  { id: 'europa', name: 'Europe', parentPlanet: 'jupiter', diameterKm: 3121, orbitRadiusRelative: 6.0, speed: 0.045, color: '#93c5fd', notableFact: 'Océan subglaciaire liquide sous sa banquise craquelée, cible prioritaire pour la vie.' },
  { id: 'amalthea', name: 'Amalthée', parentPlanet: 'jupiter', diameterKm: 167, orbitRadiusRelative: 4.0, speed: 0.075, color: '#dc2626', notableFact: 'Corps très rouge et irrégulier en orbite intérieure.' },
  { id: 'thebe', name: 'Thébé', parentPlanet: 'jupiter', diameterKm: 98, orbitRadiusRelative: 4.4, speed: 0.07, color: '#b45309', notableFact: 'Alimente les anneaux gossamer diffus de Jupiter.' },
  { id: 'adrastea', name: 'Adrastée', parentPlanet: 'jupiter', diameterKm: 16, orbitRadiusRelative: 3.5, speed: 0.09, color: '#71717a', notableFact: 'Petite lune bergère du bord de l\'anneau principal jovien.' },
  { id: 'metis', name: 'Métis', parentPlanet: 'jupiter', diameterKm: 43, orbitRadiusRelative: 3.2, speed: 0.095, color: '#52525b', notableFact: 'Lune la plus proche de Jupiter, orbite à l\'intérieur de sa limite de Roche.' },
  { id: 'himalia', name: 'Himalia', parentPlanet: 'jupiter', diameterKm: 170, orbitRadiusRelative: 11.5, speed: 0.015, color: '#a1a1aa', notableFact: 'Chef de file du groupe prograde Himalia.' },
  { id: 'elara', name: 'Élara', parentPlanet: 'jupiter', diameterKm: 86, orbitRadiusRelative: 12.2, speed: 0.013, color: '#71717a', notableFact: 'Astéroïde capturé par la gravité titanesque de Jupiter.' },
  { id: 'pasiphae', name: 'Pasiphaé', parentPlanet: 'jupiter', diameterKm: 60, orbitRadiusRelative: 13.5, speed: 0.011, color: '#64748b', notableFact: 'Orbite rétrograde fortement inclinée.' },
  { id: 'carme', name: 'Carmé', parentPlanet: 'jupiter', diameterKm: 46, orbitRadiusRelative: 14.2, speed: 0.010, color: '#475569', notableFact: 'Donne son nom à une famille de satellites rétrogrades.' },
  { id: 'ananke', name: 'Ananké', parentPlanet: 'jupiter', diameterKm: 28, orbitRadiusRelative: 14.8, speed: 0.009, color: '#334155', notableFact: 'Lune irrégulière à orbite rétrograde très excentrique.' },
  { id: 'sinope', name: 'Sinopé', parentPlanet: 'jupiter', diameterKm: 38, orbitRadiusRelative: 15.5, speed: 0.008, color: '#1e293b', notableFact: 'Autrefois soupçonnée d\'être un débris cométaire.' },
  { id: 'leda', name: 'Léda', parentPlanet: 'jupiter', diameterKm: 20, orbitRadiusRelative: 11.0, speed: 0.017, color: '#a1a1aa', notableFact: 'Découverte par Charles Kowal à l\'observatoire Palomar en 1974.' },
  { id: 'lysithea', name: 'Lysithéa', parentPlanet: 'jupiter', diameterKm: 36, orbitRadiusRelative: 11.8, speed: 0.014, color: '#78716c', notableFact: 'Membre du groupe Himalia.' },

  // Saturne (16 principales parmi 274)
  { id: 'titan', name: 'Titan', parentPlanet: 'saturn', diameterKm: 5149, orbitRadiusRelative: 8.5, speed: 0.028, color: '#f59e0b', notableFact: 'Seule lune dotée d\'une atmosphère dense, lacs d\'hydrocarbures liquides explorés par Huygens.' },
  { id: 'enceladus', name: 'Encelade', parentPlanet: 'saturn', diameterKm: 504, orbitRadiusRelative: 5.5, speed: 0.055, color: '#ffffff', notableFact: 'Geysers de vapeur d\'eau émergeant de failles polaires (« rayures de tigre »).' },
  { id: 'mimas', name: 'Mimas', parentPlanet: 'saturn', diameterKm: 396, orbitRadiusRelative: 4.8, speed: 0.065, color: '#cbd5e1', notableFact: 'Cratère Herschel lui donnant la ressemblance troublante avec l\'Étoile de la Mort.' },
  { id: 'iapetus', name: 'Japet', parentPlanet: 'saturn', diameterKm: 1470, orbitRadiusRelative: 12.0, speed: 0.015, color: '#475569', notableFact: 'Deux faces diamétralement opposées : l\'une sombre comme du charbon, l\'autre blanche comme la neige.' },
  { id: 'rhea', name: 'Rhéa', parentPlanet: 'saturn', diameterKm: 1527, orbitRadiusRelative: 7.2, speed: 0.038, color: '#e2e8f0', notableFact: 'Deuxième plus grande lune de Saturne, corps glacé cratérisé.' },
  { id: 'dione', name: 'Dioné', parentPlanet: 'saturn', diameterKm: 1123, orbitRadiusRelative: 6.5, speed: 0.045, color: '#f1f5f9', notableFact: 'Falaises de glace lumineuses formées par des fractures tectoniques.' },
  { id: 'tethys', name: 'Téthys', parentPlanet: 'saturn', diameterKm: 1062, orbitRadiusRelative: 5.9, speed: 0.05, color: '#f8fafc', notableFact: 'Entaillée par le canyon d\'Ithaca Chasma long de 2 000 km.' },
  { id: 'hyperion', name: 'Hypérion', parentPlanet: 'saturn', diameterKm: 270, orbitRadiusRelative: 9.5, speed: 0.022, color: '#d97706', notableFact: 'Rotation chaotique et aspect spongieux en pierre ponce.' },
  { id: 'phoebe', name: 'Phœbé', parentPlanet: 'saturn', diameterKm: 213, orbitRadiusRelative: 14.5, speed: 0.008, color: '#334155', notableFact: 'Objet capturé de la ceinture de Kuiper à orbite rétrograde.' },
  { id: 'janus', name: 'Janus', parentPlanet: 'saturn', diameterKm: 179, orbitRadiusRelative: 4.4, speed: 0.07, color: '#cbd5e1', notableFact: 'Échange son orbite tous les 4 ans avec Épiméthée dans un ballet unique.' },
  { id: 'epimetheus', name: 'Épiméthée', parentPlanet: 'saturn', diameterKm: 116, orbitRadiusRelative: 4.45, speed: 0.07, color: '#94a3b8', notableFact: 'Lune co-orbitale de Janus.' },
  { id: 'helene', name: 'Hélène', parentPlanet: 'saturn', diameterKm: 35, orbitRadiusRelative: 6.55, speed: 0.045, color: '#e2e8f0', notableFact: 'Lune troyenne située au point L4 de Dioné.' },
  { id: 'telesto', name: 'Télesto', parentPlanet: 'saturn', diameterKm: 25, orbitRadiusRelative: 5.95, speed: 0.05, color: '#f8fafc', notableFact: 'Satellite troyen calé sur le point L4 de Téthys.' },
  { id: 'calypso', name: 'Calypso', parentPlanet: 'saturn', diameterKm: 21, orbitRadiusRelative: 5.95, speed: 0.05, color: '#f1f5f9', notableFact: 'Satellite troyen calé sur le point L5 de Téthys.' },
  { id: 'prometheus', name: 'Prométhée', parentPlanet: 'saturn', diameterKm: 86, orbitRadiusRelative: 4.2, speed: 0.075, color: '#e2e8f0', notableFact: 'Lune bergère modelant l\'anneau F de Saturne.' },
  { id: 'pandora', name: 'Pandore', parentPlanet: 'saturn', diameterKm: 81, orbitRadiusRelative: 4.25, speed: 0.074, color: '#cbd5e1', notableFact: 'Deuxième bergère extérieure de l\'anneau F.' },

  // Uranus (10 principales)
  { id: 'titania', name: 'Titania', parentPlanet: 'uranus', diameterKm: 1578, orbitRadiusRelative: 6.8, speed: 0.03, color: '#e2e8f0', notableFact: 'Plus grande lune d\'Uranus, couverte de canyons et failles géantes.' },
  { id: 'oberon', name: 'Obéron', parentPlanet: 'uranus', diameterKm: 1523, orbitRadiusRelative: 8.2, speed: 0.022, color: '#cbd5e1', notableFact: 'Lune la plus externe des 5 majeures, très cratérisée.' },
  { id: 'umbriel', name: 'Umbriel', parentPlanet: 'uranus', diameterKm: 1169, orbitRadiusRelative: 5.5, speed: 0.04, color: '#64748b', notableFact: 'La plus sombre des grandes lunes uraniennes avec un anneau clair mystérieux (Wunda).' },
  { id: 'ariel', name: 'Ariel', parentPlanet: 'uranus', diameterKm: 1158, orbitRadiusRelative: 4.8, speed: 0.048, color: '#f1f5f9', notableFact: 'Surface la plus jeune et la plus brillante, sillonnée de rifts.' },
  { id: 'miranda', name: 'Miranda', parentPlanet: 'uranus', diameterKm: 472, orbitRadiusRelative: 3.8, speed: 0.065, color: '#cbd5e1', notableFact: 'Reliefs chaotiques démesurés dont la falaise de Verona Rupes (20 km de haut).' },
  { id: 'puck', name: 'Puck', parentPlanet: 'uranus', diameterKm: 162, orbitRadiusRelative: 3.2, speed: 0.075, color: '#475569', notableFact: 'Découverte par Voyager 2 en 1985.' },
  { id: 'cordelia', name: 'Cordélia', parentPlanet: 'uranus', diameterKm: 40, orbitRadiusRelative: 2.5, speed: 0.09, color: '#94a3b8', notableFact: 'Lune bergère interne de l\'anneau Epsilon.' },
  { id: 'ophelia', name: 'Ophélie', parentPlanet: 'uranus', diameterKm: 43, orbitRadiusRelative: 2.6, speed: 0.088, color: '#64748b', notableFact: 'Lune bergère externe de l\'anneau Epsilon.' },
  { id: 'bianca', name: 'Bianca', parentPlanet: 'uranus', diameterKm: 51, orbitRadiusRelative: 2.8, speed: 0.082, color: '#cbd5e1', notableFact: 'Nommée en hommage à la sœur de Katherine dans La Mégère apprivoisée.' },
  { id: 'cressida', name: 'Cressida', parentPlanet: 'uranus', diameterKm: 80, orbitRadiusRelative: 3.0, speed: 0.078, color: '#94a3b8', notableFact: 'Son orbite croisera probablement celle de Desdémone dans quelques millions d\'années.' },

  // Neptune (6 principales)
  { id: 'triton', name: 'Triton', parentPlanet: 'neptune', diameterKm: 2707, orbitRadiusRelative: 5.2, speed: -0.045, color: '#bae6fd', notableFact: 'Seule grande lune du Système solaire à tourner en orbite rétrograde, geysers d\'azote.' },
  { id: 'proteus', name: 'Protée', parentPlanet: 'neptune', diameterKm: 420, orbitRadiusRelative: 4.0, speed: 0.06, color: '#475569', notableFact: 'L\'un des corps non sphériques les plus sombres et massifs connus.' },
  { id: 'nereid', name: 'Néréide', parentPlanet: 'neptune', diameterKm: 340, orbitRadiusRelative: 9.5, speed: 0.015, color: '#94a3b8', notableFact: 'Possède l\'orbite la plus excentrique de tous les satellites naturels connus.' },
  { id: 'larissa', name: 'Larissa', parentPlanet: 'neptune', diameterKm: 194, orbitRadiusRelative: 3.4, speed: 0.075, color: '#64748b', notableFact: 'Initialement observée lors d\'une occultation d\'étoile en 1981.' },
  { id: 'galatea', name: 'Galatée', parentPlanet: 'neptune', diameterKm: 175, orbitRadiusRelative: 3.0, speed: 0.082, color: '#cbd5e1', notableFact: 'Concentre gravitationnellement les arcs de matière de l\'anneau Adams.' },
  { id: 'despina', name: 'Despina', parentPlanet: 'neptune', diameterKm: 150, orbitRadiusRelative: 2.7, speed: 0.088, color: '#94a3b8', notableFact: 'Orbite à l\'intérieur de l\'anneau Le Verrier.' },

  // Planètes Naines (Charon, Hiʻiaka, Dysnomie)
  { id: 'charon', name: 'Charon', parentPlanet: 'pluto', diameterKm: 1212, orbitRadiusRelative: 3.2, speed: 0.05, color: '#e2e8f0', notableFact: 'Forme avec Pluton un système double unique en verrouillage gravitationnel mutuel.' },
  { id: 'hiiaka', name: 'Hiʻiaka', parentPlanet: 'haumea', diameterKm: 310, orbitRadiusRelative: 3.6, speed: 0.045, color: '#f1f5f9', notableFact: 'Lune externe d\'Hauméa recouverte de glace d\'eau presque pure.' },
  { id: 'dysnomia', name: 'Dysnomie', parentPlanet: 'eris', diameterKm: 700, orbitRadiusRelative: 3.4, speed: 0.04, color: '#cbd5e1', notableFact: 'Unique satellite connu d\'Éris, nommée d\'après la déesse de l\'anarchie.' }
];

export const ROVERS_DATA: RoverData[] = [
  {
    id: 'perseverance',
    name: 'Perseverance & Ingenuity',
    target: 'Mars (Cratère Jezero)',
    agency: 'NASA / JPL',
    launchYear: 2020,
    landingDate: '18 février 2021',
    status: 'Actif',
    kilometersTraveled: '> 30 km',
    description: 'Le laboratoire roulant le plus perfectionné jamais envoyé sur une autre planète. Il collecte des carottes de sol martien scellées dans des tubes pour le futur retour d\'échantillons (Mars Sample Return) et a transporté Ingenuity, le premier hélicoptère à voler dans l\'atmosphère d\'un autre monde.',
    keyDiscovery: 'Détection de biosignatures potentielles et de roches sédimentaires lacustres riches en carbonates et sulfates dans un ancien delta fluvial.',
    equipment: ['SuperCam (spectromètre laser)', 'PIXL', 'SHERLOC', 'Mastcam-Z (caméras 360° stéréoscopiques)', 'MOXIE (générateur d\'oxygène)', 'Bras robotique 2.1 m']
  },
  {
    id: 'curiosity',
    name: 'Curiosity (MSL)',
    target: 'Mars (Cratère Gale & Mont Sharp)',
    agency: 'NASA / JPL',
    launchYear: 2011,
    landingDate: '6 août 2012',
    status: 'Actif',
    kilometersTraveled: '> 32 km',
    description: 'Rover nucléaire alimenté par un générateur thermoélectrique à radioisotope (RTG). Il explore le mont Sharp pour décrypter l\'histoire géologique et climatique martienne.',
    keyDiscovery: 'Preuve irréfutable que le cratère Gale a été un lac habitable d\'eau douce pendant des millions d\'années, avec détection de molécules organiques complexes.',
    equipment: ['ChemCam (laser d\'analyse)', 'SAM (analyseur d\'échantillons)', 'CheMin (diffraction X)', 'REMS', 'Caméras Hazcam & Navcam']
  },
  {
    id: 'opportunity',
    name: 'Opportunity (MER-B)',
    target: 'Mars (Meridiani Planum)',
    agency: 'NASA',
    launchYear: 2003,
    landingDate: '25 janvier 2004',
    status: 'Mission terminée',
    kilometersTraveled: '45,16 km (Record historique)',
    description: 'Conçu initialement pour une mission de 90 jours, Opportunity a survécu près de 15 ans sur la planète rouge avant qu\'une tempête globale de poussière n\'occulte ses panneaux solaires en 2018.',
    keyDiscovery: 'Découverte des « myrtilles martiennes » (sphérules d\'hématite grise formées dans de l\'eau liquide acide passée).',
    equipment: ['Spectromètre Mössbauer', 'Caméras PanCam', 'Outil d\'abrasion de roche (RAT)', 'Mini-TES']
  },
  {
    id: 'spirit',
    name: 'Spirit (MER-A)',
    target: 'Mars (Cratère Gusev)',
    agency: 'NASA',
    launchYear: 2003,
    landingDate: '4 janvier 2004',
    status: 'Mission terminée',
    kilometersTraveled: '7,73 km',
    description: 'Jumeau d\'Opportunity, il a gravi les collines Columbia et a permis de découvrir des dépôts de silice presque pure alors que l\'une de ses roues était bloquée et creusait le sol.',
    keyDiscovery: 'Indices irréfutables d\'activité hydrothermale passée (sources chaudes ou fumerolles antiques idéales pour la vie microbienne).',
    equipment: ['PanCam', 'Microscopic Imager', 'Spectromètre Alpha Particle X-Ray (APXS)']
  },
  {
    id: 'zhurong',
    name: 'Zhurong',
    target: 'Mars (Utopia Planitia)',
    agency: 'CNSA (Chine)',
    launchYear: 2020,
    landingDate: '14 mai 2021',
    status: 'Mission terminée',
    kilometersTraveled: '1,92 km',
    description: 'Premier rover martien chinois (mission Tianwen-1), doté d\'un radar pénétrant le sous-sol pour cartographier les strates jusqu\'à 100 m de profondeur.',
    keyDiscovery: 'Confirmation de couches de sédiments marins ou côtiers confortant l\'hypothèse d\'un ancien océan au nord de Mars.',
    equipment: ['Radar de subsurface (RoPeR)', 'Spectromètre MarSCoDe', 'Magnétomètre', 'Caméras multispectrales']
  },
  {
    id: 'yutu2',
    name: 'Yutu-2 (Lapin de Jade 2)',
    target: 'Lune (Face cachée, cratère Von Kármán)',
    agency: 'CNSA (Chine)',
    launchYear: 2018,
    landingDate: '3 janvier 2019',
    status: 'Actif',
    kilometersTraveled: '> 1,5 km',
    description: 'Premier engin de l\'histoire humaine à rouler sur la face cachée de la Lune (mission Chang\'e 4), transmettant ses données via le satellite relais Queqiao.',
    keyDiscovery: 'Analyse du manteau lunaire supérieur expulsé par l\'impact du bassin Pôle Sud-Aitken, composé de pyroxène et d\'olivine.',
    equipment: ['Radar à pénétration de sol', 'Caméra panoramique', 'Spectromètre infrarouge visible']
  },
  {
    id: 'apollo15-lrv',
    name: 'Lunar Roving Vehicle (Apollo 15)',
    target: 'Lune (Hadley-Apennins)',
    agency: 'NASA',
    launchYear: 1971,
    landingDate: '30 juillet 1971',
    status: 'Mission terminée',
    kilometersTraveled: '27,8 km',
    description: 'Premier rover lunaire piloté par des humains (David Scott et James Irwin). Véhicule électrique tout-terrain pliable embarqué sur le module lunaire.',
    keyDiscovery: 'Récolte de la célèbre « Genesis Rock » (anorthosite vieille de plus de 4 milliards d\'années datant de la croûte lunaire primitive).',
    equipment: ['Système de navigation inertiel', 'Antenne grand gain', 'Caméra TV couleur pilotée depuis Houston']
  },
  {
    id: 'canadarm2',
    name: 'Canadarm2 & Dextre',
    target: 'Station Spatiale Internationale (ISS) & Lune (Gateway)',
    agency: 'Agence spatiale canadienne (ASC / CSA)',
    launchYear: 2001,
    landingDate: 'Avril 2001',
    status: 'Actif',
    kilometersTraveled: 'Orbite terrestre basse (400 km d\'altitude)',
    description: 'Le joyau technologique canadien dans l\'espace : un bras robotique articulé en titane de 17 mètres capable de déplacer des charges de 116 tonnes, d\'amarrer les vaisseaux cargos et de servir d\'échelle de travail pour les astronautes en sortie extravéhiculaire. Son successeur, le Canadarm3 doté d\'intelligence artificielle, équipera la future station lunaire Gateway.',
    keyDiscovery: 'Maintenance robotique avancée de l\'ISS sans nécessiter de sortie humaine à haut risque, capture de plus de 50 capsules de ravitaillement (Dragon, Cygnus).',
    equipment: ['Effecteurs de bout d\'outil loquetés', 'Système de vision stéréoscopique', 'Caméras infrarouges', 'Main robotique Dextre à deux bras']
  }
];

export const ASTRONAUT_GUIDE = {
  title: "Le Métier d'Astronaute",
  subtitle: "De la sélection rigoureuse jusqu'aux confins de l'espace",
  intro: "Devenir astronaute est l'une des aventures humaines et scientifiques les plus exigeantes au monde. Moins de 700 êtres humains ont voyagé dans l'espace depuis Youri Gagarine en 1961. L'Agence Spatiale Canadienne (ASC) fait partie des partenaires majeurs de cette épopée avec la NASA, l'ESA et la JAXA.",
  stages: [
    {
      step: "01",
      title: "La Sélection & Profil Requis",
      badge: "Moins de 0.1% d'admis",
      desc: "Les agences spatiales sélectionnent des scientifiques, pilotes d'essai, ingénieurs et médecins d'exception dotés d'une résilience psychologique hors du commun.",
      details: [
        "Diplôme universitaire de haut niveau (Maîtrise ou Doctorat) en sciences dures, ingénierie ou médecine.",
        "Excellente condition cardiovasculaire, acuité visuelle 10/10 (ou corrigée), taille comprise entre 1m49 et 1m90.",
        "Bilinguisme parfait anglais/français pour l'ASC, maîtrise du russe indispensable pour les missions Soyouz/ISS.",
        "Aptitude au travail d'équipe sous stress extrême et isolement prolongé."
      ]
    },
    {
      step: "02",
      title: "L'Entraînement au Sol (2 à 3 ans)",
      badge: "Conditions extrêmes",
      desc: "Avant d'être assigné à un vol spatial, le candidat astronaute subit une préparation physique et opérationnelle intensive.",
      details: [
        "NBL (Laboratoire de flottabilité neutre) : Piscine de 6 millions de litres où les astronautes passent des journées en scaphandre EMU de 145 kg à répéter les gestes des sorties extravéhiculaires.",
        "Centrifugeuse humaine : Entraînement à supporter des forces d'accélération allant jusqu'à 9 G au lancement et lors de la rentrée atmosphérique.",
        "Survie en milieu hostile : Stages de survie en forêt boréale canadienne, en mer agitée, dans le désert et en spéléologie (programme CAVES).",
        "Vol supersonique en T-38 : Voler en jet à grande vitesse pour aiguiser les réflexes et la prise de décision rapide.",
        "Pilotage du Canadarm2 : Simulateurs robotiques avancés pour attraper les capsules à quelques centimètres près."
      ]
    },
    {
      step: "03",
      title: "La Vie à Bord de l'ISS",
      badge: "400 km d'altitude à 28 000 km/h",
      desc: "La Station spatiale internationale fait le tour de la Terre en 90 minutes : l'équipage assiste à 16 levers et couchers de soleil par 24 heures.",
      details: [
        "Sommeil en microgravité : Les astronautes dorment dans des cabines individuelles de la taille d'une cabine téléphonique, attachés dans des sacs de couchage fixés à la paroi.",
        "Alimentation spatiale : Plats lyophilisés réhydratés à l'eau chaude, nourriture thermostérilisée en sachets. Le sel et le poivre sont sous forme liquide pour ne pas flotter dans les yeux.",
        "2 heures de sport par jour : Obligatoire sur vélo ergonomique, tapis de course harnaché et presse à vide (ARED) pour éviter l'atrophie musculaire et la décalcification osseuse.",
        "Science de pointe : Des centaines d'expériences en cristallisation de protéines, microbiologie, physique quantique et étude du vieillissement accéléré.",
        "Sorties extravéhiculaires (EVA) : Des marches dans le vide spatial de 7 à 8 heures, protégés uniquement par leur scaphandre face à un vide à -150°C / +120°C."
      ]
    },
    {
      step: "04",
      title: "Le Futur : Cap sur la Lune et Mars",
      badge: "Programme Artemis & Gateway",
      desc: "Une nouvelle ère de missions habitées commence, visant l'installation permanente sur la surface lunaire et les préparatifs du voyage vers Mars.",
      details: [
        "L'astronaute canadien Jeremy Hansen est désigné pour la mission Artemis II : premier Canadien à voyager autour de la Lune !",
        "Station lunaire Gateway en orbite circumlunaire, équipée du bras robotique intelligent Canadarm3 de l'ASC.",
        "Missions martiennes de 3 ans prévues dans les décennies à venir, avec des défis colossaux en radiation cosmique et autonomie médicale."
      ]
    }
  ],
  canadianAstronauts: [
    {
      name: "Chris Hadfield",
      role: "Commandant de l'ISS (Expédition 35)",
      achievements: "Premier Canadien à marcher dans l'espace, premier commandant canadien de l'ISS. Célèbre mondialement pour ses vidéos de vulgarisation scientifique et sa reprise de 'Space Oddity' à bord de la station.",
      flightTime: "166 jours dans l'espace, 2 sorties EVA (14h50)"
    },
    {
      name: "David Saint-Jacques",
      role: "Astronaute, médecin, astrophysicien et ingénieur",
      achievements: "Détient le record de la plus longue mission spatiale pour un astronaute de l'ASC (204 jours à bord de l'ISS). Il a effectué une sortie extravéhiculaire de 6h30 et manipulé le Canadarm2.",
      flightTime: "204 jours dans l'espace"
    },
    {
      name: "Julie Payette",
      role: "Spécialiste de mission & Opératrice Canadarm",
      achievements: "A volé sur les navettes Discovery (STS-96) et Endeavour (STS-127), première Canadienne à visiter et travailler sur l'ISS en cours de construction.",
      flightTime: "25 jours dans l'espace"
    },
    {
      name: "Jeremy Hansen",
      role: "Pilote de mission Artemis II",
      achievements: "Sélectionné pour la mission historique Artemis II de la NASA, il sera le tout premier être humain non américain à s'aventurer dans l'espace lointain autour de la Lune.",
      flightTime: "En préparation pour vol lunaire historique"
    },
    {
      name: "Jenni Gibbons & Joshua Kutryk",
      role: "Nouvelle génération d'astronautes de l'ASC",
      achievements: "Joshua Kutryk volera sur la mission Starliner-1 vers l'ISS, et Jenni Gibbons est assignée comme astronaute de réserve officielle pour Artemis II.",
      flightTime: "Missions assignées en cours"
    }
  ]
};

export const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Quelle planète détient le record absolu de température moyenne à sa surface ?",
    options: ["Mercure", "Vénus", "Mars", "Jupiter"],
    correctIndex: 1,
    explanation: "Bien que Mercure soit la plus proche du Soleil, c'est Vénus qui est la plus chaude (465 °C en moyenne) en raison d'un effet de serre extrême causé par son atmosphère dense en CO2."
  },
  {
    id: 2,
    question: "Combien de lunes naturelles sont répertoriées autour de Saturne ?",
    options: ["79", "95", "146", "274"],
    correctIndex: 3,
    explanation: "Saturne est la reine incontestée des satellites naturels avec 274 lunes officiellement reconnues par l'Union Astronomique Internationale."
  },
  {
    id: 3,
    question: "Quelle est la particularité unique de la rotation d'Uranus ?",
    options: [
      "Elle tourne sur son axe en 2 minutes",
      "Son axe est incliné à 98°, elle roule sur son orbite",
      "Elle ne tourne pas sur elle-même",
      "Elle change de sens chaque année"
    ],
    correctIndex: 1,
    explanation: "Uranus est inclinée à environ 98 degrés par rapport au plan de son orbite, ce qui fait qu'elle tourne littéralement sur le flanc, probablement à la suite d'un impact géant préhistorique."
  },
  {
    id: 4,
    question: "Quel volcan martien est la plus haute montagne connue du Système solaire ?",
    options: ["Mauna Kea", "Olympus Mons", "Valles Marineris", "Elysium Mons"],
    correctIndex: 1,
    explanation: "Olympus Mons culmine à 26 km d'altitude, soit près de trois fois la hauteur de l'Everest, et sa base fait la superficie de la France entière !"
  },
  {
    id: 5,
    question: "Comment la planète Neptune a-t-elle été découverte en 1846 ?",
    options: [
      "Par hasard lors d'une observation au télescope",
      "Par des calculs mathématiques prédisant sa position",
      "Grâce à une sonde spatiale antique",
      "Par l'Agence spatiale canadienne"
    ],
    correctIndex: 1,
    explanation: "Neptune est la seule planète découverte par déduction mathématique (notamment par Urbain Le Verrier), suite aux perturbations inexpliquées observées dans l'orbite d'Uranus."
  },
  {
    id: 6,
    question: "Quel astronaute canadien est sélectionné pour participer au vol lunaire Artemis II ?",
    options: ["Chris Hadfield", "David Saint-Jacques", "Jeremy Hansen", "Marc Garneau"],
    correctIndex: 2,
    explanation: "Jeremy Hansen de l'Agence spatiale canadienne sera le premier Canadien et le premier non-américain à s'élancer vers la Lune lors de la mission Artemis II."
  },
  {
    id: 7,
    question: "Quelle est la plus grande lune du Système solaire, plus grande encore que la planète Mercure ?",
    options: ["Titan", "Ganymède", "Europe", "La Lune"],
    correctIndex: 1,
    explanation: "Ganymède, en orbite autour de Jupiter, mesure 5 268 km de diamètre, dépassant Mercure (4 880 km) et possédant même son propre champ magnétique."
  },
  {
    id: 8,
    question: "Combien de temps dure un 'sol' (une journée solaire) sur la planète Mars ?",
    options: ["12 heures 30 minutes", "24 heures 39 minutes 35 secondes", "48 heures", "59 jours"],
    correctIndex: 1,
    explanation: "La journée martienne est remarquablement proche de celle de la Terre : elle dure 24 heures, 39 minutes et environ 35 secondes."
  },
  {
    id: 9,
    question: "Quelle lune de Neptune présente des geysers d'azote et une orbite rétrograde ?",
    options: ["Triton", "Néréide", "Protée", "Charon"],
    correctIndex: 0,
    explanation: "Triton est une lune capturée de la ceinture de Kuiper tournant en sens inverse de la rotation de Neptune, crachant des panaches d'azote glacé."
  },
  {
    id: 10,
    question: "Quelle est la principale contribution robotique du Canada à la Station Spatiale Internationale ?",
    options: ["Le Rover Spirit", "Le télescope James Webb", "Le Canadarm2 et Dextre", "La fusée Falcon Heavy"],
    correctIndex: 2,
    explanation: "Le Canadarm2, bras robotique de 17 mètres, et son manipulateur agile Dextre sont la fierté de l'ingénierie spatiale canadienne (ASC), essentiels à l'assemblage et la maintenance de l'ISS."
  }
];
