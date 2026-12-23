import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  Camera,
  CameraOff,
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  Download,
  Globe2,
  Grid,
  Orbit,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Sun,
  Tag,
  X,
} from 'lucide-react';
import { PLANETS_DATA, PlanetData } from '../data/solarSystemData';
import {
  computeSolarSystemEphemeris,
  ephemerisLongitudeToSceneAngle,
} from '../utils/ephemeris';
import {
  createEarthCloudTexture,
  createEarthTexture,
  createJupiterTexture,
  createMarsTexture,
  createMercuryTexture,
  createMoonTexture,
  createNeptuneTexture,
  createSaturnRingTexture,
  createSaturnTexture,
  createSunTexture,
  createUranusRingTexture,
  createUranusTexture,
  createVenusTexture,
} from '../utils/threeTextures';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';

interface ArPlanetaryOrbitsModalProps {
  onBack: () => void;
  onOpenArConstellations?: () => void;
  onExplorePlanetSurface?: (planetId: string) => void;
}

interface ArOrbitSpec {
  orbitRadius: number;
  planetRadius: number;
  inclinationDeg: number;
  orbitColor: string;
}

// Balanced compressed radii so all 8 planetary orbits read clearly over a live camera feed
const AR_ORBIT_SPECS: Record<string, ArOrbitSpec> = {
  mercury: { orbitRadius: 1.55, planetRadius: 0.12, inclinationDeg: 7.0, orbitColor: '#cbd5e1' },
  venus: { orbitRadius: 2.18, planetRadius: 0.19, inclinationDeg: 3.4, orbitColor: '#fcd34d' },
  earth: { orbitRadius: 2.95, planetRadius: 0.21, inclinationDeg: 0.0, orbitColor: '#38bdf8' },
  mars: { orbitRadius: 3.72, planetRadius: 0.16, inclinationDeg: 1.85, orbitColor: '#fb7185' },
  jupiter: { orbitRadius: 5.25, planetRadius: 0.48, inclinationDeg: 1.3, orbitColor: '#fdba74' },
  saturn: { orbitRadius: 6.75, planetRadius: 0.41, inclinationDeg: 2.49, orbitColor: '#fde68a' },
  uranus: { orbitRadius: 8.15, planetRadius: 0.29, inclinationDeg: 0.77, orbitColor: '#67e8f9' },
  neptune: { orbitRadius: 9.45, planetRadius: 0.28, inclinationDeg: 1.77, orbitColor: '#818cf8' },
};

const SPEED_OPTIONS = [
  { key: 'realtime', daysPerSec: 1 / 86400, labelFr: 'Réel', labelEn: 'Live' },
  { key: '1x', daysPerSec: 8, labelFr: '8 j/s', labelEn: '8 d/s' },
  { key: '10x', daysPerSec: 45, labelFr: '45 j/s', labelEn: '45 d/s' },
  { key: '60x', daysPerSec: 180, labelFr: '180 j/s', labelEn: '180 d/s' },
] as const;

type SpeedKey = (typeof SPEED_OPTIONS)[number]['key'];

// Module-scope reusable scratch objects (zero GC pressure in render loop)
const _projVec = new THREE.Vector3();
const _worldPos = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();
const _dummyObj = new THREE.Object3D();
const _tempColor = new THREE.Color();

function parseAxialTiltDeg(raw: string | undefined): number {
  if (!raw) return 0;
  const match = raw.replace(',', '.').match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

function createRadialRingGeometry(
  innerRadius: number,
  outerRadius: number,
  thetaSegments = 64
): THREE.RingGeometry {
  const geo = new THREE.RingGeometry(innerRadius, outerRadius, thetaSegments, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const span = Math.max(0.0001, outerRadius - innerRadius);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const radius = Math.sqrt(x * x + y * y);
    const u = Math.min(1, Math.max(0, (radius - innerRadius) / span));
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createPlanetSurfaceTexture(planetId: string): THREE.CanvasTexture | null {
  switch (planetId) {
    case 'mercury':
      return createMercuryTexture();
    case 'venus':
      return createVenusTexture();
    case 'earth':
      return createEarthTexture();
    case 'mars':
      return createMarsTexture();
    case 'jupiter':
      return createJupiterTexture();
    case 'saturn':
      return createSaturnTexture();
    case 'uranus':
      return createUranusTexture();
    case 'neptune':
      return createNeptuneTexture();
    default:
      return null;
  }
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface PlanetNodeEntry {
  planet: PlanetData;
  spec: ArOrbitSpec;
  inclinationGroup: THREE.Group;
  orbitMesh: THREE.Mesh;
  orbitMat: THREE.MeshBasicMaterial;
  pivotGroup: THREE.Group;
  spinGroup: THREE.Group;
  hitMesh: THREE.Mesh;
  cloudMesh?: THREE.Mesh;
  moonPivot?: THREE.Group;
  angleRad: number;
  distanceAu: number;
  longitudeDeg: number;
}

interface DeviceOrientationEventWithPermission extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export const ArPlanetaryOrbitsModal: React.FC<ArPlanetaryOrbitsModalProps> = ({
  onBack,
  onOpenArConstellations,
  onExplorePlanetSurface,
}) => {
  const { language } = useSettings();
  const isEn = language === 'en';

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const labelElsRef = useRef<Record<string, HTMLButtonElement | null>>({});

  // Camera state
  const [cameraPreferred, setCameraPreferred] = useState<boolean>(true);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraStatus, setCameraStatus] = useState<string>(
    isEn ? 'Starting camera feed...' : 'Initialisation du flux caméra...'
  );

  // AR view / placement state
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedKey, setSpeedKey] = useState<SpeedKey>('1x');
  const [scale, setScale] = useState<number>(1.0);
  const [heightOffset, setHeightOffset] = useState<number>(0);
  const [cameraDim, setCameraDim] = useState<number>(0.18);
  const [showOrbits, setShowOrbits] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [showAsteroids, setShowAsteroids] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [selectedPlanetId, setSelectedPlanetId] = useState<string | null>(null);
  const [gyroSupported, setGyroSupported] = useState<boolean>(false);
  const [gyroEnabled, setGyroEnabled] = useState<boolean>(false);
  const [simDateDisplay, setSimDateDisplay] = useState<string>(() =>
    new Date().toLocaleDateString(isEn ? 'en-US' : 'fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  );
  const [selectedTelemetry, setSelectedTelemetry] = useState<{
    distanceAu: number;
    longitudeDeg: number;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Mutable refs for the animation loop (keeps WebGL mounted across React state updates)
  const targetTiltRef = useRef<{ yaw: number; pitch: number; distance: number }>({
    yaw: 0.45,
    pitch: 0.56,
    distance: 15.5,
  });
  const currentTiltRef = useRef<{ yaw: number; pitch: number; distance: number }>({
    yaw: 0.45,
    pitch: 0.56,
    distance: 15.5,
  });
  const gyroBaseRef = useRef<{ beta: number; gamma: number; alpha: number } | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startYaw: number;
    startPitch: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startYaw: 0.45,
    startPitch: 0.56,
    moved: false,
  });

  const isPlayingRef = useRef(isPlaying);
  const speedKeyRef = useRef(speedKey);
  const scaleRef = useRef(scale);
  const heightOffsetRef = useRef(heightOffset);
  const showOrbitsRef = useRef(showOrbits);
  const showLabelsRef = useRef(showLabels);
  const showAsteroidsRef = useRef(showAsteroids);
  const showGridRef = useRef(showGrid);
  const selectedIdRef = useRef<string | null>(selectedPlanetId);
  const simDateMsRef = useRef<number>(Date.now());
  const isEnRef = useRef(isEn);
  const planetEntriesRef = useRef<PlanetNodeEntry[]>([]);
  const lastUiSyncRef = useRef<number>(0);

  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
  useEffect(() => { speedKeyRef.current = speedKey; }, [speedKey]);
  useEffect(() => { scaleRef.current = scale; }, [scale]);
  useEffect(() => { heightOffsetRef.current = heightOffset; }, [heightOffset]);
  useEffect(() => { showOrbitsRef.current = showOrbits; }, [showOrbits]);
  useEffect(() => { showLabelsRef.current = showLabels; }, [showLabels]);
  useEffect(() => { showAsteroidsRef.current = showAsteroids; }, [showAsteroids]);
  useEffect(() => { showGridRef.current = showGrid; }, [showGrid]);
  useEffect(() => { selectedIdRef.current = selectedPlanetId; }, [selectedPlanetId]);
  useEffect(() => { isEnRef.current = isEn; }, [isEn]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3200);
  }, []);

  // Detect gyroscope availability
  useEffect(() => {
    if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      setGyroSupported(true);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async (preferredFacing: 'environment' | 'user') => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraActive(false);
      setCameraStatus(
        isEnRef.current
          ? 'Camera unavailable — AR preview mode active (drag to orbit).'
          : 'Caméra indisponible — Aperçu RA actif (glissez pour orienter).'
      );
      return;
    }

    stopCamera();
    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: preferredFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch {
        // Fallback to any available camera if the preferred facing mode fails on desktop
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
      setCameraStatus(
        isEnRef.current
          ? preferredFacing === 'environment'
            ? 'Live rear camera active'
            : 'Live front camera active'
          : preferredFacing === 'environment'
            ? 'Caméra arrière en direct active'
            : 'Caméra frontale en direct active'
      );
    } catch {
      setCameraActive(false);
      setCameraStatus(
        isEnRef.current
          ? 'Camera permission denied — Interactive dark AR preview active.'
          : 'Accès caméra refusé — Aperçu RA interactif actif.'
      );
    }
  }, [stopCamera]);

  useEffect(() => {
    if (cameraPreferred) {
      void startCamera(facingMode);
    } else {
      stopCamera();
      setCameraStatus(
        isEnRef.current ? 'Camera paused — Dark AR backdrop' : 'Caméra en pause — Fond sombre RA'
      );
    }
    return () => {
      stopCamera();
    };
  }, [cameraPreferred, facingMode, startCamera, stopCamera]);

  // Device orientation listener (optional gyroscope tracking)
  useEffect(() => {
    if (!gyroEnabled) {
      gyroBaseRef.current = null;
      return;
    }

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const beta = event.beta ?? 0;
      const gamma = event.gamma ?? 0;
      const alpha = event.alpha ?? 0;
      if (!gyroBaseRef.current) {
        gyroBaseRef.current = { beta, gamma, alpha };
        return;
      }
      const dGamma = THREE.MathUtils.degToRad(gamma - gyroBaseRef.current.gamma);
      const dBeta = THREE.MathUtils.degToRad(beta - gyroBaseRef.current.beta);
      const dAlpha = THREE.MathUtils.degToRad(alpha - gyroBaseRef.current.alpha);
      targetTiltRef.current.yaw = THREE.MathUtils.clamp(
        0.45 + dGamma * 1.1 + dAlpha * 0.4,
        -Math.PI * 2,
        Math.PI * 2
      );
      targetTiltRef.current.pitch = THREE.MathUtils.clamp(0.56 + dBeta * 0.9, 0.08, 1.48);
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [gyroEnabled]);

  const handleToggleGyro = async () => {
    soundEngine.playClickSound();
    if (gyroEnabled) {
      setGyroEnabled(false);
      return;
    }
    const doe = window.DeviceOrientationEvent as unknown as
      | DeviceOrientationEventWithPermission
      | undefined;
    if (doe && typeof doe.requestPermission === 'function') {
      try {
        const res = await doe.requestPermission();
        if (res !== 'granted') {
          showToast(
            isEn
              ? 'Motion sensor permission was declined.'
              : 'Autorisation du capteur de mouvement refusée.'
          );
          return;
        }
      } catch {
        showToast(
          isEn
            ? 'Unable to enable motion sensor.'
            : 'Impossible d’activer le capteur de mouvement.'
        );
        return;
      }
    }
    gyroBaseRef.current = null;
    setGyroEnabled(true);
    showToast(
      isEn
        ? 'Tilt your device to explore the floating orbits.'
        : 'Inclinez votre appareil pour orienter les orbites en RA.'
    );
  };

  // Build transparent Three.js WebGL scene layered over the live video feed
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 180);
    camera.position.set(0, 7.8, 13.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.background = 'transparent';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Studio environment map for crisp rim highlights on planets against bright camera feeds
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Disposables registry
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    // Lighting rig: warm solar key + cool hemisphere fill
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.78);
    scene.add(hemiLight);

    const sunPoint = new THREE.PointLight(0xffe7b8, 2.6, 65, 1.0);
    sunPoint.position.set(0, 0, 0);
    scene.add(sunPoint);

    const rimDir = new THREE.DirectionalLight(0x93c5fd, 0.65);
    rimDir.position.set(-10, 12, -8);
    scene.add(rimDir);

    // Master floating holographic Solar System group
    const rootGroup = new THREE.Group();
    rootGroup.name = 'AstroMa_AR_SolarSystem';
    scene.add(rootGroup);

    // Ecliptic polar reference grid (subtle cyan concentric rings + crosshair lines)
    const gridGroup = new THREE.Group();
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    materials.push(gridMat);
    [2.5, 5.0, 7.5, 10.0].forEach((r) => {
      const gGeo = new THREE.RingGeometry(r - 0.015, r + 0.015, 72);
      gGeo.rotateX(-Math.PI / 2);
      geometries.push(gGeo);
      const ring = new THREE.Mesh(gGeo, gridMat);
      ring.position.y = -0.35;
      gridGroup.add(ring);
    });
    const axisPoints = [
      new THREE.Vector3(-10.4, -0.35, 0),
      new THREE.Vector3(10.4, -0.35, 0),
      new THREE.Vector3(0, -0.35, -10.4),
      new THREE.Vector3(0, -0.35, 10.4),
    ];
    const axisGeo = new THREE.BufferGeometry().setFromPoints(axisPoints);
    geometries.push(axisGeo);
    const axisMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
    });
    materials.push(axisMat);
    gridGroup.add(new THREE.LineSegments(axisGeo, axisMat));

    // Anchor pedestal glow ring directly below the Sun
    const anchorGeo = new THREE.RingGeometry(0.65, 0.92, 48);
    anchorGeo.rotateX(-Math.PI / 2);
    geometries.push(anchorGeo);
    const anchorMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    materials.push(anchorMat);
    const anchorRing = new THREE.Mesh(anchorGeo, anchorMat);
    anchorRing.position.y = -0.34;
    gridGroup.add(anchorRing);
    rootGroup.add(gridGroup);

    // Sun core + additive corona shell
    const sunGroup = new THREE.Group();
    const sunTex = createSunTexture();
    sunTex.colorSpace = THREE.SRGBColorSpace;
    sunTex.anisotropy = maxAnisotropy;
    textures.push(sunTex);

    const sunGeo = new THREE.SphereGeometry(0.86, 36, 28);
    geometries.push(sunGeo);
    const sunMat = new THREE.MeshStandardMaterial({
      map: sunTex,
      emissive: new THREE.Color('#ffaa22'),
      emissiveMap: sunTex,
      emissiveIntensity: 1.05,
      roughness: 0.45,
      metalness: 0.0,
    });
    materials.push(sunMat);
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunGroup.add(sunMesh);

    const coronaGeo = new THREE.SphereGeometry(1.12, 28, 22);
    geometries.push(coronaGeo);
    const coronaMat = new THREE.MeshBasicMaterial({
      color: '#ffbe4d',
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materials.push(coronaMat);
    sunGroup.add(new THREE.Mesh(coronaGeo, coronaMat));
    rootGroup.add(sunGroup);

    // Main Asteroid Belt (InstancedMesh between Mars and Jupiter)
    const asteroidCount = 140;
    const astGeo = new THREE.DodecahedronGeometry(0.036, 0);
    geometries.push(astGeo);
    const astMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.15,
    });
    materials.push(astMat);
    const asteroidBelt = new THREE.InstancedMesh(astGeo, astMat, asteroidCount);
    const rand = seededRandom(424242);
    for (let i = 0; i < asteroidCount; i++) {
      const theta = rand() * Math.PI * 2;
      const radius = 4.2 + rand() * 0.58;
      const y = (rand() - 0.5) * 0.22;
      const s = 0.65 + rand() * 0.9;
      _dummyObj.position.set(Math.cos(theta) * radius, y, Math.sin(theta) * radius);
      _dummyObj.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      _dummyObj.scale.set(s, s * (0.7 + rand() * 0.5), s);
      _dummyObj.updateMatrix();
      asteroidBelt.setMatrixAt(i, _dummyObj.matrix);
      const shade = 0.52 + rand() * 0.34;
      _tempColor.setRGB(shade, shade * 0.94, shade * 0.86);
      asteroidBelt.setColorAt(i, _tempColor);
    }
    asteroidBelt.instanceMatrix.needsUpdate = true;
    if (asteroidBelt.instanceColor) asteroidBelt.instanceColor.needsUpdate = true;
    asteroidBelt.computeBoundingSphere();
    rootGroup.add(asteroidBelt);

    // Build all 8 planets + inclined orbital torus rings
    const initialEph = computeSolarSystemEphemeris(simDateMsRef.current);
    const entries: PlanetNodeEntry[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    PLANETS_DATA.forEach((planet) => {
      const spec = AR_ORBIT_SPECS[planet.id];
      if (!spec) return;

      const inclinationGroup = new THREE.Group();
      inclinationGroup.rotation.z = THREE.MathUtils.degToRad(spec.inclinationDeg);
      rootGroup.add(inclinationGroup);

      // High-visibility luminous orbit ring for AR legibility over video
      const orbitGeo = new THREE.TorusGeometry(spec.orbitRadius, 0.022, 10, 128);
      orbitGeo.rotateX(Math.PI / 2);
      geometries.push(orbitGeo);
      const orbitMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(spec.orbitColor),
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      });
      materials.push(orbitMat);
      const orbitMesh = new THREE.Mesh(orbitGeo, orbitMat);
      inclinationGroup.add(orbitMesh);

      const pivotGroup = new THREE.Group();
      inclinationGroup.add(pivotGroup);

      const spinGroup = new THREE.Group();
      spinGroup.rotation.z = THREE.MathUtils.degToRad(parseAxialTiltDeg(planet.axialTilt));
      pivotGroup.add(spinGroup);

      const tex = createPlanetSurfaceTexture(planet.id);
      if (tex) {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAnisotropy;
        textures.push(tex);
      }

      const bodyGeo = new THREE.SphereGeometry(spec.planetRadius, 32, 24);
      geometries.push(bodyGeo);
      const bodyMat = new THREE.MeshStandardMaterial({
        map: tex ?? undefined,
        color: tex ? 0xffffff : new THREE.Color(planet.colors.primary),
        roughness: planet.type === 'gazeuse' ? 0.65 : 0.78,
        metalness: 0.06,
        emissive: new THREE.Color(planet.colors.primary),
        emissiveIntensity: 0.14,
      });
      materials.push(bodyMat);
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.userData = { planetId: planet.id };
      spinGroup.add(bodyMesh);
      hitMeshes.push(bodyMesh);

      // Earth clouds & Moon
      let cloudMesh: THREE.Mesh | undefined;
      let moonPivot: THREE.Group | undefined;
      if (planet.id === 'earth') {
        const cloudTex = createEarthCloudTexture();
        cloudTex.colorSpace = THREE.SRGBColorSpace;
        textures.push(cloudTex);
        const cloudGeo = new THREE.SphereGeometry(spec.planetRadius * 1.03, 28, 20);
        geometries.push(cloudGeo);
        const cloudMat = new THREE.MeshStandardMaterial({
          map: cloudTex,
          transparent: true,
          opacity: 0.52,
          depthWrite: false,
          roughness: 1.0,
        });
        materials.push(cloudMat);
        cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
        spinGroup.add(cloudMesh);

        moonPivot = new THREE.Group();
        const moonTex = createMoonTexture();
        moonTex.colorSpace = THREE.SRGBColorSpace;
        textures.push(moonTex);
        const moonGeo = new THREE.SphereGeometry(0.056, 18, 14);
        geometries.push(moonGeo);
        const moonMat = new THREE.MeshStandardMaterial({
          map: moonTex,
          roughness: 0.9,
          metalness: 0.02,
          emissive: new THREE.Color('#94a3b8'),
          emissiveIntensity: 0.08,
        });
        materials.push(moonMat);
        const moonMesh = new THREE.Mesh(moonGeo, moonMat);
        moonMesh.position.set(0.39, 0.03, 0);
        moonPivot.add(moonMesh);

        const moonOrbitGeo = new THREE.RingGeometry(0.382, 0.398, 48);
        moonOrbitGeo.rotateX(-Math.PI / 2);
        geometries.push(moonOrbitGeo);
        const moonOrbitMat = new THREE.MeshBasicMaterial({
          color: 0xe2e8f0,
          transparent: true,
          opacity: 0.4,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        materials.push(moonOrbitMat);
        moonPivot.add(new THREE.Mesh(moonOrbitGeo, moonOrbitMat));
        pivotGroup.add(moonPivot);
      }

      // Saturn & Uranus rings
      if (planet.id === 'saturn') {
        const ringTex = createSaturnRingTexture();
        ringTex.colorSpace = THREE.SRGBColorSpace;
        ringTex.anisotropy = maxAnisotropy;
        textures.push(ringTex);
        const ringGeo = createRadialRingGeometry(spec.planetRadius * 1.32, spec.planetRadius * 2.38, 72);
        geometries.push(ringGeo);
        const ringMat = new THREE.MeshStandardMaterial({
          map: ringTex,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          roughness: 0.72,
          depthWrite: false,
        });
        materials.push(ringMat);
        spinGroup.add(new THREE.Mesh(ringGeo, ringMat));
      } else if (planet.id === 'uranus') {
        const ringTex = createUranusRingTexture();
        ringTex.colorSpace = THREE.SRGBColorSpace;
        textures.push(ringTex);
        const ringGeo = createRadialRingGeometry(spec.planetRadius * 1.42, spec.planetRadius * 1.9, 64);
        geometries.push(ringGeo);
        const ringMat = new THREE.MeshStandardMaterial({
          map: ringTex,
          transparent: true,
          opacity: 0.6,
          side: THREE.DoubleSide,
          roughness: 0.8,
          depthWrite: false,
        });
        materials.push(ringMat);
        spinGroup.add(new THREE.Mesh(ringGeo, ringMat));
      }

      const bodyEph = initialEph.bodies[planet.id];
      const angleRad = bodyEph ? ephemerisLongitudeToSceneAngle(bodyEph.longitudeDeg) : 0;
      pivotGroup.position.set(
        Math.cos(angleRad) * spec.orbitRadius,
        0,
        Math.sin(angleRad) * spec.orbitRadius
      );

      entries.push({
        planet,
        spec,
        inclinationGroup,
        orbitMesh,
        orbitMat,
        pivotGroup,
        spinGroup,
        hitMesh: bodyMesh,
        cloudMesh,
        moonPivot,
        angleRad,
        distanceAu: bodyEph?.radiusAu ?? 1,
        longitudeDeg: bodyEph?.longitudeDeg ?? 0,
      });
    });

    planetEntriesRef.current = entries;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Resize handling
    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Click / tap raycasting onto 3D planets
    const handleCanvasClick = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const pid = hits[0].object.userData?.planetId as string | undefined;
        if (pid) {
          soundEngine.playClickSound();
          setSelectedPlanetId((prev) => (prev === pid ? null : pid));
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.closest('[data-ar-ui]')) return;
      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startYaw: targetTiltRef.current.yaw,
        startPitch: targetTiltRef.current.pitch,
        moved: false,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active || e.pointerId !== dragRef.current.pointerId) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragRef.current.moved = true;
      }
      targetTiltRef.current.yaw = dragRef.current.startYaw - dx * 0.0065;
      targetTiltRef.current.pitch = THREE.MathUtils.clamp(
        dragRef.current.startPitch + dy * 0.0055,
        0.04,
        1.5
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragRef.current.active || e.pointerId !== dragRef.current.pointerId) return;
      const wasClick = !dragRef.current.moved;
      dragRef.current.active = false;
      if (wasClick) {
        handleCanvasClick(e.clientX, e.clientY);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement)?.closest('[data-ar-ui]')) return;
      targetTiltRef.current.distance = THREE.MathUtils.clamp(
        targetTiltRef.current.distance + e.deltaY * 0.012,
        6.5,
        28.0
      );
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: true });

    // Animation loop (paced with afterDraw on software WebGL)
    let frameId = 0;
    let lastTime = performance.now();
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      // Advance ephemeris date smoothly when playing
      if (isPlayingRef.current) {
        const speedOpt = SPEED_OPTIONS.find((s) => s.key === speedKeyRef.current) ?? SPEED_OPTIONS[1];
        simDateMsRef.current += speedOpt.daysPerSec * 86400000 * dt;
      }

      // Smooth exponential damping for camera orbit & AR hologram placement
      const smooth = 1 - Math.exp(-8.5 * dt);
      currentTiltRef.current.yaw += (targetTiltRef.current.yaw - currentTiltRef.current.yaw) * smooth;
      currentTiltRef.current.pitch += (targetTiltRef.current.pitch - currentTiltRef.current.pitch) * smooth;
      currentTiltRef.current.distance +=
        (targetTiltRef.current.distance - currentTiltRef.current.distance) * smooth;

      const dist = currentTiltRef.current.distance;
      const pitch = currentTiltRef.current.pitch;
      const yaw = currentTiltRef.current.yaw;
      camera.position.set(
        Math.sin(yaw) * Math.cos(pitch) * dist,
        Math.sin(pitch) * dist,
        Math.cos(yaw) * Math.cos(pitch) * dist
      );
      camera.lookAt(0, heightOffsetRef.current, 0);

      rootGroup.scale.setScalar(
        THREE.MathUtils.lerp(rootGroup.scale.x, scaleRef.current, smooth)
      );
      rootGroup.position.y = THREE.MathUtils.lerp(
        rootGroup.position.y,
        heightOffsetRef.current,
        smooth
      );

      // Visibility toggles
      gridGroup.visible = showGridRef.current;
      asteroidBelt.visible = showAsteroidsRef.current;
      asteroidBelt.rotation.y += dt * 0.035;
      sunMesh.rotation.y += dt * 0.14;

      // Update planets using real J2000.0 Keplerian ephemeris
      const snapshot = computeSolarSystemEphemeris(simDateMsRef.current);
      const selectedId = selectedIdRef.current;
      const viewportW = Math.max(1, container.clientWidth);
      const viewportH = Math.max(1, container.clientHeight);

      entries.forEach((entry) => {
        const bodyEph = snapshot.bodies[entry.planet.id];
        if (bodyEph) {
          entry.angleRad = ephemerisLongitudeToSceneAngle(bodyEph.longitudeDeg);
          entry.distanceAu = bodyEph.radiusAu;
          entry.longitudeDeg = bodyEph.longitudeDeg;
        }
        entry.pivotGroup.position.set(
          Math.cos(entry.angleRad) * entry.spec.orbitRadius,
          0,
          Math.sin(entry.angleRad) * entry.spec.orbitRadius
        );
        entry.spinGroup.rotation.y += dt * (entry.planet.rotationType === 'retrograde' ? -0.42 : 0.42);
        if (entry.cloudMesh) entry.cloudMesh.rotation.y += dt * 0.12;
        if (entry.moonPivot) entry.moonPivot.rotation.y += dt * 1.15;

        entry.orbitMesh.visible = showOrbitsRef.current;
        const isSelected = selectedId === entry.planet.id;
        entry.orbitMat.opacity = isSelected ? 1.0 : selectedId ? 0.34 : 0.78;
      });

      rootGroup.updateMatrixWorld(true);
      renderer.render(scene, camera);

      // Update screen-space floating planet labels directly via DOM transforms (zero React re-renders)
      const labelsVisible = showLabelsRef.current;
      entries.forEach((entry) => {
        const el = labelElsRef.current[entry.planet.id];
        if (!el) return;
        if (!labelsVisible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }
        entry.pivotGroup.getWorldPosition(_worldPos);
        _worldPos.y += entry.spec.planetRadius * rootGroup.scale.y + 0.24;
        _projVec.copy(_worldPos).project(camera);
        if (_projVec.z < -1 || _projVec.z > 1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }
        const x = (_projVec.x * 0.5 + 0.5) * viewportW;
        const y = (-_projVec.y * 0.5 + 0.5) * viewportH;
        const isOnScreen = x >= -60 && x <= viewportW + 60 && y >= -40 && y <= viewportH + 40;
        if (!isOnScreen) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          return;
        }
        el.style.opacity = selectedId && selectedId !== entry.planet.id ? '0.62' : '1';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      });

      // Throttle UI readout updates (~2 Hz)
      if (now - lastUiSyncRef.current > 450) {
        lastUiSyncRef.current = now;
        const d = new Date(simDateMsRef.current);
        setSimDateDisplay(
          d.toLocaleDateString(isEnRef.current ? 'en-US' : 'fr-FR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        );
        if (selectedId) {
          const entry = entries.find((item) => item.planet.id === selectedId);
          if (entry) {
            setSelectedTelemetry({
              distanceAu: entry.distanceAu,
              longitudeDeg: entry.longitudeDeg,
            });
          }
        }
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rendererRef.current = null;
    };
  }, []);

  // Composite live video frame + transparent WebGL canvas into a downloadable AR snapshot PNG
  const handleCaptureSnapshot = () => {
    soundEngine.playClickSound();
    const renderer = rendererRef.current;
    const video = videoRef.current;
    if (!renderer) return;

    const w = Math.max(640, renderer.domElement.width);
    const h = Math.max(480, renderer.domElement.height);
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    // Base fill
    ctx.fillStyle = '#040611';
    ctx.fillRect(0, 0, w, h);

    // Draw live video frame (cover-cropped, mirrored if front camera)
    if (cameraActive && video && video.readyState >= 2 && video.videoWidth > 0) {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const scaleCover = Math.max(w / vw, h / vh);
      const dw = vw * scaleCover;
      const dh = vh * scaleCover;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2;

      ctx.save();
      if (facingMode === 'user') {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, dx, dy, dw, dh);
      ctx.restore();
    }

    // Dimming veil matching preview
    if (cameraDim > 0) {
      ctx.fillStyle = `rgba(4, 6, 17, ${cameraDim})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Overlay transparent WebGL 3D orbits canvas
    ctx.drawImage(renderer.domElement, 0, 0, w, h);

    // Subtle Astro-Ma watermark footer
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(
      `Astro-Ma · ${isEn ? 'AR Planetary Orbits' : 'Orbites Planétaires RA'} · ${simDateDisplay}`,
      20,
      h - 20
    );

    const url = out.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `astroma-ra-orbites-${new Date().toISOString().slice(0, 10)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    showToast(isEn ? 'AR snapshot saved!' : 'Photo RA téléchargée !');
  };

  const handleRecenter = () => {
    soundEngine.playClickSound();
    targetTiltRef.current = { yaw: 0.45, pitch: 0.56, distance: 15.5 };
    setScale(1.0);
    setHeightOffset(0);
    gyroBaseRef.current = null;
    showToast(isEn ? 'Orbits centered in view.' : 'Orbites recentrées dans la caméra.');
  };

  const handleResetToToday = () => {
    soundEngine.playClickSound();
    simDateMsRef.current = Date.now();
    setSimDateDisplay(
      new Date().toLocaleDateString(isEn ? 'en-US' : 'fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    );
    showToast(isEn ? 'Synced to today’s ephemeris.' : 'Synchronisé sur les éphémérides du jour.');
  };

  const selectedPlanet = useMemo(
    () => PLANETS_DATA.find((p) => p.id === selectedPlanetId) ?? null,
    [selectedPlanetId]
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#040611] overflow-hidden select-none text-slate-100">
      {/* Live Camera Video Stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
          cameraActive ? 'opacity-100' : 'opacity-0'
        } ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
      />

      {/* Fallback Dark Observatory Backdrop when camera is off or denied */}
      {!cameraActive && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, #0f172a 0%, #060916 58%, #020309 100%)',
          }}
        />
      )}

      {/* Adjustable readability dim overlay over the camera feed */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: `rgba(3, 6, 16, ${cameraDim})` }}
      />

      {/* Subtle central AR placement reticle */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-25">
        <Crosshair className="w-16 h-16 text-cyan-300 stroke-[1]" />
      </div>

      {/* Dedicated WebGL Transparent Canvas Layer */}
      <div ref={canvasMountRef} className="absolute inset-0 z-10 touch-none" />

      {/* Projected Screen-Space Planet Labels */}
      <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
        {PLANETS_DATA.map((planet) => {
          const spec = AR_ORBIT_SPECS[planet.id];
          if (!spec) return null;
          const isSelected = selectedPlanetId === planet.id;
          return (
            <button
              key={planet.id}
              type="button"
              ref={(el) => {
                labelElsRef.current[planet.id] = el;
              }}
              onClick={() => {
                soundEngine.playClickSound();
                setSelectedPlanetId((prev) => (prev === planet.id ? null : planet.id));
              }}
              style={{
                opacity: 0,
                transform: 'translate3d(-9999px, -9999px, 0)',
                willChange: 'transform',
              }}
              className={`absolute top-0 left-0 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors shadow-md ${
                isSelected
                  ? 'bg-cyan-500 border-cyan-200 text-slate-950'
                  : 'bg-slate-950/88 border-slate-600/80 text-white hover:border-cyan-400'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: isSelected ? '#020617' : spec.orbitColor }}
              />
              <span>{isEn ? planet.name : planet.frenchName}</span>
            </button>
          );
        })}
      </div>

      {/* Top Minimal Header Bar (solid/translucent RGBA, zero backdrop-blur over WebGL) */}
      <header
        data-ar-ui
        className="absolute top-0 inset-x-0 z-30 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 pointer-events-none"
      >
        <div className="flex items-center gap-2.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className="h-9 px-3 rounded-xl bg-slate-950/90 border border-slate-700 hover:border-cyan-400 text-xs font-orbitron font-semibold flex items-center gap-1.5 text-slate-100 cursor-pointer shadow-lg"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="hidden sm:inline">{isEn ? 'Back' : 'Retour'}</span>
          </button>

          <div className="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-500/35 shadow-lg">
            <div className="flex items-center gap-2">
              <Orbit className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="font-orbitron font-bold text-xs sm:text-sm text-white">
                {isEn ? 'AR Planetary Orbits' : 'Orbites Planétaires RA'}
              </span>
            </div>
            <div className="text-[10px] font-mono text-slate-300 mt-0.5 flex items-center gap-2">
              <span>{cameraStatus}</span>
              <span className="text-slate-600">•</span>
              <span className="text-cyan-300">{simDateDisplay}</span>
            </div>
          </div>
        </div>

        {/* Right Top Action Cluster */}
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          {onOpenArConstellations && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                onOpenArConstellations();
              }}
              className="h-9 px-3 rounded-xl bg-slate-950/90 border border-slate-700 hover:border-sky-400 text-xs font-medium text-sky-200 flex items-center gap-1.5 cursor-pointer shadow-lg"
              title={isEn ? 'Switch to AR Constellations' : 'Passer aux Constellations AR'}
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="hidden md:inline">
                {isEn ? 'Constellations' : 'Constellations'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setCameraPreferred((prev) => !prev);
            }}
            className={`h-9 px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-lg ${
              cameraActive
                ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-200'
                : 'bg-slate-950/90 border-slate-700 text-slate-200 hover:border-cyan-400'
            }`}
            title={isEn ? 'Toggle live camera feed' : 'Activer ou couper la caméra'}
          >
            {cameraActive ? (
              <Camera className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <CameraOff className="w-4 h-4 text-cyan-400 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {cameraActive
                ? isEn
                  ? 'Camera On'
                  : 'Caméra active'
                : isEn
                  ? 'Enable Camera'
                  : 'Activer caméra'}
            </span>
          </button>

          {cameraActive && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
              }}
              className="h-9 px-2.5 rounded-xl bg-slate-950/90 border border-slate-700 hover:border-cyan-400 text-xs font-medium text-slate-200 flex items-center gap-1.5 cursor-pointer shadow-lg"
              title={isEn ? 'Switch front / rear camera' : 'Changer de caméra (avant / arrière)'}
              aria-label={isEn ? 'Switch camera' : 'Changer de caméra'}
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          )}

          {gyroSupported && (
            <button
              type="button"
              onClick={() => void handleToggleGyro()}
              className={`h-9 px-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-lg ${
                gyroEnabled
                  ? 'bg-cyan-500 border-cyan-200 text-slate-950'
                  : 'bg-slate-950/90 border-slate-700 hover:border-cyan-400 text-slate-200'
              }`}
              title={isEn ? 'Use device gyroscope' : 'Suivre l’inclinaison (gyroscope)'}
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">{isEn ? 'Gyro' : 'Gyro'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCaptureSnapshot}
            className="h-9 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-orbitron font-bold flex items-center gap-1.5 cursor-pointer shadow-lg"
            title={isEn ? 'Save AR snapshot PNG' : 'Capturer une photo RA (PNG)'}
          >
            <Download className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{isEn ? 'Snapshot' : 'Photo RA'}</span>
          </button>
        </div>
      </header>

      {/* Compact Selected Planet Info Card (Top-Left below header) */}
      {selectedPlanet && (
        <aside
          data-ar-ui
          className="absolute top-20 left-3 sm:left-4 z-30 w-[268px] sm:w-[290px] rounded-2xl bg-slate-950/92 border border-cyan-500/45 p-3.5 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: AR_ORBIT_SPECS[selectedPlanet.id]?.orbitColor ?? selectedPlanet.colors.primary }}
                />
                <h3 className="font-orbitron font-bold text-sm text-white">
                  {isEn ? selectedPlanet.name : selectedPlanet.frenchName}
                </h3>
              </div>
              <p className="text-[11px] text-cyan-300 mt-0.5">
                {selectedPlanet.type === 'tellurique'
                  ? isEn
                    ? 'Terrestrial planet'
                    : 'Planète tellurique'
                  : selectedPlanet.type === 'gazeuse'
                    ? isEn
                      ? 'Gas giant'
                      : 'Géante gazeuse'
                    : isEn
                      ? 'Ice giant'
                      : 'Géante de glace'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPlanetId(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              aria-label={isEn ? 'Close' : 'Fermer'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] mb-2.5">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5">
              <div className="text-slate-400 text-[10px]">
                {isEn ? 'Solar dist.' : 'Dist. Soleil'}
              </div>
              <div className="font-mono font-semibold text-white">
                {selectedTelemetry
                  ? `${selectedTelemetry.distanceAu.toFixed(2)} ${isEn ? 'AU' : 'UA'}`
                  : `${selectedPlanet.distanceFromSunMillionKm} M km`}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5">
              <div className="text-slate-400 text-[10px]">
                {isEn ? 'Inclination' : 'Inclinaison'}
              </div>
              <div className="font-mono font-semibold text-white">
                {AR_ORBIT_SPECS[selectedPlanet.id]?.inclinationDeg.toFixed(2)}°
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5">
              <div className="text-slate-400 text-[10px]">
                {isEn ? 'Orbit period' : 'Révolution'}
              </div>
              <div className="font-semibold text-white truncate">
                {isEn
                  ? selectedPlanet.yearDurationEn || selectedPlanet.yearDuration
                  : selectedPlanet.yearDuration}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5">
              <div className="text-slate-400 text-[10px]">
                {isEn ? 'Ecl. long.' : 'Long. écl.'}
              </div>
              <div className="font-mono font-semibold text-white">
                {selectedTelemetry ? `${selectedTelemetry.longitudeDeg.toFixed(1)}°` : '—'}
              </div>
            </div>
          </div>

          {onExplorePlanetSurface && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                onExplorePlanetSurface(selectedPlanet.id);
              }}
              className="w-full py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>{isEn ? 'Explore 360° surface' : 'Explorer la surface 360°'}</span>
            </button>
          )}
        </aside>
      )}

      {/* Inline Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="absolute top-20 right-4 z-40 px-3.5 py-2 rounded-xl bg-slate-950/94 border border-cyan-400/60 text-xs font-semibold text-cyan-200 shadow-2xl"
        >
          {toast}
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        data-ar-ui
        className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 w-[min(920px,95vw)] flex flex-col items-center gap-1.5"
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.playClickSound();
            setDockOpen((prev) => !prev);
          }}
          className="px-3 py-1 rounded-full bg-slate-950/90 border border-slate-700 hover:border-cyan-400 text-[11px] font-medium text-slate-200 flex items-center gap-1 cursor-pointer shadow-lg"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5 text-cyan-400" /> : <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />}
          <span>{dockOpen ? (isEn ? 'Hide controls' : 'Masquer') : (isEn ? 'Controls' : 'Contrôles RA')}</span>
        </button>

        {dockOpen && (
          <div className="w-full rounded-2xl bg-slate-950/92 border border-slate-700/90 p-3 shadow-2xl space-y-2.5">
            {/* Row 1: Playback, Speeds, View Presets & Layer Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setIsPlaying((prev) => !prev);
                  }}
                  className="h-8 px-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? (isEn ? 'Pause' : 'Pause') : (isEn ? 'Play' : 'Lecture')}</span>
                </button>

                <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900/90 p-0.5">
                  {SPEED_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        setSpeedKey(opt.key);
                      }}
                      className={`px-2 py-1 rounded-md text-[11px] font-mono cursor-pointer ${
                        speedKey === opt.key
                          ? 'bg-cyan-500/25 text-cyan-200 font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {isEn ? opt.labelEn : opt.labelFr}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleResetToToday}
                  className="h-8 px-2.5 rounded-lg bg-slate-900/90 border border-slate-700 hover:border-cyan-400 text-[11px] text-slate-200 flex items-center gap-1 cursor-pointer"
                  title={isEn ? 'Reset to today’s ephemeris' : 'Revenir aux éphémérides d’aujourd’hui'}
                >
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">{isEn ? 'Today' : 'Aujourd’hui'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleRecenter}
                  className="h-8 px-2.5 rounded-lg bg-slate-900/90 border border-slate-700 hover:border-cyan-400 text-[11px] text-slate-200 flex items-center gap-1 cursor-pointer"
                  title={isEn ? 'Recenter orbits in camera' : 'Recentrer les orbites'}
                >
                  <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">{isEn ? 'Recenter' : 'Recentrer'}</span>
                </button>
              </div>

              {/* Layer Toggle Chips */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setShowOrbits((v) => !v);
                  }}
                  className={`h-8 px-2.5 rounded-lg border text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
                    showOrbits
                      ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                      : 'bg-slate-900/80 border-slate-700 text-slate-400'
                  }`}
                >
                  <Orbit className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Orbits' : 'Orbites'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setShowLabels((v) => !v);
                  }}
                  className={`h-8 px-2.5 rounded-lg border text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
                    showLabels
                      ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                      : 'bg-slate-900/80 border-slate-700 text-slate-400'
                  }`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Labels' : 'Noms'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setShowAsteroids((v) => !v);
                  }}
                  className={`h-8 px-2.5 rounded-lg border text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
                    showAsteroids
                      ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                      : 'bg-slate-900/80 border-slate-700 text-slate-400'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEn ? 'Belt' : 'Astéroïdes'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setShowGrid((v) => !v);
                  }}
                  className={`h-8 px-2.5 rounded-lg border text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
                    showGrid
                      ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                      : 'bg-slate-900/80 border-slate-700 text-slate-400'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEn ? 'Grid' : 'Grille'}</span>
                </button>
              </div>
            </div>

            {/* Row 2: Scale, Height, Camera Contrast Sliders + Quick Tilt Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1 border-t border-slate-800/80 items-center text-[11px]">
              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-slate-300">
                  <span>{isEn ? 'Scale' : 'Échelle RA'}</span>
                  <span className="font-mono text-cyan-300">{scale.toFixed(2)}×</span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.1}
                  step={0.05}
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-slate-300">
                  <span>{isEn ? 'Elevation' : 'Hauteur'}</span>
                  <span className="font-mono text-cyan-300">{heightOffset.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={-3.5}
                  max={3.5}
                  step={0.1}
                  value={heightOffset}
                  onChange={(e) => setHeightOffset(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex justify-between text-slate-300">
                  <span>{isEn ? 'Dim backdrop' : 'Contraste fond'}</span>
                  <span className="font-mono text-cyan-300">{Math.round(cameraDim * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.65}
                  step={0.02}
                  value={cameraDim}
                  onChange={(e) => setCameraDim(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </label>

              <div className="flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    targetTiltRef.current = { yaw: 0.45, pitch: 0.52, distance: 15.5 };
                  }}
                  className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 cursor-pointer"
                >
                  {isEn ? '3D' : '3D'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    targetTiltRef.current = { yaw: 0, pitch: 1.48, distance: 19.5 };
                  }}
                  className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 cursor-pointer"
                >
                  {isEn ? 'Top' : 'Dessus'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    targetTiltRef.current = { yaw: 0.25, pitch: 0.14, distance: 16.5 };
                  }}
                  className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-200 cursor-pointer"
                >
                  {isEn ? 'Edge' : 'Tranche'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
