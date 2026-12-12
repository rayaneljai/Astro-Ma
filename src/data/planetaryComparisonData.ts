export interface PlanetaryPhysicsProfile {
  id: string;
  nameFr: string;
  nameEn: string;
  category: 'planet' | 'moon' | 'dwarf';
  typeFr: string;
  typeEn: string;
  /** Equatorial/mean diameter in km */
  diameterKm: number;
  /** Diameter ratio vs Earth (12,742 km = 1) */
  diameterEarthRatio: number;
  /** Mass relative to Earth (Earth = 1.0) */
  massEarth: number;
  /** Mass formatted in scientific notation */
  massKgLabel: string;
  /** Surface gravity in m/s² (or 1-bar level for gas giants) */
  gravityMs2: number;
  /** Gravity ratio vs Earth (9.81 m/s² = 1.0) */
  gravityEarthRatio: number;
  /** Escape velocity in km/s */
  escapeVelocityKms: number;
  /** Mean distance from Sun in millions of km (null for Moon) */
  distanceMillionKm: number | null;
  /** Mean distance from Sun in Astronomical Units (null for Moon) */
  distanceAu: number | null;
  /** Orbital period around Sun (or Earth for Moon) in Earth days */
  orbitalPeriodDays: number;
  /** Sidereal rotation period magnitude in Earth hours (negative means retrograde) */
  rotationPeriodHours: number;
  /** Mean temperature in Celsius */
  avgTempC: number;
  /** Bulk density in g/cm³ */
  densityGcm3: number;
  /** Axial tilt in degrees */
  axialTiltDeg: number;
  /** Known natural satellites */
  moonsCount: number;
  /** Ring systems */
  ringsCount: number;
  /** Atmospheric highlight */
  atmosphereFr: string;
  atmosphereEn: string;
  /** Gravity physics note */
  gravityNoteFr: string;
  gravityNoteEn: string;
  /** Display color */
  color: string;
  glowColor: string;
}

export interface GravityReferenceObject {
  id: string;
  labelFr: string;
  labelEn: string;
  massKg: number;
  subtitleFr: string;
  subtitleEn: string;
}

export interface ComparisonPresetPair {
  id: string;
  labelFr: string;
  labelEn: string;
  planetA: string;
  planetB: string;
  noteFr: string;
  noteEn: string;
}

export const EARTH_GRAVITY_MS2 = 9.81;

export const GRAVITY_REFERENCE_OBJECTS: GravityReferenceObject[] = [
  {
    id: 'standard-10kg',
    labelFr: 'Objet étalon 10 kg',
    labelEn: '10 kg Standard Mass',
    massKg: 10,
    subtitleFr: 'Masse de référence laboratoire (98,1 N sur Terre)',
    subtitleEn: 'Reference lab mass (98.1 N on Earth)',
  },
  {
    id: 'astronaut-75kg',
    labelFr: 'Astronaute (75 kg)',
    labelEn: 'Astronaut (75 kg)',
    massKg: 75,
    subtitleFr: 'Astronaute en tenue de bord sans scaphandre',
    subtitleEn: 'Crew member in IVA flight suit',
  },
  {
    id: 'eva-suit-125kg',
    labelFr: 'Équipement EVA (125 kg)',
    labelEn: 'EVA Suit Load (125 kg)',
    massKg: 125,
    subtitleFr: 'Astronaute + scaphandre EMU pressurisé',
    subtitleEn: 'Astronaut + pressurized EMU spacesuit',
  },
  {
    id: 'perseverance-1025kg',
    labelFr: 'Rover Perseverance (1 025 kg)',
    labelEn: 'Perseverance Rover (1,025 kg)',
    massKg: 1025,
    subtitleFr: 'Masse réelle du rover martien de la NASA',
    subtitleEn: 'Actual mass of NASA’s Mars Perseverance rover',
  },
];

export const PLANETARY_PHYSICS_DATA: PlanetaryPhysicsProfile[] = [
  {
    id: 'mercury',
    nameFr: 'Mercure',
    nameEn: 'Mercury',
    category: 'planet',
    typeFr: 'Tellurique',
    typeEn: 'Terrestrial',
    diameterKm: 4879,
    diameterEarthRatio: 0.383,
    massEarth: 0.0553,
    massKgLabel: '3,30 × 10²³ kg',
    gravityMs2: 3.7,
    gravityEarthRatio: 0.377,
    escapeVelocityKms: 4.25,
    distanceMillionKm: 57.9,
    distanceAu: 0.387,
    orbitalPeriodDays: 88,
    rotationPeriodHours: 1407.6,
    avgTempC: 178,
    densityGcm3: 5.43,
    axialTiltDeg: 0.03,
    moonsCount: 0,
    ringsCount: 0,
    atmosphereFr: 'Exosphère quasi nulle (Na, O₂, He)',
    atmosphereEn: 'Ultra-thin exosphere (Na, O₂, He)',
    gravityNoteFr: 'Presque identique à Mars (38% de la Terre) grâce à son énorme noyau de fer.',
    gravityNoteEn: 'Nearly identical to Mars (38% of Earth) due to its huge iron core.',
    color: '#94a3b8',
    glowColor: '#38bdf8',
  },
  {
    id: 'venus',
    nameFr: 'Vénus',
    nameEn: 'Venus',
    category: 'planet',
    typeFr: 'Tellurique',
    typeEn: 'Terrestrial',
    diameterKm: 12104,
    diameterEarthRatio: 0.95,
    massEarth: 0.815,
    massKgLabel: '4,87 × 10²⁴ kg',
    gravityMs2: 8.87,
    gravityEarthRatio: 0.904,
    escapeVelocityKms: 10.36,
    distanceMillionKm: 108.2,
    distanceAu: 0.723,
    orbitalPeriodDays: 224.7,
    rotationPeriodHours: -5832.5,
    avgTempC: 465,
    densityGcm3: 5.24,
    axialTiltDeg: 177.3,
    moonsCount: 0,
    ringsCount: 0,
    atmosphereFr: '96,5% CO₂ · Pression 92 bar',
    atmosphereEn: '96.5% CO₂ · 92 bar surface pressure',
    gravityNoteFr: 'Jumelle gravitationnelle de la Terre : vous y pèseriez ~90% de votre poids terrestre.',
    gravityNoteEn: 'Earth’s gravitational twin: you would weigh ~90% of your Earth weight.',
    color: '#eab308',
    glowColor: '#f59e0b',
  },
  {
    id: 'earth',
    nameFr: 'Terre',
    nameEn: 'Earth',
    category: 'planet',
    typeFr: 'Tellurique',
    typeEn: 'Terrestrial',
    diameterKm: 12742,
    diameterEarthRatio: 1.0,
    massEarth: 1.0,
    massKgLabel: '5,97 × 10²⁴ kg',
    gravityMs2: 9.81,
    gravityEarthRatio: 1.0,
    escapeVelocityKms: 11.19,
    distanceMillionKm: 149.6,
    distanceAu: 1.0,
    orbitalPeriodDays: 365.25,
    rotationPeriodHours: 23.93,
    avgTempC: 15,
    densityGcm3: 5.51,
    axialTiltDeg: 23.44,
    moonsCount: 1,
    ringsCount: 0,
    atmosphereFr: '78% N₂, 21% O₂ · 1,013 bar',
    atmosphereEn: '78% N₂, 21% O₂ · 1.013 bar',
    gravityNoteFr: 'Référence étalon (1,00 g = 9,81 m/s²). Planète la plus dense du Système solaire.',
    gravityNoteEn: 'Standard reference (1.00 g = 9.81 m/s²). Densest planet in the Solar System.',
    color: '#38bdf8',
    glowColor: '#06b6d4',
  },
  {
    id: 'moon',
    nameFr: 'Lune',
    nameEn: 'Moon',
    category: 'moon',
    typeFr: 'Satellite naturel',
    typeEn: 'Natural satellite',
    diameterKm: 3474,
    diameterEarthRatio: 0.273,
    massEarth: 0.0123,
    massKgLabel: '7,34 × 10²² kg',
    gravityMs2: 1.62,
    gravityEarthRatio: 0.165,
    escapeVelocityKms: 2.38,
    distanceMillionKm: null,
    distanceAu: null,
    orbitalPeriodDays: 27.32,
    rotationPeriodHours: 655.7,
    avgTempC: -23,
    densityGcm3: 3.34,
    axialTiltDeg: 6.68,
    moonsCount: 0,
    ringsCount: 0,
    atmosphereFr: 'Vide quasi absolu (exosphère)',
    atmosphereEn: 'Near vacuum (surface-bounded exosphere)',
    gravityNoteFr: 'Un sixième de la gravité terrestre : un bond de 50 cm sur Terre atteint ~3 m sur la Lune !',
    gravityNoteEn: 'One-sixth of Earth gravity: a 50 cm vertical jump reaches ~3 m on the Moon!',
    color: '#cbd5e1',
    glowColor: '#e2e8f0',
  },
  {
    id: 'mars',
    nameFr: 'Mars',
    nameEn: 'Mars',
    category: 'planet',
    typeFr: 'Tellurique',
    typeEn: 'Terrestrial',
    diameterKm: 6779,
    diameterEarthRatio: 0.532,
    massEarth: 0.107,
    massKgLabel: '6,42 × 10²³ kg',
    gravityMs2: 3.72,
    gravityEarthRatio: 0.379,
    escapeVelocityKms: 5.03,
    distanceMillionKm: 227.9,
    distanceAu: 1.524,
    orbitalPeriodDays: 687,
    rotationPeriodHours: 24.62,
    avgTempC: -55,
    densityGcm3: 3.93,
    axialTiltDeg: 25.19,
    moonsCount: 2,
    ringsCount: 0,
    atmosphereFr: '95% CO₂ · Pression 0,006 bar',
    atmosphereEn: '95% CO₂ · 0.006 bar thin air',
    gravityNoteFr: '38% de la gravité terrestre : un scaphandre de 125 kg n’y pèse que ~47,4 kgf.',
    gravityNoteEn: '38% of Earth gravity: a 125 kg spacesuit feels like just ~47.4 kgf.',
    color: '#ef4444',
    glowColor: '#f87171',
  },
  {
    id: 'jupiter',
    nameFr: 'Jupiter',
    nameEn: 'Jupiter',
    category: 'planet',
    typeFr: 'Géante gazeuse',
    typeEn: 'Gas giant',
    diameterKm: 139820,
    diameterEarthRatio: 10.97,
    massEarth: 317.8,
    massKgLabel: '1,90 × 10²⁷ kg',
    gravityMs2: 24.79,
    gravityEarthRatio: 2.527,
    escapeVelocityKms: 59.5,
    distanceMillionKm: 778.5,
    distanceAu: 5.204,
    orbitalPeriodDays: 4332.6,
    rotationPeriodHours: 9.93,
    avgTempC: -145,
    densityGcm3: 1.33,
    axialTiltDeg: 3.13,
    moonsCount: 95,
    ringsCount: 4,
    atmosphereFr: '89% H₂, 10% He · Couches nuageuses NH₃',
    atmosphereEn: '89% H₂, 10% He · Ammonia cloud decks',
    gravityNoteFr: 'Attraction record des planètes : 2,53× plus forte que la Terre au niveau nuageux 1 bar.',
    gravityNoteEn: 'Strongest planetary gravity: 2.53× Earth at the 1-bar cloud reference level.',
    color: '#f97316',
    glowColor: '#fbbf24',
  },
  {
    id: 'saturn',
    nameFr: 'Saturne',
    nameEn: 'Saturn',
    category: 'planet',
    typeFr: 'Géante gazeuse',
    typeEn: 'Gas giant',
    diameterKm: 116460,
    diameterEarthRatio: 9.14,
    massEarth: 95.16,
    massKgLabel: '5,68 × 10²⁶ kg',
    gravityMs2: 10.44,
    gravityEarthRatio: 1.064,
    escapeVelocityKms: 35.5,
    distanceMillionKm: 1433.5,
    distanceAu: 9.583,
    orbitalPeriodDays: 10759,
    rotationPeriodHours: 10.7,
    avgTempC: -178,
    densityGcm3: 0.69,
    axialTiltDeg: 26.73,
    moonsCount: 274,
    ringsCount: 7,
    atmosphereFr: '96% H₂, 3% He · Anneaux glacés',
    atmosphereEn: '96% H₂, 3% He · Icy ring system',
    gravityNoteFr: 'Surprise physique : 95× plus massive que la Terre, mais gravité quasi terrestre (1,06 g) car très peu dense !',
    gravityNoteEn: 'Surprising physics: 95× Earth mass, yet nearly 1.06 g at cloud tops due to ultra-low density!',
    color: '#f59e0b',
    glowColor: '#fde047',
  },
  {
    id: 'uranus',
    nameFr: 'Uranus',
    nameEn: 'Uranus',
    category: 'planet',
    typeFr: 'Géante de glaces',
    typeEn: 'Ice giant',
    diameterKm: 50724,
    diameterEarthRatio: 3.98,
    massEarth: 14.54,
    massKgLabel: '8,68 × 10²⁵ kg',
    gravityMs2: 8.69,
    gravityEarthRatio: 0.886,
    escapeVelocityKms: 21.3,
    distanceMillionKm: 2872.5,
    distanceAu: 19.201,
    orbitalPeriodDays: 30687,
    rotationPeriodHours: -17.24,
    avgTempC: -197,
    densityGcm3: 1.27,
    axialTiltDeg: 97.77,
    moonsCount: 28,
    ringsCount: 13,
    atmosphereFr: '83% H₂, 15% He, 2,3% CH₄',
    atmosphereEn: '83% H₂, 15% He, 2.3% CH₄',
    gravityNoteFr: 'Bien que 14,5× plus massive que la Terre, son rayon 4× plus large réduit la gravité à 0,89 g.',
    gravityNoteEn: 'Despite 14.5× Earth’s mass, its 4× wider radius yields only 0.89 g at the cloud deck.',
    color: '#06b6d4',
    glowColor: '#22d3ee',
  },
  {
    id: 'neptune',
    nameFr: 'Neptune',
    nameEn: 'Neptune',
    category: 'planet',
    typeFr: 'Géante de glaces',
    typeEn: 'Ice giant',
    diameterKm: 49244,
    diameterEarthRatio: 3.86,
    massEarth: 17.15,
    massKgLabel: '1,02 × 10²⁶ kg',
    gravityMs2: 11.15,
    gravityEarthRatio: 1.137,
    escapeVelocityKms: 23.5,
    distanceMillionKm: 4495.1,
    distanceAu: 30.047,
    orbitalPeriodDays: 60190,
    rotationPeriodHours: 16.11,
    avgTempC: -201,
    densityGcm3: 1.64,
    axialTiltDeg: 28.32,
    moonsCount: 16,
    ringsCount: 5,
    atmosphereFr: '80% H₂, 19% He, 1,5% CH₄ · Vents 2 000 km/h',
    atmosphereEn: '80% H₂, 19% He, 1.5% CH₄ · 2,000 km/h gales',
    gravityNoteFr: '2e plus forte gravité planétaire (1,14 g) : un objet de 10 kg y pèse 111,5 N.',
    gravityNoteEn: 'Second-highest planetary gravity (1.14 g): a 10 kg mass weighs 111.5 N there.',
    color: '#3b82f6',
    glowColor: '#60a5fa',
  },
  {
    id: 'pluto',
    nameFr: 'Pluton',
    nameEn: 'Pluto',
    category: 'dwarf',
    typeFr: 'Planète naine',
    typeEn: 'Dwarf planet',
    diameterKm: 2376,
    diameterEarthRatio: 0.186,
    massEarth: 0.0022,
    massKgLabel: '1,30 × 10²² kg',
    gravityMs2: 0.62,
    gravityEarthRatio: 0.063,
    escapeVelocityKms: 1.21,
    distanceMillionKm: 5906.4,
    distanceAu: 39.48,
    orbitalPeriodDays: 90560,
    rotationPeriodHours: -153.3,
    avgTempC: -229,
    densityGcm3: 1.85,
    axialTiltDeg: 122.5,
    moonsCount: 5,
    ringsCount: 0,
    atmosphereFr: 'Fine couche N₂, CH₄, CO (~10 µbar)',
    atmosphereEn: 'Tenuous N₂, CH₄, CO (~10 µbar)',
    gravityNoteFr: 'Gravité infime (6,3% de la Terre) : un saut terrestre de 50 cm vous élèverait à près de 8 mètres !',
    gravityNoteEn: 'Tiny gravity (6.3% of Earth): a 50 cm vertical leap would launch you nearly 8 meters high!',
    color: '#d4b896',
    glowColor: '#e2c9a8',
  },
];

export const PLANET_ONLY_PHYSICS = PLANETARY_PHYSICS_DATA.filter(
  (body) => body.category === 'planet'
);

export const COMPARISON_PRESET_PAIRS: ComparisonPresetPair[] = [
  {
    id: 'earth-mars',
    labelFr: 'Terre vs Mars',
    labelEn: 'Earth vs Mars',
    planetA: 'earth',
    planetB: 'mars',
    noteFr: 'Comparaison habitation & exploration humaine',
    noteEn: 'Habitation & human exploration comparison',
  },
  {
    id: 'jupiter-saturn',
    labelFr: 'Jupiter vs Saturne',
    labelEn: 'Jupiter vs Saturn',
    planetA: 'jupiter',
    planetB: 'saturn',
    noteFr: 'Duel des deux colosses gazeux',
    noteEn: 'Clash of the two gas giants',
  },
  {
    id: 'venus-earth',
    labelFr: 'Vénus vs Terre',
    labelEn: 'Venus vs Earth',
    planetA: 'venus',
    planetB: 'earth',
    noteFr: 'Sœurs jumelles par la taille, opposées par le climat',
    noteEn: 'Twin sisters in size, opposite worlds in climate',
  },
  {
    id: 'uranus-neptune',
    labelFr: 'Uranus vs Neptune',
    labelEn: 'Uranus vs Neptune',
    planetA: 'uranus',
    planetB: 'neptune',
    noteFr: 'Les deux géantes de glaces externes',
    noteEn: 'The twin outer ice giants',
  },
];

export function getPhysicsProfileById(id: string): PlanetaryPhysicsProfile {
  return (
    PLANETARY_PHYSICS_DATA.find((b) => b.id === id) ||
    PLANETARY_PHYSICS_DATA.find((b) => b.id === 'earth')!
  );
}

export function formatEarthDuration(days: number, isEn: boolean): string {
  if (days < 700) {
    return `${days.toLocaleString(isEn ? 'en-US' : 'fr-FR', { maximumFractionDigits: 1 })} ${isEn ? 'd' : 'j'}`;
  }
  const years = days / 365.25;
  return `${years.toLocaleString(isEn ? 'en-US' : 'fr-FR', { maximumFractionDigits: 1 })} ${isEn ? 'yrs' : 'ans'}`;
}

export function formatRotationHours(hours: number, isEn: boolean): string {
  const isRetro = hours < 0;
  const absH = Math.abs(hours);
  const retroTag = isRetro ? (isEn ? ' (retrograde)' : ' (rétrograde)') : '';
  if (absH >= 48) {
    const days = absH / 24;
    return `${days.toLocaleString(isEn ? 'en-US' : 'fr-FR', { maximumFractionDigits: 1 })} ${isEn ? 'd' : 'j'}${retroTag}`;
  }
  return `${absH.toLocaleString(isEn ? 'en-US' : 'fr-FR', { maximumFractionDigits: 1 })} h${retroTag}`;
}
