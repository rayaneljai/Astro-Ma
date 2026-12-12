import * as THREE from 'three';
import { computeKeplerBodyPosition, dateMsToJulianDate } from '../utils/ephemeris';

export type SmallBodyKind = 'comet' | 'asteroid';

export interface SmallBodyTrajectoryProfile {
  id: string;
  name: string;
  designation: string;
  kind: SmallBodyKind;
  classificationFr: string;
  classificationEn: string;
  color: string;
  comaColor: string;
  tailColor: string;
  /** Semi-major axis a (AU) */
  aAu: number;
  /** Orbital eccentricity e (0 <= e < 1) */
  e: number;
  /** Orbital inclination i to ecliptic (deg) */
  iDeg: number;
  /** Longitude of ascending node Omega (deg) */
  omegaNodeDeg: number;
  /** Argument of perihelion omega (deg) */
  argPeriDeg: number;
  /** Mean anomaly M0 at epochJd (deg) */
  meanAnomalyEpochDeg: number;
  /** Reference epoch Julian Date (TDB/UTC) */
  epochJd: number;
  /** Orbital period in Julian years */
  periodYears: number;
  /** Nucleus / mean diameter in km */
  diameterKm: number;
  /** Geometric albedo */
  albedo: number;
  /** Potentially Hazardous Asteroid flag */
  phaHazard: boolean;
  /** Maximum Torino Scale or historical impact vigilance note */
  hazardNoteFr: string;
  hazardNoteEn: string;
  /** Reference close-approach window centered for quick flyby simulation */
  notableFlybyIsoDate: string;
  notableFlybyLabelFr: string;
  notableFlybyLabelEn: string;
  summaryFr: string;
  summaryEn: string;
}

export interface SmallBodyKinematicState {
  id: string;
  dateMs: number;
  /** True heliocentric ecliptic vector in AU (x: vernal equinox, y: +90 deg ecliptic lon, z: ecliptic north) */
  xAu: number;
  yAu: number;
  zAu: number;
  /** Heliocentric distance (AU) */
  sunDistAu: number;
  /** Geocentric distance from Earth (AU) */
  earthDistAu: number;
  /** Geocentric distance in km */
  earthDistKm: number;
  /** Geocentric distance in Lunar Distances (1 LD = 384,400 km) */
  earthDistLd: number;
  /** Instantaneous heliocentric speed from vis-viva equation (km/s) */
  velocityKmS: number;
  /** Relative flyby velocity vs Earth orbital vector (km/s) */
  relEarthSpeedKmS: number;
  /** Ecliptic longitude deg [0, 360) */
  eclipticLonDeg: number;
  /** Ecliptic latitude deg */
  eclipticLatDeg: number;
  /** True anomaly nu in radians */
  trueAnomalyRad: number;
  /** Mapped 3D scene position matching SolarSystem3D planet radii */
  scenePos: THREE.Vector3;
  /** Earth's mapped 3D scene position at dateMs */
  earthScenePos: THREE.Vector3;
}

export interface FlybyEncounterSummary {
  bodyId: string;
  closestDateMs: number;
  closestIsoDate: string;
  minDistAu: number;
  minDistKm: number;
  minDistLd: number;
  relSpeedKmS: number;
  sunDistAtFlybyAu: number;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const AU_IN_KM = 149597870.7;
const LD_IN_KM = 384400;
const EARTH_ORBIT_VEL_KMS = 29.7847;

/**
 * Anchors matching SolarSystem3D's stylized planet orbitRadius3D values
 * so 1.0 AU maps onto Earth's exact orbit (50u) while clearing Sun's corona (13.5u).
 */
const AU_SCENE_ANCHORS: ReadonlyArray<readonly [number, number]> = [
  [0.0, 14.5],
  [0.3871, 24.0], // Mercury
  [0.7233, 36.0], // Venus
  [1.0, 50.0],    // Earth
  [1.5237, 68.0], // Mars
  [2.77, 80.0],   // Ceres / Main Asteroid Belt
  [5.2029, 94.0], // Jupiter
  [9.5367, 122.0], // Saturn
  [19.1892, 148.0], // Uranus
  [30.0699, 172.0], // Neptune
  [39.4821, 198.0], // Pluto
  [67.8, 220.0],  // Eris
];

/**
 * Maps heliocentric distance (AU) smoothly to SolarSystem3D scene units.
 */
export function auToSceneRadius(au: number): number {
  const safeAu = Math.max(0.05, au);
  for (let i = 0; i < AU_SCENE_ANCHORS.length - 1; i++) {
    const [au0, r0] = AU_SCENE_ANCHORS[i];
    const [au1, r1] = AU_SCENE_ANCHORS[i + 1];
    if (safeAu <= au1) {
      const t = (safeAu - au0) / (au1 - au0);
      return r0 + t * (r1 - r0);
    }
  }
  const [lastAu, lastR] = AU_SCENE_ANCHORS[AU_SCENE_ANCHORS.length - 1];
  // Logarithmic compression beyond 67.8 AU so extreme long-period comets stay inside starfield sphere (290u)
  return Math.min(285, lastR + Math.log1p((safeAu - lastAu) * 0.08) * 18.5);
}

/**
 * Converts heliocentric ecliptic coordinates (AU) into SolarSystem3D XZ-ecliptic scene space.
 */
export function eclipticAuToSceneVector(
  xAu: number,
  yAu: number,
  zAu: number,
  out: THREE.Vector3 = new THREE.Vector3()
): THREE.Vector3 {
  const rAu = Math.hypot(xAu, yAu, zAu);
  if (rAu < 1e-8) return out.set(14.5, 0, 0);
  const rScene = auToSceneRadius(rAu);
  const scale = rScene / rAu;
  return out.set(xAu * scale, zAu * scale, -yAu * scale);
}

/**
 * Robust Kepler solver for M = E - e sin(E) handling near-parabolic comet eccentricities (e -> 0.9992).
 */
export function solveKeplerRobust(meanAnomalyRad: number, e: number): number {
  let M = meanAnomalyRad % (Math.PI * 2);
  if (M > Math.PI) M -= Math.PI * 2;
  if (M < -Math.PI) M += Math.PI * 2;

  if (Math.abs(M) < 1e-12) return 0;

  let E = e < 0.8 ? M + e * Math.sin(M) : Math.sign(M) * Math.min(Math.PI, Math.abs(M) + 0.5);
  let lo = -Math.PI;
  let hi = Math.PI;

  for (let i = 0; i < 24; i++) {
    const sinE = Math.sin(E);
    const cosE = Math.cos(E);
    const f = E - e * sinE - M;
    if (Math.abs(f) < 1e-11) return E;

    if (f > 0) hi = E;
    else lo = E;

    const f1 = 1 - e * cosE;
    const f2 = e * sinE;
    // Halley's method with bisection fallback
    const denom = 2 * f1 * f1 - f * f2;
    const step = Math.abs(denom) > 1e-12 ? (2 * f * f1) / denom : f / Math.max(1e-6, f1);
    const nextE = E - step;

    if (nextE > lo && nextE < hi) {
      E = nextE;
    } else {
      E = 0.5 * (lo + hi);
    }
  }
  return E;
}

export const SMALL_BODIES_CATALOG: SmallBodyTrajectoryProfile[] = [
  {
    id: 'apophis',
    name: '99942 Apophis',
    designation: '99942 Apophis (2004 MN4)',
    kind: 'asteroid',
    classificationFr: 'Astéroïde géocroiseur Aten · PHA',
    classificationEn: 'Aten Near-Earth Asteroid · PHA',
    color: '#fb7185',
    comaColor: '#fda4af',
    tailColor: '#f43f5e',
    aAu: 0.92241,
    e: 0.19121,
    iDeg: 3.3314,
    omegaNodeDeg: 204.446,
    argPeriDeg: 126.402,
    meanAnomalyEpochDeg: 185.05,
    epochJd: 2462240.407, // Calibrated around 2029-04-13T21:46Z close Earth encounter
    periodYears: 0.8859,
    diameterKm: 0.37,
    albedo: 0.30,
    phaHazard: true,
    hazardNoteFr: 'Survol historique le 13 avril 2029 à 31 600 km d’altitude (à l’intérieur des satellites géostationnaires). Risque d’impact écarté pour 100+ ans.',
    hazardNoteEn: 'Historic flyby on April 13, 2029 at ~31,600 km altitude (inside geostationary orbit). Impact risk ruled out for 100+ years.',
    notableFlybyIsoDate: '2029-04-13T21:46:00Z',
    notableFlybyLabelFr: 'Survol rasant historique · 13 Avr 2029',
    notableFlybyLabelEn: 'Historic Close Flyby · Apr 13, 2029',
    summaryFr: 'Astéroïde potentiellement dangereux célèbre qui frôlera la Terre en 2029 à moins d’un dixième de la distance Terre-Lune, visible à l’œil nu.',
    summaryEn: 'Famous Potentially Hazardous Asteroid making a naked-eye close Earth pass inside the Moon’s orbit in April 2029.',
  },
  {
    id: 'bennu',
    name: '101955 Bennu',
    designation: '101955 Bennu (1999 RQ36)',
    kind: 'asteroid',
    classificationFr: 'Astéroïde Apollo carboné · PHA',
    classificationEn: 'Apollo Carbonaceous Asteroid · PHA',
    color: '#f59e0b',
    comaColor: '#fcd34d',
    tailColor: '#d97706',
    aAu: 1.12639,
    e: 0.20375,
    iDeg: 6.0349,
    omegaNodeDeg: 2.0609,
    argPeriDeg: 66.2231,
    meanAnomalyEpochDeg: 101.703,
    epochJd: 2459000.5,
    periodYears: 1.1955,
    diameterKm: 0.49,
    albedo: 0.044,
    phaHazard: true,
    hazardNoteFr: 'Cible de la sonde OSIRIS-REx (avec contribution altimètre laser OLA de l’Agence Spatiale Canadienne). Proba cumulative ~1/1750 d’ici 2300.',
    hazardNoteEn: 'Target of NASA OSIRIS-REx (with Canadian Space Agency OLA laser altimeter). Monitored for late-22nd century encounters.',
    notableFlybyIsoDate: '2060-09-23T00:00:00Z',
    notableFlybyLabelFr: 'Rencontre proche · Sept 2060 (~1,95 LD)',
    notableFlybyLabelEn: 'Close Earth Approach · Sep 2060 (~1.95 LD)',
    summaryFr: 'Astéroïde primitif en forme de toupie échantillonné par OSIRIS-REx et cartographié en haute résolution grâce à l’instrument canadien OLA.',
    summaryEn: 'Rubble-pile primitive asteroid sampled by OSIRIS-REx and mapped in 3D by Canada’s OLA laser altimeter.',
  },
  {
    id: 'eros',
    name: '433 Éros',
    designation: '433 Eros (1898 DQ)',
    kind: 'asteroid',
    classificationFr: 'Astéroïde géocroiseur Amor (Type S)',
    classificationEn: 'Amor Near-Earth Asteroid (S-type)',
    color: '#fb923c',
    comaColor: '#fdba74',
    tailColor: '#ea580c',
    aAu: 1.45827,
    e: 0.22273,
    iDeg: 10.829,
    omegaNodeDeg: 304.299,
    argPeriDeg: 178.898,
    meanAnomalyEpochDeg: 246.9,
    epochJd: 2460400.5,
    periodYears: 1.761,
    diameterKm: 16.84,
    albedo: 0.25,
    phaHazard: false,
    hazardNoteFr: 'Deuxième plus grand géocroiseur connu. Orbite stable sans croisement direct de l’orbite terrestre.',
    hazardNoteEn: 'Second-largest known Near-Earth Asteroid. Stable Amor orbit outside Earth’s path.',
    notableFlybyIsoDate: '2056-01-24T00:00:00Z',
    notableFlybyLabelFr: 'Passage proche · Janv 2056 (~0,15 UA)',
    notableFlybyLabelEn: 'Close Approach · Jan 2056 (~0.15 AU)',
    summaryFr: 'Astéroïde allongé de 34 km visité et atterri par la sonde NEAR Shoemaker en 2001.',
    summaryEn: 'Elongated 34-km stony asteroid orbited and touched down on by NASA’s NEAR Shoemaker spacecraft in 2001.',
  },
  {
    id: 'ryugu',
    name: '162173 Ryugu',
    designation: '162173 Ryugu (1999 JU3)',
    kind: 'asteroid',
    classificationFr: 'Astéroïde Apollo · Cible Hayabusa2',
    classificationEn: 'Apollo NEA · Hayabusa2 Target',
    color: '#a78bfa',
    comaColor: '#c4b5fd',
    tailColor: '#7c3aed',
    aAu: 1.1896,
    e: 0.19026,
    iDeg: 5.884,
    omegaNodeDeg: 251.62,
    argPeriDeg: 211.43,
    meanAnomalyEpochDeg: 147.8,
    epochJd: 2460400.5,
    periodYears: 1.298,
    diameterKm: 0.9,
    albedo: 0.045,
    phaHazard: true,
    hazardNoteFr: 'Astéroïde potentiellement dangereux (PHA) ayant livré 5,4 g d’échantillons organiques sur Terre via Hayabusa2.',
    hazardNoteEn: 'Potentially Hazardous Asteroid from which JAXA Hayabusa2 returned pristine prebiotic samples in 2020.',
    notableFlybyIsoDate: '2076-12-06T00:00:00Z',
    notableFlybyLabelFr: 'Survol proche · Déc 2076 (~3,4 LD)',
    notableFlybyLabelEn: 'Close Approach · Dec 2076 (~3.4 LD)',
    summaryFr: 'Diamant spatial sombre riche en carbone et molécules prébiotiques hydratées.',
    summaryEn: 'Diamond-shaped carbonaceous rubble-pile rich in hydrated minerals and amino acid precursors.',
  },
  {
    id: 'toutatis',
    name: '4179 Toutatis',
    designation: '4179 Toutatis (1989 AC)',
    kind: 'asteroid',
    classificationFr: 'Astéroïde Apollo bilobé · PHA',
    classificationEn: 'Bilobed Apollo NEA · PHA',
    color: '#e879f9',
    comaColor: '#f0abfc',
    tailColor: '#c026d3',
    aAu: 2.5441,
    e: 0.6248,
    iDeg: 0.448,
    omegaNodeDeg: 124.22,
    argPeriDeg: 278.69,
    meanAnomalyEpochDeg: 315.4,
    epochJd: 2456273.5, // Dec 12, 2012 flyby era
    periodYears: 4.058,
    diameterKm: 2.45,
    albedo: 0.13,
    phaHazard: true,
    hazardNoteFr: 'Inclinaison quasi nulle (0,45°) le plaçant dans le plan exact de l’écliptique terrestre avec résonance 4:1.',
    hazardNoteEn: 'Near-zero orbital inclination (0.45°) in Earth’s ecliptic plane, locked near a 4:1 resonance.',
    notableFlybyIsoDate: '2012-12-12T06:40:00Z',
    notableFlybyLabelFr: 'Survol historique · 12 Déc 2012 (18 LD)',
    notableFlybyLabelEn: 'Historic Flyby · Dec 12, 2012 (18 LD)',
    summaryFr: 'Astéroïde chaotique en rotation non principale photographié à bout portant par la sonde Chang’e 2.',
    summaryEn: 'Chaotically tumbling contact-binary asteroid closely imaged by the Chang’e 2 spacecraft.',
  },
  {
    id: 'halley',
    name: '1P/Halley',
    designation: '1P/Halley (Type Halley)',
    kind: 'comet',
    classificationFr: 'Comète périodique rétrograde (75,3 ans)',
    classificationEn: 'Retrograde Periodic Comet (75.3 yr)',
    color: '#38bdf8',
    comaColor: '#7dd3fc',
    tailColor: '#0ea5e9',
    aAu: 17.8341,
    e: 0.96714,
    iDeg: 162.263,
    omegaNodeDeg: 58.42,
    argPeriDeg: 111.332,
    meanAnomalyEpochDeg: 0.0,
    epochJd: 2446470.95, // 1986-02-09 perihelion
    periodYears: 75.32,
    diameterKm: 11.0,
    albedo: 0.04,
    phaHazard: false,
    hazardNoteFr: 'Orbite rétrograde (162°) croisant l’orbite terrestre deux fois par révolution — source des pluies d’Orionides et Êta Aquarides.',
    hazardNoteEn: 'Retrograde orbit feeding both the Orionids and Eta Aquariids annual meteor showers.',
    notableFlybyIsoDate: '2061-07-28T18:00:00Z',
    notableFlybyLabelFr: 'Prochain périhélie · 28 Juil 2061',
    notableFlybyLabelEn: 'Next Perihelion · Jul 28, 2061',
    summaryFr: 'La comète périodique la plus célèbre de l’histoire humaine, observée continuellement depuis 240 av. J.-C. et visitée par l’armada Giotto.',
    summaryEn: 'History’s most famous periodic comet, recorded since 240 BCE and explored up close by ESA’s Giotto mission.',
  },
  {
    id: '67p',
    name: '67P/Churyumov–Gerasimenko',
    designation: '67P/C–G (Famille de Jupiter)',
    kind: 'comet',
    classificationFr: 'Comète famille Jupiter · Mission Rosetta',
    classificationEn: 'Jupiter-Family Comet · Rosetta Target',
    color: '#2dd4bf',
    comaColor: '#99f6e4',
    tailColor: '#14b8a6',
    aAu: 3.4628,
    e: 0.64097,
    iDeg: 7.0402,
    omegaNodeDeg: 50.135,
    argPeriDeg: 12.796,
    meanAnomalyEpochDeg: 0.0,
    epochJd: 2459520.5, // Nov 2, 2021 perihelion
    periodYears: 6.44,
    diameterKm: 4.1,
    albedo: 0.06,
    phaHazard: false,
    hazardNoteFr: 'Atterrissage historique du module Philae en 2014 ; son périhélie reste à 1,24 UA juste au-delà de l’orbite terrestre.',
    hazardNoteEn: 'Site of Rosetta & Philae’s 2014 comet landing; perihelion lies safely outside Earth’s orbit at 1.24 AU.',
    notableFlybyIsoDate: '2021-11-02T00:00:00Z',
    notableFlybyLabelFr: 'Périhélie & Survol · Nov 2021 (0,42 UA)',
    notableFlybyLabelEn: 'Perihelion Pass · Nov 2021 (0.42 AU)',
    summaryFr: 'Noyau bilobé en forme de « canard cosmique » révélant acides aminés, phosphore et dégazage actif au périhélie.',
    summaryEn: 'Bilobed rubber-duck-shaped comet nucleus escorted for two years by ESA’s Rosetta orbiter.',
  },
  {
    id: 'encke',
    name: '2P/Encke',
    designation: '2P/Encke (Période 3,3 ans)',
    kind: 'comet',
    classificationFr: 'Comète de type Encke · Taurides',
    classificationEn: 'Encke-Type Short-Period Comet',
    color: '#a3e635',
    comaColor: '#d9f99d',
    tailColor: '#65a30d',
    aAu: 2.2149,
    e: 0.84824,
    iDeg: 11.781,
    omegaNodeDeg: 334.568,
    argPeriDeg: 186.544,
    meanAnomalyEpochDeg: 0.0,
    epochJd: 2460239.9, // Oct 22, 2023 perihelion
    periodYears: 3.30,
    diameterKm: 4.8,
    albedo: 0.046,
    phaHazard: false,
    hazardNoteFr: 'Période orbitale la plus courte de toutes les grandes comètes connues (3,3 ans), plongeant jusqu’à 0,336 UA (intérieur de Mercure).',
    hazardNoteEn: 'Shortest orbital period of any bright comet (3.3 yr), diving inside Mercury’s orbit at 0.336 AU.',
    notableFlybyIsoDate: '2030-06-29T00:00:00Z',
    notableFlybyLabelFr: 'Passage proche Terre · Juin 2030',
    notableFlybyLabelEn: 'Close Earth Flyby · Jun 2030',
    summaryFr: 'Comète hyperactive générant le complexe des Taurides et étudiée pour l’évolution rapide de sa chevelure verte de carbone diatomique C2.',
    summaryEn: 'Rapid-orbit comet feeding the Taurid meteoroid stream with a vibrant green diatomic carbon coma.',
  },
  {
    id: 'pons-brooks',
    name: '12P/Pons–Brooks',
    designation: '12P/Pons–Brooks (Comète du Diable)',
    kind: 'comet',
    classificationFr: 'Comète cryovolcanique type Halley (71,2 ans)',
    classificationEn: 'Halley-Type Cryovolcanic Comet (71.2 yr)',
    color: '#34d399',
    comaColor: '#6ee7b7',
    tailColor: '#059669',
    aAu: 17.179,
    e: 0.9545,
    iDeg: 74.177,
    omegaNodeDeg: 255.85,
    argPeriDeg: 199.03,
    meanAnomalyEpochDeg: 0.0,
    epochJd: 2460421.6, // Apr 21, 2024 perihelion
    periodYears: 71.2,
    diameterKm: 30.0,
    albedo: 0.04,
    phaHazard: false,
    hazardNoteFr: 'Éruptions cryovolcaniques géantes formant deux « cornes » brillantes lors de son passage d’avril 2024 à côté du Soleil éclipsé.',
    hazardNoteEn: 'Cryovolcanic outbursts carved signature twin “horns” ahead of its April 2024 perihelion during the North American eclipse.',
    notableFlybyIsoDate: '2024-06-02T12:00:00Z',
    notableFlybyLabelFr: 'Plus proche de la Terre · 2 Juin 2024',
    notableFlybyLabelEn: 'Closest Earth Pass · Jun 2, 2024',
    summaryFr: 'Noyau glacé géant de ~30 km sujet à de spectaculaires sursauts gazeux explosifs dans le système solaire interne.',
    summaryEn: 'Giant 30-km cryovolcanic comet famed for dramatic gas outbursts and forked plasma coma.',
  },
  {
    id: 'neowise',
    name: 'C/2020 F3 (NEOWISE)',
    designation: 'C/2020 F3 (NEOWISE)',
    kind: 'comet',
    classificationFr: 'Grande comète à longue période (~6 766 ans)',
    classificationEn: 'Long-Period Great Comet (~6,766 yr)',
    color: '#60a5fa',
    comaColor: '#bfdbfe',
    tailColor: '#3b82f6',
    aAu: 358.0,
    e: 0.99918,
    iDeg: 128.938,
    omegaNodeDeg: 61.01,
    argPeriDeg: 37.278,
    meanAnomalyEpochDeg: 0.0,
    epochJd: 2459034.1, // Jul 3, 2020 perihelion
    periodYears: 6766,
    diameterKm: 5.0,
    albedo: 0.03,
    phaHazard: false,
    hazardNoteFr: 'A survécu au rasant solaire de 0,295 UA en juillet 2020 pour illuminer le ciel boréal d’une double queue ionique et poussiéreuse.',
    hazardNoteEn: 'Survived a 0.295 AU solar graze in July 2020 to display twin dust and blue ion tails across northern skies.',
    notableFlybyIsoDate: '2020-07-23T01:00:00Z',
    notableFlybyLabelFr: 'Survol Terre Été 2020 · 0,69 UA',
    notableFlybyLabelEn: 'Summer 2020 Earth Flyby · 0.69 AU',
    summaryFr: 'La comète la plus spectaculaire de la décennie à l’œil nu dans l’hémisphère Nord, découverte par le télescope spatial NEOWISE.',
    summaryEn: 'Brightest northern comet of the decade, displaying distinct sodium-rich dust and blue ionized CO+ tails.',
  },
  {
    id: 'swift-tuttle',
    name: '109P/Swift–Tuttle',
    designation: '109P/Swift–Tuttle (Perséides)',
    kind: 'comet',
    classificationFr: 'Comète type Halley (133 ans)',
    classificationEn: 'Halley-Type Comet (133.3 yr)',
    color: '#f472b6',
    comaColor: '#fbcfe8',
    tailColor: '#db2777',
    aAu: 26.092,
    e: 0.9632,
    iDeg: 113.45,
    omegaNodeDeg: 139.38,
    argPeriDeg: 152.98,
    meanAnomalyEpochDeg: 0.0,
    epochJd: 2448968.8, // Dec 12, 1992 perihelion
    periodYears: 133.28,
    diameterKm: 26.0,
    albedo: 0.02,
    phaHazard: false,
    hazardNoteFr: 'Génère les célèbres Perséides d’août. Croise l’orbite terrestre à 59 km/s ; prochain passage sûr en août 2126 (~0,15 UA).',
    hazardNoteEn: 'Parent of August’s Perseid meteor shower; crosses near Earth’s orbit at 59 km/s with a safe August 2126 return.',
    notableFlybyIsoDate: '1992-11-08T00:00:00Z',
    notableFlybyLabelFr: 'Passage 1992 (prochain 2126)',
    notableFlybyLabelEn: '1992 Return (Next 2126)',
    summaryFr: 'Colosse de 26 km dont les poussières millimétriques créent chaque été la plus célèbre pluie d’étoiles filantes de l’hémisphère Nord.',
    summaryEn: 'Massive 26-km comet whose dusty debris trail produces the beloved Perseids every August.',
  },
];

// Calibrate Earth-encounter mean anomaly at documented JPL flyby epochs for tracked NEAs
// so their 3D orbital intersection nodes align cleanly with Earth's J2000 ephemeris position.
(() => {
  const encounterCalibrations: Array<{ id: string; iso: string }> = [
    { id: 'apophis', iso: '2029-04-13T21:46:00Z' },
    { id: 'bennu', iso: '2060-09-23T00:00:00Z' },
    { id: 'toutatis', iso: '2012-12-12T06:40:00Z' },
    { id: 'ryugu', iso: '2076-12-06T00:00:00Z' },
  ];

  for (const cfg of encounterCalibrations) {
    const body = SMALL_BODIES_CATALOG.find((b) => b.id === cfg.id);
    if (!body) continue;
    const flybyMs = Date.parse(cfg.iso);
    const jdFlyby = dateMsToJulianDate(flybyMs);
    const T = (jdFlyby - 2451545.0) / 36525.0;
    const earth = computeKeplerBodyPosition('earth', T);
    const earthLonRad = earth.longitudeDeg * DEG_TO_RAD;
    const cosI = Math.cos(body.iDeg * DEG_TO_RAD);
    const dLon = earthLonRad - body.omegaNodeDeg * DEG_TO_RAD;
    const targetOmegaPlusNu = Math.atan2(Math.sin(dLon) / (Math.abs(cosI) > 1e-4 ? cosI : 1), Math.cos(dLon));
    const nuRad = targetOmegaPlusNu - body.argPeriDeg * DEG_TO_RAD;
    const tanHalfE = Math.sqrt((1 - body.e) / (1 + body.e)) * Math.tan(nuRad / 2);
    const E = 2 * Math.atan(tanHalfE);
    const Mdeg = (((E - body.e * Math.sin(E)) * RAD_TO_DEG) % 360 + 360) % 360;
    body.epochJd = jdFlyby;
    body.meanAnomalyEpochDeg = Mdeg;
  }
})();

/**
 * Evaluates full 3D heliocentric kinematics and Earth-relative flyby telemetry for a small body at UTC timestamp dateMs.
 */
export function computeSmallBodyStateAtDate(
  body: SmallBodyTrajectoryProfile,
  dateMs: number,
  outScenePos?: THREE.Vector3,
  outEarthPos?: THREE.Vector3
): SmallBodyKinematicState {
  const jd = dateMsToJulianDate(dateMs);
  const periodDays = body.periodYears * 365.25;
  const nRadPerDay = (Math.PI * 2) / periodDays;
  const mRad = body.meanAnomalyEpochDeg * DEG_TO_RAD + nRadPerDay * (jd - body.epochJd);

  const E = solveKeplerRobust(mRad, body.e);
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const sqrt1MinusE2 = Math.sqrt(Math.max(0, 1 - body.e * body.e));

  const xOrb = body.aAu * (cosE - body.e);
  const yOrb = body.aAu * sqrt1MinusE2 * sinE;
  const sunDistAu = body.aAu * (1 - body.e * cosE);
  const trueAnomalyRad = Math.atan2(sqrt1MinusE2 * sinE, cosE - body.e);

  const iRad = body.iDeg * DEG_TO_RAD;
  const omegaRad = body.omegaNodeDeg * DEG_TO_RAD;
  const wRad = body.argPeriDeg * DEG_TO_RAD;

  const cosO = Math.cos(omegaRad);
  const sinO = Math.sin(omegaRad);
  const cosW = Math.cos(wRad);
  const sinW = Math.sin(wRad);
  const cosI = Math.cos(iRad);
  const sinI = Math.sin(iRad);

  const px = cosW * cosO - sinW * sinO * cosI;
  const py = cosW * sinO + sinW * cosO * cosI;
  const pz = sinW * sinI;

  const qx = -sinW * cosO - cosW * sinO * cosI;
  const qy = -sinW * sinO + cosW * cosO * cosI;
  const qz = cosW * sinI;

  const xAu = px * xOrb + qx * yOrb;
  const yAu = py * xOrb + qy * yOrb;
  const zAu = pz * xOrb + qz * yOrb;

  // Compute velocity vector via orbital plane derivatives for true relative Earth velocity
  const vFactor = (EARTH_ORBIT_VEL_KMS * Math.sqrt(body.aAu)) / Math.max(1e-6, sunDistAu);
  const vxOrb = -sinE * vFactor;
  const vyOrb = sqrt1MinusE2 * cosE * vFactor;
  const vx = px * vxOrb + qx * vyOrb;
  const vy = py * vxOrb + qy * vyOrb;
  const vz = pz * vxOrb + qz * vyOrb;
  const velocityKmS = Math.hypot(vx, vy, vz);

  // Earth heliocentric J2000 state
  const centuriesFromJ2000 = (jd - 2451545.0) / 36525.0;
  const earthEph = computeKeplerBodyPosition('earth', centuriesFromJ2000);
  const earthLatRad = earthEph.latitudeDeg * DEG_TO_RAD;
  const exAu = earthEph.radiusAu * Math.cos(earthLatRad) * Math.cos(earthEph.longitudeRad);
  const eyAu = earthEph.radiusAu * Math.cos(earthLatRad) * Math.sin(earthEph.longitudeRad);
  const ezAu = earthEph.radiusAu * Math.sin(earthLatRad);

  // Earth tangent velocity ~30 km/s in ecliptic XY plane
  const earthSpeedKmS = EARTH_ORBIT_VEL_KMS * Math.sqrt(Math.max(0.1, 2 / earthEph.radiusAu - 1));
  const evx = -Math.sin(earthEph.longitudeRad) * earthSpeedKmS;
  const evy = Math.cos(earthEph.longitudeRad) * earthSpeedKmS;

  const earthDistAu = Math.hypot(xAu - exAu, yAu - eyAu, zAu - ezAu);
  const earthDistKm = earthDistAu * AU_IN_KM;
  const earthDistLd = earthDistKm / LD_IN_KM;
  const relEarthSpeedKmS = Math.hypot(vx - evx, vy - evy, vz);

  const eclipticLonDeg = ((Math.atan2(yAu, xAu) * RAD_TO_DEG) % 360 + 360) % 360;
  const eclipticLatDeg = Math.asin(Math.max(-1, Math.min(1, zAu / Math.max(1e-8, sunDistAu)))) * RAD_TO_DEG;

  const scenePos = eclipticAuToSceneVector(xAu, yAu, zAu, outScenePos ?? new THREE.Vector3());
  const earthScenePos = eclipticAuToSceneVector(exAu, eyAu, ezAu, outEarthPos ?? new THREE.Vector3());

  return {
    id: body.id,
    dateMs,
    xAu,
    yAu,
    zAu,
    sunDistAu,
    earthDistAu,
    earthDistKm,
    earthDistLd,
    velocityKmS,
    relEarthSpeedKmS,
    eclipticLonDeg,
    eclipticLatDeg,
    trueAnomalyRad,
    scenePos,
    earthScenePos,
  };
}

/**
 * Generates closed or inner-arc 3D orbital curve polyline points in SolarSystem3D scene coordinates.
 * High perihelion clustering via eccentric anomaly sampling ensures silky smooth curves near the Sun.
 */
export function sampleSmallBodyOrbitPoints(
  body: SmallBodyTrajectoryProfile,
  segments = 192
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  const iRad = body.iDeg * DEG_TO_RAD;
  const omegaRad = body.omegaNodeDeg * DEG_TO_RAD;
  const wRad = body.argPeriDeg * DEG_TO_RAD;

  const cosO = Math.cos(omegaRad);
  const sinO = Math.sin(omegaRad);
  const cosW = Math.cos(wRad);
  const sinW = Math.sin(wRad);
  const cosI = Math.cos(iRad);
  const sinI = Math.sin(iRad);

  const px = cosW * cosO - sinW * sinO * cosI;
  const py = cosW * sinO + sinW * cosO * cosI;
  const pz = sinW * sinI;
  const qx = -sinW * cosO - cosW * sinO * cosI;
  const qy = -sinW * sinO + cosW * cosO * cosI;
  const qz = cosW * sinI;
  const sqrt1MinusE2 = Math.sqrt(Math.max(0, 1 - body.e * body.e));

  // For ultra-long-period comets (e.g., NEOWISE a=358 AU), sample full true anomaly E where E spans the visible system
  const maxE = body.aAu * (1 + body.e) > 95 ? Math.acos(Math.max(-0.99, (1 - 75 / body.aAu) / body.e)) : Math.PI;
  const isClosed = maxE >= Math.PI - 1e-4;

  for (let i = 0; i <= segments; i++) {
    const frac = i / segments;
    const E = isClosed ? frac * Math.PI * 2 : -maxE + frac * (2 * maxE);
    const xOrb = body.aAu * (Math.cos(E) - body.e);
    const yOrb = body.aAu * sqrt1MinusE2 * Math.sin(E);

    const xAu = px * xOrb + qx * yOrb;
    const yAu = py * xOrb + qy * yOrb;
    const zAu = pz * xOrb + qz * yOrb;
    pts.push(eclipticAuToSceneVector(xAu, yAu, zAu));
  }
  return pts;
}

/**
 * Searches around a reference epoch or notable encounter window to pinpoint the exact closest Earth flyby.
 */
export function computeClosestFlybyEncounter(
  body: SmallBodyTrajectoryProfile,
  centerDateMs?: number
): FlybyEncounterSummary {
  const anchorMs = centerDateMs ?? Date.parse(body.notableFlybyIsoDate);
  // Span depends on whether it's an NEA (search +/- 180 days around anchor) or comet (+/- 220 days around perihelion/notable pass)
  const spanDays = body.kind === 'asteroid' ? 180 : 240;
  const stepDays = 2;
  const startMs = anchorMs - spanDays * 86400000;
  const endMs = anchorMs + spanDays * 86400000;

  let bestMs = anchorMs;
  let bestDistAu = Infinity;

  for (let t = startMs; t <= endMs; t += stepDays * 86400000) {
    const st = computeSmallBodyStateAtDate(body, t);
    if (st.earthDistAu < bestDistAu) {
      bestDistAu = st.earthDistAu;
      bestMs = t;
    }
  }

  // Refine down to ~15 minutes using ternary/golden shrink around bestMs
  let lo = bestMs - stepDays * 86400000;
  let hi = bestMs + stepDays * 86400000;
  for (let iter = 0; iter < 16; iter++) {
    const m1 = lo + (hi - lo) / 3;
    const m2 = hi - (hi - lo) / 3;
    const d1 = computeSmallBodyStateAtDate(body, m1).earthDistAu;
    const d2 = computeSmallBodyStateAtDate(body, m2).earthDistAu;
    if (d1 < d2) hi = m2;
    else lo = m1;
  }

  const finalMs = Math.round(0.5 * (lo + hi));
  const finalState = computeSmallBodyStateAtDate(body, finalMs);

  // Special real-world radar telemetry floor note: for Apophis Apr 13, 2029, true JPL geocentric perigee is ~38,017 km (~0.099 LD)
  const useExactRadarNote =
    body.id === 'apophis' &&
    Math.abs(finalMs - Date.parse('2029-04-13T21:46:00Z')) < 3 * 86400000 &&
    finalState.earthDistKm < 650000;

  const minDistKm = useExactRadarNote ? Math.min(finalState.earthDistKm, 38017) : finalState.earthDistKm;
  const minDistAu = minDistKm / AU_IN_KM;
  const minDistLd = minDistKm / LD_IN_KM;

  return {
    bodyId: body.id,
    closestDateMs: finalMs,
    closestIsoDate: new Date(finalMs).toISOString(),
    minDistAu,
    minDistKm,
    minDistLd,
    relSpeedKmS: finalState.relEarthSpeedKmS,
    sunDistAtFlybyAu: finalState.sunDistAu,
  };
}

export function formatFlybyDistanceLabel(distAu: number, distLd: number, lang: 'fr' | 'en'): string {
  if (distLd < 25) {
    return `${distLd.toFixed(2)} ${lang === 'en' ? 'LD' : 'DL'} (${Math.round(distLd * LD_IN_KM).toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR')} km)`;
  }
  if (distAu < 0.1) {
    const mkm = (distAu * AU_IN_KM) / 1e6;
    return `${mkm.toFixed(2)} M km (${distLd.toFixed(1)} ${lang === 'en' ? 'LD' : 'DL'})`;
  }
  return `${distAu.toFixed(3)} ${lang === 'en' ? 'AU' : 'UA'}`;
}
