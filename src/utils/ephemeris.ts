/**
 * Keplerian J2000.0 Ephemeris Engine for Astro-Ma ("Voyageur Temporel")
 * Based on NASA/JPL Standish J2000.0 orbital elements (1800 AD - 2050+ AD)
 * Computes heliocentric ecliptic longitudes, distances (AU), lunar phase / syzygy,
 * and planetary alignment metrics for historical and future dates.
 */

export interface KeplerElements {
  /** Semi-major axis at J2000 (AU) and rate (AU/century) */
  a0: number;
  aDot: number;
  /** Eccentricity at J2000 and rate (/century) */
  e0: number;
  eDot: number;
  /** Inclination at J2000 (deg) and rate (deg/century) */
  i0: number;
  iDot: number;
  /** Mean longitude at J2000 (deg) and rate (deg/century) */
  l0: number;
  lDot: number;
  /** Longitude of perihelion at J2000 (deg) and rate (deg/century) */
  wBar0: number;
  wBarDot: number;
  /** Longitude of ascending node at J2000 (deg) and rate (deg/century) */
  omega0: number;
  omegaDot: number;
}

export interface EphemerisBodyPosition {
  id: string;
  /** Heliocentric ecliptic longitude in degrees [0, 360) */
  longitudeDeg: number;
  /** Heliocentric ecliptic longitude in radians */
  longitudeRad: number;
  /** Heliocentric ecliptic latitude in degrees */
  latitudeDeg: number;
  /** Heliocentric distance in AU */
  radiusAu: number;
}

export interface EphemerisSnapshot {
  dateMs: number;
  julianDate: number;
  centuriesFromJ2000: number;
  bodies: Record<string, EphemerisBodyPosition>;
  /** Earth-centered lunar phase angle in degrees [0, 360): 0 = New Moon, 180 = Full Moon */
  lunarPhaseDeg: number;
  /** Ecliptic longitude of the Moon relative to Earth (deg) */
  lunarLongitudeDeg: number;
  /** Minimum heliocentric angular arc containing all 8 planets (degrees) */
  planetaryArcSpreadDeg: number;
  /** True when planets cluster strongly (< 115 deg heliocentric arc) */
  isMajorAlignment: boolean;
  /** Jupiter-Saturn heliocentric angular separation (degrees) */
  jupiterSaturnSeparationDeg: number;
  /** Sun-Moon-Earth syzygy proximity (degrees from 0 or 180) */
  syzygyOffsetDeg: number;
  syzygyLabelFr: string;
  syzygyLabelEn: string;
}

export interface HistoricalEphemerisEvent {
  id: string;
  isoDate: string;
  yearLabel: string;
  category: 'alignment' | 'eclipse' | 'transit' | 'mission';
  titleFr: string;
  titleEn: string;
  subtitleFr: string;
  subtitleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  highlightBodies: string[];
  focusBody: string;
  recommendedRadius: number;
}

// JPL / Standish J2000.0 Keplerian Elements (valid across 1800–2100+ with high visual precision)
const PLANET_KEPLER_ELEMENTS: Record<string, KeplerElements> = {
  mercury: {
    a0: 0.38709927,
    aDot: 0.00000037,
    e0: 0.20563593,
    eDot: 0.00001906,
    i0: 7.00497902,
    iDot: -0.00594749,
    l0: 252.2503235,
    lDot: 149472.67411175,
    wBar0: 77.45779628,
    wBarDot: 0.16047689,
    omega0: 48.33076593,
    omegaDot: -0.12534081,
  },
  venus: {
    a0: 0.72333566,
    aDot: 0.0000039,
    e0: 0.00677672,
    eDot: -0.00004107,
    i0: 3.39467605,
    iDot: -0.0007889,
    l0: 181.9790995,
    lDot: 58517.81538729,
    wBar0: 131.60246718,
    wBarDot: 0.00268329,
    omega0: 76.67984255,
    omegaDot: -0.27769418,
  },
  earth: {
    a0: 1.00000261,
    aDot: 0.00000562,
    e0: 0.01671123,
    eDot: -0.00004392,
    i0: -0.00001531,
    iDot: -0.01294668,
    l0: 100.46457166,
    lDot: 35999.37244981,
    wBar0: 102.93768193,
    wBarDot: 0.32327364,
    omega0: 0.0,
    omegaDot: 0.0,
  },
  mars: {
    a0: 1.52371034,
    aDot: 0.00001847,
    e0: 0.0933941,
    eDot: 0.00007882,
    i0: 1.84969142,
    iDot: -0.00813131,
    l0: -4.55343205,
    lDot: 19140.30268499,
    wBar0: -23.94362959,
    wBarDot: 0.44441088,
    omega0: 49.55953891,
    omegaDot: -0.29257343,
  },
  jupiter: {
    a0: 5.202887,
    aDot: -0.00011607,
    e0: 0.04838624,
    eDot: -0.00013253,
    i0: 1.30439695,
    iDot: -0.00183714,
    l0: 34.39644051,
    lDot: 3034.74612775,
    wBar0: 14.72847983,
    wBarDot: 0.21252668,
    omega0: 100.47390909,
    omegaDot: 0.20469106,
  },
  saturn: {
    a0: 9.53667594,
    aDot: -0.0012506,
    e0: 0.05386179,
    eDot: -0.00050991,
    i0: 2.48599187,
    iDot: 0.00193609,
    l0: 49.95424423,
    lDot: 1222.49362201,
    wBar0: 92.59887831,
    wBarDot: -0.41897216,
    omega0: 113.66242448,
    omegaDot: -0.28867794,
  },
  uranus: {
    a0: 19.18916464,
    aDot: -0.00196176,
    e0: 0.04725744,
    eDot: -0.00004397,
    i0: 0.77263783,
    iDot: -0.00242939,
    l0: 313.23810451,
    lDot: 428.48202785,
    wBar0: 170.9542763,
    wBarDot: 0.40805281,
    omega0: 74.01692503,
    omegaDot: 0.04240589,
  },
  neptune: {
    a0: 30.06992276,
    aDot: 0.00026291,
    e0: 0.00859048,
    eDot: 0.00005105,
    i0: 1.77004347,
    iDot: 0.00035372,
    l0: -55.12002969,
    lDot: 218.45945325,
    wBar0: 44.96476227,
    wBarDot: -0.32241464,
    omega0: 131.78422574,
    omegaDot: -0.00508664,
  },
  pluto: {
    a0: 39.48211675,
    aDot: -0.00031596,
    e0: 0.2488273,
    eDot: 0.0000517,
    i0: 17.14001206,
    iDot: 0.00004818,
    l0: 238.92903833,
    lDot: 145.20780515,
    wBar0: 224.06891629,
    wBarDot: -0.04062942,
    omega0: 110.30393684,
    omegaDot: -0.01183482,
  },
};

// Approximate J2000 mean longitudes and sidereal rates (deg/day) for additional dwarf planets
const DWARF_APPROX_EPHEMERIS: Record<string, { l2000Deg: number; degPerDay: number; aAu: number }> = {
  ceres: { l2000Deg: 192.4, degPerDay: 360 / 1680.5, aAu: 2.77 },
  vesta: { l2000Deg: 285.1, degPerDay: 360 / 1325.7, aAu: 2.36 },
  pallas: { l2000Deg: 244.8, degPerDay: 360 / 1686.0, aAu: 2.77 },
  hygiea: { l2000Deg: 115.2, degPerDay: 360 / 2033.0, aAu: 3.14 },
  haumea: { l2000Deg: 197.8, degPerDay: 360 / (283.77 * 365.25), aAu: 43.1 },
  makemake: { l2000Deg: 155.3, degPerDay: 360 / (306.2 * 365.25), aAu: 45.4 },
  eris: { l2000Deg: 28.6, degPerDay: 360 / (559.0 * 365.25), aAu: 67.8 },
  quaoar: { l2000Deg: 263.4, degPerDay: 360 / (288.8 * 365.25), aAu: 43.7 },
  orcus: { l2000Deg: 148.9, degPerDay: 360 / (245.2 * 365.25), aAu: 39.2 },
  gonggong: { l2000Deg: 329.5, degPerDay: 360 / (552.5 * 365.25), aAu: 67.3 },
};

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function normalizeDeg(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function angularDistanceDeg(aDeg: number, bDeg: number): number {
  const diff = Math.abs(normalizeDeg(aDeg) - normalizeDeg(bDeg));
  return diff > 180 ? 360 - diff : diff;
}

/**
 * Converts a UTC Date timestamp (ms) into Julian Date (JD).
 */
export function dateMsToJulianDate(dateMs: number): number {
  return dateMs / 86400000 + 2440587.5;
}

/**
 * Solves Kepler's Equation M = E - e * sin(E) via Newton-Raphson.
 */
function solveEccentricAnomaly(meanAnomalyRad: number, eccentricity: number): number {
  let eAnomaly = meanAnomalyRad + eccentricity * Math.sin(meanAnomalyRad);
  for (let iter = 0; iter < 6; iter++) {
    const f = eAnomaly - eccentricity * Math.sin(eAnomaly) - meanAnomalyRad;
    const fPrime = 1 - eccentricity * Math.cos(eAnomaly);
    eAnomaly -= f / fPrime;
  }
  return eAnomaly;
}

/**
 * Computes heliocentric ecliptic position for a planet/Pluto from J2000 Keplerian elements.
 */
export function computeKeplerBodyPosition(
  id: string,
  centuriesFromJ2000: number
): EphemerisBodyPosition {
  const el = PLANET_KEPLER_ELEMENTS[id];
  if (!el) {
    return { id, longitudeDeg: 0, longitudeRad: 0, latitudeDeg: 0, radiusAu: 1 };
  }

  const T = centuriesFromJ2000;
  const a = el.a0 + el.aDot * T;
  const e = el.e0 + el.eDot * T;
  const iRad = (el.i0 + el.iDot * T) * DEG_TO_RAD;
  const lDeg = el.l0 + el.lDot * T;
  const wBarDeg = el.wBar0 + el.wBarDot * T;
  const omegaRad = (el.omega0 + el.omegaDot * T) * DEG_TO_RAD;
  const argPeriRad = (wBarDeg - (el.omega0 + el.omegaDot * T)) * DEG_TO_RAD;

  // Mean anomaly wrapped to [-pi, pi]
  let mDeg = normalizeDeg(lDeg - wBarDeg);
  if (mDeg > 180) mDeg -= 360;
  const mRad = mDeg * DEG_TO_RAD;

  const E = solveEccentricAnomaly(mRad, e);

  // Position in orbital plane
  const xOrb = a * (Math.cos(E) - e);
  const yOrb = a * Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E);

  const cosO = Math.cos(omegaRad);
  const sinO = Math.sin(omegaRad);
  const cosW = Math.cos(argPeriRad);
  const sinW = Math.sin(argPeriRad);
  const cosI = Math.cos(iRad);
  const sinI = Math.sin(iRad);

  const xEcl =
    (cosW * cosO - sinW * sinO * cosI) * xOrb +
    (-sinW * cosO - cosW * sinO * cosI) * yOrb;
  const yEcl =
    (cosW * sinO + sinW * cosO * cosI) * xOrb +
    (-sinW * sinO + cosW * cosO * cosI) * yOrb;
  const zEcl = sinW * sinI * xOrb + cosW * sinI * yOrb;

  const r = Math.sqrt(xEcl * xEcl + yEcl * yEcl + zEcl * zEcl);
  const longitudeDeg = normalizeDeg(Math.atan2(yEcl, xEcl) * RAD_TO_DEG);
  const latitudeDeg = Math.asin(Math.max(-1, Math.min(1, zEcl / (r || 1)))) * RAD_TO_DEG;

  return {
    id,
    longitudeDeg,
    longitudeRad: longitudeDeg * DEG_TO_RAD,
    latitudeDeg,
    radiusAu: r,
  };
}

/**
 * Computes minimum angular arc (deg) spanning a set of ecliptic longitudes around the Sun.
 */
function computeMinimumArcSpread(longitudesDeg: number[]): number {
  if (longitudesDeg.length <= 1) return 0;
  const sorted = [...longitudesDeg].map(normalizeDeg).sort((a, b) => a - b);
  let largestGap = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    largestGap = Math.max(largestGap, sorted[i + 1] - sorted[i]);
  }
  const wrapGap = 360 - sorted[sorted.length - 1] + sorted[0];
  largestGap = Math.max(largestGap, wrapGap);
  return 360 - largestGap;
}

/**
 * Computes full Solar System ephemeris snapshot for any UTC timestamp.
 */
export function computeSolarSystemEphemeris(dateMs: number): EphemerisSnapshot {
  const jd = dateMsToJulianDate(dateMs);
  const daysFromJ2000 = jd - 2451545.0;
  const T = daysFromJ2000 / 36525.0;

  const bodies: Record<string, EphemerisBodyPosition> = {};
  const majorIds = [
    'mercury',
    'venus',
    'earth',
    'mars',
    'jupiter',
    'saturn',
    'uranus',
    'neptune',
  ];

  for (const id of majorIds) {
    bodies[id] = computeKeplerBodyPosition(id, T);
  }
  bodies.pluto = computeKeplerBodyPosition('pluto', T);

  for (const [id, approx] of Object.entries(DWARF_APPROX_EPHEMERIS)) {
    const lonDeg = normalizeDeg(approx.l2000Deg + approx.degPerDay * daysFromJ2000);
    bodies[id] = {
      id,
      longitudeDeg: lonDeg,
      longitudeRad: lonDeg * DEG_TO_RAD,
      latitudeDeg: 0,
      radiusAu: approx.aAu,
    };
  }

  // Geocentric Moon ecliptic longitude (low-precision Jean Meeus principal terms, ~0.5 deg accuracy)
  const lMoon = normalizeDeg(218.316 + 13.176396 * daysFromJ2000);
  const mMoon = normalizeDeg(134.963 + 13.064993 * daysFromJ2000) * DEG_TO_RAD;
  const mSun = normalizeDeg(357.529 + 0.98560028 * daysFromJ2000) * DEG_TO_RAD;
  const dMoon = normalizeDeg(297.850 + 12.190749 * daysFromJ2000) * DEG_TO_RAD;
  const lunarLongitudeDeg = normalizeDeg(
    lMoon +
      6.289 * Math.sin(mMoon) +
      1.274 * Math.sin(2 * dMoon - mMoon) +
      0.658 * Math.sin(2 * dMoon) -
      0.186 * Math.sin(mSun)
  );

  // Sun geocentric longitude = Earth heliocentric longitude + 180 deg
  const earthLon = bodies.earth.longitudeDeg;
  const sunGeocentricLon = normalizeDeg(earthLon + 180);
  const lunarPhaseDeg = normalizeDeg(lunarLongitudeDeg - sunGeocentricLon);

  const distToNew = angularDistanceDeg(lunarPhaseDeg, 0);
  const distToFull = angularDistanceDeg(lunarPhaseDeg, 180);
  const syzygyOffsetDeg = Math.min(distToNew, distToFull);

  let syzygyLabelFr = 'Configuration orbitale standard';
  let syzygyLabelEn = 'Standard orbital phase';
  if (distToNew <= 6) {
    syzygyLabelFr = 'Alignement Soleil–Lune–Terre (Nouvelle Lune / Zone d’Éclipse Solaire)';
    syzygyLabelEn = 'Sun–Moon–Earth Syzygy (New Moon / Solar Eclipse Window)';
  } else if (distToFull <= 6) {
    syzygyLabelFr = 'Alignement Soleil–Terre–Lune (Pleine Lune / Zone d’Éclipse Lunaire)';
    syzygyLabelEn = 'Sun–Earth–Moon Syzygy (Full Moon / Lunar Eclipse Window)';
  } else if (distToNew < 18) {
    syzygyLabelFr = 'Croissant lunaire proche de la conjonction solaire';
    syzygyLabelEn = 'Crescent phase near solar conjunction';
  }

  const majorLongitudes = majorIds.map((id) => bodies[id].longitudeDeg);
  const planetaryArcSpreadDeg = computeMinimumArcSpread(majorLongitudes);
  const jupiterSaturnSeparationDeg = angularDistanceDeg(
    bodies.jupiter.longitudeDeg,
    bodies.saturn.longitudeDeg
  );

  return {
    dateMs,
    julianDate: jd,
    centuriesFromJ2000: T,
    bodies,
    lunarPhaseDeg,
    lunarLongitudeDeg,
    planetaryArcSpreadDeg,
    isMajorAlignment: planetaryArcSpreadDeg < 115,
    jupiterSaturnSeparationDeg,
    syzygyOffsetDeg,
    syzygyLabelFr,
    syzygyLabelEn,
  };
}

/**
 * Maps heliocentric longitude (deg) into the SolarSystem3D XZ orbital plane.
 * Using -lonRad ensures counter-clockwise prograde orbital motion when viewed from +Y north ecliptic pole.
 */
export function ephemerisLongitudeToSceneAngle(longitudeDeg: number): number {
  return -longitudeDeg * DEG_TO_RAD;
}

export const HISTORICAL_EPHEMERIS_EVENTS: HistoricalEphemerisEvent[] = [
  {
    id: 'great-conjunction-2020',
    isoDate: '2020-12-21T18:20:00Z',
    yearLabel: '21 Déc 2020',
    category: 'alignment',
    titleFr: 'Grande Conjonction Jupiter–Saturne',
    titleEn: 'Great Conjunction of Jupiter & Saturn',
    subtitleFr: 'Séparation historique de 0,1° — La plus proche depuis 1623',
    subtitleEn: 'Historic 0.1° separation — Closest since 1623',
    descriptionFr:
      'Jupiter rattrape Saturne sur le plan écliptique : vues depuis la Terre, les deux géantes gazeuses fusionnent presque en une double étoile brillante.',
    descriptionEn:
      'Jupiter overtakes Saturn along the ecliptic: from Earth, both gas giants nearly merge into a single brilliant beacon.',
    highlightBodies: ['earth', 'jupiter', 'saturn'],
    focusBody: 'sun',
    recommendedRadius: 270,
  },
  {
    id: 'solar-eclipse-2024',
    isoDate: '2024-04-08T18:17:00Z',
    yearLabel: '8 Avr 2024',
    category: 'eclipse',
    titleFr: 'Éclipse Solaire Totale d’Amérique du Nord',
    titleEn: 'Great North American Total Solar Eclipse',
    subtitleFr: 'Syzygie exacte Soleil–Lune–Terre (4 min 28 s de totalité)',
    subtitleEn: 'Exact Sun–Moon–Earth Syzygy (4m 28s totality)',
    descriptionFr:
      'La Lune passe précisément entre la Terre et le Soleil, projetant son cône d’ombre du Mexique jusqu’au Québec et aux provinces maritimes du Canada.',
    descriptionEn:
      'The Moon crosses directly between Earth and the Sun, casting its umbral shadow from Mexico across the US and eastern Canada.',
    highlightBodies: ['earth', 'moon'],
    focusBody: 'earth',
    recommendedRadius: 24,
  },
  {
    id: 'syzygy-1982',
    isoDate: '1982-03-10T12:00:00Z',
    yearLabel: '10 Mars 1982',
    category: 'alignment',
    titleFr: 'Grand Alignement Planétaire (Syzygie 1982)',
    titleEn: 'The 1982 Grand Planetary Syzygy',
    subtitleFr: 'Toutes les planètes rassemblées dans un secteur de ~95°',
    subtitleEn: 'All planets clustered within a ~95° heliocentric arc',
    descriptionFr:
      'Un rassemblement exceptionnel : les 8 planètes et Pluton se trouvent du même côté du Soleil dans un quadrant étroit, phénomène rare à l’échelle du siècle.',
    descriptionEn:
      'A once-a-century clustering where all 8 planets and Pluto gather on the same side of the Sun inside a narrow quadrant.',
    highlightBodies: ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'],
    focusBody: 'sun',
    recommendedRadius: 310,
  },
  {
    id: 'may-2000-alignment',
    isoDate: '2000-05-05T12:00:00Z',
    yearLabel: '5 Mai 2000',
    category: 'alignment',
    titleFr: 'Alignement des 5 Planètes de Mai 2000',
    titleEn: 'May 2000 Five-Planet Alignment',
    subtitleFr: 'Mercure, Vénus, Mars, Jupiter & Saturne regroupées à ~26°',
    subtitleEn: 'Mercury, Venus, Mars, Jupiter & Saturn within ~26°',
    descriptionFr:
      'Les cinq planètes visibles à l’œil nu convergent quasi simultanément derrière le Soleil avec la Nouvelle Lune, formant une configuration céleste spectaculaire.',
    descriptionEn:
      'All five naked-eye planets converge near the Sun together with the New Moon in a striking celestial grouping.',
    highlightBodies: ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn'],
    focusBody: 'sun',
    recommendedRadius: 230,
  },
  {
    id: 'voyager-grand-tour-1977',
    isoDate: '1977-08-20T14:29:00Z',
    yearLabel: '20 Août 1977',
    category: 'mission',
    titleFr: 'Alignement du « Grand Tour » Voyager',
    titleEn: 'Voyager “Grand Tour” Outer Alignment',
    subtitleFr: 'Fenêtre géométrique unique tous les 176 ans',
    subtitleEn: 'Once-every-176-years outer planet geometry',
    descriptionFr:
      'Jupiter, Saturne, Uranus et Neptune forment un arc balistique idéal permettant à Voyager 1 et 2 d’enchaîner les assistances gravitationnelles vers l’espace interstellaire.',
    descriptionEn:
      'Jupiter, Saturn, Uranus, and Neptune form a rare curved corridor enabling Voyager 1 & 2 to slingshot across all four giant worlds.',
    highlightBodies: ['earth', 'jupiter', 'saturn', 'uranus', 'neptune'],
    focusBody: 'sun',
    recommendedRadius: 330,
  },
  {
    id: 'france-eclipse-1999',
    isoDate: '1999-08-11T11:03:00Z',
    yearLabel: '11 Août 1999',
    category: 'eclipse',
    titleFr: 'Grande Éclipse Totale d’Europe (1999)',
    titleEn: '1999 Total Solar Eclipse across Europe',
    subtitleFr: 'Totalité à travers la France, l’Allemagne et la Mer Noire',
    subtitleEn: 'Totality crossing France, Central Europe & Black Sea',
    descriptionFr:
      'L’une des éclipses solaires les plus observées de l’histoire : la Nouvelle Lune occulte parfaitement le disque solaire à 11h03 UTC au-dessus de l’Europe.',
    descriptionEn:
      'One of history’s most observed total solar eclipses, plunging a corridor across France and Europe into mid-day twilight.',
    highlightBodies: ['earth', 'moon'],
    focusBody: 'earth',
    recommendedRadius: 24,
  },
  {
    id: 'venus-transit-2012',
    isoDate: '2012-06-06T01:30:00Z',
    yearLabel: '6 Juin 2012',
    category: 'transit',
    titleFr: 'Transit de Vénus devant le Soleil',
    titleEn: '2012 Transit of Venus',
    subtitleFr: 'Alignement Soleil–Vénus–Terre (prochain en 2117)',
    subtitleEn: 'Sun–Venus–Earth alignment (next in 2117)',
    descriptionFr:
      'Vénus croise exactement le plan de l’écliptique entre le Soleil et la Terre. Aucun être humain ne reverra cet alignement avant décembre 2117.',
    descriptionEn:
      'Venus passes squarely across the solar disk as viewed from Earth — a planetary transit that will not recur until 2117.',
    highlightBodies: ['venus', 'earth'],
    focusBody: 'sun',
    recommendedRadius: 150,
  },
  {
    id: 'einstein-eclipse-1919',
    isoDate: '1919-05-29T14:13:00Z',
    yearLabel: '29 Mai 1919',
    category: 'eclipse',
    titleFr: 'Éclipse d’Eddington (Relativité Générale)',
    titleEn: '1919 Eddington Relativity Eclipse',
    subtitleFr: 'Preuve observationnelle de la courbure de l’espace-temps',
    subtitleEn: 'First observational proof of spacetime curvature',
    descriptionFr:
      'Pendant 6 min 51 s d’éclipse totale, Arthur Eddington mesure la déviation de la lumière des Hyades près du Soleil, confirmant la théorie d’Albert Einstein.',
    descriptionEn:
      'During 6m 51s of totality, Arthur Eddington measured starlight deflected by the Sun’s gravity, confirming Einstein’s General Relativity.',
    highlightBodies: ['earth', 'moon'],
    focusBody: 'earth',
    recommendedRadius: 24,
  },
  {
    id: 'planet-parade-2025',
    isoDate: '2025-02-28T20:00:00Z',
    yearLabel: '28 Fév 2025',
    category: 'alignment',
    titleFr: 'Parade des 7 Planètes (2025)',
    titleEn: '2025 Seven-Planet Parade',
    subtitleFr: 'Alignement nocturne de Mercure à Neptune le long de l’écliptique',
    subtitleEn: 'Evening ecliptic arc from Mercury to Neptune',
    descriptionFr:
      'Toutes les autres planètes du Système solaire se rangent du même côté du ciel terrestre, créant une grande arche planétaire observable dès le crépuscule.',
    descriptionEn:
      'All seven sibling planets line up along the ecliptic above Earth’s horizon in a sweeping twilight planetary parade.',
    highlightBodies: ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'],
    focusBody: 'sun',
    recommendedRadius: 300,
  },
];
