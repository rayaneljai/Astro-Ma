import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Sun,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Compass,
  Volume2,
  VolumeX,
  X,
  Thermometer,
  Moon,
  Orbit as OrbitIcon,
  Maximize,
  Minimize,
  Sliders,
  Camera,
  CalendarClock,
  FastForward,
  Rewind,
  Activity,
  Gauge,
  Radio,
  Snowflake,
  Headphones,
  AudioLines,
  Radar,
  Box,
  Check,
} from 'lucide-react';
import { SharePhotoModal } from './SharePhotoModal';
import { AudioSpaceTour } from './AudioSpaceTour';
import { CometFlybyTrackerPanel } from './CometFlybyTrackerPanel';
import { PlanetaryRadioAudioPanel } from './PlanetaryRadioAudioPanel';
import { useSettings } from '../context/SettingsContext';
import { Language } from '../utils/i18n';
import { exportSolarSystemModelToGltf } from '../utils/planetaryGltfExporter';
import {
  PLANETS_DATA,
  DWARF_PLANETS,
  ASTEROID_BELTS,
  MOONS_CATALOG,
} from '../data/solarSystemData';
import { 
  createSunTexture, 
  createMercuryTexture, 
  createVenusTexture, 
  createEarthTexture, 
  createEarthBumpTexture,
  createEarthRoughnessTexture,
  createEarthNightLightsTexture,
  createEarthCloudTexture,
  createMarsTexture, 
  createJupiterTexture, 
  createSaturnTexture, 
  createSaturnRingTexture,
  createUranusTexture, 
  createUranusRingTexture,
  createNeptuneTexture, 
  createMoonTexture 
} from '../utils/threeTextures';
import { soundEngine, transitionBackgroundMusic } from '../utils/audio';
import {
  PlanetaryDroneSynth,
  PlanetaryDroneStatus,
  SoundscapeLayerMode,
  SpatialAudioTelemetry,
} from '../utils/planetaryDroneSynth';
import {
  SolarVoiceAction,
  SOLAR_VOICE_EVENT,
  consumePendingSolarVoiceCommand,
  clearPendingSolarVoiceCommand,
} from '../utils/solarVoiceCommands';
import {
  HISTORICAL_MISSIONS_DATA,
  HistoricalMissionTrajectory,
} from '../data/historicalMissionsData';
import { recordPlanetExploration } from '../data/careerChallengesData';
import {
  LAGRANGE_POINTS_DATA,
  recordLagrangePointVisit,
} from '../data/spaceAchievementsData';
import {
  computeSolarSystemEphemeris,
  ephemerisLongitudeToSceneAngle,
  HISTORICAL_EPHEMERIS_EVENTS,
  HistoricalEphemerisEvent,
  EphemerisSnapshot,
} from '../utils/ephemeris';
import { setActiveSurfacePlanet } from '../services/spaceWeatherService';
import {
  SMALL_BODIES_CATALOG,
  SmallBodyTrajectoryProfile,
  computeSmallBodyStateAtDate,
  computeClosestFlybyEncounter,
  sampleSmallBodyOrbitPoints,
} from '../data/cometFlybyData';

function shortestAngleDelta(current: number, target: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

// Pre-allocated math scratch variables outside loop
const _targetCamPos = new THREE.Vector3();
const _matrix = new THREE.Matrix4();
const _raycaster = new THREE.Raycaster();
const _mouse = new THREE.Vector2();
const _tempWorldPos = new THREE.Vector3();
const _missionCurvePos = new THREE.Vector3();
const _sunOrigin = new THREE.Vector3(0, 0, 0);
const _droneNearestPos = new THREE.Vector3();
const _sbScenePos = new THREE.Vector3();
const _sbEarthPos = new THREE.Vector3();
const _sbAntiSolarDir = new THREE.Vector3();
const _sbUpAxis = new THREE.Vector3(0, 1, 0);
const _sbQuat = new THREE.Quaternion();
const _sbEarthLivePos = new THREE.Vector3();
const _sbOffsetVec = new THREE.Vector3();

const AU_IN_KM = 149597870.7;
const LIGHT_SECONDS_PER_AU = 499.004784;

const PLANET_GRAVITY_MS2: Record<string, { ms2: string; gRatio: string }> = {
  mercury: { ms2: '3,70 m/s²', gRatio: '0,38 g' },
  venus: { ms2: '8,87 m/s²', gRatio: '0,90 g' },
  earth: { ms2: '9,81 m/s²', gRatio: '1,00 g' },
  mars: { ms2: '3,72 m/s²', gRatio: '0,38 g' },
  jupiter: { ms2: '24,79 m/s²', gRatio: '2,53 g' },
  saturn: { ms2: '10,44 m/s²', gRatio: '1,06 g' },
  uranus: { ms2: '8,69 m/s²', gRatio: '0,89 g' },
  neptune: { ms2: '11,15 m/s²', gRatio: '1,14 g' },
};

function getCloseUpZoomRadius(bodyId: string): number {
  if (bodyId === 'sun') return 68;
  const planet = PLANETS_DATA.find((p) => p.id === bodyId);
  if (planet) {
    if (planet.id === 'saturn') return Math.max(20, planet.radius3D * 5.8);
    if (planet.id === 'uranus') return Math.max(12.5, planet.radius3D * 4.8);
    if (planet.id === 'jupiter') return Math.max(15, planet.radius3D * 3.4);
    return Math.max(6.8, planet.radius3D * 4.4);
  }
  const dwarf = DWARF_PLANETS.find((d) => d.id === bodyId);
  if (dwarf) return 5.8;
  if (LAGRANGE_POINTS_DATA.some((l) => l.id === bodyId)) return 6.2;
  if (SMALL_BODIES_CATALOG.some((sb) => sb.id === bodyId)) return 8.2;
  return 4.4;
}

export interface SelectedBodyInfo {
  id: string;
  name: string;
  frenchName: string;
  category: 'soleil' | 'planete' | 'naine' | 'lune' | 'lagrange' | 'comet' | 'asteroid';
  categoryLabel: string;
  color: string;
  metrics: Array<{ label: string; value: string }>;
  description: string;
  parentPlanetName?: string;
  canExploreSurface?: boolean;
  // Extended astrophysical attributes for glassmorphism telemetry HUD
  axialTilt?: string;
  dayDuration?: string;
  yearDuration?: string;
  tempRange?: string;
  gravity?: string;
  diameter?: string;
  massRatio?: string;
  moonsCount?: number;
  ringsCount?: number;
  semiMajorAxisAu?: number;
}

interface SolarSystem3DProps {
  onBackToMenu: () => void;
  onExplorePlanetSurface?: (planetId: string) => void;
  onOpenArOrbits?: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  initialTimeTravelMode?: boolean;
  initialEphemerisDateMs?: number;
}

const PARENT_NAMES_FR: Record<string, string> = {
  earth: 'La Terre',
  mars: 'Mars',
  jupiter: 'Jupiter',
  saturn: 'Saturne',
  uranus: 'Uranus',
  neptune: 'Neptune',
  pluto: 'Pluton',
  haumea: 'Hauméa',
  eris: 'Éris'
};

// Fast-facts interactive tooltip interface for celestial bodies
export interface PlanetTooltipData {
  id: string;
  name: string;
  frenchName: string;
  categoryBadge: string;
  categoryColor: string;
  color: string;
  diameter: string;
  distance: string;
  period: string;
  temperature: string;
  gravity?: string;
  quickFact: string;
  canExploreSurface?: boolean;
}

// Curated fast-facts dictionary for immediate hover display
const PLANET_QUICK_FACTS: Record<string, {
  categoryBadge: string;
  categoryColor: string;
  diameter: string;
  distance: string;
  period: string;
  temperature: string;
  gravity: string;
  quickFact: string;
  canExploreSurface: boolean;
}> = {
  mercury: {
    categoryBadge: 'Planète Tellurique',
    categoryColor: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/40',
    diameter: '4 879 km (0,38 ⊕)',
    distance: '57,9 M km (0,39 UA)',
    period: '88 jours (Jour: 59j)',
    temperature: '-180°C à +430°C',
    gravity: '3,7 m/s² (0,38 g)',
    quickFact: 'Planète la plus rapide du système et la plus dense après la Terre. Dépourvue d’atmosphère protectrice.',
    canExploreSurface: true,
  },
  venus: {
    categoryBadge: 'Planète Tellurique',
    categoryColor: 'from-orange-500/20 to-amber-500/20 text-orange-300 border-orange-500/40',
    diameter: '12 104 km (0,95 ⊕)',
    distance: '108,2 M km (0,72 UA)',
    period: '224,7 jours (Jour: 243j)',
    temperature: '+465°C en surface',
    gravity: '8,87 m/s² (0,90 g)',
    quickFact: 'Monde le plus brûlant sous un effet de serre extrême. Sa rotation est rétrograde (le Soleil s’y lève à l’ouest).',
    canExploreSurface: true,
  },
  earth: {
    categoryBadge: 'Planète Tellurique',
    categoryColor: 'from-blue-500/20 to-emerald-500/20 text-cyan-300 border-cyan-500/40',
    diameter: '12 742 km (1,00 ⊕)',
    distance: '149,6 M km (1,00 UA)',
    period: '365,25 jours (24 h)',
    temperature: '+15°C moyenne globale',
    gravity: '9,81 m/s² (1,00 g)',
    quickFact: 'Seul monde connu abritant des océans stables et une biosphère vivante d’une diversité inouïe.',
    canExploreSurface: true,
  },
  mars: {
    categoryBadge: 'Planète Tellurique',
    categoryColor: 'from-red-500/20 to-rose-500/20 text-red-300 border-red-500/40',
    diameter: '6 779 km (0,53 ⊕)',
    distance: '227,9 M km (1,52 UA)',
    period: '687 jours (24 h 37 min)',
    temperature: '-63°C moyenne globale',
    gravity: '3,72 m/s² (0,38 g)',
    quickFact: 'Possède le titanesque mont Olympe (21 km de haut) et le canyon géant de Valles Marineris (4 000 km).',
    canExploreSurface: true,
  },
  jupiter: {
    categoryBadge: 'Géante Gazeuse',
    categoryColor: 'from-amber-600/20 to-yellow-500/20 text-amber-200 border-amber-500/40',
    diameter: '139 820 km (11,0 ⊕)',
    distance: '778,5 M km (5,20 UA)',
    period: '11,86 ans (9 h 55 min)',
    temperature: '-110°C au sommet des nuages',
    gravity: '24,79 m/s² (2,53 g)',
    quickFact: 'Roi des planètes avec 95 lunes et sa célèbre Grande Tache Rouge, tempête anticyclonique plus vaste que la Terre.',
    canExploreSurface: false,
  },
  saturn: {
    categoryBadge: 'Géante Gazeuse',
    categoryColor: 'from-yellow-600/20 to-amber-500/20 text-yellow-300 border-yellow-500/40',
    diameter: '116 460 km (9,14 ⊕)',
    distance: '1 433 M km (9,58 UA)',
    period: '29,45 ans (10 h 33 min)',
    temperature: '-140°C moyenne nuages',
    gravity: '10,44 m/s² (1,06 g)',
    quickFact: 'Célèbre pour ses majestueux anneaux de glace de 282 000 km de diamètre mais de seulement 10 mètres d’épaisseur.',
    canExploreSurface: false,
  },
  uranus: {
    categoryBadge: 'Géante de Glaces',
    categoryColor: 'from-cyan-600/20 to-teal-500/20 text-teal-300 border-teal-500/40',
    diameter: '50 724 km (3,98 ⊕)',
    distance: '2 872 M km (19,2 UA)',
    period: '84 ans (17 h 14 min)',
    temperature: '-195°C (minimum -224°C)',
    gravity: '8,69 m/s² (0,89 g)',
    quickFact: 'Inclinée à 97,8°, elle roule littéralement sur son orbite, plongeant chaque pôle dans 42 ans d’obscurité.',
    canExploreSurface: false,
  },
  neptune: {
    categoryBadge: 'Géante de Glaces',
    categoryColor: 'from-blue-600/20 to-indigo-500/20 text-indigo-300 border-indigo-500/40',
    diameter: '49 244 km (3,86 ⊕)',
    distance: '4 495 M km (30,1 UA)',
    period: '164,8 ans (16 h 06 min)',
    temperature: '-201°C moyenne',
    gravity: '11,15 m/s² (1,14 g)',
    quickFact: 'Monde glacé battu par les tempêtes les plus sauvages du système solaire avec des vents soufflant à 2 100 km/h.',
    canExploreSurface: false,
  },
  sun: {
    categoryBadge: 'Étoile Naine Jaune (G2V)',
    categoryColor: 'from-yellow-500/20 to-amber-500/20 text-amber-300 border-amber-400/50',
    diameter: '1 392 700 km (109 ⊕)',
    distance: '0 km (Centre gravitationnel)',
    period: 'Rotation: 25 j (équateur)',
    temperature: '5 500 °C (15M °C cœur)',
    gravity: '274 m/s² (28 g)',
    quickFact: 'Représente 99,86% de toute la masse du système solaire et fusionne 600 millions de tonnes d’hydrogène par seconde.',
    canExploreSurface: false,
  },
  pluto: {
    categoryBadge: 'Planète Naine (UAI)',
    categoryColor: 'from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-500/40',
    diameter: '2 376 km (0,18 ⊕)',
    distance: '5 906 M km (39,5 UA)',
    period: '248 ans (6 j 9 h)',
    temperature: '-230°C moyenne',
    gravity: '0,62 m/s² (0,06 g)',
    quickFact: 'Arbore un vaste glacier d’azote en forme de cœur (Tombaugh Regio) et forme un système double avec Charon.',
    canExploreSurface: true,
  }
};

const PLANET_QUICK_FACTS_EN: Record<string, {
  categoryBadge: string;
  categoryColor: string;
  diameter: string;
  distance: string;
  period: string;
  temperature: string;
  gravity: string;
  quickFact: string;
  canExploreSurface: boolean;
}> = {
  mercury: {
    categoryBadge: 'Terrestrial Planet',
    categoryColor: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/40',
    diameter: '4,879 km (0.38 ⊕)',
    distance: '57.9 M km (0.39 AU)',
    period: '88 days (Day: 59d)',
    temperature: '-180°C to +430°C',
    gravity: '3.7 m/s² (0.38 g)',
    quickFact: 'Fastest planet in the system and second densest after Earth. Lacks a protective atmosphere.',
    canExploreSurface: true,
  },
  venus: {
    categoryBadge: 'Terrestrial Planet',
    categoryColor: 'from-orange-500/20 to-amber-500/20 text-orange-300 border-orange-500/40',
    diameter: '12,104 km (0.95 ⊕)',
    distance: '108.2 M km (0.72 AU)',
    period: '224.7 days (Day: 243d)',
    temperature: '+465°C at surface',
    gravity: '8.87 m/s² (0.90 g)',
    quickFact: 'Hottest world under runaway greenhouse effect. Spins retrograde (the Sun rises in the west).',
    canExploreSurface: true,
  },
  earth: {
    categoryBadge: 'Terrestrial Planet',
    categoryColor: 'from-blue-500/20 to-emerald-500/20 text-cyan-300 border-cyan-500/40',
    diameter: '12,742 km (1.00 ⊕)',
    distance: '149.6 M km (1.00 AU)',
    period: '365.25 days (24 h)',
    temperature: '+15°C global average',
    gravity: '9.81 m/s² (1.00 g)',
    quickFact: 'Only known haven for stable liquid oceans and a thriving, diverse biosphere.',
    canExploreSurface: true,
  },
  mars: {
    categoryBadge: 'Terrestrial Planet',
    categoryColor: 'from-red-500/20 to-rose-500/20 text-red-300 border-red-500/40',
    diameter: '6,779 km (0.53 ⊕)',
    distance: '227.9 M km (1.52 AU)',
    period: '687 days (24 h 37 min)',
    temperature: '-63°C global average',
    gravity: '3.72 m/s² (0.38 g)',
    quickFact: 'Home to Olympus Mons (21 km high) and the grand Valles Marineris canyon (4,000 km).',
    canExploreSurface: true,
  },
  jupiter: {
    categoryBadge: 'Gas Giant',
    categoryColor: 'from-amber-600/20 to-yellow-500/20 text-amber-200 border-amber-500/40',
    diameter: '139,820 km (11.0 ⊕)',
    distance: '778.5 M km (5.20 AU)',
    period: '11.86 years (9 h 55 min)',
    temperature: '-110°C at cloud tops',
    gravity: '24.79 m/s² (2.53 g)',
    quickFact: 'King of planets with 95 moons and its Great Red Spot, an anticyclone larger than Earth.',
    canExploreSurface: false,
  },
  saturn: {
    categoryBadge: 'Gas Giant',
    categoryColor: 'from-yellow-600/20 to-amber-500/20 text-yellow-300 border-yellow-500/40',
    diameter: '116,460 km (9.14 ⊕)',
    distance: '1,433 M km (9.58 AU)',
    period: '29.45 years (10 h 33 min)',
    temperature: '-140°C cloud average',
    gravity: '10.44 m/s² (1.06 g)',
    quickFact: 'Renowned for its majestic rings of ice spanning 282,000 km but barely 10 meters thick.',
    canExploreSurface: false,
  },
  uranus: {
    categoryBadge: 'Ice Giant',
    categoryColor: 'from-cyan-600/20 to-teal-500/20 text-teal-300 border-teal-500/40',
    diameter: '50,724 km (3.98 ⊕)',
    distance: '2,872 M km (19.2 AU)',
    period: '84 years (17 h 14 min)',
    temperature: '-195°C (minimum -224°C)',
    gravity: '8.69 m/s² (0.89 g)',
    quickFact: 'Tilted at 97.8°, rolling along its orbit with each pole plunged into 42 years of night.',
    canExploreSurface: false,
  },
  neptune: {
    categoryBadge: 'Ice Giant',
    categoryColor: 'from-blue-600/20 to-indigo-500/20 text-indigo-300 border-indigo-500/40',
    diameter: '49,244 km (3.86 ⊕)',
    distance: '4,495 M km (30.1 AU)',
    period: '164.8 years (16 h 06 min)',
    temperature: '-201°C average',
    gravity: '11.15 m/s² (1.14 g)',
    quickFact: 'Frigid world lashed by supersonic winds exceeding 2,100 km/h.',
    canExploreSurface: false,
  },
  sun: {
    categoryBadge: 'Yellow Dwarf Star (G2V)',
    categoryColor: 'from-yellow-500/20 to-amber-500/20 text-amber-300 border-amber-400/50',
    diameter: '1,392,700 km (109 ⊕)',
    distance: '0 km (Gravitational Center)',
    period: 'Rotation: 25 d (equator)',
    temperature: '5,500 °C (15M °C core)',
    gravity: '274 m/s² (28 g)',
    quickFact: 'Holds 99.86% of solar system mass and fuses 600 million tons of hydrogen every second.',
    canExploreSurface: false,
  },
  pluto: {
    categoryBadge: 'Dwarf Planet (IAU)',
    categoryColor: 'from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-500/40',
    diameter: '2,376 km (0.18 ⊕)',
    distance: '5,906 M km (39.5 AU)',
    period: '248 years (6 d 9 h)',
    temperature: '-230°C average',
    gravity: '0.62 m/s² (0.06 g)',
    quickFact: 'Features a vast heart-shaped nitrogen glacier (Tombaugh Regio) and forms a binary system with Charon.',
    canExploreSurface: true,
  }
};

const EXPLORABLE_DWARF_IDS = new Set(['pluto', 'ceres', 'eris', 'haumea', 'makemake']);

const ATMOSPHERE_CONFIGS: Record<string, { color: string; baseOpacity: number; scale: number; power: number }> = {
  venus:   { color: '#fbbf24', baseOpacity: 0.34, scale: 1.055, power: 2.3 },
  earth:   { color: '#38bdf8', baseOpacity: 0.28, scale: 1.05,  power: 2.8 },
  mars:    { color: '#fb923c', baseOpacity: 0.14, scale: 1.04,  power: 3.1 },
  jupiter: { color: '#f59e0b', baseOpacity: 0.17, scale: 1.038, power: 3.0 },
  saturn:  { color: '#fde68a', baseOpacity: 0.15, scale: 1.038, power: 3.1 },
  uranus:  { color: '#22d3ee', baseOpacity: 0.21, scale: 1.045, power: 2.7 },
  neptune: { color: '#3b82f6', baseOpacity: 0.25, scale: 1.045, power: 2.6 },
  pluto:   { color: '#93c5fd', baseOpacity: 0.12, scale: 1.055, power: 3.2 },
};

function createAtmosphereShaderMaterial(colorHex: string, baseOpacity: number, power: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: baseOpacity },
      uPower: { value: power },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uPower;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      void main() {
        vec3 viewDir = normalize(vViewPosition);
        float ndotv = clamp(dot(normalize(vNormal), viewDir), 0.0, 1.0);
        float rim = pow(1.0 - ndotv, uPower);
        float alpha = clamp(rim * uOpacity * 1.45, 0.0, 0.85);
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
}

const getTooltipDataForBody = (bodyId: string, lang: Language = 'fr'): PlanetTooltipData | null => {
  const factsDict = lang === 'en' ? PLANET_QUICK_FACTS_EN : PLANET_QUICK_FACTS;
  if (factsDict[bodyId]) {
    const qf = factsDict[bodyId];
    let name = '';
    let frenchName = '';
    let color = '#38bdf8';
    if (bodyId === 'sun') {
      name = 'The Sun';
      frenchName = lang === 'en' ? 'The Sun' : 'Le Soleil';
      color = '#fbbf24';
    } else {
      const p = PLANETS_DATA.find(item => item.id === bodyId);
      if (p) {
        name = p.name;
        frenchName = lang === 'en' ? p.name : p.frenchName;
        color = p.colors.primary;
      } else {
        const dp = DWARF_PLANETS.find(item => item.id === bodyId);
        if (dp) {
          name = dp.name;
          frenchName = dp.name;
          color = dp.color;
        }
      }
    }
    return {
      id: bodyId,
      name,
      frenchName,
      categoryBadge: qf.categoryBadge,
      categoryColor: qf.categoryColor,
      color,
      diameter: qf.diameter,
      distance: qf.distance,
      period: qf.period,
      temperature: qf.temperature,
      gravity: qf.gravity,
      quickFact: qf.quickFact,
      canExploreSurface: qf.canExploreSurface
    };
  }

  // Check Dwarf Planets
  const dwarf = DWARF_PLANETS.find(dp => dp.id === bodyId);
  if (dwarf) {
    return {
      id: dwarf.id,
      name: dwarf.name,
      frenchName: dwarf.name,
      categoryBadge: lang === 'en' ? 'Dwarf Planet' : 'Planète Naine',
      categoryColor: 'from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-500/40',
      color: dwarf.color,
      diameter: `${dwarf.diameterKm.toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR')} km`,
      distance: `${dwarf.distanceAU} UA (${dwarf.location})`,
      period: `${dwarf.orbitalPeriodYears} ${lang === 'en' ? 'years' : 'ans'}`,
      temperature: lang === 'en' ? '~ -230°C' : '-230°C environ',
      quickFact: dwarf.description,
      canExploreSurface: EXPLORABLE_DWARF_IDS.has(dwarf.id)
    };
  }

  // Check Moons
  const moon = MOONS_CATALOG.find(m => m.id === bodyId);
  if (moon) {
    const parent = PARENT_NAMES_FR[moon.parentPlanet] || moon.parentPlanet;
    return {
      id: moon.id,
      name: moon.name,
      frenchName: moon.name,
      categoryBadge: lang === 'en' ? `Moon of ${parent}` : `Lune de ${parent}`,
      categoryColor: 'from-slate-500/20 to-cyan-500/20 text-cyan-200 border-cyan-500/40',
      color: moon.color,
      diameter: `${moon.diameterKm.toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR')} km`,
      distance: lang === 'en' ? `Orbits around ${parent}` : `Orbite autour de ${parent}`,
      period: `Rayon relatif ${moon.orbitRadiusRelative} R`,
      temperature: lang === 'en' ? 'Icy world' : 'Monde glacé',
      quickFact: moon.notableFact,
      canExploreSurface: moon.id === 'moon'
    };
  }

  // Check Lagrange Points
  const lagrange = LAGRANGE_POINTS_DATA.find((l) => l.id === bodyId);
  if (lagrange) {
    return {
      id: lagrange.id,
      name: lagrange.nameEn,
      frenchName: lang === 'en' ? lagrange.nameEn : lagrange.nameFr,
      categoryBadge: lang === 'en' ? `Lagrange ${lagrange.code}` : `Point ${lagrange.code} Soleil–Terre`,
      categoryColor: 'from-teal-500/20 to-cyan-500/20 text-teal-300 border-teal-500/40',
      color: lagrange.color,
      diameter: lagrange.code,
      distance: lang === 'en' ? lagrange.distanceLabelEn : lagrange.distanceLabelFr,
      period: lang === 'en' ? lagrange.stabilityEn : lagrange.stabilityFr,
      temperature: lagrange.missionsLabel,
      quickFact: lang === 'en' ? lagrange.descriptionEn : lagrange.descriptionFr,
      canExploreSurface: false,
    };
  }

  // Check Periodic Comets & Near-Earth Asteroids
  const sb = SMALL_BODIES_CATALOG.find((item) => item.id === bodyId);
  if (sb) {
    const periAu = sb.aAu * (1 - sb.e);
    const aphAu = sb.aAu * (1 + sb.e);
    return {
      id: sb.id,
      name: sb.name,
      frenchName: sb.name,
      categoryBadge: lang === 'en' ? sb.classificationEn : sb.classificationFr,
      categoryColor: sb.phaHazard
        ? 'from-rose-500/20 to-amber-500/20 text-rose-300 border-rose-500/40'
        : 'from-sky-500/20 to-cyan-500/20 text-sky-300 border-sky-500/40',
      color: sb.color,
      diameter: `${sb.diameterKm} km`,
      distance: `${periAu.toFixed(2)} – ${aphAu.toFixed(1)} ${lang === 'en' ? 'AU' : 'UA'}`,
      period: `${sb.periodYears < 10 ? sb.periodYears.toFixed(2) : Math.round(sb.periodYears)} ${lang === 'en' ? 'yr' : 'ans'}`,
      temperature: `e = ${sb.e.toFixed(3)} · i = ${sb.iDeg.toFixed(1)}°`,
      quickFact: lang === 'en' ? sb.summaryEn : sb.summaryFr,
      canExploreSurface: false,
    };
  }

  return null;
};

// Selected featured moons for the quick selector dock
const FEATURED_MOONS_IDS = [
  'moon',
  'phobos',
  'deimos',
  'io',
  'europa',
  'ganymede',
  'callisto',
  'titan',
  'enceladus',
  'mimas',
  'iapetus',
  'titania',
  'oberon',
  'miranda',
  'triton',
  'charon'
];

const DEFAULT_TIME_EVENT = HISTORICAL_EPHEMERIS_EVENTS[2]; // 1982 Grand Syzygy

export const SolarSystem3D: React.FC<SolarSystem3DProps> = ({
  onBackToMenu,
  onExplorePlanetSurface,
  onOpenArOrbits,
  isMuted,
  onToggleMute,
  initialTimeTravelMode = false,
  initialEphemerisDateMs,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const { language, openSettings, t, astrophotographyMode } = useSettings();
  const languageRef = useRef(language);
  languageRef.current = language;
  
  const matchedPresetEvent = React.useMemo(() => {
    if (!initialEphemerisDateMs) return initialTimeTravelMode ? DEFAULT_TIME_EVENT : null;
    return (
      HISTORICAL_EPHEMERIS_EVENTS.find(
        (ev) => Math.abs(Date.parse(ev.isoDate) - initialEphemerisDateMs) < 86_400_000
      ) || null
    );
  }, [initialEphemerisDateMs, initialTimeTravelMode]);

  // Simulation states
  const [isTimeTravelMode, setIsTimeTravelMode] = useState<boolean>(initialTimeTravelMode);
  const [ephemerisDateMs, setEphemerisDateMs] = useState<number>(() =>
    typeof initialEphemerisDateMs === 'number'
      ? initialEphemerisDateMs
      : initialTimeTravelMode
        ? Date.parse(DEFAULT_TIME_EVENT.isoDate)
        : Date.now()
  );
  const [timeRateDaysPerSec, setTimeRateDaysPerSec] = useState<number>(30);
  const [activeHistoricalEvent, setActiveHistoricalEvent] =
    useState<HistoricalEphemerisEvent | null>(matchedPresetEvent);
  const [showEphemerisEventCard, setShowEphemerisEventCard] = useState<boolean>(
    Boolean(matchedPresetEvent)
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(!initialTimeTravelMode);
  const [simSpeed, setSimSpeed] = useState<number>(1.0);
  const [planetRotationSpeed, setPlanetRotationSpeed] = useState<number>(1.0);
  const [atmosphereOpacity, setAtmosphereOpacity] = useState<number>(0.75);
  const [showOrbits, setShowOrbits] = useState<boolean>(true);
  const [showMoons, setShowMoons] = useState<boolean>(true);
  const [showDwarfPlanets, setShowDwarfPlanets] = useState<boolean>(true);
  const [showMissions, setShowMissions] = useState<boolean>(!initialTimeTravelMode);
  const [showComets, setShowComets] = useState<boolean>(true);
  const [showFlybyVectors, setShowFlybyVectors] = useState<boolean>(true);
  const [isFlybyTrackerOpen, setIsFlybyTrackerOpen] = useState<boolean>(false);
  const [cometSimDateMs, setCometSimDateMs] = useState<number>(() => Date.now());
  const [isHudCollapsed, setIsHudCollapsed] = useState<boolean>(false);
  const [selectorCategory, setSelectorCategory] = useState<
    'planets' | 'dwarf' | 'moons' | 'lagrange' | 'missions' | 'comets' | 'timetravel'
  >(initialTimeTravelMode ? 'timetravel' : 'planets');
  const [selectedMission, setSelectedMission] = useState<HistoricalMissionTrajectory | null>(null);
  const [focusedBody, setFocusedBody] = useState<string>('sun');

  // Fast-fact hover tooltip state
  const [hoverTooltip, setHoverTooltip] = useState<{
    data: PlanetTooltipData;
    x: number;
    y: number;
  } | null>(null);

  // Glassmorphism inspection overlay state + live scientific telemetry ticker
  const [selectedBodyInfo, setSelectedBodyInfo] = useState<SelectedBodyInfo | null>(null);
  const [realtimeTelemetryNowMs, setRealtimeTelemetryNowMs] = useState<number>(() => Date.now());
  const [inspectedScenePos, setInspectedScenePos] = useState<{ x: number; y: number; z: number } | null>(null);

  useEffect(() => {
    if (!selectedBodyInfo) return;
    setRealtimeTelemetryNowMs(Date.now());
    const timer = window.setInterval(() => {
      setRealtimeTelemetryNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [selectedBodyInfo]);

  // Galaxy view indicator
  const [isGalaxyView, setIsGalaxyView] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Directional navigation ref (for schema keyboard arrows and on-screen D-Pad)
  const navigateRef = useRef<(direction: 'up' | 'down' | 'left' | 'right') => void>(() => {});
  const resetCameraRef = useRef<() => void>(() => {});

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    soundEngine.playClickSound();
    try {
      if (!document.fullscreenElement) {
        if (mountRef.current?.parentElement?.requestFullscreen) {
          await mountRef.current.parentElement.requestFullscreen();
        } else if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
      }
    } catch (err) {
      console.warn('Fullscreen toggle failed:', err);
    }
  };

  // Photo capture & sharing states
  const [shutterFlash, setShutterFlash] = useState<boolean>(false);
  const [capturedPhotoData, setCapturedPhotoData] = useState<{ url: string; fileName: string; title: string } | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [photoToast, setPhotoToast] = useState<string | null>(null);
  const [isExportingGltf, setIsExportingGltf] = useState<boolean>(false);
  const [gltfExported, setGltfExported] = useState<boolean>(false);

  const handleExportSolarSystemGltf = async () => {
    if (isExportingGltf) return;
    soundEngine.playClickSound();
    setIsExportingGltf(true);
    try {
      const res = await exportSolarSystemModelToGltf(PLANETS_DATA, language === 'en');
      soundEngine.playVoiceSuccess();
      setGltfExported(true);
      setPhotoToast(
        language === 'en'
          ? `3D Solar System exported (${res.fileName})`
          : `Système solaire 3D exporté (${res.fileName})`
      );
      window.setTimeout(() => setGltfExported(false), 2600);
      window.setTimeout(() => setPhotoToast(null), 4000);
    } catch (err) {
      console.error('Solar System GLTF export failed:', err);
      setPhotoToast(
        language === 'en'
          ? '3D GLTF export failed.'
          : "Échec de l'export 3D GLTF."
      );
      window.setTimeout(() => setPhotoToast(null), 4000);
    } finally {
      setIsExportingGltf(false);
    }
  };

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  // Capture 3D Solar System snapshot, trigger download and open social share modal
  const handleCaptureSchemaPhoto = () => {
    soundEngine.playVoiceSuccess();

    // Trigger visual shutter flash
    setShutterFlash(true);
    setTimeout(() => setShutterFlash(false), 260);

    try {
      const renderer = rendererRef.current;
      const scene = sceneRef.current;
      const camera = cameraRef.current;

      let dataUrl: string | null = null;
      if (renderer && scene && camera) {
        // Render frame cleanly before dataURL extraction
        renderer.render(scene, camera);
        dataUrl = renderer.domElement.toDataURL('image/png');
      } else {
        const canvas = mountRef.current?.querySelector('canvas');
        if (canvas) {
          dataUrl = (canvas as HTMLCanvasElement).toDataURL('image/png');
        }
      }

      if (dataUrl) {
        const nowStr = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
        const fileName = `astroma-schema-solaire-${nowStr}.png`;

        // Direct PNG download
        const link = document.createElement('a');
        link.download = fileName;
        link.href = dataUrl;
        link.click();

        // Target body name for title
        const bodyName = focusedBody === 'sun' ? 'Système Solaire Héliocentrique' : focusedBody.toUpperCase();

        setCapturedPhotoData({
          url: dataUrl,
          fileName,
          title: `Schéma du Système Solaire (${bodyName})`
        });
        setIsShareModalOpen(true);
        setPhotoToast("Photo du Système Solaire téléchargée avec succès ! 📸");
        setTimeout(() => setPhotoToast(null), 3500);
      } else {
        setPhotoToast("Erreur lors de la capture d'image du canevas.");
        setTimeout(() => setPhotoToast(null), 3000);
      }
    } catch (err) {
      console.warn("Capture schema error:", err);
      setPhotoToast("Capture effectuée : utilisez la capture d'écran système.");
      setTimeout(() => setPhotoToast(null), 3000);
    }
  };

  // Mutable refs for animation loop
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const simSpeedRef = useRef(simSpeed);
  simSpeedRef.current = simSpeed;
  const planetRotationSpeedRef = useRef(planetRotationSpeed);
  planetRotationSpeedRef.current = planetRotationSpeed;
  const atmosphereOpacityRef = useRef(atmosphereOpacity);
  atmosphereOpacityRef.current = atmosphereOpacity;
  const focusedBodyRef = useRef(focusedBody);
  focusedBodyRef.current = focusedBody;
  const showOrbitsRef = useRef(showOrbits);
  showOrbitsRef.current = showOrbits;
  const showMoonsRef = useRef(showMoons);
  showMoonsRef.current = showMoons;
  const showDwarfPlanetsRef = useRef(showDwarfPlanets);
  showDwarfPlanetsRef.current = showDwarfPlanets;
  const showMissionsRef = useRef(showMissions);
  showMissionsRef.current = showMissions;
  const showCometsRef = useRef(showComets);
  showCometsRef.current = showComets;
  const showFlybyVectorsRef = useRef(showFlybyVectors);
  showFlybyVectorsRef.current = showFlybyVectors;

  // Time Traveler ephemeris refs
  const isTimeTravelModeRef = useRef(isTimeTravelMode);
  isTimeTravelModeRef.current = isTimeTravelMode;
  const ephemerisDateMsRef = useRef(ephemerisDateMs);
  const cometFreeMsRef = useRef<number>(Date.now());
  const timeRateDaysPerSecRef = useRef(timeRateDaysPerSec);
  timeRateDaysPerSecRef.current = timeRateDaysPerSec;
  const activeHighlightSetRef = useRef<Set<string>>(
    new Set(
      initialTimeTravelMode
        ? DEFAULT_TIME_EVENT.highlightBodies
        : ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']
    )
  );
  activeHighlightSetRef.current = new Set(
    activeHistoricalEvent?.highlightBodies || [
      'mercury',
      'venus',
      'earth',
      'mars',
      'jupiter',
      'saturn',
      'uranus',
      'neptune',
    ]
  );

  // Scene object storage refs
  const allBodiesMapRef = useRef<Map<string, { group: THREE.Object3D; data: any; type: 'sun' | 'planet' | 'dwarf' | 'moon' | 'lagrange' | 'comet' | 'asteroid' }>>(new Map());
  const orbitLinesRef = useRef<THREE.Group | null>(null);
  const dwarfOrbitsRef = useRef<THREE.Group | null>(null);
  const dwarfGroupRef = useRef<THREE.Group | null>(null);
  const moonsGroupRef = useRef<THREE.Group | null>(null);
  const cometsGroupRef = useRef<THREE.Group | null>(null);
  const smallBodyRigsRef = useRef<Array<{
    profile: SmallBodyTrajectoryProfile;
    bodyGroup: THREE.Group;
    orbitLine: THREE.Line;
    orbitMat: THREE.LineBasicMaterial;
    comaMesh?: THREE.Mesh;
    tailRig?: THREE.Group;
    reticleMesh?: THREE.Mesh;
    approachLine: THREE.Line;
    approachPositions: Float32Array;
  }>>([]);
  const missionTrajectoriesRef = useRef<Array<{
    mission: HistoricalMissionTrajectory;
    group: THREE.Group;
    curve: THREE.CatmullRomCurve3;
    probe: THREE.Object3D;
    progress: number;
  }>>([]);
  const alignmentLinesRef = useRef<
    Map<string, { line: THREE.Line; positions: Float32Array }>
  >(new Map());
  const syzygyBeamRef = useRef<{ line: THREE.Line; positions: Float32Array } | null>(null);
  const sphericalRef = useRef<{ radius: number; theta: number; phi: number } | null>(null);
  const sunMeshRef = useRef<THREE.Mesh | null>(null);
  const sunGlowRef = useRef<THREE.Mesh | null>(null);
  const earthCloudsRef = useRef<THREE.Mesh | null>(null);
  const atmosphereMeshesRef = useRef<Array<{ mesh: THREE.Mesh; material: THREE.ShaderMaterial; baseOpacity: number }>>([]);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const galaxyGroupRef = useRef<THREE.Group | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [isAudioTourOpen, setIsAudioTourOpen] = useState<boolean>(false);

  // Spatial Web Audio Planetary Drone Generator state & refs
  const droneSynthRef = useRef<PlanetaryDroneSynth | null>(null);
  const [isSpatialDroneActive, setIsSpatialDroneActive] = useState<boolean>(false);
  const isSpatialDroneActiveRef = useRef<boolean>(isSpatialDroneActive);
  isSpatialDroneActiveRef.current = isSpatialDroneActive;
  const [droneStatus, setDroneStatus] = useState<PlanetaryDroneStatus | null>(null);
  const [droneVolume, setDroneVolume] = useState<number>(0.65);
  const [droneRadioMix, setDroneRadioMix] = useState<number>(0.75);
  const [droneOrbitalMix, setDroneOrbitalMix] = useState<number>(0.85);
  const [droneLayerMode, setDroneLayerMode] = useState<SoundscapeLayerMode>('mix');

  useEffect(() => {
    droneSynthRef.current?.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    return () => {
      droneSynthRef.current?.stop();
      droneSynthRef.current = null;
    };
  }, []);

  const computeCurrentSpatialTelemetry = (): SpatialAudioTelemetry => {
    const camPos = cameraRef.current?.position;
    const x = camPos?.x ?? 0;
    const y = camPos?.y ?? 160;
    const z = camPos?.z ?? 260;
    const theta = sphericalRef.current?.theta ?? 0;

    let nearestBodyId = 'sun';
    let minDist = Math.hypot(x, y, z);
    _droneNearestPos.set(0, 0, 0);

    PLANETS_DATA.forEach((p) => {
      const entry = allBodiesMapRef.current.get(p.id);
      if (!entry) return;
      entry.group.getWorldPosition(_tempWorldPos);
      const d = Math.hypot(x - _tempWorldPos.x, y - _tempWorldPos.y, z - _tempWorldPos.z);
      if (d < minDist) {
        minDist = d;
        nearestBodyId = p.id;
        _droneNearestPos.copy(_tempWorldPos);
      }
    });

    // When camera is directly focused on a planet or Sun, boost its presence cleanly
    const focused = focusedBodyRef.current;
    if (PLANETS_DATA.some((p) => p.id === focused)) {
      const entry = allBodiesMapRef.current.get(focused);
      if (entry) {
        entry.group.getWorldPosition(_tempWorldPos);
        const d = Math.hypot(x - _tempWorldPos.x, y - _tempWorldPos.y, z - _tempWorldPos.z);
        if (d < 85) {
          nearestBodyId = focused;
          minDist = d;
          _droneNearestPos.copy(_tempWorldPos);
        }
      }
    }

    const proximity =
      nearestBodyId === 'sun'
        ? Math.max(0, Math.min(1, 1 - (minDist - 22) / 170))
        : Math.max(0, Math.min(1, 1 - (minDist - 6) / 68));

    const dx = _droneNearestPos.x - x;
    const dz = _droneNearestPos.z - z;
    const len = Math.max(0.001, Math.hypot(dx, dz));
    const rightX = Math.cos(theta);
    const rightZ = -Math.sin(theta);
    const panX = (dx * rightX + dz * rightZ) / len;

    return {
      x,
      y,
      z,
      nearestBodyId,
      distance3D: minDist,
      proximity,
      panX,
    };
  };

  const toggleSpatialDrone = () => {
    soundEngine.playClickSound();
    if (!droneSynthRef.current) {
      droneSynthRef.current = new PlanetaryDroneSynth();
    }
    if (isSpatialDroneActive) {
      droneSynthRef.current.stop();
      setIsSpatialDroneActive(false);
      setDroneStatus(null);
      transitionBackgroundMusic('space', 1.5);
    } else {
      transitionBackgroundMusic('none', 1.0);
      const telemetry = computeCurrentSpatialTelemetry();
      droneSynthRef.current.setMuted(isMuted);
      droneSynthRef.current.setVolume(droneVolume);
      droneSynthRef.current.setRadioMix(droneRadioMix);
      droneSynthRef.current.setOrbitalMix(droneOrbitalMix);
      droneSynthRef.current.start(telemetry);
      setIsSpatialDroneActive(true);
      setDroneStatus(droneSynthRef.current.getStatus());
    }
  };

  const ephemerisSnapshot: EphemerisSnapshot = React.useMemo(
    () => computeSolarSystemEphemeris(ephemerisDateMs),
    [ephemerisDateMs]
  );

  const applyEphemerisDate = (nextMs: number, eventPreset: HistoricalEphemerisEvent | null = null) => {
    ephemerisDateMsRef.current = nextMs;
    setEphemerisDateMs(nextMs);
    setActiveHistoricalEvent(eventPreset);
    if (eventPreset) {
      setShowEphemerisEventCard(true);
      setSelectedMission(null);
      setSelectedBodyInfo(null);
      setFocusedBody(eventPreset.focusBody);
      focusedBodyRef.current = eventPreset.focusBody;
      if (sphericalRef.current) {
        sphericalRef.current.radius = eventPreset.recommendedRadius;
      }
    }
  };

  const toggleTimeTravelMode = (enable: boolean) => {
    soundEngine.playWarpSound();
    setIsTimeTravelMode(enable);
    if (enable) {
      setSelectorCategory('timetravel');
      setShowMissions(false);
      if (!activeHistoricalEvent) {
        applyEphemerisDate(Date.parse(DEFAULT_TIME_EVENT.isoDate), DEFAULT_TIME_EVENT);
      } else {
        setShowEphemerisEventCard(true);
      }
      setIsPlaying(false);
    } else {
      setShowEphemerisEventCard(false);
      setSelectorCategory('planets');
      setIsPlaying(true);
      if (sphericalRef.current) {
        sphericalRef.current.radius = 280;
      }
      setFocusedBody('sun');
      focusedBodyRef.current = 'sun';
    }
  };

  // Helper to focus, zoom smoothly, and populate scientific info for any body
  const focusOnBody = (
    bodyId: string,
    options?: { freezeSimulation?: boolean; zoomClose?: boolean }
  ) => {
    soundEngine.playClickSound();
    setSelectedMission(null);
    setFocusedBody(bodyId);
    focusedBodyRef.current = bodyId;
    recordPlanetExploration(bodyId);
    if (bodyId !== 'sun') {
      setActiveSurfacePlanet(bodyId);
    }

    if (options?.freezeSimulation) {
      isPlayingRef.current = false;
      setIsPlaying(false);
    }

    if (options?.zoomClose && sphericalRef.current) {
      sphericalRef.current.radius = getCloseUpZoomRadius(bodyId);
    }

    // Snapshot world coordinates of clicked celestial body in the frozen scene
    const bodyEntry = allBodiesMapRef.current.get(bodyId);
    if (bodyEntry) {
      bodyEntry.group.getWorldPosition(_tempWorldPos);
      setInspectedScenePos({
        x: Math.round(_tempWorldPos.x * 10) / 10,
        y: Math.round(_tempWorldPos.y * 10) / 10,
        z: Math.round(_tempWorldPos.z * 10) / 10,
      });
    } else if (bodyId === 'sun') {
      setInspectedScenePos({ x: 0, y: 0, z: 0 });
    }

    if (bodyId === 'sun') {
      setSelectedBodyInfo({
        id: 'sun',
        name: 'The Sun',
        frenchName: 'Soleil',
        category: 'soleil',
        categoryLabel: 'Étoile Naine Jaune (G2V)',
        color: '#fbbf24',
        metrics: [
          { label: 'Type', value: 'Étoile G2V' },
          { label: 'Photosphère', value: '5 505 °C (5 778 K)' },
          { label: 'Masse', value: '99,86% du système' },
          { label: 'Diamètre', value: '1 392 700 km' }
        ],
        description: 'Étoile centrale du système solaire abritant des réactions de fusion thermonucléaire d\'hydrogène en hélium (600 millions de tonnes/s).',
        canExploreSurface: false,
        axialTilt: '7,25°',
        dayDuration: '25,05 j (équateur)',
        yearDuration: '230 M années (Voie lactée)',
        tempRange: '5 505 °C (surface) · 15M °C (cœur)',
        gravity: '274,0 m/s² (27,9 g)',
        diameter: '1 392 700 km (109 ⊕)',
        massRatio: '332 946 × Terre',
        semiMajorAxisAu: 0,
      });
      return;
    }

    // Check Planets
    const planet = PLANETS_DATA.find(p => p.id === bodyId);
    if (planet) {
      const grav = PLANET_GRAVITY_MS2[planet.id];
      setSelectedBodyInfo({
        id: planet.id,
        name: planet.name,
        frenchName: planet.frenchName,
        category: 'planete',
        categoryLabel: planet.type === 'tellurique' ? 'Planète Tellurique' : planet.type === 'gazeuse' ? 'Géante Gazeuse' : 'Géante de Glaces',
        color: planet.colors.primary,
        metrics: [
          { label: 'Type', value: planet.type.toUpperCase() },
          { label: 'Température', value: planet.avgTemp },
          { label: 'Révolution', value: planet.yearDuration },
          { label: 'Lunes', value: `${planet.moonsCount}` }
        ],
        description: planet.highlights[0],
        canExploreSurface: true,
        axialTilt: planet.axialTilt,
        dayDuration: planet.dayDuration,
        yearDuration: planet.yearDuration,
        tempRange: planet.tempRange || planet.avgTemp,
        gravity: grav ? `${grav.ms2} (${grav.gRatio})` : undefined,
        diameter: planet.diameterRatio,
        massRatio: planet.massRatio,
        moonsCount: planet.moonsCount,
        ringsCount: planet.ringsCount,
        semiMajorAxisAu: planet.distanceFromSunMillionKm / 149.6,
      });
      return;
    }

    // Check Dwarf Planets
    const dwarf = DWARF_PLANETS.find(dp => dp.id === bodyId);
    if (dwarf) {
      setSelectedBodyInfo({
        id: dwarf.id,
        name: dwarf.name,
        frenchName: dwarf.name,
        category: 'naine',
        categoryLabel: 'Planète Naine (UAI)',
        color: dwarf.color,
        metrics: [
          { label: 'Découverte', value: `${dwarf.discoveryYear}` },
          { label: 'Diamètre', value: `${dwarf.diameterKm.toLocaleString('fr-FR')} km` },
          { label: 'Distance', value: `${dwarf.distanceAU} UA` },
          { label: 'Période', value: `${dwarf.orbitalPeriodYears} ans` }
        ],
        description: dwarf.description,
        canExploreSurface: EXPLORABLE_DWARF_IDS.has(dwarf.id),
        axialTilt: `${dwarf.inclinationDeg}° (incl. orbitale)`,
        yearDuration: `${dwarf.orbitalPeriodYears} ans`,
        diameter: `${dwarf.diameterKm.toLocaleString('fr-FR')} km`,
        moonsCount: dwarf.moonsCount,
        semiMajorAxisAu: dwarf.distanceAU,
      });
      return;
    }

    // Check Moons
    const moon = MOONS_CATALOG.find(m => m.id === bodyId);
    if (moon) {
      const parentName = PARENT_NAMES_FR[moon.parentPlanet] || moon.parentPlanet;
      const parentPlanet = PLANETS_DATA.find((p) => p.id === moon.parentPlanet);
      setSelectedBodyInfo({
        id: moon.id,
        name: moon.name,
        frenchName: moon.name,
        category: 'lune',
        categoryLabel: `Lune de ${parentName}`,
        color: moon.color,
        metrics: [
          { label: 'Astre parent', value: parentName },
          { label: 'Diamètre', value: `${moon.diameterKm.toLocaleString('fr-FR')} km` },
          { label: 'Rayon relatif', value: `${moon.orbitRadiusRelative} R` },
          { label: 'Classification', value: 'Satellite Naturel' }
        ],
        description: moon.notableFact,
        parentPlanetName: parentName,
        canExploreSurface: moon.id === 'moon', // Only Earth's moon has 360 exploration
        diameter: `${moon.diameterKm.toLocaleString('fr-FR')} km`,
        semiMajorAxisAu: parentPlanet ? parentPlanet.distanceFromSunMillionKm / 149.6 : 1,
      });
      return;
    }

    // Check Lagrange Points
    const lagrange = LAGRANGE_POINTS_DATA.find((l) => l.id === bodyId);
    if (lagrange) {
      recordLagrangePointVisit(lagrange.id);
      const isEn = languageRef.current === 'en';
      setSelectedBodyInfo({
        id: lagrange.id,
        name: lagrange.nameEn,
        frenchName: isEn ? lagrange.nameEn : lagrange.nameFr,
        category: 'lagrange',
        categoryLabel: isEn
          ? `Gravitational Equilibrium · ${lagrange.code}`
          : `Point d'Équilibre Gravitationnel · ${lagrange.code}`,
        color: lagrange.color,
        metrics: [
          { label: 'Code', value: lagrange.code },
          { label: isEn ? 'Offset' : 'Position', value: isEn ? lagrange.distanceLabelEn : lagrange.distanceLabelFr },
          { label: isEn ? 'Stability' : 'Stabilité', value: isEn ? lagrange.stabilityEn : lagrange.stabilityFr },
          { label: 'Missions', value: lagrange.missionsLabel },
        ],
        description: isEn ? lagrange.descriptionEn : lagrange.descriptionFr,
        canExploreSurface: false,
        semiMajorAxisAu:
          lagrange.id === 'l1-sun-earth'
            ? 0.99
            : lagrange.id === 'l2-sun-earth'
              ? 1.01
              : 1.0,
      });
      return;
    }

    // Check Comets & Near-Earth Asteroids
    const smallBody = SMALL_BODIES_CATALOG.find((sb) => sb.id === bodyId);
    if (smallBody) {
      if (!showCometsRef.current) setShowComets(true);
      const isEn = languageRef.current === 'en';
      const periAu = smallBody.aAu * (1 - smallBody.e);
      const aphAu = smallBody.aAu * (1 + smallBody.e);
      setSelectedBodyInfo({
        id: smallBody.id,
        name: smallBody.name,
        frenchName: smallBody.name,
        category: smallBody.kind,
        categoryLabel: isEn ? smallBody.classificationEn : smallBody.classificationFr,
        color: smallBody.color,
        metrics: [
          { label: isEn ? 'Perihelion' : 'Périhélie', value: `${periAu.toFixed(3)} ${isEn ? 'AU' : 'UA'}` },
          { label: isEn ? 'Aphelion' : 'Aphélie', value: `${aphAu > 99 ? Math.round(aphAu) : aphAu.toFixed(2)} ${isEn ? 'AU' : 'UA'}` },
          { label: isEn ? 'Eccentricity' : 'Excentricité', value: smallBody.e.toFixed(4) },
          { label: isEn ? 'Diameter' : 'Diamètre', value: `${smallBody.diameterKm} km` },
        ],
        description: `${isEn ? smallBody.summaryEn : smallBody.summaryFr} ${isEn ? smallBody.hazardNoteEn : smallBody.hazardNoteFr}`,
        canExploreSurface: false,
        axialTilt: `${smallBody.iDeg.toFixed(2)}° (${isEn ? 'orbital incl.' : 'incl. écliptique'})`,
        yearDuration: `${smallBody.periodYears < 10 ? smallBody.periodYears.toFixed(2) : Math.round(smallBody.periodYears)} ${isEn ? 'yr' : 'ans'}`,
        diameter: `${smallBody.diameterKm} km`,
        semiMajorAxisAu: smallBody.aAu,
      });
      return;
    }

    setSelectedBodyInfo(null);
  };

  const handleSimulateFlyby = (body: SmallBodyTrajectoryProfile, flybyDateMs: number) => {
    setShowComets(true);
    setShowOrbits(true);
    setShowFlybyVectors(true);
    setIsTimeTravelMode(true);
    setTimeRateDaysPerSec(1);
    setShowEphemerisEventCard(false);
    setSelectedMission(null);
    ephemerisDateMsRef.current = flybyDateMs;
    setEphemerisDateMs(flybyDateMs);
    setCometSimDateMs(flybyDateMs);

    // Sync planet/Earth orbital angles to the flyby instant so Earth & NEA meet cleanly
    const snap = computeSolarSystemEphemeris(flybyDateMs);
    PLANETS_DATA.forEach((planet) => {
      const entry = allBodiesMapRef.current.get(planet.id);
      const bEph = snap.bodies[planet.id];
      if (entry && bEph) {
        const ang = ephemerisLongitudeToSceneAngle(bEph.longitudeDeg);
        entry.group.userData.currentAngle = ang;
        const r3d = entry.group.userData.orbitRadius3D || planet.orbitRadius3D;
        entry.group.position.set(Math.cos(ang) * r3d, 0, Math.sin(ang) * r3d);
      }
    });

    // Position targeted small body immediately and focus camera cleanly
    const sbRig = smallBodyRigsRef.current.find((r) => r.profile.id === body.id);
    if (sbRig) {
      const st = computeSmallBodyStateAtDate(body, flybyDateMs, _sbScenePos, _sbEarthPos);
      const earthEntry = allBodiesMapRef.current.get('earth');
      if (earthEntry) {
        earthEntry.group.getWorldPosition(_sbEarthLivePos);
        const dist3D = _sbScenePos.distanceTo(_sbEarthLivePos);
        if (dist3D < 2.5) {
          _sbOffsetVec.subVectors(_sbScenePos, _sbEarthLivePos);
          if (_sbOffsetVec.lengthSq() < 1e-6) _sbOffsetVec.set(0.3, 0.25, 1);
          _sbOffsetVec.normalize().multiplyScalar(2.55);
          _sbScenePos.copy(_sbEarthLivePos).add(_sbOffsetVec);
        }
      }
      sbRig.bodyGroup.position.copy(_sbScenePos);
      if (sbRig.tailRig) {
        _sbAntiSolarDir.copy(_sbScenePos).normalize();
        _sbQuat.setFromUnitVectors(_sbUpAxis, _sbAntiSolarDir);
        sbRig.tailRig.quaternion.copy(_sbQuat);
        const scaleTail = Math.max(0.25, Math.min(1.85, 1.45 / Math.pow(Math.max(0.25, st.sunDistAu), 1.15)));
        sbRig.tailRig.scale.set(Math.min(1.3, 0.65 + scaleTail * 0.35), scaleTail, Math.min(1.3, 0.65 + scaleTail * 0.35));
      }
    }

    focusOnBody(body.id, { freezeSimulation: true, zoomClose: true });
    if (sphericalRef.current) {
      sphericalRef.current.radius = body.kind === 'asteroid' ? 14 : 24;
    }
  };

  const focusOnBodyRef = useRef(focusOnBody);
  focusOnBodyRef.current = focusOnBody;

  const handleResumeAndUnfocus = () => {
    soundEngine.playClickSound();
    setSelectedBodyInfo(null);
    isPlayingRef.current = true;
    setIsPlaying(true);
    setFocusedBody('sun');
    focusedBodyRef.current = 'sun';
    if (sphericalRef.current) {
      sphericalRef.current.radius = 280;
    }
  };

  useEffect(() => {
    const handleSolarVoiceAction = (action: SolarVoiceAction) => {
      if (action.type === 'focus-body') {
        focusOnBodyRef.current(action.bodyId, {
          freezeSimulation: action.freezeSimulation ?? false,
          zoomClose: action.zoomClose ?? true,
        });
        return;
      }

      if (action.type === 'adjust-time-speed') {
        setIsPlaying(true);
        isPlayingRef.current = true;
        if (isTimeTravelModeRef.current) {
          setTimeRateDaysPerSec((prev) => {
            if (action.mode === 'reset') return 30;
            if (action.mode === 'reverse') return prev > 0 ? -Math.abs(prev) : Math.abs(prev);
            if (action.mode === 'set' && typeof action.value === 'number') {
              return Math.max(-365, Math.min(365, Math.round(action.value * 30)));
            }
            if (action.mode === 'faster') {
              const sign = prev < 0 ? -1 : 1;
              return sign * Math.min(365, Math.max(7, Math.round(Math.abs(prev) * 2)));
            }
            const sign = prev < 0 ? -1 : 1;
            return sign * Math.max(1, Math.round(Math.abs(prev) * 0.5));
          });
        } else {
          setSimSpeed((prev) => {
            if (action.mode === 'reset') return 1.0;
            if (action.mode === 'set' && typeof action.value === 'number') {
              return Math.max(0.25, Math.min(5, action.value));
            }
            if (action.mode === 'faster') return Math.min(5, Number((prev + 1.0).toFixed(2)));
            if (action.mode === 'slower') return Math.max(0.25, Number((prev * 0.5).toFixed(2)));
            return prev;
          });
        }
        return;
      }

      if (action.type === 'adjust-rotation-speed') {
        setPlanetRotationSpeed((prev) => {
          if (action.mode === 'reset') return 1.0;
          if (action.mode === 'set' && typeof action.value === 'number') {
            return Math.max(0, Math.min(5, action.value));
          }
          if (action.mode === 'faster') return Math.min(5, Number((prev + 1.0).toFixed(1)));
          if (action.mode === 'slower') return Math.max(0, Number((prev - 0.5).toFixed(1)));
          // cycle through 1 -> 2.5 -> 4 -> 0.5 -> 1
          if (prev < 1) return 1.0;
          if (prev < 2.2) return 2.5;
          if (prev < 3.8) return 4.0;
          return 0.5;
        });
        return;
      }

      if (action.type === 'playback') {
        setIsPlaying((prev) => {
          const next =
            action.state === 'toggle' ? !prev : action.state === 'play';
          isPlayingRef.current = next;
          return next;
        });
        return;
      }

      if (action.type === 'camera') {
        if (action.action === 'reset') {
          setSelectedBodyInfo(null);
          resetCameraRef.current();
        } else if (action.action === 'galaxy-view') {
          setSelectedBodyInfo(null);
          setFocusedBody('sun');
          focusedBodyRef.current = 'sun';
          if (sphericalRef.current) {
            sphericalRef.current.radius = 950;
          }
          setIsGalaxyView(true);
        } else if (action.action === 'zoom-in' && sphericalRef.current) {
          sphericalRef.current.radius = Math.max(6, sphericalRef.current.radius * 0.58);
        } else if (action.action === 'zoom-out' && sphericalRef.current) {
          sphericalRef.current.radius = Math.min(1300, sphericalRef.current.radius * 1.65);
        }
        return;
      }

      if (action.type === 'toggle-layer') {
        if (action.layer === 'orbits') {
          setShowOrbits((prev) => (action.visible !== undefined ? action.visible : !prev));
        } else if (action.layer === 'moons') {
          setShowMoons((prev) => (action.visible !== undefined ? action.visible : !prev));
        } else if (action.layer === 'dwarf-planets') {
          setShowDwarfPlanets((prev) => (action.visible !== undefined ? action.visible : !prev));
        } else if (action.layer === 'missions') {
          setShowMissions((prev) => (action.visible !== undefined ? action.visible : !prev));
        }
      }
    };

    const onVoiceEvent = (evt: Event) => {
      const customEvt = evt as CustomEvent<SolarVoiceAction>;
      if (customEvt.detail) {
        clearPendingSolarVoiceCommand();
        handleSolarVoiceAction(customEvt.detail);
      }
    };

    window.addEventListener(SOLAR_VOICE_EVENT, onVoiceEvent);

    // Execute any queued command that triggered navigation into the 3D simulation
    const pending = consumePendingSolarVoiceCommand();
    let timerId: number | null = null;
    if (pending) {
      timerId = window.setTimeout(() => {
        handleSolarVoiceAction(pending);
      }, 120);
    }

    return () => {
      window.removeEventListener(SOLAR_VOICE_EVENT, onVoiceEvent);
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  useEffect(() => {
    soundEngine.transitionBackgroundMusic('space', 2.0);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x010206, 0.0003);
    sceneRef.current = scene;

    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const camera = new THREE.PerspectiveCamera(
      45,
      w / h,
      0.5,
      6500
    );
    camera.position.set(0, 160, 260);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
        preserveDrawingBuffer: true,
      });
      setWebglError(null);
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'Contexte WebGL indisponible');
      return;
    }

    rendererRef.current = renderer;
    renderer.debug.checkShaderErrors = false;
    renderer.setSize(w, h);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Environment map with PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 1. INSTANCED STARFIELD (GPU-instanced billboarded quads for 60 FPS on lower-end devices)
    const starCount = isSoftwareGl ? 1200 : 3600;
    const starGeom = new THREE.InstancedBufferGeometry();
    starGeom.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]),
        3
      )
    );
    starGeom.setAttribute(
      'uv',
      new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)
    );
    starGeom.setIndex([0, 1, 2, 0, 2, 3]);
    starGeom.instanceCount = starCount;

    const starOffsets = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starScales = new Float32Array(starCount);
    const starPhases = new Float32Array(starCount);

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      const radius = 900 + Math.random() * 2200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      starOffsets[i3] = radius * Math.sin(phi) * Math.cos(theta);
      starOffsets[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      starOffsets[i3 + 2] = radius * Math.cos(phi);

      const tint = Math.random();
      if (tint > 0.82) {
        // O/B blue-white giant
        starColors[i3] = 0.62;
        starColors[i3 + 1] = 0.78;
        starColors[i3 + 2] = 1.0;
      } else if (tint > 0.62) {
        // G/K warm amber star
        starColors[i3] = 1.0;
        starColors[i3 + 1] = 0.9;
        starColors[i3 + 2] = 0.64;
      } else if (tint > 0.54) {
        // M faint copper star
        starColors[i3] = 1.0;
        starColors[i3 + 1] = 0.76;
        starColors[i3 + 2] = 0.58;
      } else {
        // A/F crisp white star
        starColors[i3] = 1.0;
        starColors[i3 + 1] = 1.0;
        starColors[i3 + 2] = 1.0;
      }

      // Perspective-balanced billboard size so distant stars stay razor-sharp without aliasing
      starScales[i] = (2.2 + Math.random() * 4.4) * (radius / 1500);
      starPhases[i] = Math.random() * Math.PI * 2;
    }

    starGeom.setAttribute('instanceOffset', new THREE.InstancedBufferAttribute(starOffsets, 3));
    starGeom.setAttribute('instanceColor', new THREE.InstancedBufferAttribute(starColors, 3));
    starGeom.setAttribute('instanceScale', new THREE.InstancedBufferAttribute(starScales, 1));
    starGeom.setAttribute('instancePhase', new THREE.InstancedBufferAttribute(starPhases, 1));
    starGeom.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 3300);

    const starTimeUniform = { value: 0 };
    const starMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: starTimeUniform,
      },
      vertexShader: /* glsl */ `
        attribute vec3 instanceOffset;
        attribute vec3 instanceColor;
        attribute float instanceScale;
        attribute float instancePhase;

        uniform float uTime;

        varying vec2 vUv;
        varying vec3 vColor;
        varying float vTwinkle;

        void main() {
          vUv = uv;
          vColor = instanceColor;
          vTwinkle = 0.8 + 0.2 * sin(uTime * 1.35 + instancePhase);

          vec4 mvCenter = modelViewMatrix * vec4(instanceOffset, 1.0);
          mvCenter.xy += position.xy * instanceScale;
          gl_Position = projectionMatrix * mvCenter;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vColor;
        varying float vTwinkle;

        void main() {
          float dist = length(vUv - 0.5) * 2.0;
          if (dist > 1.0) discard;
          float core = smoothstep(1.0, 0.04, dist);
          float alpha = pow(core, 2.2) * 0.9 * vTwinkle;
          gl_FragColor = vec4(vColor * (0.92 + core * 0.35), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const starfield = new THREE.Mesh(starGeom, starMat);
    starfield.frustumCulled = false;
    starfield.renderOrder = -10;
    scene.add(starfield);

    // 2. PROCEDURAL 3D SPIRAL GALAXY (MILKY WAY)
    const galaxyGroup = new THREE.Group();
    const galaxyCount = isSoftwareGl ? 2500 : 7000;
    const galaxyGeom = new THREE.BufferGeometry();
    const galaxyPos = new Float32Array(galaxyCount * 3);
    const galaxyColors = new Float32Array(galaxyCount * 3);
    const arms = 4;
    const galaxyRadius = 1400;

    for (let i = 0; i < galaxyCount; i++) {
      const i3 = i * 3;
      const r = Math.pow(Math.random(), 1.6) * galaxyRadius;
      const armAngle = ((i % arms) * 2 * Math.PI) / arms;
      const spinAngle = r * 0.0035;
      const randomX = Math.pow(Math.random(), 2) * (Math.random() < 0.5 ? 1 : -1) * 35 * (r / galaxyRadius);
      const randomY = Math.pow(Math.random(), 2) * (Math.random() < 0.5 ? 1 : -1) * 25 * (r / galaxyRadius);
      const randomZ = Math.pow(Math.random(), 2) * (Math.random() < 0.5 ? 1 : -1) * 35 * (r / galaxyRadius);

      galaxyPos[i3] = Math.cos(armAngle + spinAngle) * r + randomX;
      galaxyPos[i3 + 1] = randomY * 2.2;
      galaxyPos[i3 + 2] = Math.sin(armAngle + spinAngle) * r + randomZ;

      const mixedColor = new THREE.Color();
      const centerColor = new THREE.Color('#ffeaa7');
      const armColor = new THREE.Color('#74b9ff');
      const edgeColor = new THREE.Color('#a29bfe');

      if (r < galaxyRadius * 0.25) {
        mixedColor.copy(centerColor);
      } else if (r < galaxyRadius * 0.65) {
        mixedColor.lerpColors(centerColor, armColor, (r - galaxyRadius * 0.25) / (galaxyRadius * 0.4));
      } else {
        mixedColor.lerpColors(armColor, edgeColor, (r - galaxyRadius * 0.65) / (galaxyRadius * 0.35));
      }

      galaxyColors[i3] = mixedColor.r;
      galaxyColors[i3 + 1] = mixedColor.g;
      galaxyColors[i3 + 2] = mixedColor.b;
    }

    galaxyGeom.setAttribute('position', new THREE.BufferAttribute(galaxyPos, 3));
    galaxyGeom.setAttribute('color', new THREE.BufferAttribute(galaxyColors, 3));

    const galaxyMat = new THREE.PointsMaterial({
      size: 3.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const galaxyMesh = new THREE.Points(galaxyGeom, galaxyMat);
    galaxyGroup.add(galaxyMesh);

    // Glowing Galactic Center Bulge
    const coreGlowGeom = new THREE.SphereGeometry(70, 32, 32);
    const coreGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffe899,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreGlow = new THREE.Mesh(coreGlowGeom, coreGlowMat);
    galaxyGroup.add(coreGlow);

    galaxyGroup.visible = false;
    scene.add(galaxyGroup);
    galaxyGroupRef.current = galaxyGroup;

    // 3. CENTRAL SUN & LIGHTING
    const sunLight = new THREE.PointLight(0xfffaed, 3.2, 2200, 0.4);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const ambientLight = new THREE.HemisphereLight(0x1e293b, 0x050811, 0.45);
    scene.add(ambientLight);

    const sunGroup = new THREE.Group();
    const sunGeom = new THREE.SphereGeometry(10, 48, 48);
    const sunTex = createSunTexture();
    const sunMat = new THREE.MeshBasicMaterial({ map: sunTex });
    const sunMesh = new THREE.Mesh(sunGeom, sunMat);
    sunMesh.userData = { id: 'sun', name: 'Le Soleil', frenchName: 'Soleil', type: 'sun' };
    sunGroup.add(sunMesh);
    sunMeshRef.current = sunMesh;

    // Pulsing Corona
    const coronaGeom = new THREE.SphereGeometry(13.5, 32, 32);
    const coronaMat = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
      transparent: true,
      opacity: 0.22,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    });
    const coronaMesh = new THREE.Mesh(coronaGeom, coronaMat);
    sunGroup.add(coronaMesh);
    sunGlowRef.current = coronaMesh;

    scene.add(sunGroup);

    // Central registry for all bodies
    const allBodiesMap = new Map<string, { group: THREE.Object3D; data: any; type: 'sun' | 'planet' | 'dwarf' | 'moon' | 'lagrange' | 'comet' | 'asteroid' }>();
    allBodiesMap.set('sun', { group: sunGroup, data: { id: 'sun', name: 'Le Soleil', frenchName: 'Soleil' }, type: 'sun' });

    // 4. ORBITS GROUP
    const orbitsGroup = new THREE.Group();
    scene.add(orbitsGroup);
    orbitLinesRef.current = orbitsGroup;

    const dwarfOrbitsGroup = new THREE.Group();
    scene.add(dwarfOrbitsGroup);
    dwarfOrbitsRef.current = dwarfOrbitsGroup;

    // 5. PLANETS INITIALIZATION (8)
    PLANETS_DATA.forEach((planet) => {
      const pGroup = new THREE.Group();
      pGroup.userData = { ...planet, currentAngle: Math.random() * Math.PI * 2, bodyType: 'planet' };

      let texture: THREE.CanvasTexture;
      switch (planet.textureType) {
        case 'mercury': texture = createMercuryTexture(); break;
        case 'venus': texture = createVenusTexture(); break;
        case 'earth': texture = createEarthTexture(); break;
        case 'mars': texture = createMarsTexture(); break;
        case 'jupiter': texture = createJupiterTexture(); break;
        case 'saturn': texture = createSaturnTexture(); break;
        case 'uranus': texture = createUranusTexture(); break;
        case 'neptune': texture = createNeptuneTexture(); break;
        default: texture = createMercuryTexture();
      }

      if (planet.id === 'earth') {
        const tiltGroup = new THREE.Group();
        tiltGroup.rotation.z = (23.44 * Math.PI) / 180;
        tiltGroup.userData = { isEarthTiltRig: true };

        const earthGeom = new THREE.SphereGeometry(planet.radius3D, 64, 64);
        const bumpTex = createEarthBumpTexture();
        const roughTex = createEarthRoughnessTexture();
        const nightTex = createEarthNightLightsTexture();
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        texture.anisotropy = Math.min(8, maxAniso);
        bumpTex.anisotropy = Math.min(8, maxAniso);
        roughTex.anisotropy = Math.min(8, maxAniso);

        const earthMat = new THREE.MeshPhysicalMaterial({
          map: texture,
          bumpMap: bumpTex,
          bumpScale: 0.14,
          roughnessMap: roughTex,
          roughness: 0.88,
          metalness: 0.05,
          clearcoat: 0.24,
          clearcoatRoughness: 0.36,
        });
        const earthMesh = new THREE.Mesh(earthGeom, earthMat);
        earthMesh.userData = { id: planet.id, name: planet.frenchName, type: 'planet' };
        tiltGroup.add(earthMesh);

        // Terminator-aware City Lights shell (glows smoothly on the night hemisphere away from Sun at 0,0,0)
        const nightGeom = new THREE.SphereGeometry(planet.radius3D * 1.004, 48, 48);
        const nightMat = new THREE.ShaderMaterial({
          uniforms: {
            tNight: { value: nightTex },
          },
          vertexShader: `
            varying vec2 vUv;
            varying vec3 vWorldPos;
            varying vec3 vWorldNormal;
            void main() {
              vUv = uv;
              vec4 worldPos = modelMatrix * vec4(position, 1.0);
              vWorldPos = worldPos.xyz;
              vWorldNormal = normalize(mat3(modelMatrix) * normal);
              gl_Position = projectionMatrix * viewMatrix * worldPos;
            }
          `,
          fragmentShader: `
            uniform sampler2D tNight;
            varying vec2 vUv;
            varying vec3 vWorldPos;
            varying vec3 vWorldNormal;
            void main() {
              vec3 toSun = normalize(-vWorldPos);
              float sunDot = dot(normalize(vWorldNormal), toSun);
              float nightFactor = smoothstep(0.16, -0.24, sunDot);
              vec4 texel = texture2D(tNight, vUv);
              gl_FragColor = vec4(texel.rgb * 1.35, texel.a * nightFactor * 0.92);
            }
          `,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const nightMesh = new THREE.Mesh(nightGeom, nightMat);
        nightMesh.userData = { isEarthNightLights: true };
        tiltGroup.add(nightMesh);

        // Volumetric FBM Cloud Deck inside tilted axis frame
        const cloudGeom = new THREE.SphereGeometry(planet.radius3D * 1.022, 48, 48);
        const cloudTex = createEarthCloudTexture();
        cloudTex.anisotropy = Math.min(8, maxAniso);
        const cloudMat = new THREE.MeshStandardMaterial({
          map: cloudTex,
          transparent: true,
          opacity: Math.min(0.85, 0.58 * atmosphereOpacityRef.current),
          blending: THREE.NormalBlending,
          depthWrite: false,
          roughness: 0.92,
          metalness: 0.0,
        });
        const cloudMesh = new THREE.Mesh(cloudGeom, cloudMat);
        tiltGroup.add(cloudMesh);
        earthCloudsRef.current = cloudMesh;

        pGroup.add(tiltGroup);
      } else {
        const geom = new THREE.SphereGeometry(planet.radius3D, 32, 32);
        const mat = new THREE.MeshStandardMaterial({
          map: texture,
          roughness: planet.type === 'tellurique' ? 0.75 : 0.45,
          metalness: 0.1,
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.userData = { id: planet.id, name: planet.frenchName, type: 'planet' };
        pGroup.add(mesh);
      }

      // Regulated translucent Fresnel atmospheric scattering shell
      const atmoCfg = ATMOSPHERE_CONFIGS[planet.id];
      if (atmoCfg) {
        const atmoGeom = new THREE.SphereGeometry(planet.radius3D * atmoCfg.scale, 32, 32);
        const atmoMat = createAtmosphereShaderMaterial(
          atmoCfg.color,
          atmoCfg.baseOpacity * atmosphereOpacityRef.current,
          atmoCfg.power
        );
        const atmoMesh = new THREE.Mesh(atmoGeom, atmoMat);
        pGroup.add(atmoMesh);
        atmosphereMeshesRef.current.push({
          mesh: atmoMesh,
          material: atmoMat,
          baseOpacity: atmoCfg.baseOpacity,
        });
      }

      // Rings for Saturn
      if (planet.id === 'saturn') {
        const ringGeom = new THREE.RingGeometry(planet.radius3D * 1.35, planet.radius3D * 2.7, 64);
        const ringTex = createSaturnRingTexture();
        ringGeom.rotateX(Math.PI / 2);
        const ringMat = new THREE.MeshStandardMaterial({
          map: ringTex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.92,
        });
        const ringMesh = new THREE.Mesh(ringGeom, ringMat);
        ringMesh.rotation.z = 0.45;
        ringMesh.userData = { id: planet.id, name: planet.frenchName, type: 'planet' };
        pGroup.add(ringMesh);
      }

      // Rings for Uranus
      if (planet.id === 'uranus') {
        const ringGeom = new THREE.RingGeometry(planet.radius3D * 1.3, planet.radius3D * 1.9, 48);
        const ringTex = createUranusRingTexture();
        ringGeom.rotateX(Math.PI / 2);
        const ringMat = new THREE.MeshStandardMaterial({
          map: ringTex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.65,
        });
        const ringMesh = new THREE.Mesh(ringGeom, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.userData = { id: planet.id, name: planet.frenchName, type: 'planet' };
        pGroup.add(ringMesh);
      }

      // Orbital Loop
      const orbitCurve = new THREE.EllipseCurve(0, 0, planet.orbitRadius3D, planet.orbitRadius3D, 0, 2 * Math.PI, false, 0);
      const points = orbitCurve.getPoints(120);
      const orbitGeom = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(p.x, 0, p.y)));
      const orbitMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(planet.colors.glow),
        transparent: true,
        opacity: 0.32,
      });
      const orbitLine = new THREE.LineLoop(orbitGeom, orbitMat);
      orbitsGroup.add(orbitLine);

      const angle = pGroup.userData.currentAngle;
      pGroup.position.set(Math.cos(angle) * planet.orbitRadius3D, 0, Math.sin(angle) * planet.orbitRadius3D);

      scene.add(pGroup);
      allBodiesMap.set(planet.id, { group: pGroup, data: planet, type: 'planet' });
    });

    // 6. DWARF PLANETS (11)
    const dwarfGroup = new THREE.Group();
    scene.add(dwarfGroup);
    dwarfGroupRef.current = dwarfGroup;

    DWARF_PLANETS.forEach((dp) => {
      const dpGroup = new THREE.Group();
      dpGroup.userData = { ...dp, currentAngle: Math.random() * Math.PI * 2, bodyType: 'dwarf' };
      
      const dpGeom = new THREE.SphereGeometry(dp.radius3D * 1.1, 24, 24);
      // Haumea unique triaxial ellipsoid (ballon de rugby)
      if (dp.id === 'haumea') {
        dpGeom.scale(1.4, 0.9, 0.7);
      }

      const dpMat = new THREE.MeshStandardMaterial({ 
        color: new THREE.Color(dp.color), 
        roughness: 0.75,
        metalness: 0.15 
      });
      const dpMesh = new THREE.Mesh(dpGeom, dpMat);
      dpMesh.userData = { id: dp.id, name: dp.name, type: 'dwarf' };
      dpGroup.add(dpMesh);

      // Glowing locator ring / halo so dwarf planets stand out clearly in the schema
      const haloGeom = new THREE.RingGeometry(dp.radius3D * 1.4, dp.radius3D * 1.8, 24);
      haloGeom.rotateX(Math.PI / 2);
      const haloMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(dp.color),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.5,
      });
      const haloMesh = new THREE.Mesh(haloGeom, haloMat);
      dpGroup.add(haloMesh);

      // Regulated tenuous nitrogen atmosphere on Pluto
      const dpAtmoCfg = ATMOSPHERE_CONFIGS[dp.id];
      if (dpAtmoCfg) {
        const dpAtmoGeom = new THREE.SphereGeometry(dp.radius3D * 1.1 * dpAtmoCfg.scale, 24, 24);
        const dpAtmoMat = createAtmosphereShaderMaterial(
          dpAtmoCfg.color,
          dpAtmoCfg.baseOpacity * atmosphereOpacityRef.current,
          dpAtmoCfg.power
        );
        const dpAtmoMesh = new THREE.Mesh(dpAtmoGeom, dpAtmoMat);
        dpGroup.add(dpAtmoMesh);
        atmosphereMeshesRef.current.push({
          mesh: dpAtmoMesh,
          material: dpAtmoMat,
          baseOpacity: dpAtmoCfg.baseOpacity,
        });
      }

      // Haumea's ring
      if (dp.id === 'haumea') {
        const ringGeom = new THREE.RingGeometry(dp.radius3D * 2.0, dp.radius3D * 2.5, 36);
        ringGeom.rotateX(Math.PI / 2.2);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xa855f7,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.7,
        });
        const hRing = new THREE.Mesh(ringGeom, ringMat);
        dpGroup.add(hRing);
      }

      // Orbital line with exact inclination
      const orbitPts: THREE.Vector3[] = [];
      const inclRad = (dp.inclinationDeg * Math.PI) / 180;
      for (let i = 0; i <= 120; i++) {
        const theta = (i / 120) * Math.PI * 2;
        const x = Math.cos(theta) * dp.orbitRadius3D;
        const z = Math.sin(theta) * dp.orbitRadius3D;
        const y = Math.sin(theta) * dp.orbitRadius3D * Math.sin(inclRad) * 0.4;
        orbitPts.push(new THREE.Vector3(x, y, z));
      }
      const orbitGeom = new THREE.BufferGeometry().setFromPoints(orbitPts);
      const orbitMat = new THREE.LineBasicMaterial({ 
        color: new THREE.Color(dp.color), 
        transparent: true, 
        opacity: 0.35 
      });
      dwarfOrbitsGroup.add(new THREE.LineLoop(orbitGeom, orbitMat));

      dwarfGroup.add(dpGroup);
      allBodiesMap.set(dp.id, { group: dpGroup, data: dp, type: 'dwarf' });
    });

    // 7. 50+ MOONS
    const moonsGroup = new THREE.Group();
    scene.add(moonsGroup);
    moonsGroupRef.current = moonsGroup;

    const moonTexture = createMoonTexture();
    MOONS_CATALOG.forEach((moon) => {
      const parentEntry = allBodiesMap.get(moon.parentPlanet);
      if (!parentEntry) return;

      const moonGroup = new THREE.Group();
      moonGroup.userData = { 
        ...moon, 
        currentAngle: Math.random() * Math.PI * 2, 
        bodyType: 'moon',
        parentGroup: parentEntry.group
      };

      // Moon size scaling: make prominent moons slightly larger for clear visibility
      const isMajor = FEATURED_MOONS_IDS.includes(moon.id);
      const mSize = isMajor 
        ? Math.max(0.35, Math.min(0.9, (moon.diameterKm / 4000) * 0.65))
        : Math.max(0.22, Math.min(0.55, (moon.diameterKm / 5000) * 0.45));

      const mGeom = new THREE.SphereGeometry(mSize, 16, 16);
      const mMat = new THREE.MeshStandardMaterial({ 
        map: moonTexture, 
        color: new THREE.Color(moon.color), 
        roughness: 0.7 
      });
      const mMesh = new THREE.Mesh(mGeom, mMat);
      mMesh.userData = { id: moon.id, name: moon.name, type: 'moon', parentName: moon.parentPlanet };
      moonGroup.add(mMesh);

      // Visual circular orbit line around parent planet
      const r = moon.orbitRadiusRelative;
      const mOrbitCurve = new THREE.EllipseCurve(0, 0, r, r, 0, Math.PI * 2, false, 0);
      const mPts = mOrbitCurve.getPoints(48);
      const mOrbitGeom = new THREE.BufferGeometry().setFromPoints(mPts.map(p => new THREE.Vector3(p.x, 0, p.y)));
      const mOrbitMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(moon.color),
        transparent: true,
        opacity: isMajor ? 0.35 : 0.18,
      });
      const mOrbitLine = new THREE.LineLoop(mOrbitGeom, mOrbitMat);
      parentEntry.group.add(mOrbitLine);

      // Add to parent planet group
      parentEntry.group.add(moonGroup);
      allBodiesMap.set(moon.id, { group: moonGroup, data: moon, type: 'moon' });
    });

    // 7D. SUN-EARTH LAGRANGE POINTS (L1-L5) INTERACTIVE BEACONS
    const earthEntryForLagrange = allBodiesMap.get('earth');
    const earthOrbitR = earthEntryForLagrange?.group.userData.orbitRadius3D ?? 50;
    const earthInitTheta = earthEntryForLagrange?.group.userData.currentAngle ?? 0;

    LAGRANGE_POINTS_DATA.forEach((lp) => {
      const lpGroup = new THREE.Group();
      lpGroup.userData = { id: lp.id, code: lp.code, type: 'lagrange' };

      const beaconMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(lp.color),
      });
      const beaconMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), beaconMat);
      beaconMesh.userData = {
        id: lp.id,
        code: lp.code,
        name: lp.nameFr,
        frenchName: lp.nameFr,
        type: 'lagrange',
      };
      lpGroup.add(beaconMesh);

      const ringGeom = new THREE.TorusGeometry(1.18, 0.055, 8, 32);
      ringGeom.rotateX(Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(lp.color),
        transparent: true,
        opacity: 0.72,
      });
      const ringMesh = new THREE.Mesh(ringGeom, ringMat);
      ringMesh.userData = {
        id: lp.id,
        code: lp.code,
        name: lp.nameFr,
        frenchName: lp.nameFr,
        type: 'lagrange',
      };
      lpGroup.add(ringMesh);

      const haloGeom = new THREE.SphereGeometry(1.45, 16, 16);
      const haloMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(lp.color),
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      });
      const haloMesh = new THREE.Mesh(haloGeom, haloMat);
      haloMesh.userData = {
        id: lp.id,
        code: lp.code,
        name: lp.nameFr,
        frenchName: lp.nameFr,
        type: 'lagrange',
      };
      lpGroup.add(haloMesh);

      let radius = earthOrbitR;
      let angle = earthInitTheta;
      if (lp.code === 'L1') radius = earthOrbitR - 8.5;
      else if (lp.code === 'L2') radius = earthOrbitR + 8.5;
      else if (lp.code === 'L3') angle = earthInitTheta + Math.PI;
      else if (lp.code === 'L4') angle = earthInitTheta - Math.PI / 3;
      else if (lp.code === 'L5') angle = earthInitTheta + Math.PI / 3;

      lpGroup.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
      scene.add(lpGroup);
      allBodiesMap.set(lp.id, { group: lpGroup, data: lp, type: 'lagrange' });
    });

    allBodiesMapRef.current = allBodiesMap;

    // 8. 4 ASTEROID BELTS
    ASTEROID_BELTS.forEach((belt) => {
      const count = isSoftwareGl ? Math.floor(belt.particleCount * 0.3) : belt.particleCount;
      const rockGeom = new THREE.DodecahedronGeometry(0.35, 0);
      const rockMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(belt.color), roughness: 0.9 });
      const instancedMesh = new THREE.InstancedMesh(rockGeom, rockMat, count);
      instancedMesh.frustumCulled = false;

      for (let i = 0; i < count; i++) {
        const radius = belt.innerRadius3D + Math.random() * (belt.outerRadius3D - belt.innerRadius3D);
        let angle = Math.random() * Math.PI * 2;
        if (belt.id === 'trojans') {
          const center = Math.random() > 0.5 ? 1.05 : -1.05;
          angle = center + (Math.random() - 0.5) * 0.45;
        }
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = (Math.random() - 0.5) * 4.5;
        const scale = 0.4 + Math.random() * 0.8;

        _matrix.makeRotationFromEuler(new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0));
        _matrix.setPosition(x, y, z);
        _matrix.scale(new THREE.Vector3(scale, scale, scale));
        instancedMesh.setMatrixAt(i, _matrix);
      }
      instancedMesh.instanceMatrix.needsUpdate = true;
      scene.add(instancedMesh);
    });

    // 8B. 3D HISTORICAL SPACE MISSIONS TRAJECTORIES & ANIMATED PROBES
    const missionEntries: Array<{
      mission: HistoricalMissionTrajectory;
      group: THREE.Group;
      curve: THREE.CatmullRomCurve3;
      probe: THREE.Object3D;
      progress: number;
    }> = [];
    const earthBodyEntry = allBodiesMap.get('earth');

    HISTORICAL_MISSIONS_DATA.forEach((mission, idx) => {
      const mGroup = new THREE.Group();
      const waypoints = mission.points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
      const curve = new THREE.CatmullRomCurve3(waypoints, Boolean(mission.closed));

      // Glowing trajectory tube
      const tubeRadius = mission.frameMode === 'earth-local' ? 0.08 : 0.24;
      const tubeGeom = new THREE.TubeGeometry(curve, 96, tubeRadius, 8, Boolean(mission.closed));
      const tubeMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(mission.color),
        transparent: true,
        opacity: 0.78,
      });
      const tubeMesh = new THREE.Mesh(tubeGeom, tubeMat);
      mGroup.add(tubeMesh);

      // Animated spacecraft probe beacon
      const probeGroup = new THREE.Group();
      const probeCoreGeom = new THREE.OctahedronGeometry(
        mission.frameMode === 'earth-local' ? 0.28 : 0.72,
        0
      );
      const probeCoreMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(mission.color),
      });
      const probeCore = new THREE.Mesh(probeCoreGeom, probeCoreMat);
      probeCore.userData = { id: `mission:${mission.id}`, name: mission.name, type: 'mission' };
      probeGroup.add(probeCore);

      const haloGeom = new THREE.RingGeometry(
        mission.frameMode === 'earth-local' ? 0.42 : 1.05,
        mission.frameMode === 'earth-local' ? 0.56 : 1.38,
        24
      );
      haloGeom.rotateX(Math.PI / 2);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
      });
      probeGroup.add(new THREE.Mesh(haloGeom, haloMat));

      const startPos = curve.getPointAt(0);
      probeGroup.position.copy(startPos);
      mGroup.add(probeGroup);

      if (mission.frameMode === 'earth-local' && earthBodyEntry) {
        earthBodyEntry.group.add(mGroup);
      } else {
        scene.add(mGroup);
      }

      missionEntries.push({
        mission,
        group: mGroup,
        curve,
        probe: probeGroup,
        progress: (idx * 0.17) % 1,
      });
    });
    missionTrajectoriesRef.current = missionEntries;

    // 8C. 3D TIME TRAVELER EPHEMERIS ALIGNMENT SIGHTLINES (Zero-GC pre-allocated buffers)
    const alignmentLinesMap = new Map<string, { line: THREE.Line; positions: Float32Array }>();
    PLANETS_DATA.forEach((planet) => {
      const positions = new Float32Array(6); // Sun (0,0,0) -> Planet (x,0,z)
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: new THREE.Color(planet.colors.glow),
        transparent: true,
        opacity: 0.48,
      });
      const line = new THREE.Line(geom, mat);
      line.frustumCulled = false;
      line.visible = false;
      scene.add(line);
      alignmentLinesMap.set(planet.id, { line, positions });
    });
    alignmentLinesRef.current = alignmentLinesMap;

    // Sun–Earth–Moon Syzygy beam for Solar / Lunar Eclipses
    const syzPositions = new Float32Array(6);
    const syzGeom = new THREE.BufferGeometry();
    syzGeom.setAttribute('position', new THREE.BufferAttribute(syzPositions, 3));
    const syzMat = new THREE.LineBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.85,
    });
    const syzLine = new THREE.Line(syzGeom, syzMat);
    syzLine.frustumCulled = false;
    syzLine.visible = false;
    scene.add(syzLine);
    syzygyBeamRef.current = { line: syzLine, positions: syzPositions };

    // 8D. PERIODIC COMETS & NEAR-EARTH ASTEROIDS (3D KEPLERIAN ORBITS, COMA/TAIL & FLYBY VECTORS)
    const cometsGroup = new THREE.Group();
    scene.add(cometsGroup);
    cometsGroupRef.current = cometsGroup;

    const sbRigs: Array<{
      profile: SmallBodyTrajectoryProfile;
      bodyGroup: THREE.Group;
      orbitLine: THREE.Line;
      orbitMat: THREE.LineBasicMaterial;
      comaMesh?: THREE.Mesh;
      tailRig?: THREE.Group;
      reticleMesh?: THREE.Mesh;
      approachLine: THREE.Line;
      approachPositions: Float32Array;
    }> = [];

    SMALL_BODIES_CATALOG.forEach((sb, sbIdx) => {
      const orbitPts = sampleSmallBodyOrbitPoints(sb, 220);
      const orbitGeom = new THREE.BufferGeometry().setFromPoints(orbitPts);
      const orbitMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(sb.color),
        transparent: true,
        opacity: sb.kind === 'comet' ? 0.56 : 0.42,
      });
      const orbitLine = new THREE.Line(orbitGeom, orbitMat);
      orbitLine.frustumCulled = false;
      cometsGroup.add(orbitLine);

      const bodyGroup = new THREE.Group();
      bodyGroup.userData = { id: sb.id, name: sb.name, type: sb.kind };

      let comaMesh: THREE.Mesh | undefined;
      let tailRig: THREE.Group | undefined;
      let reticleMesh: THREE.Mesh | undefined;

      if (sb.kind === 'comet') {
        const nucGeom = new THREE.IcosahedronGeometry(0.45, 1);
        nucGeom.scale(1.25, 0.9, 1.0);
        const nucMat = new THREE.MeshStandardMaterial({
          color: 0xdbeafe,
          roughness: 0.85,
          metalness: 0.08,
          emissive: new THREE.Color(sb.color),
          emissiveIntensity: 0.35,
        });
        const nucMesh = new THREE.Mesh(nucGeom, nucMat);
        nucMesh.userData = { id: sb.id, name: sb.name, type: 'comet' };
        bodyGroup.add(nucMesh);

        const comaGeom = new THREE.SphereGeometry(1.15, 20, 20);
        const comaMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(sb.comaColor),
          transparent: true,
          opacity: 0.42,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        comaMesh = new THREE.Mesh(comaGeom, comaMat);
        comaMesh.userData = { id: sb.id, name: sb.name, type: 'comet' };
        bodyGroup.add(comaMesh);

        // Anti-solar ion & dust tail oriented dynamically away from the Sun
        tailRig = new THREE.Group();
        const ionGeom = new THREE.ConeGeometry(0.65, 12.0, 16, 1, true);
        ionGeom.rotateX(Math.PI);
        ionGeom.translate(0, 6.0, 0);
        const ionMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(sb.tailColor),
          transparent: true,
          opacity: 0.48,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        tailRig.add(new THREE.Mesh(ionGeom, ionMat));

        const dustGeom = new THREE.ConeGeometry(1.05, 8.2, 16, 1, true);
        dustGeom.rotateX(Math.PI);
        dustGeom.translate(0, 4.1, 0);
        dustGeom.rotateZ(0.14);
        const dustMat = new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        tailRig.add(new THREE.Mesh(dustGeom, dustMat));
        bodyGroup.add(tailRig);
      } else {
        // Craggy rocky NEA geometry with seeded displacement
        const rockGeom = new THREE.DodecahedronGeometry(0.55, 1);
        const posAttr = rockGeom.attributes.position;
        for (let v = 0; v < posAttr.count; v++) {
          const vx = posAttr.getX(v);
          const vy = posAttr.getY(v);
          const vz = posAttr.getZ(v);
          const n = 0.8 + 0.35 * Math.sin(vx * 5.2 + sbIdx) * Math.cos(vy * 4.7 - sbIdx) * Math.sin(vz * 3.9 + 1.2);
          posAttr.setXYZ(v, vx * n * 1.2, vy * n * 0.85, vz * n);
        }
        rockGeom.computeVertexNormals();
        const rockMat = new THREE.MeshStandardMaterial({
          color: 0xa8a29e,
          roughness: 0.9,
          metalness: 0.12,
          emissive: new THREE.Color(sb.color),
          emissiveIntensity: 0.28,
        });
        const rockMesh = new THREE.Mesh(rockGeom, rockMat);
        rockMesh.userData = { id: sb.id, name: sb.name, type: 'asteroid' };
        bodyGroup.add(rockMesh);

        const retGeom = new THREE.TorusGeometry(0.95, 0.045, 8, 28);
        retGeom.rotateX(Math.PI / 2);
        const retMat = new THREE.MeshBasicMaterial({
          color: sb.phaHazard ? 0xfb7185 : new THREE.Color(sb.color),
          transparent: true,
          opacity: 0.72,
        });
        reticleMesh = new THREE.Mesh(retGeom, retMat);
        reticleMesh.userData = { id: sb.id, name: sb.name, type: 'asteroid' };
        bodyGroup.add(reticleMesh);
      }

      // Initial placement
      const initDateMs = isTimeTravelModeRef.current ? ephemerisDateMsRef.current : cometFreeMsRef.current;
      computeSmallBodyStateAtDate(sb, initDateMs, _sbScenePos, _sbEarthPos);
      bodyGroup.position.copy(_sbScenePos);
      if (tailRig) {
        _sbAntiSolarDir.copy(_sbScenePos).normalize();
        _sbQuat.setFromUnitVectors(_sbUpAxis, _sbAntiSolarDir);
        tailRig.quaternion.copy(_sbQuat);
      }

      cometsGroup.add(bodyGroup);
      allBodiesMap.set(sb.id, { group: bodyGroup, data: sb, type: sb.kind });

      // Earth Flyby Approach Vector line (pre-allocated 2-point Float32Array)
      const approachPositions = new Float32Array(6);
      const approachGeom = new THREE.BufferGeometry();
      approachGeom.setAttribute('position', new THREE.BufferAttribute(approachPositions, 3));
      const approachMat = new THREE.LineBasicMaterial({
        color: sb.phaHazard ? 0xfb7185 : 0x38bdf8,
        transparent: true,
        opacity: 0.85,
      });
      const approachLine = new THREE.Line(approachGeom, approachMat);
      approachLine.frustumCulled = false;
      approachLine.visible = false;
      cometsGroup.add(approachLine);

      sbRigs.push({
        profile: sb,
        bodyGroup,
        orbitLine,
        orbitMat,
        comaMesh,
        tailRig,
        reticleMesh,
        approachLine,
        approachPositions,
      });
    });
    smallBodyRigsRef.current = sbRigs;

    // 9. CONTROLS: Mouse & Arrow Keys Navigation
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let downMouseX = 0;
    let downMouseY = 0;
    let spherical = {
      radius: initialTimeTravelMode ? DEFAULT_TIME_EVENT.recommendedRadius : 280,
      theta: Math.PI / 4,
      phi: Math.PI / 3,
    };
    sphericalRef.current = spherical;
    const cameraTarget = new THREE.Vector3(0, 0, 0);

    const onMouseDown = (e: MouseEvent) => {
      if (e.target !== renderer.domElement) return;
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
      downMouseX = e.clientX;
      downMouseY = e.clientY;
      renderer.domElement.style.cursor = 'grabbing';
      setHoverTooltip(null);
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (!isDragging) {
        _raycaster.setFromCamera(_mouse, camera);
        const intersectable: THREE.Object3D[] = [];
        
        allBodiesMap.forEach(item => {
          item.group.traverse(child => {
            if (child instanceof THREE.Mesh && child.userData.id) {
              intersectable.push(child);
            }
          });
        });
        if (sunMeshRef.current) intersectable.push(sunMeshRef.current);

        const hits = _raycaster.intersectObjects(intersectable, false);
        if (hits.length > 0) {
          renderer.domElement.style.cursor = 'pointer';
          const hitMesh = hits[0].object;
          const u = hitMesh.userData;
          const bodyId = u.id;
          
          if (bodyId) {
            const tData = getTooltipDataForBody(bodyId, languageRef.current);
            if (tData) {
              setHoverTooltip({
                data: tData,
                x: e.clientX,
                y: e.clientY
              });
            }
          }
        } else {
          renderer.domElement.style.cursor = 'grab';
          setHoverTooltip(null);
        }
        return;
      }

      setHoverTooltip(null);
      const dx = e.clientX - prevMouseX;
      const dy = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      spherical.theta -= dx * 0.0055;
      spherical.phi = Math.max(0.08, Math.min(Math.PI / 2.05, spherical.phi - dy * 0.0055));
    };

    const onMouseUp = () => {
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      // Zoom in down to 4 for close planetary inspection; zoom out up to 1450 for Milky Way view
      spherical.radius = Math.max(4, Math.min(1450, spherical.radius + e.deltaY * 0.45));
      setIsGalaxyView(spherical.radius >= 650);
    };

    const onClick = (e: MouseEvent) => {
      if (Math.hypot(e.clientX - downMouseX, e.clientY - downMouseY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      _raycaster.setFromCamera(_mouse, camera);
      const intersectable: THREE.Object3D[] = [];
      allBodiesMap.forEach(item => {
        item.group.traverse(child => {
          if (child instanceof THREE.Mesh && child.userData.id) {
            intersectable.push(child);
          }
        });
      });
      if (sunMeshRef.current) intersectable.push(sunMeshRef.current);

      const hits = _raycaster.intersectObjects(intersectable, false);
      if (hits.length > 0) {
        const bodyId = hits[0].object.userData.id;
        if (bodyId) {
          setHoverTooltip(null);
          // Freeze simulation, smoothly zoom camera into the celestial body, and display glassmorphism scientific overlay
          focusOnBody(bodyId, { freezeSimulation: true, zoomClose: true });
          spherical.phi = Math.min(Math.max(spherical.phi, 0.55), 1.25);
        }
      } else {
        setSelectedBodyInfo(null);
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onMouseDown);
    dom.addEventListener('mousemove', onMouseMove);
    dom.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('click', onClick);

    // Directional Navigation Handler with proper orientation & inverted directions as requested
    const navigate = (direction: 'up' | 'down' | 'left' | 'right') => {
      const panSpeed = 10;
      setFocusedBody('free');
      focusedBodyRef.current = 'free';

      const theta = spherical.theta;
      const forwardX = -Math.sin(theta);
      const forwardZ = -Math.cos(theta);
      const rightX = Math.cos(theta);
      const rightZ = -Math.sin(theta);

      // Le schéma : inversion des flèches demandée (Haut/Bas inversées, Droite/Gauche inversées)
      if (direction === 'up') {
        cameraTarget.x -= forwardX * panSpeed;
        cameraTarget.z -= forwardZ * panSpeed;
      } else if (direction === 'down') {
        cameraTarget.x += forwardX * panSpeed;
        cameraTarget.z += forwardZ * panSpeed;
      } else if (direction === 'left') {
        cameraTarget.x += rightX * panSpeed;
        cameraTarget.z += rightZ * panSpeed;
      } else if (direction === 'right') {
        cameraTarget.x -= rightX * panSpeed;
        cameraTarget.z -= rightZ * panSpeed;
      }
    };
    navigateRef.current = navigate;

    const resetCamera = () => {
      setFocusedBody('sun');
      focusedBodyRef.current = 'sun';
      spherical.radius = 280;
      spherical.theta = Math.PI / 4;
      spherical.phi = Math.PI / 3;
      cameraTarget.set(0, 0, 0);
      setSelectedBodyInfo(null);
    };
    resetCameraRef.current = resetCamera;

    // Keyboard controls
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        navigate('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        navigate('down');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigate('left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigate('right');
      } else if (e.key.toLowerCase() === 'r') {
        resetCamera();
      } else if (e.key.toLowerCase() === 'o') {
        setShowOrbits(prev => !prev);
      } else if (e.key.toLowerCase() === 'm') {
        setShowMoons(prev => !prev);
      } else if (e.key.toLowerCase() === 'n') {
        setShowDwarfPlanets(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    // 10. ANIMATION LOOP
    let animationFrameId = 0;
    let lastTime = performance.now();
    let lastEphemerisUiSync = 0;

    const animate = (time: number) => {
      const rawDt = Number.isFinite(time) ? (time - lastTime) / 1000 : 0;
      const dt = Math.min(Math.max(rawDt, 0), 0.1);
      lastTime = Number.isFinite(time) ? time : performance.now();

      const timeTravelActive = isTimeTravelModeRef.current;
      const speedFactor = isPlayingRef.current ? simSpeedRef.current : 0;

      // Advance ephemeris clock smoothly when Time Traveler is playing
      let activeSnapshot: EphemerisSnapshot | null = null;
      if (timeTravelActive) {
        if (isPlayingRef.current) {
          ephemerisDateMsRef.current += timeRateDaysPerSecRef.current * 86400000 * dt;
          if (time - lastEphemerisUiSync > 110) {
            lastEphemerisUiSync = time;
            setEphemerisDateMs(Math.round(ephemerisDateMsRef.current));
          }
        }
        activeSnapshot = computeSolarSystemEphemeris(ephemerisDateMsRef.current);
      }

      const isMaxZoomed = spherical.radius >= 650;
      if (galaxyGroupRef.current) {
        galaxyGroupRef.current.visible = isMaxZoomed;
        if (isMaxZoomed) {
          galaxyGroupRef.current.rotation.y += 0.0003;
          const alpha = Math.min(0.95, (spherical.radius - 650) / 250);
          galaxyGroupRef.current.children.forEach(child => {
            if (child instanceof THREE.Points && child.material instanceof THREE.PointsMaterial) {
              child.material.opacity = alpha;
            } else if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshBasicMaterial) {
              child.material.opacity = alpha * 0.4;
            }
          });
        }
      }

      starTimeUniform.value = Number.isFinite(time) ? time * 0.001 : 0;

      // Rotate Sun & Pulsate
      const spinMultiplier = planetRotationSpeedRef.current;
      if (sunMeshRef.current) {
        sunMeshRef.current.rotation.y += 0.003 * (isPlayingRef.current ? spinMultiplier : 0);
      }
      if (sunGlowRef.current) {
        const pulse = 1 + Math.sin(time * 0.002) * 0.04;
        sunGlowRef.current.scale.set(pulse, pulse, pulse);
      }

      // Rotate Earth Clouds & Sync Live Atmosphere Opacity Regulation
      const atmoMultiplier = atmosphereOpacityRef.current;
      if (earthCloudsRef.current) {
        if (isPlayingRef.current) {
          earthCloudsRef.current.rotation.y += 0.0015 * spinMultiplier;
        }
        earthCloudsRef.current.visible = atmoMultiplier > 0.01;
        const cMat = earthCloudsRef.current.material as THREE.MeshStandardMaterial;
        cMat.opacity = Math.min(0.85, 0.36 * atmoMultiplier);
      }
      if (atmosphereMeshesRef.current.length > 0) {
        for (let i = 0; i < atmosphereMeshesRef.current.length; i++) {
          const entry = atmosphereMeshesRef.current[i];
          entry.mesh.visible = atmoMultiplier > 0.01;
          entry.material.uniforms.uOpacity.value = entry.baseOpacity * atmoMultiplier;
        }
      }

      // Move Planets (Keplerian Ephemeris in Time Traveler mode, continuous orbit otherwise)
      const angleDamp = 1 - Math.exp(-8 * dt);
      PLANETS_DATA.forEach(planet => {
        const item = allBodiesMap.get(planet.id);
        if (!item) return;
        const group = item.group as THREE.Group;
        const data = group.userData;
        if (data.orbitRadius3D) {
          if (timeTravelActive && activeSnapshot?.bodies[planet.id]) {
            const targetAngle = ephemerisLongitudeToSceneAngle(
              activeSnapshot.bodies[planet.id].longitudeDeg
            );
            data.currentAngle += shortestAngleDelta(data.currentAngle, targetAngle) * angleDamp;
          } else {
            data.currentAngle += (data.orbitSpeed || 0.01) * speedFactor * 0.6;
          }
          const px = Math.cos(data.currentAngle) * data.orbitRadius3D;
          const pz = Math.sin(data.currentAngle) * data.orbitRadius3D;
          group.position.set(px, 0, pz);
          const spinDelta = isPlayingRef.current ? (data.rotationSpeed || 0.01) * spinMultiplier : 0;
          group.children.forEach(child => {
            if (child instanceof THREE.Mesh && child.userData.type === 'planet') {
              child.rotation.y += spinDelta;
            } else if (child instanceof THREE.Group && child.userData.isEarthTiltRig) {
              child.children.forEach(sub => {
                if (sub instanceof THREE.Mesh && (sub.userData.type === 'planet' || sub.userData.isEarthNightLights)) {
                  sub.rotation.y += spinDelta;
                }
              });
            }
          });

          const sightEntry = alignmentLinesRef.current.get(planet.id);
          if (sightEntry) {
            const shouldShowRay =
              timeTravelActive && activeHighlightSetRef.current.has(planet.id);
            sightEntry.line.visible = shouldShowRay;
            if (shouldShowRay) {
              sightEntry.positions[0] = 0;
              sightEntry.positions[1] = 0;
              sightEntry.positions[2] = 0;
              sightEntry.positions[3] = px;
              sightEntry.positions[4] = 0;
              sightEntry.positions[5] = pz;
              sightEntry.line.geometry.attributes.position.needsUpdate = true;
            }
          }
        }
      });

      // Move Dwarf Planets
      DWARF_PLANETS.forEach(dp => {
        const item = allBodiesMap.get(dp.id);
        if (!item) return;
        const group = item.group as THREE.Group;
        const data = group.userData;
        if (data.orbitRadius3D) {
          if (timeTravelActive && activeSnapshot?.bodies[dp.id]) {
            const targetAngle = ephemerisLongitudeToSceneAngle(
              activeSnapshot.bodies[dp.id].longitudeDeg
            );
            data.currentAngle += shortestAngleDelta(data.currentAngle, targetAngle) * angleDamp;
          } else {
            data.currentAngle += (data.orbitSpeed || 0.002) * speedFactor * 0.6;
          }
          const inclRad = ((data.inclinationDeg || 0) * Math.PI) / 180;
          const yOffset = Math.sin(data.currentAngle) * data.orbitRadius3D * Math.sin(inclRad) * 0.4;
          group.position.set(
            Math.cos(data.currentAngle) * data.orbitRadius3D,
            yOffset,
            Math.sin(data.currentAngle) * data.orbitRadius3D
          );
        }
        group.visible = showDwarfPlanetsRef.current;
      });

      // Move Moons around parent planets (Earth's Moon tracks true geocentric phase in Time Traveler)
      MOONS_CATALOG.forEach(moon => {
        const item = allBodiesMap.get(moon.id);
        if (!item) return;
        const group = item.group as THREE.Group;
        const mData = group.userData;
        if (mData.orbitRadiusRelative) {
          const r = mData.orbitRadiusRelative;
          let yOff = Math.sin(mData.currentAngle * 0.5) * (r * 0.15);
          if (timeTravelActive && moon.id === 'moon' && activeSnapshot) {
            const targetMoonAngle = ephemerisLongitudeToSceneAngle(
              activeSnapshot.lunarLongitudeDeg
            );
            mData.currentAngle += shortestAngleDelta(mData.currentAngle, targetMoonAngle) * angleDamp;
            yOff = 0; // Keep Moon on ecliptic plane during historical eclipse/syzygy inspection
          } else {
            mData.currentAngle += (mData.speed || 0.04) * speedFactor * 0.8;
          }
          group.position.set(
            Math.cos(mData.currentAngle) * r,
            yOff,
            Math.sin(mData.currentAngle) * r
          );
        }
        group.visible = showMoonsRef.current;
      });

      // Keep Sun-Earth Lagrange Points (L1-L5) locked to Earth's live orbital angle
      const earthForLagrange = allBodiesMap.get('earth');
      if (earthForLagrange) {
        const theta = earthForLagrange.group.userData.currentAngle ?? 0;
        const earthR = earthForLagrange.group.userData.orbitRadius3D ?? 50;
        LAGRANGE_POINTS_DATA.forEach((lp) => {
          const item = allBodiesMap.get(lp.id);
          if (!item) return;
          let r = earthR;
          let a = theta;
          if (lp.code === 'L1') r = earthR - 8.5;
          else if (lp.code === 'L2') r = earthR + 8.5;
          else if (lp.code === 'L3') a = theta + Math.PI;
          else if (lp.code === 'L4') a = theta - Math.PI / 3;
          else if (lp.code === 'L5') a = theta + Math.PI / 3;
          item.group.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
          const firstChild = item.group.children[0];
          if (firstChild) {
            firstChild.rotation.y += dt * 1.25;
          }
        });
      }

      // Sun-Earth-Moon Syzygy sightline during Eclipse / Alignment windows
      if (syzygyBeamRef.current) {
        const earthEntry = allBodiesMap.get('earth');
        const moonEntry = allBodiesMap.get('moon');
        const showSyzygy =
          Boolean(timeTravelActive && activeSnapshot && activeSnapshot.syzygyOffsetDeg <= 8);
        syzygyBeamRef.current.line.visible = showSyzygy;
        if (showSyzygy && earthEntry && moonEntry) {
          moonEntry.group.getWorldPosition(_tempWorldPos);
          syzygyBeamRef.current.positions[0] = 0;
          syzygyBeamRef.current.positions[1] = 0;
          syzygyBeamRef.current.positions[2] = 0;
          syzygyBeamRef.current.positions[3] = earthEntry.group.position.x * 1.15;
          syzygyBeamRef.current.positions[4] = 0;
          syzygyBeamRef.current.positions[5] = earthEntry.group.position.z * 1.15;
          syzygyBeamRef.current.line.geometry.attributes.position.needsUpdate = true;
        }
      }

      // Orbits Visibility
      if (orbitLinesRef.current) {
        orbitLinesRef.current.visible = showOrbitsRef.current;
      }
      if (dwarfOrbitsRef.current) {
        dwarfOrbitsRef.current.visible = showOrbitsRef.current && showDwarfPlanetsRef.current;
      }

      // Advance & render 3D Comets, Near-Earth Asteroids, Anti-Solar Tails & Earth Flyby Vectors
      if (!timeTravelActive && isPlayingRef.current) {
        cometFreeMsRef.current += 45 * 86400000 * dt * speedFactor;
        if (time - lastEphemerisUiSync > 240) {
          lastEphemerisUiSync = time;
          setCometSimDateMs(Math.round(cometFreeMsRef.current));
        }
      }
      const activeCometEpochMs = timeTravelActive ? ephemerisDateMsRef.current : cometFreeMsRef.current;
      const cometsVisible = showCometsRef.current;
      const vectorsEnabled = showFlybyVectorsRef.current;
      if (cometsGroupRef.current) {
        cometsGroupRef.current.visible = cometsVisible;
      }
      if (cometsVisible && smallBodyRigsRef.current.length > 0) {
        const earthEntryForSb = allBodiesMap.get('earth');
        if (earthEntryForSb) {
          _sbEarthLivePos.copy(earthEntryForSb.group.position);
        } else {
          _sbEarthLivePos.set(50, 0, 0);
        }

        const focusedIdNow = focusedBodyRef.current;
        for (let i = 0; i < smallBodyRigsRef.current.length; i++) {
          const rig = smallBodyRigsRef.current[i];
          const sbState = computeSmallBodyStateAtDate(rig.profile, activeCometEpochMs, _sbScenePos, _sbEarthPos);

          // In synchronized Time-Traveler/Flyby mode, keep ultra-close passes (like Apophis 0.1 LD) visibly outside Earth's exaggerated 2.0u sphere
          if (timeTravelActive && earthEntryForSb) {
            const d3d = _sbScenePos.distanceTo(_sbEarthLivePos);
            if (d3d < 2.5) {
              _sbOffsetVec.subVectors(_sbScenePos, _sbEarthLivePos);
              if (_sbOffsetVec.lengthSq() < 1e-6) _sbOffsetVec.set(0.35, 0.25, 1);
              _sbOffsetVec.normalize().multiplyScalar(2.55);
              _sbScenePos.copy(_sbEarthLivePos).add(_sbOffsetVec);
            }
          }

          rig.bodyGroup.position.copy(_sbScenePos);
          rig.orbitLine.visible = showOrbitsRef.current || focusedIdNow === rig.profile.id;
          rig.orbitMat.opacity =
            focusedIdNow === rig.profile.id
              ? 0.92
              : rig.profile.kind === 'comet'
                ? 0.56
                : 0.42;

          if (rig.tailRig && rig.comaMesh) {
            _sbAntiSolarDir.copy(_sbScenePos).normalize();
            _sbQuat.setFromUnitVectors(_sbUpAxis, _sbAntiSolarDir);
            rig.tailRig.quaternion.copy(_sbQuat);
            const activityScale = Math.max(0.24, Math.min(1.85, 1.45 / Math.pow(Math.max(0.25, sbState.sunDistAu), 1.15)));
            const coneWidth = Math.min(1.35, 0.65 + activityScale * 0.35);
            rig.tailRig.scale.set(coneWidth, activityScale, coneWidth);
            rig.comaMesh.scale.setScalar(Math.max(0.45, coneWidth));
          } else if (rig.reticleMesh) {
            rig.reticleMesh.rotation.z += dt * 1.3;
          }

          const shouldShowApproach =
            vectorsEnabled && (focusedIdNow === rig.profile.id || sbState.earthDistAu < 0.28);
          rig.approachLine.visible = shouldShowApproach;
          if (shouldShowApproach) {
            rig.approachPositions[0] = _sbEarthLivePos.x;
            rig.approachPositions[1] = _sbEarthLivePos.y;
            rig.approachPositions[2] = _sbEarthLivePos.z;
            rig.approachPositions[3] = _sbScenePos.x;
            rig.approachPositions[4] = _sbScenePos.y;
            rig.approachPositions[5] = _sbScenePos.z;
            rig.approachLine.geometry.attributes.position.needsUpdate = true;
          }
        }
      }

      // Animate 3D Historical Mission Trajectories & Spacecraft Probes
      const missionsVisible = showMissionsRef.current;
      for (let i = 0; i < missionTrajectoriesRef.current.length; i++) {
        const entry = missionTrajectoriesRef.current[i];
        entry.group.visible = missionsVisible;
        if (missionsVisible) {
          if (isPlayingRef.current) {
            const safeProbeSpeed = Number.isFinite(entry.mission.probeSpeed)
              ? Math.max(0, entry.mission.probeSpeed)
              : 0.1;
            const safeSimFactor = Number.isFinite(simSpeedRef.current)
              ? Math.max(0.25, simSpeedRef.current * 0.6)
              : 0.6;
            const baseProgress = Number.isFinite(entry.progress) ? entry.progress : 0;
            entry.progress = (((baseProgress + safeProbeSpeed * dt * safeSimFactor) % 1) + 1) % 1;
          }
          const safeU = Number.isFinite(entry.progress)
            ? Math.min(0.999999, Math.max(0, entry.progress))
            : 0;
          entry.curve.getPointAt(safeU, _missionCurvePos);
          entry.probe.position.copy(_missionCurvePos);
          entry.probe.rotation.y += dt * 1.4;
        }
      }

      // Camera Tracking on Focused Body (including smooth return to Sun origin)
      const focusedId = focusedBodyRef.current;
      if (focusedId === 'sun') {
        cameraTarget.lerp(_sunOrigin, 1 - Math.exp(-6 * dt));
      } else if (focusedId !== 'free') {
        const targetEntry = allBodiesMap.get(focusedId);
        if (targetEntry) {
          targetEntry.group.getWorldPosition(_tempWorldPos);
          cameraTarget.lerp(_tempWorldPos, 1 - Math.exp(-6 * dt));
        }
      }

      const cx = cameraTarget.x + spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
      const cy = cameraTarget.y + spherical.radius * Math.cos(spherical.phi);
      const cz = cameraTarget.z + spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);

      _targetCamPos.set(cx, cy, cz);
      camera.position.lerp(_targetCamPos, 1 - Math.exp(-6 * dt));
      camera.lookAt(cameraTarget);

      // Update spatial planetary audio drone synthesizer (~5 Hz throttled UI sync)
      if (isSpatialDroneActiveRef.current && droneSynthRef.current) {
        let nearestId = 'sun';
        let minDist = Math.hypot(camera.position.x, camera.position.y, camera.position.z);
        _droneNearestPos.set(0, 0, 0);

        for (let i = 0; i < PLANETS_DATA.length; i++) {
          const p = PLANETS_DATA[i];
          const entry = allBodiesMap.get(p.id);
          if (!entry) continue;
          entry.group.getWorldPosition(_tempWorldPos);
          const d = Math.hypot(
            camera.position.x - _tempWorldPos.x,
            camera.position.y - _tempWorldPos.y,
            camera.position.z - _tempWorldPos.z
          );
          if (d < minDist) {
            minDist = d;
            nearestId = p.id;
            _droneNearestPos.copy(_tempWorldPos);
          }
        }

        if (PLANETS_DATA.some((p) => p.id === focusedId)) {
          const fEntry = allBodiesMap.get(focusedId);
          if (fEntry) {
            fEntry.group.getWorldPosition(_tempWorldPos);
            const fd = Math.hypot(
              camera.position.x - _tempWorldPos.x,
              camera.position.y - _tempWorldPos.y,
              camera.position.z - _tempWorldPos.z
            );
            if (fd < 85) {
              nearestId = focusedId;
              minDist = fd;
              _droneNearestPos.copy(_tempWorldPos);
            }
          }
        }

        const proximity =
          nearestId === 'sun'
            ? Math.max(0, Math.min(1, 1 - (minDist - 22) / 170))
            : Math.max(0, Math.min(1, 1 - (minDist - 6) / 68));

        const dx = _droneNearestPos.x - camera.position.x;
        const dz = _droneNearestPos.z - camera.position.z;
        const len = Math.max(0.001, Math.hypot(dx, dz));
        const rightX = Math.cos(spherical.theta);
        const rightZ = -Math.sin(spherical.theta);

        droneSynthRef.current.updateSpatialLocation({
          x: camera.position.x,
          y: camera.position.y,
          z: camera.position.z,
          nearestBodyId: nearestId,
          distance3D: minDist,
          proximity,
          panX: (dx * rightX + dz * rightZ) / len,
        });

        if (time - lastEphemerisUiSync > 220) {
          lastEphemerisUiSync = time;
          setDroneStatus(droneSynthRef.current.getStatus());
        }
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('mousedown', onMouseDown);
      dom.removeEventListener('mousemove', onMouseMove);
      dom.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('click', onClick);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line || obj instanceof THREE.LineLoop || obj instanceof THREE.InstancedMesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (!m) return;
            const stdMat = m as THREE.MeshPhysicalMaterial;
            stdMat.map?.dispose();
            stdMat.bumpMap?.dispose();
            stdMat.roughnessMap?.dispose();
            stdMat.emissiveMap?.dispose();
            if (m instanceof THREE.ShaderMaterial && m.uniforms?.tNight?.value instanceof THREE.Texture) {
              m.uniforms.tNight.value.dispose();
            }
            m.dispose();
          });
        }
      });
      atmosphereMeshesRef.current = [];
      missionTrajectoriesRef.current = [];
      smallBodyRigsRef.current = [];
      cometsGroupRef.current = null;
      alignmentLinesRef.current.clear();
      syzygyBeamRef.current = null;
      renderer.dispose();
      rendererRef.current = null;
      sceneRef.current = null;
      container.innerHTML = '';
    };
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#010206] select-none">
      
      {/* Three.js Canvas Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      {webglError && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center p-6 text-center bg-slate-950/95 text-slate-100">
          <p className="text-base font-orbitron font-bold text-amber-300 mb-2">
            {language === 'en' ? '3D Solar System Rendering Unavailable' : 'Rendu 3D du Système Solaire indisponible'}
          </p>
          <p className="text-xs text-slate-400 max-w-md mb-4">
            {webglError}
          </p>
          <button
            type="button"
            onClick={onBackToMenu}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron text-xs font-bold uppercase cursor-pointer"
          >
            {t('backToMenu')}
          </button>
        </div>
      )}

      {/* UI Overlays & Controls (Hidden in Astrophotography Mode for clean celestial capture) */}
      {!astrophotographyMode && (
        <>
          {/* UNIFIED NON-OVERLAPPING TOP TOOLBAR */}
          <div className="absolute top-3 inset-x-3 sm:top-4 sm:inset-x-5 z-30 flex items-start justify-between gap-2 pointer-events-none">
            {/* LEFT GROUP: Menu & Time Traveler */}
            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  onBackToMenu();
                }}
                className="h-9 flex items-center gap-1.5 px-3 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400 text-slate-200 hover:text-white transition-colors cursor-pointer backdrop-blur-md shadow-lg shrink-0 whitespace-nowrap group"
              >
                <ArrowLeft className="w-4 h-4 text-cyan-400 group-hover:-translate-x-0.5 transition-transform shrink-0" />
                <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">
                  {t('backToMenu')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleTimeTravelMode(!isTimeTravelMode)}
                className={`h-9 flex items-center gap-1.5 px-2.5 sm:px-3 rounded-xl border text-xs font-orbitron font-semibold transition-colors cursor-pointer backdrop-blur-md shadow-lg shrink-0 whitespace-nowrap ${
                  isTimeTravelMode
                    ? 'bg-violet-600/90 border-violet-300 text-white'
                    : 'bg-slate-900/90 border-slate-700 hover:border-violet-400 text-slate-200 hover:text-white'
                }`}
                title={
                  language === 'en'
                    ? 'Switch between live orbit simulation and historical J2000 ephemeris'
                    : 'Basculer vers les éphémérides historiques J2000 (1900–2060)'
                }
              >
                <CalendarClock
                  className={`w-4 h-4 shrink-0 ${
                    isTimeTravelMode ? 'text-white' : 'text-violet-400'
                  }`}
                />
                <span className="hidden lg:inline">
                  {isTimeTravelMode
                    ? language === 'en'
                      ? 'Free Orbit'
                      : 'Orbite libre'
                    : language === 'en'
                      ? 'Time Traveler'
                      : 'Voyageur Temporel'}
                </span>
              </button>

              {isTimeTravelMode && (
                <div className="hidden xl:flex items-center gap-2 h-9 px-3 rounded-xl bg-slate-950/90 border border-violet-500/40 text-[11px] font-mono tabular-nums text-slate-200 backdrop-blur-md shadow-lg shrink-0 whitespace-nowrap">
                  <span className="text-violet-300 font-semibold">
                    {new Date(ephemerisDateMs).toLocaleDateString(
                      language === 'en' ? 'en-US' : 'fr-FR',
                      {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        timeZone: 'UTC',
                      }
                    )}
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="text-slate-400">
                    JJ {ephemerisSnapshot.julianDate.toFixed(1)}
                  </span>
                  <span className="text-slate-600">|</span>
                  <span
                    className={
                      ephemerisSnapshot.isMajorAlignment
                        ? 'text-emerald-300 font-semibold'
                        : 'text-cyan-300'
                    }
                  >
                    Arc {ephemerisSnapshot.planetaryArcSpreadDeg.toFixed(1)}°
                  </span>
                </div>
              )}
            </div>

            {/* RIGHT GROUP: Simulation Tools & Utilities (never collides with left group) */}
            <div className="pointer-events-auto flex items-center gap-1.5 min-w-0 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {/* Comet & NEA Flyby Tracker Toggle */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setIsFlybyTrackerOpen((prev) => {
                    const next = !prev;
                    if (next) {
                      setShowComets(true);
                      setSelectedMission(null);
                      setShowEphemerisEventCard(false);
                    }
                    return next;
                  });
                }}
                className={`h-9 flex items-center gap-1.5 px-2.5 sm:px-3 rounded-xl border text-xs font-orbitron font-semibold transition-colors cursor-pointer backdrop-blur-md shadow-lg shrink-0 whitespace-nowrap ${
                  isFlybyTrackerOpen
                    ? 'bg-sky-500 border-sky-200 text-slate-950'
                    : 'bg-slate-900/90 border-sky-500/45 hover:border-sky-400 text-sky-300 hover:text-white'
                }`}
                title={
                  language === 'en'
                    ? '3D Comet & Near-Earth Asteroid Flyby Tracker'
                    : 'Traqueur 3D de Comètes Périodiques & Géocroiseurs'
                }
              >
                <Radar className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline">
                  {language === 'en' ? 'Comets & NEAs' : 'Comètes & NEA'}
                </span>
              </button>

              {/* Spatial Audio Drone Synthesizer Toggle */}
              <button
                type="button"
                onClick={toggleSpatialDrone}
                className={`h-9 flex items-center gap-1.5 px-2.5 sm:px-3 rounded-xl border text-xs font-orbitron font-semibold transition-colors cursor-pointer backdrop-blur-md shadow-lg shrink-0 whitespace-nowrap ${
                  isSpatialDroneActive
                    ? 'bg-teal-400 border-teal-200 text-slate-950'
                    : 'bg-slate-900/90 border-teal-500/40 hover:border-teal-400 text-teal-300 hover:text-white'
                }`}
                title={
                  language === 'en'
                    ? 'Planetary Soundscape: Acoustic Modeling & Space Probe Radio Waves'
                    : 'Ambiance sonore planétaire : modélisations acoustiques & ondes radio des sondes'
                }
              >
                <AudioLines className="w-4 h-4 shrink-0" />
                <span className="hidden lg:inline">
                  {language === 'en' ? 'Soundscape' : 'Ambiance'}
                </span>
              </button>

              {/* Audio Space Tour Toggle */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setIsAudioTourOpen((prev) => !prev);
                }}
                className={`h-9 flex items-center gap-1.5 px-2.5 sm:px-3 rounded-xl border text-xs font-orbitron font-semibold transition-colors cursor-pointer backdrop-blur-md shadow-lg shrink-0 whitespace-nowrap ${
                  isAudioTourOpen
                    ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                    : 'bg-slate-900/90 border-cyan-500/45 hover:border-cyan-400 text-cyan-300 hover:text-white'
                }`}
                title={
                  language === 'en'
                    ? 'Narrated Audio Space Tour'
                    : 'Visite Audio Guidée du Système Solaire'
                }
              >
                <Headphones className="w-4 h-4 shrink-0" />
                <span className="hidden lg:inline">
                  {language === 'en' ? 'Audio Tour' : 'Visite Audio'}
                </span>
              </button>

              {/* Photo Capture & Download Button */}
              <button
                type="button"
                onClick={handleCaptureSchemaPhoto}
                className="h-9 flex items-center gap-1.5 px-2.5 sm:px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-orbitron font-bold transition-colors cursor-pointer shadow-lg shrink-0 whitespace-nowrap"
                title={
                  language === 'fr'
                    ? 'Prendre une photo du schéma 3D et la télécharger (Export PNG)'
                    : 'Take a photo of the 3D schema and download (PNG)'
                }
              >
                <Camera className="w-4 h-4 text-slate-950 shrink-0" />
                <span className="hidden sm:inline">
                  {language === 'fr' ? 'Photo' : 'Photo'}
                </span>
              </button>

              {/* Export Full 3D Solar System (.gltf) Button */}
              <button
                type="button"
                disabled={isExportingGltf}
                onClick={() => void handleExportSolarSystemGltf()}
                className={`h-9 flex items-center gap-1.5 px-2.5 sm:px-3 rounded-xl border text-xs font-orbitron font-bold transition-colors cursor-pointer backdrop-blur-md shadow-lg shrink-0 whitespace-nowrap disabled:opacity-60 ${
                  gltfExported
                    ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                    : 'bg-slate-900/90 border-cyan-500/50 hover:border-cyan-300 text-cyan-200 hover:text-white'
                }`}
                title={
                  language === 'en'
                    ? 'Export complete simplified 3D Solar System (.gltf) with embedded textures'
                    : 'Exporter le système solaire complet en 3D (.gltf) avec textures intégrées'
                }
              >
                {gltfExported ? (
                  <Check className="w-4 h-4 shrink-0" />
                ) : (
                  <Box className={`w-4 h-4 shrink-0 ${isExportingGltf ? 'animate-pulse' : ''}`} />
                )}
                <span className="hidden md:inline">
                  {gltfExported
                    ? language === 'en'
                      ? 'Exported!'
                      : 'Exporté !'
                    : isExportingGltf
                      ? language === 'en'
                        ? 'Exporting...'
                        : 'Export...'
                      : language === 'en'
                        ? 'Export 3D'
                        : 'Export 3D'}
                </span>
              </button>

              {/* Live Camera AR Planetary Orbits Mode Button */}
              {onOpenArOrbits && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playWarpSound();
                    onOpenArOrbits();
                  }}
                  className="h-9 flex items-center gap-1.5 px-2.5 sm:px-3 rounded-xl border border-emerald-400/55 bg-emerald-950/80 hover:bg-emerald-500 hover:text-slate-950 text-emerald-200 text-xs font-orbitron font-bold transition-colors cursor-pointer backdrop-blur-md shadow-lg shrink-0 whitespace-nowrap"
                  title={
                    language === 'en'
                      ? 'Overlay planetary orbits over your live camera (AR Mode)'
                      : 'Superposer les orbites des planètes sur votre caméra (Mode RA)'
                  }
                >
                  <OrbitIcon className="w-4 h-4 shrink-0" />
                  <span className="hidden md:inline">
                    {language === 'en' ? 'AR Orbits' : 'Mode RA'}
                  </span>
                </button>
              )}

              {/* Divider */}
              <span
                className="hidden sm:block w-px h-5 bg-slate-700/80 mx-0.5 shrink-0"
                aria-hidden="true"
              />

              {/* Global Settings button */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  openSettings();
                }}
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-900/90 border border-slate-700 hover:border-purple-400 text-slate-200 hover:text-white transition-colors cursor-pointer backdrop-blur-md shadow-lg shrink-0"
                title={t('settings')}
                aria-label={t('settings')}
              >
                <Sliders className="w-4 h-4 text-purple-400" />
              </button>

              {/* Fullscreen icon button */}
              <button
                type="button"
                onClick={toggleFullscreen}
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-900/90 border border-slate-700 hover:border-cyan-400 text-slate-200 hover:text-white transition-colors cursor-pointer backdrop-blur-md shadow-lg shrink-0"
                title={isFullscreen ? t('windowed') : t('fullscreen')}
                aria-label={isFullscreen ? t('windowed') : t('fullscreen')}
              >
                {isFullscreen ? (
                  <Minimize className="w-4 h-4 text-cyan-400" />
                ) : (
                  <Maximize className="w-4 h-4 text-cyan-400" />
                )}
              </button>

              {/* Sound toggle button */}
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  onToggleMute();
                }}
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-900/90 border border-slate-700 hover:border-purple-400 text-slate-200 hover:text-white transition-colors cursor-pointer backdrop-blur-md shadow-lg shrink-0"
                title={isMuted ? t('soundActive') : t('soundMuted')}
                aria-label={isMuted ? t('soundActive') : t('soundMuted')}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-purple-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-purple-300" />
                )}
              </button>

              {/* Collapse HUD controls button */}
              <button
                type="button"
                onClick={() => setIsHudCollapsed(!isHudCollapsed)}
                className="h-9 flex items-center gap-1.5 px-2.5 sm:px-3 rounded-xl bg-slate-900/90 border border-slate-700 hover:border-cyan-400 text-slate-200 hover:text-white text-xs font-orbitron font-semibold transition-colors cursor-pointer backdrop-blur-md shadow-lg shrink-0 whitespace-nowrap"
                title={isHudCollapsed ? 'Afficher les contrôles' : 'Masquer les contrôles'}
              >
                {isHudCollapsed ? (
                  <ChevronUp className="w-4 h-4 text-cyan-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-cyan-400 shrink-0" />
                )}
                <span className="hidden xl:inline">
                  {isHudCollapsed ? 'Commandes' : 'Masquer'}
                </span>
              </button>
            </div>
          </div>

          {/* Galaxy Notification Banner cleanly centered below top bar when zoomed out */}
          {isGalaxyView && (
            <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-purple-950/90 border border-purple-500/50 text-xs text-purple-200 font-orbitron backdrop-blur-md shadow-xl whitespace-nowrap">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>{t('galaxyViewBanner')}</span>
            </div>
          )}

      {/* PLANETARY RADIO WAVES & ORBITAL FREQUENCY GENERATOR PANEL */}
      {isSpatialDroneActive && droneStatus && !isFlybyTrackerOpen && (
        <PlanetaryRadioAudioPanel
          language={language}
          synthRef={droneSynthRef}
          status={droneStatus}
          volume={droneVolume}
          radioMix={droneRadioMix}
          orbitalMix={droneOrbitalMix}
          layerMode={droneLayerMode}
          onChangeVolume={(v) => {
            setDroneVolume(v);
            droneSynthRef.current?.setVolume(v);
          }}
          onChangeRadioMix={(v) => {
            setDroneRadioMix(v);
            droneSynthRef.current?.setRadioMix(v);
          }}
          onChangeOrbitalMix={(v) => {
            setDroneOrbitalMix(v);
            droneSynthRef.current?.setOrbitalMix(v);
          }}
          onChangeLayerMode={(mode) => {
            setDroneLayerMode(mode);
            droneSynthRef.current?.setLayerMode(mode);
            if (mode === 'mix') {
              setDroneRadioMix(0.8);
              setDroneOrbitalMix(0.8);
            } else if (mode === 'radio-only') {
              setDroneRadioMix(1.0);
              setDroneOrbitalMix(0.0);
            } else {
              setDroneRadioMix(0.0);
              setDroneOrbitalMix(1.0);
            }
            if (droneSynthRef.current) {
              setDroneStatus(droneSynthRef.current.getStatus());
            }
          }}
          onSelectBody={(bodyId) => {
            droneSynthRef.current?.setLockedBodyId(bodyId);
            if (droneSynthRef.current) {
              setDroneStatus(droneSynthRef.current.getStatus());
            }
          }}
          onFocusBody={(bodyId) => focusOnBody(bodyId, { zoomClose: true })}
          onSyncStatus={() => {
            if (droneSynthRef.current) {
              setDroneStatus(droneSynthRef.current.getStatus());
            }
          }}
          onClose={toggleSpatialDrone}
        />
      )}

      {/* AUDIO SPACE TOUR (Web Speech API Narrated Solar System Tour) */}
      <AudioSpaceTour
        isOpen={isAudioTourOpen}
        onClose={() => setIsAudioTourOpen(false)}
        onFocusPlanet={(bodyId) => {
          focusOnBodyRef.current(bodyId, {
            freezeSimulation: false,
            zoomClose: true,
          });
        }}
      />

      {/* INTERACTIVE HOVER TOOLTIP (FAITS RAPIDES AU SURVOL) */}
      {hoverTooltip && !selectedBodyInfo && (
        <div
          className="fixed z-50 pointer-events-none transition-all duration-100 ease-out select-none"
          style={{
            left: `${Math.min(window.innerWidth - 330, Math.max(16, hoverTooltip.x + 22))}px`,
            top: `${Math.min(window.innerHeight - 290, Math.max(16, hoverTooltip.y - 30))}px`,
            width: '310px',
          }}
        >
          <div className="relative rounded-2xl bg-[#070e1ee8] border-2 border-cyan-400/60 p-4 shadow-[0_12px_40px_rgba(0,0,0,0.85),0_0_25px_rgba(6,182,212,0.3)] backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
            {/* Header: Glowing Dot + Name + Badge */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-cyan-900/60 mb-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-3.5 h-3.5 rounded-full ring-2 ring-white/40 shadow-lg shrink-0"
                  style={{ backgroundColor: hoverTooltip.data.color }}
                />
                <h4 className="text-base font-black text-white font-orbitron tracking-wider uppercase truncate">
                  {hoverTooltip.data.frenchName}
                </h4>
              </div>
              <span className={`text-[9px] font-orbitron font-semibold uppercase px-2 py-0.5 rounded-full border bg-gradient-to-r shrink-0 ${hoverTooltip.data.categoryColor}`}>
                {hoverTooltip.data.categoryBadge}
              </span>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 gap-2 text-[11px] mb-2.5">
              <div className="bg-slate-900/80 rounded-xl p-2 border border-slate-800">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 flex items-center gap-1 font-orbitron">
                  <Maximize className="w-2.5 h-2.5 text-cyan-400" />
                  <span>{t('diameter')}</span>
                </div>
                <div className="font-semibold text-slate-100 mt-0.5 font-mono text-[10.5px] truncate">
                  {hoverTooltip.data.diameter}
                </div>
              </div>

              <div className="bg-slate-900/80 rounded-xl p-2 border border-slate-800">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 flex items-center gap-1 font-orbitron">
                  <Sun className="w-2.5 h-2.5 text-amber-400" />
                  <span>{t('distance')}</span>
                </div>
                <div className="font-semibold text-slate-100 mt-0.5 font-mono text-[10.5px] truncate">
                  {hoverTooltip.data.distance}
                </div>
              </div>

              <div className="bg-slate-900/80 rounded-xl p-2 border border-slate-800">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 flex items-center gap-1 font-orbitron">
                  <Clock className="w-2.5 h-2.5 text-emerald-400" />
                  <span>{t('revolution')}</span>
                </div>
                <div className="font-semibold text-slate-100 mt-0.5 font-mono text-[10.5px] truncate">
                  {hoverTooltip.data.period}
                </div>
              </div>

              <div className="bg-slate-900/80 rounded-xl p-2 border border-slate-800">
                <div className="text-[9px] uppercase tracking-wider text-slate-400 flex items-center gap-1 font-orbitron">
                  <Thermometer className="w-2.5 h-2.5 text-rose-400" />
                  <span>{t('temperature')}</span>
                </div>
                <div className="font-semibold text-slate-100 mt-0.5 font-mono text-[10.5px] truncate">
                  {hoverTooltip.data.temperature}
                </div>
              </div>
            </div>

            {/* Key Fact / Anecdote */}
            <div className="bg-cyan-950/50 border border-cyan-800/40 rounded-xl p-2.5 text-[10.5px] leading-relaxed text-cyan-100/90 mb-2.5">
              <span className="text-cyan-400 font-bold mr-1 font-orbitron text-[9px] uppercase tracking-wider">✦ {t('quickFactLabel')}</span>
              {hoverTooltip.data.quickFact}
            </div>

            {/* Click prompt Footer */}
            <div className="flex items-center justify-between text-[10px] text-cyan-300 font-orbitron font-semibold pt-1 border-t border-cyan-900/40">
              <span className="flex items-center gap-1 text-cyan-300">
                <Compass className="w-3 h-3 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
                <span>{t('clickToInspect')}</span>
              </span>
              {hoverTooltip.data.canExploreSurface && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 font-mono">
                  {t('surfaceWalk360')}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GLASSMORPHISM SCIENTIFIC TELEMETRY OVERLAY (ON PLANET CLICK / INSPECT) */}
      {selectedBodyInfo && (() => {
        const sbMatch = SMALL_BODIES_CATALOG.find((item) => item.id === selectedBodyInfo.id);
        const activeSimDateMs = isTimeTravelMode ? ephemerisDateMs : cometSimDateMs;
        const sbLiveState = sbMatch ? computeSmallBodyStateAtDate(sbMatch, activeSimDateMs) : null;
        const liveEph = computeSolarSystemEphemeris(realtimeTelemetryNowMs);
        const bodyEph = liveEph.bodies[selectedBodyInfo.id];
        const earthEph = liveEph.bodies['earth'];

        const radiusAu = sbLiveState?.sunDistAu ?? bodyEph?.radiusAu ?? selectedBodyInfo.semiMajorAxisAu ?? 1;
        const lonDeg = sbLiveState?.eclipticLonDeg ?? bodyEph?.longitudeDeg;

        // Geocentric distance & light travel time from real-time J2000 positions
        let earthDistanceMkm = selectedBodyInfo.id === 'earth' ? 0 : null as number | null;
        let lightTimeLabel = '—';
        if (sbLiveState) {
          earthDistanceMkm = Math.round((sbLiveState.earthDistKm / 1e5)) / 10;
          const sec = sbLiveState.earthDistAu * LIGHT_SECONDS_PER_AU;
          lightTimeLabel =
            sbLiveState.earthDistLd < 25
              ? `${sbLiveState.earthDistLd.toFixed(2)} LD · ${sec.toFixed(1)} s-lumière`
              : sec >= 120
                ? `${(sec / 60).toFixed(2)} min-lumière`
                : `${Math.round(sec)} s-lumière`;
        } else if (selectedBodyInfo.id === 'sun' && earthEph) {
          earthDistanceMkm = Math.round((earthEph.radiusAu * AU_IN_KM) / 1e5) / 10;
          const lightMin = (earthEph.radiusAu * LIGHT_SECONDS_PER_AU) / 60;
          lightTimeLabel = `${lightMin.toFixed(2)} min-lumière`;
        } else if (bodyEph && earthEph && selectedBodyInfo.id !== 'earth') {
          const bRad = bodyEph.longitudeRad;
          const eRad = earthEph.longitudeRad;
          const bx = bodyEph.radiusAu * Math.cos(bRad);
          const bz = bodyEph.radiusAu * Math.sin(bRad);
          const ex = earthEph.radiusAu * Math.cos(eRad);
          const ez = earthEph.radiusAu * Math.sin(eRad);
          const distAu = Math.hypot(bx - ex, bz - ez);
          earthDistanceMkm = Math.round((distAu * AU_IN_KM) / 1e5) / 10;
          const sec = distAu * LIGHT_SECONDS_PER_AU;
          lightTimeLabel =
            sec >= 120
              ? `${(sec / 60).toFixed(2)} min-lumière`
              : `${Math.round(sec)} s-lumière`;
        } else if (selectedBodyInfo.id === 'moon') {
          earthDistanceMkm = 0.384;
          lightTimeLabel = '1,28 s-lumière';
        } else if (selectedBodyInfo.id === 'earth') {
          lightTimeLabel = '0,00 s (Référentiel)';
        }

        // Instantaneous vis-viva orbital velocity around the Sun (Earth ~29.78 km/s)
        const aAu = selectedBodyInfo.semiMajorAxisAu ?? radiusAu;
        const orbitalVelocityKms =
          sbLiveState
            ? sbLiveState.velocityKmS
            : selectedBodyInfo.id === 'sun'
              ? 230 // Galactic orbital speed
              : radiusAu > 0 && aAu > 0
              ? 29.7847 * Math.sqrt(Math.max(0.01, 2 / radiusAu - 1 / aAu))
              : null;

        // Solar irradiance W/m² (1361 W/m² at 1 AU)
        const solarFluxWm2 =
          selectedBodyInfo.id === 'sun'
            ? 63200000
            : radiusAu > 0
            ? Math.round(1361 / (radiusAu * radiusAu))
            : null;

        const helioMkm = Math.round((radiusAu * AU_IN_KM) / 1e5) / 10;
        const utcClock = new Date(realtimeTelemetryNowMs).toISOString().slice(11, 19);

        return (
          <aside
            aria-label={`Données scientifiques en temps réel : ${selectedBodyInfo.frenchName}`}
            className="fixed top-20 right-4 sm:right-6 z-40 w-[min(23.5rem,calc(100vw-2rem))] max-h-[calc(100vh-14.5rem)] overflow-y-auto rounded-2xl bg-slate-950/60 backdrop-blur-2xl border border-white/20 ring-1 ring-cyan-400/25 p-4 sm:p-5 shadow-[0_24px_64px_rgba(0,0,0,0.65)] text-slate-100"
          >
            {/* Top Status & UTC Live Clock */}
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono tabular-nums text-cyan-300/90 mb-2">
              <span className="inline-flex items-center gap-1.5 uppercase tracking-wider font-semibold">
                {!isPlaying ? (
                  <>
                    <Snowflake className="w-3 h-3 text-cyan-300" />
                    <span>Simulation figée · Zoom actif</span>
                  </>
                ) : (
                  <>
                    <Activity className="w-3 h-3 text-emerald-300" />
                    <span>Suivi orbital actif</span>
                  </>
                )}
              </span>
              <span className="text-slate-300">UTC {utcClock}</span>
            </div>

            {/* Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/15 mb-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-4 h-4 rounded-full shrink-0 ring-2 ring-white/40"
                  style={{
                    backgroundColor: selectedBodyInfo.color,
                    boxShadow: `0 0 18px ${selectedBodyInfo.color}`,
                  }}
                />
                <div className="min-w-0">
                  <h4 className="text-xl font-black text-white font-orbitron tracking-wide truncate">
                    {selectedBodyInfo.frenchName}
                  </h4>
                  <span className="text-[10px] text-cyan-300 font-orbitron font-semibold uppercase tracking-wider block">
                    {selectedBodyInfo.categoryLabel}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResumeAndUnfocus}
                aria-label="Fermer et reprendre la simulation"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Ephemeris Telemetry Block */}
            <div className="rounded-xl bg-white/[0.06] border border-white/10 backdrop-blur-md p-3 mb-3">
              <div className="flex items-center justify-between text-[10px] font-orbitron uppercase tracking-wider text-cyan-300 mb-2">
                <span className="flex items-center gap-1.5">
                  <Radio className="w-3 h-3" />
                  <span>Télémétrie Temps Réel (J2000)</span>
                </span>
                {lonDeg !== undefined && (
                  <span className="font-mono tabular-nums text-white/90">
                    λ {lonDeg.toFixed(2)}°
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono tabular-nums">
                <div className="rounded-lg bg-slate-950/45 border border-white/10 p-2">
                  <span className="text-[9.5px] text-slate-400 block uppercase">Dist. Soleil</span>
                  <span className="text-white font-bold">
                    {selectedBodyInfo.id === 'sun'
                      ? '0,00 UA'
                      : `${helioMkm.toLocaleString('fr-FR')} M km`}
                  </span>
                  {selectedBodyInfo.id !== 'sun' && (
                    <span className="text-[9.5px] text-cyan-300/80 block">
                      {radiusAu.toFixed(3)} UA
                    </span>
                  )}
                </div>

                <div className="rounded-lg bg-slate-950/45 border border-white/10 p-2">
                  <span className="text-[9.5px] text-slate-400 block uppercase">Dist. Terre & Lumière</span>
                  <span className="text-white font-bold">
                    {earthDistanceMkm !== null
                      ? `${earthDistanceMkm.toLocaleString('fr-FR')} M km`
                      : 'N/D'}
                  </span>
                  <span className="text-[9.5px] text-amber-300/90 block">{lightTimeLabel}</span>
                </div>

                {orbitalVelocityKms !== null && (
                  <div className="rounded-lg bg-slate-950/45 border border-white/10 p-2">
                    <span className="text-[9.5px] text-slate-400 block uppercase">Vitesse orbitale</span>
                    <span className="text-emerald-300 font-bold">
                      {orbitalVelocityKms.toFixed(2)} km/s
                    </span>
                  </div>
                )}

                {solarFluxWm2 !== null && (
                  <div className="rounded-lg bg-slate-950/45 border border-white/10 p-2">
                    <span className="text-[9.5px] text-slate-400 block uppercase">Flux solaire</span>
                    <span className="text-amber-200 font-bold">
                      {solarFluxWm2.toLocaleString('fr-FR')} W/m²
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Physical Parameters Grid */}
            <div className="grid grid-cols-2 gap-2 text-[11px] mb-3 font-mono tabular-nums">
              {selectedBodyInfo.metrics.map((m, idx) => (
                <div key={idx} className="p-2 rounded-lg bg-white/[0.05] border border-white/10">
                  <span className="text-slate-400 block font-orbitron text-[9.5px] uppercase">{m.label}</span>
                  <span className="font-bold text-cyan-200">{m.value}</span>
                </div>
              ))}
              {selectedBodyInfo.gravity && (
                <div className="p-2 rounded-lg bg-white/[0.05] border border-white/10">
                  <span className="text-slate-400 block font-orbitron text-[9.5px] uppercase">Gravité</span>
                  <span className="font-bold text-white">{selectedBodyInfo.gravity}</span>
                </div>
              )}
              {selectedBodyInfo.axialTilt && (
                <div className="p-2 rounded-lg bg-white/[0.05] border border-white/10">
                  <span className="text-slate-400 block font-orbitron text-[9.5px] uppercase">Inclinaison axiale</span>
                  <span className="font-bold text-white">{selectedBodyInfo.axialTilt}</span>
                </div>
              )}
            </div>

            {/* Scene Spatial Coordinates + Fact */}
            {inspectedScenePos && (
              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400 px-1 mb-2">
                <span className="flex items-center gap-1">
                  <Gauge className="w-3 h-3 text-cyan-400" />
                  <span>Vecteur 3D</span>
                </span>
                <span>
                  ({inspectedScenePos.x}, {inspectedScenePos.y}, {inspectedScenePos.z})
                </span>
              </div>
            )}

            <div className="p-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] text-slate-200 mb-3.5 leading-relaxed">
              {selectedBodyInfo.description}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              {sbMatch && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playWarpSound();
                    const encounter = computeClosestFlybyEncounter(sbMatch);
                    handleSimulateFlyby(sbMatch, encounter.closestDateMs);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
                >
                  <CalendarClock className="w-4 h-4" />
                  <span>
                    {language === 'en'
                      ? 'Simulate Closest Earth Flyby'
                      : 'Simuler le Survol Rapproché'}
                  </span>
                </button>
              )}

              {selectedBodyInfo.canExploreSurface && onExplorePlanetSurface && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playWarpSound();
                    onExplorePlanetSurface(selectedBodyInfo.id);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg"
                >
                  <Compass className="w-4 h-4" />
                  <span>Explorer la Surface à 360°</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleResumeAndUnfocus}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-orbitron text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-emerald-300" />
                <span>Reprendre la simulation</span>
              </button>
            </div>
          </aside>
        );
      })()}

      {/* UNIFIED COLLAPSIBLE BOTTOM CONTROL DOCK */}
      <div
        className={`absolute bottom-5 left-1/2 -translate-x-1/2 z-30 w-full max-w-5xl px-4 transition-transform duration-300 ${
          isHudCollapsed ? 'translate-y-[130%]' : 'translate-y-0'
        }`}
      >
        <div className="relative p-3.5 sm:p-4 rounded-2xl bg-[#070c18]/92 border border-cyan-500/40 shadow-2xl glow-cyan backdrop-blur-xl">
          
          <button
            onClick={() => setIsHudCollapsed(true)}
            className="absolute -top-7 left-1/2 -translate-x-1/2 px-3 py-1 rounded-t-lg bg-[#070c18]/90 border-t border-x border-cyan-500/40 text-[10px] font-orbitron text-cyan-300 hover:text-white uppercase tracking-wider flex items-center gap-1 cursor-pointer"
          >
            <ChevronDown className="w-3 h-3" />
            <span>Mode Cinéma</span>
          </button>

          <div className="flex flex-col gap-3">
            
            {/* Category Tabs: Planètes (8) / Planètes Naines (11) / Lunes (50+) / Missions 3D / Voyageur Temporel */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800/80 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSelectorCategory('timetravel');
                    if (!isTimeTravelMode) toggleTimeTravelMode(true);
                  }}
                  className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border whitespace-nowrap ${
                    selectorCategory === 'timetravel'
                      ? 'bg-violet-500 text-white border-violet-300 shadow-md'
                      : 'bg-slate-900/60 text-violet-300 border-violet-900/60 hover:border-violet-400'
                  }`}
                >
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>{language === 'en' ? 'Time Traveler' : 'Voyageur Temporel'}</span>
                </button>

                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSelectorCategory('planets');
                  }}
                  className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border whitespace-nowrap ${
                    selectorCategory === 'planets'
                      ? 'bg-cyan-500 text-black border-cyan-300 shadow-md'
                      : 'bg-slate-900/60 text-slate-300 border-slate-700/80 hover:border-cyan-400'
                  }`}
                >
                  <OrbitIcon className="w-3.5 h-3.5" />
                  <span>Planètes (8)</span>
                </button>

                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSelectorCategory('dwarf');
                  }}
                  className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border whitespace-nowrap ${
                    selectorCategory === 'dwarf'
                      ? 'bg-rose-500 text-white border-rose-300 shadow-md'
                      : 'bg-slate-900/60 text-rose-300 border-rose-900/60 hover:border-rose-400'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Planètes Naines (11)</span>
                </button>

                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSelectorCategory('moons');
                  }}
                  className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border whitespace-nowrap ${
                    selectorCategory === 'moons'
                      ? 'bg-purple-600 text-white border-purple-300 shadow-md'
                      : 'bg-slate-900/60 text-purple-300 border-purple-900/60 hover:border-purple-400'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Lunes (50+)</span>
                </button>

                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSelectorCategory('lagrange');
                  }}
                  className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border whitespace-nowrap ${
                    selectorCategory === 'lagrange'
                      ? 'bg-teal-400 text-black border-teal-200 shadow-md'
                      : 'bg-slate-900/60 text-teal-300 border-teal-900/60 hover:border-teal-400'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>Lagrange (5)</span>
                </button>

                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSelectorCategory('missions');
                    if (!showMissions) setShowMissions(true);
                  }}
                  className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border whitespace-nowrap ${
                    selectorCategory === 'missions'
                      ? 'bg-amber-500 text-black border-amber-300 shadow-md'
                      : 'bg-slate-900/60 text-amber-300 border-amber-900/60 hover:border-amber-400'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Missions 3D ({HISTORICAL_MISSIONS_DATA.length})</span>
                </button>

                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSelectorCategory('comets');
                    if (!showComets) setShowComets(true);
                  }}
                  className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border whitespace-nowrap ${
                    selectorCategory === 'comets'
                      ? 'bg-sky-500 text-black border-sky-300 shadow-md'
                      : 'bg-slate-900/60 text-sky-300 border-sky-900/60 hover:border-sky-400'
                  }`}
                >
                  <Radar className="w-3.5 h-3.5" />
                  <span>
                    {language === 'en'
                      ? `Comets & NEAs (${SMALL_BODIES_CATALOG.length})`
                      : `Comètes & NEA (${SMALL_BODIES_CATALOG.length})`}
                  </span>
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-2 text-[10px] text-slate-400 font-orbitron">
                <span>
                  {selectorCategory === 'timetravel'
                    ? language === 'en'
                      ? 'J2000.0 Keplerian Ephemeris'
                      : 'Éphémérides képlériennes J2000'
                    : 'Cliquez pour cibler & zoomer'}
                </span>
              </div>
            </div>

            {/* Row 1: Planet / Dwarf / Moon / Historical Missions Quick Selector Carousel */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
              
              {/* PLANETS LIST */}
              {selectorCategory === 'planets' && (
                <>
                  <button
                    onClick={() => focusOnBody('sun', { freezeSimulation: true, zoomClose: true })}
                    className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer border whitespace-nowrap ${
                      focusedBody === 'sun'
                        ? 'bg-amber-500 text-black border-amber-300 shadow-md scale-105'
                        : 'bg-slate-900/80 text-amber-300 border-amber-500/30 hover:border-amber-400'
                    }`}
                  >
                    ☀️ Soleil
                  </button>

                  {PLANETS_DATA.map((p) => {
                    const isSelected = focusedBody === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => focusOnBody(p.id, { freezeSimulation: true, zoomClose: true })}
                        className={`px-2.5 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-cyan-500 text-black border-cyan-300 shadow-md scale-105'
                            : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-cyan-400/60'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.colors.primary }} />
                        <span>{p.frenchName}</span>
                      </button>
                    );
                  })}
                </>
              )}

              {/* DWARF PLANETS LIST (11) */}
              {selectorCategory === 'dwarf' && (
                <>
                  {DWARF_PLANETS.map((dp) => {
                    const isSelected = focusedBody === dp.id;
                    return (
                      <button
                        key={dp.id}
                        onClick={() => focusOnBody(dp.id, { freezeSimulation: true, zoomClose: true })}
                        className={`px-2.5 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-rose-500 text-white border-rose-300 shadow-md scale-105'
                            : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-rose-400/60'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dp.color }} />
                        <span>{dp.name}</span>
                        {dp.id === 'pluto' && <span className="text-[9px] px-1 rounded bg-rose-950 text-rose-300">Cœur</span>}
                        {dp.id === 'haumea' && <span className="text-[9px] px-1 rounded bg-violet-950 text-violet-300">Ovoïde</span>}
                      </button>
                    );
                  })}
                </>
              )}

              {/* MOONS LIST (FEATURED) */}
              {selectorCategory === 'moons' && (
                <>
                  {MOONS_CATALOG.filter(m => FEATURED_MOONS_IDS.includes(m.id)).map((moon) => {
                    const isSelected = focusedBody === moon.id;
                    const parentName = PARENT_NAMES_FR[moon.parentPlanet] || moon.parentPlanet;
                    return (
                      <button
                        key={moon.id}
                        onClick={() => focusOnBody(moon.id, { freezeSimulation: true, zoomClose: true })}
                        className={`px-2.5 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-purple-600 text-white border-purple-300 shadow-md scale-105'
                            : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-purple-400/60'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: moon.color }} />
                        <span>{moon.name}</span>
                        <span className="text-[9px] text-purple-300 opacity-80">({parentName})</span>
                      </button>
                    );
                  })}
                </>
              )}

              {/* SUN-EARTH LAGRANGE POINTS LIST (L1-L5) */}
              {selectorCategory === 'lagrange' && (
                <>
                  {LAGRANGE_POINTS_DATA.map((lp) => {
                    const isSelected = focusedBody === lp.id;
                    return (
                      <button
                        key={lp.id}
                        onClick={() => focusOnBody(lp.id, { freezeSimulation: true, zoomClose: true })}
                        className={`px-2.5 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-teal-400 text-black border-teal-200 shadow-md scale-105'
                            : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-teal-400/60'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: lp.color }} />
                        <span>{lp.code}</span>
                        <span className="text-[9px] text-teal-300/90 font-normal">
                          {lp.code === 'L1'
                            ? 'SOHO'
                            : lp.code === 'L2'
                              ? 'JWST'
                              : lp.code === 'L3'
                                ? 'Anti-Soleil'
                                : lp.code === 'L4'
                                  ? 'Troyen +60°'
                                  : 'Troyen −60°'}
                        </span>
                      </button>
                    );
                  })}
                </>
              )}

              {/* HISTORICAL 3D MISSIONS LIST */}
              {selectorCategory === 'missions' && (
                <>
                  {HISTORICAL_MISSIONS_DATA.map((mission) => {
                    const isSelected = selectedMission?.id === mission.id;
                    return (
                      <button
                        key={mission.id}
                        onClick={() => {
                          soundEngine.playClickSound();
                          if (!showMissions) setShowMissions(true);
                          setSelectedBodyInfo(null);
                          setSelectedMission(mission);
                          if (mission.id === 'jwst') {
                            recordLagrangePointVisit('l2-sun-earth');
                          }
                          if (mission.frameMode === 'earth-local') {
                            setFocusedBody('earth');
                          } else {
                            setFocusedBody('sun');
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-amber-500 text-black border-amber-300 shadow-md scale-105'
                            : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-amber-400/60'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: mission.color }} />
                        <span>{mission.shortLabel}</span>
                      </button>
                    );
                  })}
                </>
              )}

              {/* PERIODIC COMETS & NEAR-EARTH ASTEROIDS LIST */}
              {selectorCategory === 'comets' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setIsFlybyTrackerOpen((prev) => !prev);
                      if (!showComets) setShowComets(true);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border flex items-center gap-1.5 ${
                      isFlybyTrackerOpen
                        ? 'bg-sky-500 text-slate-950 border-sky-300 shadow-md'
                        : 'bg-sky-950/75 text-sky-200 border-sky-500/40 hover:border-sky-300'
                    }`}
                  >
                    <Radar className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? 'Flyby Calculator' : 'Calculateur Survols'}</span>
                  </button>

                  {SMALL_BODIES_CATALOG.map((sb) => {
                    const isSelected = focusedBody === sb.id;
                    return (
                      <button
                        key={sb.id}
                        type="button"
                        onClick={() => {
                          if (!showComets) setShowComets(true);
                          focusOnBody(sb.id, { freezeSimulation: true, zoomClose: true });
                        }}
                        className={`px-2.5 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-sky-500 text-black border-sky-300 shadow-md scale-105'
                            : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-sky-400/60'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: sb.color }} />
                        <span>{sb.name}</span>
                      </button>
                    );
                  })}
                </>
              )}

              {/* TIME TRAVELER HISTORICAL EPHEMERIS PRESETS */}
              {selectorCategory === 'timetravel' && (
                <>
                  <button
                    onClick={() => {
                      soundEngine.playClickSound();
                      if (!isTimeTravelMode) toggleTimeTravelMode(true);
                      applyEphemerisDate(Date.now(), null);
                      setFocusedBody('sun');
                      focusedBodyRef.current = 'sun';
                    }}
                    className={`px-2.5 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border ${
                      !activeHistoricalEvent
                        ? 'bg-cyan-500 text-black border-cyan-300 shadow-md'
                        : 'bg-slate-900/80 text-cyan-300 border-cyan-500/40 hover:border-cyan-400'
                    }`}
                  >
                    {language === 'en' ? 'Today (Live)' : "Aujourd'hui"}
                  </button>

                  {HISTORICAL_EPHEMERIS_EVENTS.map((ev) => {
                    const isSelected = activeHistoricalEvent?.id === ev.id;
                    return (
                      <button
                        key={ev.id}
                        onClick={() => {
                          soundEngine.playClickSound();
                          if (!isTimeTravelMode) setIsTimeTravelMode(true);
                          setIsPlaying(false);
                          applyEphemerisDate(Date.parse(ev.isoDate), ev);
                        }}
                        className={`px-2.5 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-violet-500 text-white border-violet-300 shadow-md'
                            : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-violet-400/70'
                        }`}
                      >
                        <span className="font-mono text-[10px] opacity-80">{ev.yearLabel}</span>
                        <span>·</span>
                        <span>{language === 'en' ? ev.titleEn : ev.titleFr}</span>
                      </button>
                    );
                  })}
                </>
              )}

            </div>

            {/* Time Traveler Date Picker, Century Slider & Ephemeris Telemetry Strip */}
            {selectorCategory === 'timetravel' && (
              <div className="flex flex-col gap-2 pt-2 border-t border-slate-800/80 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-1.5 bg-slate-900/90 px-2.5 py-1 rounded-lg border border-slate-700/80">
                      <span className="font-orbitron text-[10px] uppercase text-slate-400">
                        {language === 'en' ? 'UTC Date' : 'Date UTC'}
                      </span>
                      <input
                        type="date"
                        min="1850-01-01"
                        max="2099-12-31"
                        value={new Date(ephemerisDateMs).toISOString().slice(0, 10)}
                        onChange={(e) => {
                          if (!e.target.value) return;
                          const parsed = Date.parse(`${e.target.value}T12:00:00Z`);
                          if (!Number.isNaN(parsed)) {
                            if (!isTimeTravelMode) setIsTimeTravelMode(true);
                            applyEphemerisDate(parsed, null);
                          }
                        }}
                        className="bg-transparent text-cyan-200 font-mono tabular-nums text-[11px] focus:outline-none cursor-pointer"
                      />
                    </label>

                    <div className="flex items-center gap-2 bg-slate-900/90 px-2.5 py-1 rounded-lg border border-slate-700/80">
                      <span className="font-orbitron text-[10px] uppercase text-slate-400">
                        {language === 'en' ? 'Year' : 'Année'}
                      </span>
                      <input
                        type="range"
                        min={1900}
                        max={2050}
                        step={1}
                        value={Math.min(
                          2050,
                          Math.max(1900, new Date(ephemerisDateMs).getUTCFullYear())
                        )}
                        onChange={(e) => {
                          const targetYear = parseInt(e.target.value, 10);
                          const d = new Date(ephemerisDateMs);
                          d.setUTCFullYear(targetYear);
                          if (!isTimeTravelMode) setIsTimeTravelMode(true);
                          applyEphemerisDate(d.getTime(), null);
                        }}
                        className="w-24 sm:w-32 accent-violet-400 cursor-pointer"
                      />
                      <span className="font-mono tabular-nums font-bold text-violet-300 text-[11px] w-10 text-right">
                        {new Date(ephemerisDateMs).getUTCFullYear()}
                      </span>
                    </div>
                  </div>

                  {/* Time-flow Rate Presets (Backward / Forward Days per Second) */}
                  <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-700/80">
                    {[-365, -30, 1, 30, 365].map((rate) => {
                      const activeRate = timeRateDaysPerSec === rate;
                      return (
                        <button
                          key={rate}
                          onClick={() => {
                            soundEngine.playClickSound();
                            if (!isTimeTravelMode) setIsTimeTravelMode(true);
                            setTimeRateDaysPerSec(rate);
                            setIsPlaying(true);
                          }}
                          className={`px-2 py-0.5 rounded font-mono tabular-nums text-[10px] transition-colors cursor-pointer flex items-center gap-1 ${
                            activeRate
                              ? 'bg-violet-500 text-white font-bold'
                              : 'text-slate-300 hover:bg-slate-800'
                          }`}
                          title={
                            language === 'en'
                              ? `Advance ${rate} days per second`
                              : `Avancer de ${rate} jours par seconde`
                          }
                        >
                          {rate < 0 ? <Rewind className="w-2.5 h-2.5" /> : <FastForward className="w-2.5 h-2.5" />}
                          <span>{rate > 0 ? `+${rate}j/s` : `${rate}j/s`}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Keplerian Ecliptic Longitude Telemetry Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800/80 font-mono tabular-nums text-[10.5px] text-slate-300">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {[
                      ['mercury', 'Mer'],
                      ['venus', 'Vén'],
                      ['earth', 'Ter'],
                      ['mars', 'Mar'],
                      ['jupiter', 'Jup'],
                      ['saturn', 'Sat'],
                      ['uranus', 'Ura'],
                      ['neptune', 'Nep'],
                    ].map(([id, abbr]) => (
                      <span key={id} className="text-slate-400">
                        <strong className="text-slate-200">{abbr}</strong>{' '}
                        <span className="text-cyan-300">
                          {ephemerisSnapshot.bodies[id]?.longitudeDeg.toFixed(0)}°
                        </span>
                      </span>
                    ))}
                  </div>
                  <div className="text-[10px] text-amber-300 truncate max-w-full">
                    {language === 'en' ? ephemerisSnapshot.syzygyLabelEn : ephemerisSnapshot.syzygyLabelFr}
                  </div>
                </div>
              </div>
            )}

            {/* Row 2: Playback & Toggles (Orbits, Moons, Dwarf Planets) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setIsPlaying(!isPlaying);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600/80 hover:bg-cyan-500 text-white font-orbitron font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>
                    {isTimeTravelMode
                      ? isPlaying
                        ? language === 'en'
                          ? 'Pause Flux'
                          : 'Pause Flux'
                        : language === 'en'
                          ? 'Play Flux'
                          : 'Animer Temps'
                      : isPlaying
                        ? 'Pause'
                        : 'Lecture'}
                  </span>
                </button>

                {!isTimeTravelMode && (
                  <>
                    <div className="flex items-center gap-2 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800">
                      <span className="font-orbitron text-[10px] text-slate-400">{language === 'fr' ? 'Temps' : 'Speed'}</span>
                      <input
                        type="range"
                        min="0"
                        max="5"
                        step="0.5"
                        value={simSpeed}
                        onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
                        className="w-14 sm:w-20 accent-cyan-400 cursor-pointer"
                      />
                      <span className="font-orbitron font-bold text-cyan-400 text-xs w-7 tabular-nums">{simSpeed}x</span>
                    </div>

                    <div
                      className="flex items-center gap-2 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800"
                      title={language === 'fr' ? 'Vitesse de rotation axiale des planètes' : 'Planetary axial spin speed'}
                    >
                      <span className="font-orbitron text-[10px] text-amber-300">Rotation</span>
                      <input
                        type="range"
                        min="0"
                        max="5"
                        step="0.5"
                        value={planetRotationSpeed}
                        onChange={(e) => setPlanetRotationSpeed(parseFloat(e.target.value))}
                        className="w-14 sm:w-20 accent-amber-400 cursor-pointer"
                      />
                      <span className="font-orbitron font-bold text-amber-300 text-xs w-7 tabular-nums">{planetRotationSpeed}x</span>
                    </div>
                  </>
                )}

                <div
                  className="flex items-center gap-2 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800"
                  title={language === 'fr' ? "Régler l'opacité des atmosphères planétaires" : "Regulate planetary atmosphere opacity"}
                >
                  <span className="font-orbitron text-[10px] text-sky-300">{language === 'fr' ? 'Atmosphère' : 'Atmosphere'}</span>
                  <input
                    type="range"
                    min="0"
                    max="1.5"
                    step="0.05"
                    value={atmosphereOpacity}
                    onChange={(e) => setAtmosphereOpacity(parseFloat(e.target.value))}
                    className="w-16 sm:w-20 accent-sky-400 cursor-pointer"
                  />
                  <span className="font-orbitron font-bold text-sky-300 text-[11px] w-9 text-right">
                    {Math.round(atmosphereOpacity * 100)}%
                  </span>
                </div>

                <button
                  onClick={() => {
                    handleResumeAndUnfocus();
                    resetCameraRef.current();
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-white font-orbitron text-xs transition-colors cursor-pointer"
                  title="Recentrer la caméra sur le Soleil (Touche R)"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">Recentrer (R)</span>
                </button>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setShowOrbits(!showOrbits);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-orbitron transition-all cursor-pointer ${
                    showOrbits
                      ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400'
                  }`}
                  title={language === 'fr' ? "Afficher/masquer les trajectoires orbitales" : "Toggle orbit trails"}
                >
                  {showOrbits ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{t('orbits')}</span>
                </button>

                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setShowDwarfPlanets(!showDwarfPlanets);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-orbitron transition-all cursor-pointer ${
                    showDwarfPlanets
                      ? 'bg-rose-950/80 border-rose-400 text-rose-300'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400'
                  }`}
                  title={language === 'fr' ? "Afficher/masquer les 11 planètes naines" : "Toggle 11 dwarf planets"}
                >
                  <span>{t('dwarfPlanets')}</span>
                </button>

                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setShowMoons(!showMoons);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-orbitron transition-all cursor-pointer whitespace-nowrap ${
                    showMoons
                      ? 'bg-purple-950/80 border-purple-400 text-purple-300'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400'
                  }`}
                  title={language === 'fr' ? "Afficher/masquer les 50+ lunes du système solaire" : "Toggle 50+ moons"}
                >
                  <span>{t('moons')}</span>
                </button>

                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setShowMissions(!showMissions);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-orbitron transition-all cursor-pointer whitespace-nowrap ${
                    showMissions
                      ? 'bg-amber-950/80 border-amber-400 text-amber-300'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400'
                  }`}
                  title={language === 'fr' ? "Afficher/masquer les trajectoires 3D de missions historiques" : "Toggle 3D historical mission trajectories"}
                >
                  <span>{language === 'fr' ? 'Missions 3D' : '3D Missions'}</span>
                </button>

                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setShowComets(!showComets);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-orbitron transition-all cursor-pointer whitespace-nowrap ${
                    showComets
                      ? 'bg-sky-950/80 border-sky-400 text-sky-300'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400'
                  }`}
                  title={language === 'fr' ? "Afficher/masquer les comètes et astéroïdes géocroiseurs" : "Toggle comets and near-Earth asteroids"}
                >
                  <span>{language === 'fr' ? 'Comètes / NEA' : 'Comets / NEAs'}</span>
                </button>

                <button
                  onClick={toggleFullscreen}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-cyan-500/40 hover:border-cyan-400 bg-cyan-950/60 text-cyan-300 text-xs font-orbitron transition-all cursor-pointer shadow"
                  title={language === 'fr' ? "Basculer en mode Plein Écran (Fullscreen API)" : "Toggle Fullscreen (Fullscreen API)"}
                >
                  {isFullscreen ? <Minimize className="w-3.5 h-3.5 text-cyan-400" /> : <Maximize className="w-3.5 h-3.5 text-cyan-400" />}
                  <span>{isFullscreen ? t('windowed') : t('fullscreen')}</span>
                </button>
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* Minimal controls hint at bottom-left */}
      <div className="absolute bottom-6 left-6 z-20 hidden lg:flex flex-col gap-1 text-[11px] text-slate-400 bg-slate-950/85 p-3 rounded-xl border border-slate-800/80 backdrop-blur-sm pointer-events-none shadow-xl">
        <span className="text-cyan-300 font-semibold font-orbitron">{t('navControlsTitle')}</span>
        <span>• <strong>{t('hoverFactHint').split(':')[0]}</strong> : {t('hoverFactHint').split(':')[1]}</span>
        <span>• <strong>{t('clickInspectHint').split(':')[0]}</strong> : {t('clickInspectHint').split(':')[1]}</span>
        <span>• <strong>{t('arrowsHint').split(':')[0]}</strong> : {t('arrowsHint').split(':')[1]}</span>
        <span className="text-slate-400 text-[10px]">{t('shortcutsHint')}</span>
      </div>

      {/* ON-SCREEN DIRECTIONAL D-PAD (SCHÉMA DU SYSTÈME SOLAIRE) */}
      <div className="absolute bottom-6 right-6 z-20 hidden sm:flex flex-col items-center p-2.5 rounded-2xl bg-slate-950/90 border border-cyan-500/40 backdrop-blur-md shadow-2xl glow-cyan">
        <span className="text-[9px] font-orbitron font-bold uppercase tracking-wider text-cyan-300 mb-1.5 flex items-center gap-1">
          <Compass className="w-3 h-3 text-cyan-400" />
          <span>{t('navigation')}</span>
        </span>
        <div className="grid grid-cols-3 gap-1.5 w-28">
          <div />
          <button
            onClick={() => {
              soundEngine.playClickSound();
              navigateRef.current('up');
            }}
            className="flex items-center justify-center p-2 rounded-lg bg-slate-900/90 hover:bg-cyan-900/70 border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 hover:text-white transition-all cursor-pointer active:scale-95 shadow"
            title={language === 'fr' ? "Déplacement vers le Haut (Flèche Haut)" : "Move Up (Up Arrow)"}
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <div />

          <button
            onClick={() => {
              soundEngine.playClickSound();
              navigateRef.current('left');
            }}
            className="flex items-center justify-center p-2 rounded-lg bg-slate-900/90 hover:bg-cyan-900/70 border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 hover:text-white transition-all cursor-pointer active:scale-95 shadow"
            title={language === 'fr' ? "Déplacement vers la Gauche (Flèche Gauche)" : "Move Left (Left Arrow)"}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              soundEngine.playClickSound();
              resetCameraRef.current();
            }}
            className="flex items-center justify-center p-2 rounded-lg bg-cyan-950/90 hover:bg-cyan-800 border border-cyan-400/70 text-cyan-200 hover:text-white transition-all cursor-pointer active:scale-95 shadow"
            title={language === 'fr' ? "Recentrer sur le Soleil (Touche R)" : "Recenter on Sun (R Key)"}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              soundEngine.playClickSound();
              navigateRef.current('right');
            }}
            className="flex items-center justify-center p-2 rounded-lg bg-slate-900/90 hover:bg-cyan-900/70 border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 hover:text-white transition-all cursor-pointer active:scale-95 shadow"
            title={language === 'fr' ? "Déplacement vers la Droite (Flèche Droite)" : "Move Right (Right Arrow)"}
          >
            <ArrowRight className="w-4 h-4" />
          </button>

          <div />
          <button
            onClick={() => {
              soundEngine.playClickSound();
              navigateRef.current('down');
            }}
            className="flex items-center justify-center p-2 rounded-lg bg-slate-900/90 hover:bg-cyan-900/70 border border-cyan-500/40 hover:border-cyan-400 text-cyan-300 hover:text-white transition-all cursor-pointer active:scale-95 shadow"
            title={language === 'fr' ? "Déplacement vers le Bas (Flèche Bas)" : "Move Down (Down Arrow)"}
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <div />
        </div>
      </div>
    </>
  )}

  {/* Visual Camera Shutter Flash Effect */}
  {shutterFlash && (
    <div className="fixed inset-0 z-[999999] bg-white/70 pointer-events-none transition-opacity duration-250 animate-out fade-out" />
  )}

  {/* Photo Capture Toast Notification */}
  {photoToast && (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[99999] px-4 py-2.5 rounded-2xl bg-[#040817]/95 border border-cyan-400 text-cyan-200 text-xs font-orbitron shadow-2xl backdrop-blur-md flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-200">
      <Camera className="w-4 h-4 text-cyan-400 shrink-0" />
      <span>{photoToast}</span>
    </div>
  )}

  {/* Selected Historical Mission 3D Telemetry Card */}
  {selectedMission && (
    <div className="fixed top-20 left-6 z-40 w-80 sm:w-96 rounded-2xl bg-[#070e1e]/95 border-2 border-amber-400/70 p-4 shadow-2xl text-white">
      <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-amber-900/50 mb-3">
        <div>
          <div className="text-[10px] font-orbitron uppercase tracking-wider text-amber-300">
            {selectedMission.agency} · {selectedMission.years}
          </div>
          <h4 className="text-lg font-black font-orbitron text-white mt-0.5">
            {selectedMission.name}
          </h4>
        </div>
        <button
          onClick={() => setSelectedMission(null)}
          className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="text-[11px] font-mono text-cyan-300 mb-2">
        {language === 'en' ? selectedMission.trajectoryTypeEn : selectedMission.trajectoryTypeFr} · {selectedMission.distanceRecord}
      </div>
      <p className="text-xs text-slate-200 leading-relaxed mb-3">
        {language === 'en' ? selectedMission.summaryEn : selectedMission.summaryFr}
      </p>
      <ul className="space-y-1.5 text-[11px] text-slate-300 border-t border-slate-800 pt-2.5">
        {(language === 'en' ? selectedMission.milestonesEn : selectedMission.milestonesFr).map((m, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: selectedMission.color }} />
            <span>{m}</span>
          </li>
        ))}
      </ul>
    </div>
  )}

  {/* Time Traveler Active Historical Event Ephemeris Card */}
  {isTimeTravelMode && activeHistoricalEvent && showEphemerisEventCard && !selectedBodyInfo && !selectedMission && (
    <div className="fixed top-20 left-6 z-40 w-80 sm:w-96 rounded-2xl bg-[#070e1e]/95 border border-violet-400/70 p-4 shadow-2xl text-white">
      <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-violet-900/50 mb-2.5">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-violet-300 tabular-nums">
            {activeHistoricalEvent.yearLabel} · JJ {ephemerisSnapshot.julianDate.toFixed(1)}
          </div>
          <h4 className="text-base font-black font-orbitron text-white mt-0.5">
            {language === 'en' ? activeHistoricalEvent.titleEn : activeHistoricalEvent.titleFr}
          </h4>
        </div>
        <button
          onClick={() => setShowEphemerisEventCard(false)}
          className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close ephemeris event card"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="text-[11px] font-semibold text-cyan-300 mb-2">
        {language === 'en' ? activeHistoricalEvent.subtitleEn : activeHistoricalEvent.subtitleFr}
      </div>

      <p className="text-xs text-slate-200 leading-relaxed mb-3">
        {language === 'en' ? activeHistoricalEvent.descriptionEn : activeHistoricalEvent.descriptionFr}
      </p>

      <div className="grid grid-cols-3 gap-1.5 pt-2.5 border-t border-slate-800/80 font-mono tabular-nums text-[10px]">
        <div className="rounded-lg bg-slate-900/90 px-2 py-1.5 border border-slate-800">
          <div className="text-slate-400 uppercase">{language === 'en' ? 'Arc' : 'Arc 8P'}</div>
          <div className="text-cyan-300 font-bold">{ephemerisSnapshot.planetaryArcSpreadDeg.toFixed(1)}°</div>
        </div>
        <div className="rounded-lg bg-slate-900/90 px-2 py-1.5 border border-slate-800">
          <div className="text-slate-400 uppercase">Jup–Sat</div>
          <div className="text-amber-300 font-bold">{ephemerisSnapshot.jupiterSaturnSeparationDeg.toFixed(1)}°</div>
        </div>
        <div className="rounded-lg bg-slate-900/90 px-2 py-1.5 border border-slate-800">
          <div className="text-slate-400 uppercase">{language === 'en' ? 'Syzygy' : 'Syzygie'}</div>
          <div className="text-violet-300 font-bold">{ephemerisSnapshot.syzygyOffsetDeg.toFixed(1)}°</div>
        </div>
      </div>
    </div>
  )}

  {/* Dedicated Interactive Comet & NEA Flyby Tracker Panel */}
  <CometFlybyTrackerPanel
    isOpen={isFlybyTrackerOpen && !astrophotographyMode}
    onClose={() => setIsFlybyTrackerOpen(false)}
    language={language}
    simDateMs={isTimeTravelMode ? ephemerisDateMs : cometSimDateMs}
    selectedBodyId={selectedBodyInfo?.id ?? (focusedBody !== 'sun' && focusedBody !== 'free' ? focusedBody : null)}
    showComets={showComets}
    onToggleShowComets={(next) => setShowComets(next)}
    showFlybyVectors={showFlybyVectors}
    onToggleFlybyVectors={(next) => setShowFlybyVectors(next)}
    onFocusSmallBody={(bodyId) => {
      if (!showComets) setShowComets(true);
      focusOnBody(bodyId, { freezeSimulation: true, zoomClose: true });
    }}
    onSimulateFlyby={handleSimulateFlyby}
  />

  {/* Social Media & Email Share Modal */}
  {capturedPhotoData && (
    <SharePhotoModal
      isOpen={isShareModalOpen}
      onClose={() => setIsShareModalOpen(false)}
      imageUrl={capturedPhotoData.url}
      imageFileName={capturedPhotoData.fileName}
      sceneTitle={capturedPhotoData.title}
    />
  )}

</div>
  );
};
