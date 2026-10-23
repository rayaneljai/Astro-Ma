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
  Layers,
  ZoomOut,
  Moon,
  Orbit as OrbitIcon,
  Tag,
  Maximize,
  Minimize,
  Globe,
  Sliders
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { Language } from '../utils/i18n';
import { 
  PLANETS_DATA, 
  PlanetData, 
  DWARF_PLANETS, 
  DwarfPlanetData,
  ASTEROID_BELTS, 
  MOONS_CATALOG,
  MoonCatalogItem
} from '../data/solarSystemData';
import { 
  createSunTexture, 
  createMercuryTexture, 
  createVenusTexture, 
  createEarthTexture, 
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
import { soundEngine } from '../utils/audio';

// Pre-allocated math scratch variables outside loop
const _targetCamPos = new THREE.Vector3();
const _matrix = new THREE.Matrix4();
const _raycaster = new THREE.Raycaster();
const _mouse = new THREE.Vector2();
const _screenPos = new THREE.Vector3();
const _tempWorldPos = new THREE.Vector3();

export interface SelectedBodyInfo {
  id: string;
  name: string;
  frenchName: string;
  category: 'soleil' | 'planete' | 'naine' | 'lune';
  categoryLabel: string;
  color: string;
  metrics: Array<{ label: string; value: string }>;
  description: string;
  parentPlanetName?: string;
  canExploreSurface?: boolean;
}

interface SolarSystem3DProps {
  onBackToMenu: () => void;
  onExplorePlanetSurface?: (planetId: string) => void;
  isMuted: boolean;
  onToggleMute: () => void;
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
    canExploreSurface: false,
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
    canExploreSurface: false,
  }
};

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
      canExploreSurface: false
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

export const SolarSystem3D: React.FC<SolarSystem3DProps> = ({
  onBackToMenu,
  onExplorePlanetSurface,
  isMuted,
  onToggleMute,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const { language, toggleLanguage, openSettings, t } = useSettings();
  const languageRef = useRef(language);
  languageRef.current = language;
  
  // Simulation states
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<number>(1.0);
  const [showOrbits, setShowOrbits] = useState<boolean>(true);
  const [showMoons, setShowMoons] = useState<boolean>(true);
  const [showDwarfPlanets, setShowDwarfPlanets] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [isHudCollapsed, setIsHudCollapsed] = useState<boolean>(false);
  const [selectorCategory, setSelectorCategory] = useState<'planets' | 'dwarf' | 'moons'>('planets');
  const [focusedBody, setFocusedBody] = useState<string>('sun');
  const [hoveredBodyName, setHoveredBodyName] = useState<string | null>(null);

  // Fast-fact hover tooltip state
  const [hoverTooltip, setHoverTooltip] = useState<{
    data: PlanetTooltipData;
    x: number;
    y: number;
  } | null>(null);

  // Floating label card for clicked planet / dwarf / moon
  const [selectedBodyInfo, setSelectedBodyInfo] = useState<SelectedBodyInfo | null>(null);
  const [labelScreenPos, setLabelScreenPos] = useState<{ x: number; y: number } | null>(null);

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

  // Mutable refs for animation loop
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const simSpeedRef = useRef(simSpeed);
  simSpeedRef.current = simSpeed;
  const focusedBodyRef = useRef(focusedBody);
  focusedBodyRef.current = focusedBody;
  const showOrbitsRef = useRef(showOrbits);
  showOrbitsRef.current = showOrbits;
  const showMoonsRef = useRef(showMoons);
  showMoonsRef.current = showMoons;
  const showDwarfPlanetsRef = useRef(showDwarfPlanets);
  showDwarfPlanetsRef.current = showDwarfPlanets;

  // Scene object storage refs
  const allBodiesMapRef = useRef<Map<string, { group: THREE.Object3D; data: any; type: 'sun' | 'planet' | 'dwarf' | 'moon' }>>(new Map());
  const orbitLinesRef = useRef<THREE.Group | null>(null);
  const dwarfOrbitsRef = useRef<THREE.Group | null>(null);
  const dwarfGroupRef = useRef<THREE.Group | null>(null);
  const moonsGroupRef = useRef<THREE.Group | null>(null);
  const sunMeshRef = useRef<THREE.Mesh | null>(null);
  const sunGlowRef = useRef<THREE.Mesh | null>(null);
  const earthCloudsRef = useRef<THREE.Mesh | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const galaxyGroupRef = useRef<THREE.Group | null>(null);

  // Helper to focus and generate info for any body
  const focusOnBody = (bodyId: string) => {
    soundEngine.playClickSound();
    setFocusedBody(bodyId);

    if (bodyId === 'sun') {
      setSelectedBodyInfo({
        id: 'sun',
        name: 'Le Soleil',
        frenchName: 'Soleil',
        category: 'soleil',
        categoryLabel: 'Étoile Naine Jaune (G2V)',
        color: '#fbbf24',
        metrics: [
          { label: 'Type', value: 'Étoile G2V' },
          { label: 'Température', value: '5 500 °C (surface)' },
          { label: 'Masse', value: '99.86% du système' },
          { label: 'Diamètre', value: '1.39 million km' }
        ],
        description: 'Étoile centrale du système solaire abritant des réactions de fusion thermonucléaire d\'hydrogène en hélium.',
        canExploreSurface: false
      });
      return;
    }

    // Check Planets
    const planet = PLANETS_DATA.find(p => p.id === bodyId);
    if (planet) {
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
        canExploreSurface: true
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
        canExploreSurface: false
      });
      return;
    }

    // Check Moons
    const moon = MOONS_CATALOG.find(m => m.id === bodyId);
    if (moon) {
      const parentName = PARENT_NAMES_FR[moon.parentPlanet] || moon.parentPlanet;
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
        canExploreSurface: moon.id === 'moon' // Only Earth's moon has 360 exploration
      });
      return;
    }

    setSelectedBodyInfo(null);
  };

  useEffect(() => {
    soundEngine.playSimulationMusic();
    return () => {
      soundEngine.stopAmbient();
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL
    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x010206, 0.0003);

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.5,
      6500
    );
    camera.position.set(0, 160, 260);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Environment map with PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 1. STARFIELD (Deep space background)
    const starCount = isSoftwareGl ? 1200 : 3600;
    const starGeom = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount * 3; i += 3) {
      const radius = 900 + Math.random() * 2200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      starPositions[i] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
      starPositions[i + 2] = radius * Math.cos(phi);

      const tint = Math.random();
      if (tint > 0.8) {
        starColors[i] = 0.58; starColors[i + 1] = 0.74; starColors[i + 2] = 0.99;
      } else if (tint > 0.6) {
        starColors[i] = 1.0; starColors[i + 1] = 0.9; starColors[i + 2] = 0.6;
      } else {
        starColors[i] = 1.0; starColors[i + 1] = 1.0; starColors[i + 2] = 1.0;
      }
    }

    starGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeom.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 1.4,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    const starfield = new THREE.Points(starGeom, starMat);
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
    const allBodiesMap = new Map<string, { group: THREE.Object3D; data: any; type: 'sun' | 'planet' | 'dwarf' | 'moon' }>();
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

      const geom = new THREE.SphereGeometry(planet.radius3D, 32, 32);
      const mat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: planet.type === 'tellurique' ? 0.75 : 0.45,
        metalness: 0.1,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.userData = { id: planet.id, name: planet.frenchName, type: 'planet' };
      pGroup.add(mesh);

      // Clouds for Earth
      if (planet.id === 'earth') {
        const cloudGeom = new THREE.SphereGeometry(planet.radius3D * 1.025, 32, 32);
        const cloudTex = createEarthCloudTexture();
        const cloudMat = new THREE.MeshStandardMaterial({
          map: cloudTex,
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const cloudMesh = new THREE.Mesh(cloudGeom, cloudMat);
        pGroup.add(cloudMesh);
        earthCloudsRef.current = cloudMesh;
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

    // 9. CONTROLS: Mouse & Arrow Keys Navigation
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let spherical = {
      radius: 280,
      theta: Math.PI / 4,
      phi: Math.PI / 3,
    };
    const cameraTarget = new THREE.Vector3(0, 0, 0);

    const onMouseDown = (e: MouseEvent) => {
      if (e.target !== renderer.domElement) return;
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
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

          if (u.type === 'moon') {
            const parentName = PARENT_NAMES_FR[u.parentName] || u.parentName;
            setHoveredBodyName(`${u.name} (Lune de ${parentName})`);
          } else if (u.type === 'dwarf') {
            setHoveredBodyName(`${u.name} (Planète Naine)`);
          } else {
            setHoveredBodyName(u.name || u.frenchName || null);
          }
        } else {
          setHoverTooltip(null);
          setHoveredBodyName(null);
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
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      // Zoom out can go up to 1450 (Only at maximum zoom-out > 650 is the Milky Way revealed)
      spherical.radius = Math.max(8, Math.min(1450, spherical.radius + e.deltaY * 0.45));
      setIsGalaxyView(spherical.radius >= 650);
    };

    const onClick = (e: MouseEvent) => {
      if (Math.abs(e.clientX - prevMouseX) > 4 || Math.abs(e.clientY - prevMouseY) > 4) return;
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
          focusOnBody(bodyId);
          // Set zoom radius according to object type
          const entry = allBodiesMap.get(bodyId);
          if (entry) {
            if (entry.type === 'sun') spherical.radius = 120;
            else if (entry.type === 'planet') spherical.radius = 28;
            else if (entry.type === 'dwarf') spherical.radius = 16;
            else if (entry.type === 'moon') spherical.radius = 8;
          }
        }
      } else {
        // Click outside closes floating label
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

    const animate = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      const speedFactor = isPlayingRef.current ? simSpeedRef.current : 0;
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

      // Rotate Sun & Pulsate
      if (sunMeshRef.current) {
        sunMeshRef.current.rotation.y += 0.003 * (isPlayingRef.current ? 1 : 0);
      }
      if (sunGlowRef.current) {
        const pulse = 1 + Math.sin(time * 0.002) * 0.04;
        sunGlowRef.current.scale.set(pulse, pulse, pulse);
      }

      // Rotate Earth Clouds
      if (earthCloudsRef.current) {
        earthCloudsRef.current.rotation.y += 0.0015;
      }

      // Move Planets
      PLANETS_DATA.forEach(planet => {
        const item = allBodiesMap.get(planet.id);
        if (!item) return;
        const group = item.group as THREE.Group;
        const data = group.userData;
        if (data.orbitRadius3D) {
          data.currentAngle += (data.orbitSpeed || 0.01) * speedFactor * 0.6;
          group.position.set(
            Math.cos(data.currentAngle) * data.orbitRadius3D,
            0,
            Math.sin(data.currentAngle) * data.orbitRadius3D
          );
          group.children.forEach(child => {
            if (child instanceof THREE.Mesh && child.userData.type === 'planet') {
              child.rotation.y += (data.rotationSpeed || 0.01) * (isPlayingRef.current ? 1 : 0.05);
            }
          });
        }
      });

      // Move Dwarf Planets
      DWARF_PLANETS.forEach(dp => {
        const item = allBodiesMap.get(dp.id);
        if (!item) return;
        const group = item.group as THREE.Group;
        const data = group.userData;
        if (data.orbitRadius3D) {
          data.currentAngle += (data.orbitSpeed || 0.002) * speedFactor * 0.6;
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

      // Move Moons around parent planets
      MOONS_CATALOG.forEach(moon => {
        const item = allBodiesMap.get(moon.id);
        if (!item) return;
        const group = item.group as THREE.Group;
        const mData = group.userData;
        if (mData.orbitRadiusRelative) {
          mData.currentAngle += (mData.speed || 0.04) * speedFactor * 0.8;
          const r = mData.orbitRadiusRelative;
          group.position.set(
            Math.cos(mData.currentAngle) * r,
            Math.sin(mData.currentAngle * 0.5) * (r * 0.15),
            Math.sin(mData.currentAngle) * r
          );
        }
        group.visible = showMoonsRef.current;
      });

      // Orbits Visibility
      if (orbitLinesRef.current) {
        orbitLinesRef.current.visible = showOrbitsRef.current;
      }
      if (dwarfOrbitsRef.current) {
        dwarfOrbitsRef.current.visible = showOrbitsRef.current && showDwarfPlanetsRef.current;
      }

      // Camera Tracking on Focused Body
      const focusedId = focusedBodyRef.current;
      if (focusedId !== 'sun') {
        const targetEntry = allBodiesMap.get(focusedId);
        if (targetEntry) {
          targetEntry.group.getWorldPosition(_tempWorldPos);
          cameraTarget.lerp(_tempWorldPos, 1 - Math.exp(-6 * dt));

          // Project 3D position to 2D screen coordinates for floating label
          _screenPos.copy(_tempWorldPos);
          _screenPos.project(camera);
          const screenX = ((_screenPos.x + 1) * window.innerWidth) / 2;
          const screenY = ((-_screenPos.y + 1) * window.innerHeight) / 2;
          setLabelScreenPos({ x: screenX, y: screenY });
        }
      }

      const cx = cameraTarget.x + spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
      const cy = cameraTarget.y + spherical.radius * Math.cos(spherical.phi);
      const cz = cameraTarget.z + spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);

      _targetCamPos.set(cx, cy, cz);
      camera.position.lerp(_targetCamPos, 1 - Math.exp(-6 * dt));
      camera.lookAt(cameraTarget);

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
      renderer.dispose();
      container.innerHTML = '';
    };
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#010206] select-none">
      
      {/* Three.js Canvas Container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* TOP-LEFT: Back to Menu & Observatoire Title */}
      <div className="absolute top-5 left-6 z-30 flex items-center gap-3">
        <button
          onClick={() => {
            soundEngine.playClickSound();
            onBackToMenu();
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400 text-slate-200 hover:text-white transition-all cursor-pointer backdrop-blur-md shadow-xl group"
        >
          <ArrowLeft className="w-4 h-4 text-cyan-400 group-hover:-translate-x-1 transition-transform" />
          <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">{t('backToMenu')}</span>
        </button>

        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-xs text-cyan-200 font-orbitron backdrop-blur-md">
          <OrbitIcon className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '12s' }} />
          <span>{t('card1Title')}</span>
        </div>

        {/* Galaxy Notification Banner when zoomed out */}
        {isGalaxyView && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-purple-950/90 border border-purple-500/50 text-xs text-purple-200 font-orbitron backdrop-blur-md shadow-xl animate-pulse">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{t('galaxyViewBanner')}</span>
          </div>
        )}
      </div>

      {/* TOP-RIGHT: Language Switch, Settings, Sound Toggle, Fullscreen & Cinema Mode */}
      <div className="absolute top-5 right-6 z-30 flex items-center gap-2">
        {/* Language switch button */}
        <button
          onClick={() => {
            soundEngine.playClickSound();
            toggleLanguage();
          }}
          className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 hover:border-indigo-400 text-slate-200 hover:text-white transition-all cursor-pointer backdrop-blur-md shadow-lg flex items-center gap-1.5"
          title={language === 'fr' ? "Switch to English" : "Passer en Français"}
        >
          <Globe className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-orbitron font-semibold">{language === 'fr' ? 'EN 🇬🇧' : 'FR 🇫🇷'}</span>
        </button>

        {/* Global Settings button */}
        <button
          onClick={() => {
            soundEngine.playClickSound();
            openSettings();
          }}
          className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-700 hover:border-purple-400 text-slate-200 hover:text-white transition-all cursor-pointer backdrop-blur-md shadow-lg"
          title={t('settings')}
        >
          <Sliders className="w-4 h-4 text-purple-400" />
        </button>

        <button
          onClick={toggleFullscreen}
          className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-700 hover:border-cyan-400 text-slate-200 hover:text-white transition-all cursor-pointer backdrop-blur-md shadow-lg flex items-center gap-1.5"
          title={isFullscreen ? t('windowed') : t('fullscreen')}
        >
          {isFullscreen ? <Minimize className="w-4 h-4 text-cyan-400" /> : <Maximize className="w-4 h-4 text-cyan-400" />}
          <span className="hidden lg:inline text-xs font-orbitron font-semibold">{isFullscreen ? t('windowed') : t('fullscreen')}</span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClickSound();
            onToggleMute();
          }}
          className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-700 hover:border-purple-400 text-slate-200 hover:text-white transition-all cursor-pointer backdrop-blur-md shadow-lg"
          title={isMuted ? t('soundActive') : t('soundMuted')}
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-purple-400" /> : <Volume2 className="w-4 h-4 text-purple-300" />}
        </button>

        <button
          onClick={() => setIsHudCollapsed(!isHudCollapsed)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700 hover:border-cyan-400 text-slate-200 text-xs font-orbitron transition-all cursor-pointer backdrop-blur-md shadow-lg"
          title="Afficher/masquer les contrôles"
        >
          {isHudCollapsed ? <ChevronUp className="w-4 h-4 text-cyan-400" /> : <ChevronDown className="w-4 h-4 text-cyan-400" />}
          <span className="hidden md:inline">{isHudCollapsed ? "Commandes" : "Masquer"}</span>
        </button>
      </div>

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
                  className="w-3.5 h-3.5 rounded-full ring-2 ring-white/40 shadow-lg shrink-0 animate-pulse"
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

      {/* INTERACTIVE FLOATING PLANET / DWARF / MOON LABEL */}
      {selectedBodyInfo && (
        <div 
          className="absolute z-40 w-80 sm:w-96 rounded-2xl bg-[#070e1e]/95 border-2 border-cyan-400/70 p-5 shadow-2xl glow-cyan backdrop-blur-xl transition-all duration-150"
          style={{
            top: labelScreenPos ? Math.max(70, Math.min(window.innerHeight - 340, labelScreenPos.y - 140)) : '100px',
            left: labelScreenPos ? Math.max(20, Math.min(window.innerWidth - 380, labelScreenPos.x + 30)) : '40px',
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-cyan-900/60 mb-3">
            <div className="flex items-center gap-2.5">
              <span
                className="w-3.5 h-3.5 rounded-full shadow-md"
                style={{ backgroundColor: selectedBodyInfo.color }}
              />
              <div>
                <h4 className="text-xl font-black text-white font-orbitron tracking-wide">
                  {selectedBodyInfo.frenchName}
                </h4>
                <span className="text-[10px] text-cyan-400 font-orbitron font-semibold uppercase">
                  {selectedBodyInfo.categoryLabel}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedBodyInfo(null)}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-2 text-[11px] mb-3">
            {selectedBodyInfo.metrics.map((m, idx) => (
              <div key={idx} className="p-2 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-slate-400 block font-orbitron text-[10px]">{m.label} :</span>
                <span className="font-bold text-cyan-300 font-orbitron">{m.value}</span>
              </div>
            ))}
          </div>

          {/* Highlight Fact */}
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-[11px] text-slate-300 mb-4 leading-relaxed">
            ✦ {selectedBodyInfo.description}
          </div>

          {/* Action button: Surface 360° (If applicable) */}
          {selectedBodyInfo.canExploreSurface && onExplorePlanetSurface && (
            <button
              onClick={() => {
                soundEngine.playWarpSound();
                onExplorePlanetSurface(selectedBodyInfo.id);
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-orbitron text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg glow-blue"
            >
              <Compass className="w-4 h-4" />
              <span>Explorer la Surface à 360°</span>
            </button>
          )}
        </div>
      )}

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
            
            {/* Category Tabs: Planètes (8) / Planètes Naines (11) / Lunes Principales */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 text-xs">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSelectorCategory('planets');
                  }}
                  className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border ${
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
                  className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border ${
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
                  className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 border ${
                    selectorCategory === 'moons'
                      ? 'bg-purple-600 text-white border-purple-300 shadow-md'
                      : 'bg-slate-900/60 text-purple-300 border-purple-900/60 hover:border-purple-400'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Lunes (50+)</span>
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-2 text-[10px] text-slate-400 font-orbitron">
                <span>Cliquez pour cibler & zoomer</span>
              </div>
            </div>

            {/* Row 1: Planet / Dwarf / Moon Quick Selector Carousel */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
              
              {/* PLANETS LIST */}
              {selectorCategory === 'planets' && (
                <>
                  <button
                    onClick={() => focusOnBody('sun')}
                    className={`px-3 py-1 rounded-lg font-orbitron text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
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
                        onClick={() => focusOnBody(p.id)}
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
                        onClick={() => focusOnBody(dp.id)}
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
                        onClick={() => focusOnBody(moon.id)}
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

            </div>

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
                  <span>{isPlaying ? 'Pause' : 'Lecture'}</span>
                </button>

                <div className="flex items-center gap-2 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800">
                  <span className="font-orbitron text-[10px] text-slate-400">Vitesse</span>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={simSpeed}
                    onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
                    className="w-20 accent-cyan-400 cursor-pointer"
                  />
                  <span className="font-orbitron font-bold text-cyan-400 text-xs w-6">{simSpeed}x</span>
                </div>

                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    focusOnBody('sun');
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
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-orbitron transition-all cursor-pointer ${
                    showMoons
                      ? 'bg-purple-950/80 border-purple-400 text-purple-300'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400'
                  }`}
                  title={language === 'fr' ? "Afficher/masquer les 50+ lunes du système solaire" : "Toggle 50+ moons"}
                >
                  <span>{t('moons')}</span>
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

    </div>
  );
};
