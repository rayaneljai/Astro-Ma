import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  Rocket,
  Play,
  Pause,
  Camera,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Flame,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  Navigation,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';
import {
  createEarthTexture,
  createEarthBumpTexture,
  createEarthRoughnessTexture,
  createEarthNightLightsTexture,
  createEarthCloudTexture,
  createMoonTexture,
  createMarsTexture,
  createJupiterTexture,
  createSaturnTexture,
  createSaturnRingTexture,
  createUranusTexture,
  createUranusRingTexture,
  createNeptuneTexture,
  createSunTexture,
} from '../utils/threeTextures';
import {
  recordPlanetExploration,
  recordFlightMissionAction,
} from '../data/careerChallengesData';

interface RocketSpaceTour3DProps {
  onBack: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

type FlightPhase = 'pad' | 'liftoff' | 'flight';
type CameraMode = 'chase' | 'cockpit' | 'orbit' | 'pad';

interface TourWaypoint {
  id: string;
  code: string;
  nameFr: string;
  nameEn: string;
  subtitleFr: string;
  subtitleEn: string;
  factFr: string;
  factEn: string;
  distanceAu: string;
  pos: [number, number, number];
  planetRadius: number;
  orbitApproachOffset: [number, number, number];
  colorHex: string;
  exploreId?: string;
}

const TOUR_WAYPOINTS: TourWaypoint[] = [
  {
    id: 'earth',
    code: '01',
    nameFr: 'Terre · Pas de Tir & LEO',
    nameEn: 'Earth · Launchpad & LEO',
    subtitleFr: 'Complexe Orbital · Altitude 420 km',
    subtitleEn: 'Launch Complex · 420 km Orbit',
    factFr:
      'Pour s’arracher à la gravité terrestre, la fusée atteint 11,2 km/s (40 320 km/h) avant de déployer ses panneaux solaires en orbite basse.',
    factEn:
      'Escaping Earth gravity requires accelerating past 11.2 km/s (40,320 km/h) before deploying solar wings in Low Earth Orbit.',
    distanceAu: '1.00 UA',
    pos: [0, 0, 0],
    planetRadius: 16,
    orbitApproachOffset: [0, 7, 30],
    colorHex: '#38bdf8',
    exploreId: 'earth',
  },
  {
    id: 'moon',
    code: '02',
    nameFr: 'La Lune · Survol Sélénite',
    nameEn: 'The Moon · Lunar Flyby',
    subtitleFr: '384 400 km · Module Orbital',
    subtitleEn: '384,400 km · Lunar Orbiter',
    factFr:
      'L’injection trans-lunaire propulse l’équipage à 39 000 km/h durant 72 heures pour capturer l’orbite sélénite au-dessus de Mare Tranquillitatis.',
    factEn:
      'Trans-lunar injection sends spacecraft across 384,400 km in 72 hours into low lunar capture orbit.',
    distanceAu: '1.002 UA',
    pos: [72, 13, -98],
    planetRadius: 5.4,
    orbitApproachOffset: [0, 3.2, 15],
    colorHex: '#cbd5e1',
    exploreId: 'moon',
  },
  {
    id: 'mars',
    code: '03',
    nameFr: 'Mars · Planète Rouge',
    nameEn: 'Mars · The Red Planet',
    subtitleFr: '225 M km · Phobos & Deimos',
    subtitleEn: '225M km · Phobos & Deimos',
    factFr:
      'Après un transfert de Hohmann de 7 mois, l’atmosphère ténue de CO₂ impose un freinage hypersonique suivi de rétrofusées.',
    factEn:
      'After a 7-month Hohmann transfer, Mars’s thin CO₂ envelope requires supersonic retro-propulsion prior to touchdown.',
    distanceAu: '1.52 UA',
    pos: [-88, -10, -255],
    planetRadius: 10.6,
    orbitApproachOffset: [0, 4.5, 24],
    colorHex: '#f97316',
    exploreId: 'mars',
  },
  {
    id: 'belt',
    code: '04',
    nameFr: "Ceinture d'Astéroïdes",
    nameEn: 'Main Asteroid Belt',
    subtitleFr: 'Cérès · Corridor Rocheux',
    subtitleEn: 'Ceres · Rocky Corridor',
    factFr:
      'Entre Mars et Jupiter gravitent des millions de vestiges planétaires dominés par Cérès, une planète naine de 940 km de diamètre.',
    factEn:
      'Between Mars and Jupiter orbit millions of primordial rocky bodies led by 940 km dwarf planet Ceres.',
    distanceAu: '2.77 UA',
    pos: [48, 8, -430],
    planetRadius: 4.6,
    orbitApproachOffset: [0, 4.2, 17],
    colorHex: '#a8a29e',
    exploreId: 'ceres',
  },
  {
    id: 'jupiter',
    code: '05',
    nameFr: 'Jupiter, Io & Europe',
    nameEn: 'Jupiter, Io & Europa',
    subtitleFr: 'Géante Gazeuse · Fronde Gravitationnelle',
    subtitleEn: 'Gas Giant · Gravity Slingshot',
    factFr:
      'Son champ gravitationnel colossal agit comme une catapulte naturelle propulsant les sondes jusqu’aux confins du Système solaire.',
    factEn:
      'Jupiter’s immense gravity well slingshots deep-space missions toward the outer frontier.',
    distanceAu: '5.20 UA',
    pos: [-114, 15, -635],
    planetRadius: 28,
    orbitApproachOffset: [0, 8, 54],
    colorHex: '#f59e0b',
    exploreId: 'jupiter',
  },
  {
    id: 'saturn',
    code: '06',
    nameFr: 'Saturne, Titan & Anneaux',
    nameEn: 'Saturn, Titan & Rings',
    subtitleFr: 'Division de Cassini · Encelade',
    subtitleEn: 'Cassini Division · Enceladus',
    factFr:
      'Ses anneaux s’étirent sur 282 000 km de diamètre tout en conservant par endroits moins de 20 mètres d’épaisseur de glace pure.',
    factEn:
      'Saturn’s ice-crystal rings span 282,000 km wide while remaining under 20 meters thick in many zones.',
    distanceAu: '9.54 UA',
    pos: [126, -14, -855],
    planetRadius: 23,
    orbitApproachOffset: [0, 12, 58],
    colorHex: '#fde047',
    exploreId: 'saturn',
  },
  {
    id: 'uranus',
    code: '07',
    nameFr: 'Uranus · Monde Incliné',
    nameEn: 'Uranus · Tilted Ice Giant',
    subtitleFr: 'Inclinaison Axiale 98° · Méthane',
    subtitleEn: '98° Axial Tilt · Methane Clouds',
    factFr:
      'Uranus roule sur son orbite à 98° d’inclinaison sous des nuages cyan glacés balayés par des vents à 900 km/h.',
    factEn:
      'Uranus rolls sideways along its orbit at a 98° tilt beneath 900 km/h methane-ice winds.',
    distanceAu: '19.2 UA',
    pos: [-74, 18, -1075],
    planetRadius: 15,
    orbitApproachOffset: [0, 6, 35],
    colorHex: '#22d3ee',
    exploreId: 'uranus',
  },
  {
    id: 'neptune',
    code: '08',
    nameFr: 'Neptune & Triton',
    nameEn: 'Neptune & Triton',
    subtitleFr: 'Vents à 2 100 km/h · Confins',
    subtitleEn: '2,100 km/h Winds · Frontier',
    factFr:
      'À 4,5 milliards de kilomètres du Soleil, les signaux radio de votre fusée mettent plus de 4 heures pour atteindre la Terre.',
    factEn:
      'At 4.5 billion km from the Sun, radio telemetry from your spacecraft takes over 4 hours to reach Earth.',
    distanceAu: '30.1 UA',
    pos: [44, -6, -1275],
    planetRadius: 14.8,
    orbitApproachOffset: [0, 5.5, 34],
    colorHex: '#3b82f6',
    exploreId: 'neptune',
  },
];

function createFresnelGlowMaterial(colorHex: number, rimIntensity = 0.72, power = 3.2): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: rimIntensity },
      uPower: { value: power },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uPower;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewPos);
        float rim = pow(clamp(1.0 - max(dot(n, v), 0.0), 0.0, 1.0), uPower);
        gl_FragColor = vec4(uColor, rim * uIntensity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}

function createRadialRingGeometry(innerR: number, outerR: number, segments = 96): THREE.RingGeometry {
  const geo = new THREE.RingGeometry(innerR, outerR, segments);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const radius = v3.length();
    const u = (radius - innerR) / Math.max(0.0001, outerR - innerR);
    uv.setXY(i, u, 0.5);
  }
  return geo;
}

function createSolarWingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#071a38';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    for (let x = 0; x <= 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }
    for (let y = 0; y <= 128; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.fillRect(0, 0, 256, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface RocketRig {
  rocketGroup: THREE.Group;
  solarLeftPivot: THREE.Group;
  solarRightPivot: THREE.Group;
  innerPlume: THREE.Mesh;
  outerPlume: THREE.Mesh;
  engineLight: THREE.PointLight;
  exhaustPoints: THREE.Points;
  rcsLeftJet: THREE.Mesh;
  rcsRightJet: THREE.Mesh;
  rcsUpJet: THREE.Mesh;
  rcsDownJet: THREE.Mesh;
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[]; textures: THREE.Texture[] };
}

function buildDetailedRocketRig(): RocketRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const rocketGroup = new THREE.Group();

  const hullWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.36,
      roughness: 0.24,
    })
  );
  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.85,
      roughness: 0.24,
    })
  );
  const darkCarbonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.72,
      roughness: 0.38,
    })
  );
  const titaniumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.9,
      roughness: 0.2,
    })
  );
  const goldFoilMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.92,
      roughness: 0.25,
    })
  );
  const thrusterOrangeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.55,
      metalness: 0.5,
      roughness: 0.3,
    })
  );
  const canopyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      metalness: 0.15,
      roughness: 0.08,
      clearcoat: 1.0,
    })
  );

  // Core cryogenic propellant tank (-Z forward, +Z engine bell)
  const coreGeo = trackGeo(new THREE.CylinderGeometry(0.62, 0.72, 5.2, 28));
  coreGeo.rotateX(Math.PI / 2);
  rocketGroup.add(new THREE.Mesh(coreGeo, hullWhiteMat));

  // Upper stage carbon interstage + gold cryo adapter band
  const interstageGeo = trackGeo(new THREE.CylinderGeometry(0.64, 0.64, 0.76, 28));
  interstageGeo.rotateX(Math.PI / 2);
  const interstage = new THREE.Mesh(interstageGeo, darkCarbonMat);
  interstage.position.z = -1.75;
  rocketGroup.add(interstage);

  const foilBandGeo = trackGeo(new THREE.CylinderGeometry(0.66, 0.66, 0.22, 28));
  foilBandGeo.rotateX(Math.PI / 2);
  const foilBand = new THREE.Mesh(foilBandGeo, goldFoilMat);
  foilBand.position.z = -1.25;
  rocketGroup.add(foilBand);

  // Crew Dragon / Fairing Cone
  const noseGeo = trackGeo(new THREE.ConeGeometry(0.62, 2.0, 28));
  noseGeo.rotateX(-Math.PI / 2);
  const nose = new THREE.Mesh(noseGeo, hullWhiteMat);
  nose.position.z = -3.6;
  rocketGroup.add(nose);

  const escapeTipGeo = trackGeo(new THREE.ConeGeometry(0.14, 0.52, 16));
  escapeTipGeo.rotateX(-Math.PI / 2);
  const escapeTip = new THREE.Mesh(escapeTipGeo, thrusterOrangeMat);
  escapeTip.position.z = -4.8;
  rocketGroup.add(escapeTip);

  // Cockpit Viewport Dome + Frame
  const viewportGeo = trackGeo(new THREE.SphereGeometry(0.28, 16, 12));
  viewportGeo.scale(1.2, 0.75, 1.5);
  const viewport = new THREE.Mesh(viewportGeo, canopyMat);
  viewport.position.set(0, 0.44, -2.95);
  rocketGroup.add(viewport);

  // Dorsal Avionics Spine
  const spineGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.16, 4.4));
  const spine = new THREE.Mesh(spineGeo, steelMat);
  spine.position.set(0, 0.66, 0.15);
  rocketGroup.add(spine);

  // Recoverable Twin Side Boosters + Nose Cones + Grid Fins + Engine Bells
  const boosterBodyGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 4.2, 20));
  boosterBodyGeo.rotateX(Math.PI / 2);
  const boosterConeGeo = trackGeo(new THREE.ConeGeometry(0.32, 0.95, 20));
  boosterConeGeo.rotateX(-Math.PI / 2);
  const gridFinGeo = trackGeo(new THREE.BoxGeometry(0.38, 0.04, 0.26));
  const strutGeo = trackGeo(new THREE.BoxGeometry(0.45, 0.1, 0.22));
  const smallBellGeo = trackGeo(new THREE.ConeGeometry(0.24, 0.48, 16));
  smallBellGeo.rotateX(Math.PI / 2);

  [-1, 1].forEach((side) => {
    const bx = side * 1.04;
    const booster = new THREE.Mesh(boosterBodyGeo, hullWhiteMat);
    booster.position.set(bx, -0.04, 0.7);
    rocketGroup.add(booster);

    const bNose = new THREE.Mesh(boosterConeGeo, thrusterOrangeMat);
    bNose.position.set(bx, -0.04, -1.85);
    rocketGroup.add(bNose);

    const bBell = new THREE.Mesh(smallBellGeo, titaniumMat);
    bBell.position.set(bx, -0.04, 2.95);
    rocketGroup.add(bBell);

    const upperStrut = new THREE.Mesh(strutGeo, darkCarbonMat);
    upperStrut.position.set(side * 0.72, -0.02, -0.9);
    rocketGroup.add(upperStrut);

    const lowerStrut = new THREE.Mesh(strutGeo, darkCarbonMat);
    lowerStrut.position.set(side * 0.72, -0.02, 2.05);
    rocketGroup.add(lowerStrut);

    const fin = new THREE.Mesh(gridFinGeo, titaniumMat);
    fin.position.set(side * 1.32, 0.12, -1.1);
    fin.rotation.z = side * 0.3;
    rocketGroup.add(fin);
  });

  // 4 Aero Tail Stabilizer Fins on Core Stage
  const tailFinShape = new THREE.Shape();
  tailFinShape.moveTo(0, 0);
  tailFinShape.lineTo(0.8, 0);
  tailFinShape.lineTo(0.25, 1.05);
  tailFinShape.lineTo(0, 1.05);
  tailFinShape.closePath();
  const tailFinGeo = trackGeo(new THREE.ExtrudeGeometry(tailFinShape, { depth: 0.05, bevelEnabled: false }));
  tailFinGeo.center();

  const fTop = new THREE.Mesh(tailFinGeo, darkCarbonMat);
  fTop.position.set(0, 0.96, 2.25);
  fTop.rotation.y = Math.PI / 2;
  rocketGroup.add(fTop);

  const fBottom = new THREE.Mesh(tailFinGeo, darkCarbonMat);
  fBottom.position.set(0, -0.96, 2.25);
  fBottom.rotation.y = Math.PI / 2;
  fBottom.rotation.x = Math.PI;
  rocketGroup.add(fBottom);

  // Deployable Solar Array Wings (folded flush during launchpad/ascent, deploy 90deg in orbit)
  const solarTex = createSolarWingTexture();
  textures.push(solarTex);
  const solarMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: solarTex,
      emissive: 0x075985,
      emissiveIntensity: 0.4,
      metalness: 0.5,
      roughness: 0.25,
    })
  );
  const solarPanelGeo = trackGeo(new THREE.BoxGeometry(2.1, 0.04, 0.72));

  const solarLeftPivot = new THREE.Group();
  solarLeftPivot.position.set(-0.64, 0.28, -0.75);
  const solarLeftMesh = new THREE.Mesh(solarPanelGeo, solarMat);
  solarLeftMesh.position.set(-1.1, 0, 0);
  solarLeftPivot.add(solarLeftMesh);
  solarLeftPivot.rotation.z = -1.45; // folded upright on pad
  rocketGroup.add(solarLeftPivot);

  const solarRightPivot = new THREE.Group();
  solarRightPivot.position.set(0.64, 0.28, -0.75);
  const solarRightMesh = new THREE.Mesh(solarPanelGeo, solarMat);
  solarRightMesh.position.set(1.1, 0, 0);
  solarRightPivot.add(solarRightMesh);
  solarRightPivot.rotation.z = 1.45; // folded upright on pad
  rocketGroup.add(solarRightPivot);

  // Clustered Main Raptor-style Engine Bells (center + 4 ring)
  const mainBellGeo = trackGeo(new THREE.ConeGeometry(0.32, 0.65, 20));
  mainBellGeo.rotateX(Math.PI / 2);
  const centerBell = new THREE.Mesh(mainBellGeo, titaniumMat);
  centerBell.position.set(0, 0, 2.86);
  rocketGroup.add(centerBell);

  const miniBellGeo = trackGeo(new THREE.ConeGeometry(0.18, 0.45, 16));
  miniBellGeo.rotateX(Math.PI / 2);
  [
    [0, 0.36],
    [0, -0.36],
    [0.36, 0],
    [-0.36, 0],
  ].forEach(([ox, oy]) => {
    const mb = new THREE.Mesh(miniBellGeo, titaniumMat);
    mb.position.set(ox, oy, 2.8);
    rocketGroup.add(mb);
  });

  // Dual-Layer Mach Diamond Thruster Plumes
  const innerPlumeGeo = trackGeo(new THREE.ConeGeometry(0.36, 3.0, 20, 1, true));
  innerPlumeGeo.rotateX(Math.PI / 2);
  innerPlumeGeo.translate(0, 0, 1.5);
  const innerPlumeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const innerPlume = new THREE.Mesh(innerPlumeGeo, innerPlumeMat);
  innerPlume.position.set(0, 0, 3.08);
  rocketGroup.add(innerPlume);

  const outerPlumeGeo = trackGeo(new THREE.ConeGeometry(0.68, 4.6, 24, 1, true));
  outerPlumeGeo.rotateX(Math.PI / 2);
  outerPlumeGeo.translate(0, 0, 2.3);
  const outerPlumeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const outerPlume = new THREE.Mesh(outerPlumeGeo, outerPlumeMat);
  outerPlume.position.set(0, 0, 3.05);
  rocketGroup.add(outerPlume);

  const engineLight = new THREE.PointLight(0xfb923c, 5.5, 42);
  engineLight.position.set(0, 0, 3.9);
  rocketGroup.add(engineLight);

  // RCS Attitude Thruster Puffs (subtle white-cyan gas cones near nose)
  const rcsGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.75, 10));
  const rcsMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const rcsLeftJet = new THREE.Mesh(rcsGeo, rcsMat);
  rcsLeftJet.rotation.z = -Math.PI / 2;
  rcsLeftJet.position.set(-0.78, 0, -2.5);
  rcsLeftJet.visible = false;
  rocketGroup.add(rcsLeftJet);

  const rcsRightJet = new THREE.Mesh(rcsGeo, rcsMat);
  rcsRightJet.rotation.z = Math.PI / 2;
  rcsRightJet.position.set(0.78, 0, -2.5);
  rcsRightJet.visible = false;
  rocketGroup.add(rcsRightJet);

  const rcsUpJet = new THREE.Mesh(rcsGeo, rcsMat);
  rcsUpJet.position.set(0, 0.78, -2.5);
  rcsUpJet.visible = false;
  rocketGroup.add(rcsUpJet);

  const rcsDownJet = new THREE.Mesh(rcsGeo, rcsMat);
  rcsDownJet.rotation.z = Math.PI;
  rcsDownJet.position.set(0, -0.78, -2.5);
  rcsDownJet.visible = false;
  rocketGroup.add(rcsDownJet);

  // Exhaust Trail Points (trailing behind tail in local coordinates)
  const exhaustCount = 130;
  const exPos = new Float32Array(exhaustCount * 3);
  const exCol = new Float32Array(exhaustCount * 3);
  for (let i = 0; i < exhaustCount; i++) {
    const t = i / exhaustCount;
    exPos[i * 3] = (Math.random() - 0.5) * (0.28 + t * 1.4);
    exPos[i * 3 + 1] = (Math.random() - 0.5) * (0.28 + t * 1.4);
    exPos[i * 3 + 2] = 3.2 + t * 16;
    exCol[i * 3] = 1.0;
    exCol[i * 3 + 1] = Math.max(0.25, 0.9 - t * 0.75);
    exCol[i * 3 + 2] = Math.max(0.08, 0.85 - t * 0.85);
  }
  const exhaustGeo = trackGeo(new THREE.BufferGeometry());
  exhaustGeo.setAttribute('position', new THREE.BufferAttribute(exPos, 3));
  exhaustGeo.setAttribute('color', new THREE.BufferAttribute(exCol, 3));
  const exhaustMat = trackMat(
    new THREE.PointsMaterial({
      size: 0.36,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const exhaustPoints = new THREE.Points(exhaustGeo, exhaustMat);
  rocketGroup.add(exhaustPoints);

  return {
    rocketGroup,
    solarLeftPivot,
    solarRightPivot,
    innerPlume,
    outerPlume,
    engineLight,
    exhaustPoints,
    rcsLeftJet,
    rcsRightJet,
    rcsUpJet,
    rcsDownJet,
    disposables: { geometries, materials, textures },
  };
}

export const RocketSpaceTour3D: React.FC<RocketSpaceTour3DProps> = ({
  onBack,
  isMuted,
  onToggleMute,
}) => {
  const { language } = useSettings();
  const isEn = language === 'en';

  const containerRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const reticleDistRef = useRef<HTMLSpanElement>(null);

  const [phase, setPhase] = useState<FlightPhase>('pad');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [autoPilot, setAutoPilot] = useState<boolean>(true);
  const [cameraMode, setCameraMode] = useState<CameraMode>('pad');
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState({
    speedKmh: 0,
    altitudeKm: 0,
    distanceMkm: 0,
    elapsedSec: 0,
    isBoosting: false,
  });

  // Live mutable refs synced with animation loop
  const phaseRef = useRef<FlightPhase>('pad');
  const liftoffProgressRef = useRef<number>(0);
  const activeIndexRef = useRef<number>(0);
  const autoPilotRef = useRef<boolean>(true);
  const cameraModeRef = useRef<CameraMode>('pad');
  const boostHoldRef = useRef<boolean>(false);
  const keysRef = useRef<Record<string, boolean>>({});
  const touchInputRef = useRef<{ pitch: number; yaw: number }>({ pitch: 0, yaw: 0 });
  const rocketStateRef = useRef<{
    pos: THREE.Vector3;
    quat: THREE.Quaternion;
    speed: number;
  }>({
    pos: new THREE.Vector3(0, 20.6, 0),
    quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)),
    speed: 0,
  });

  useEffect(() => {
    autoPilotRef.current = autoPilot;
  }, [autoPilot]);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const triggerLiftoff = () => {
    soundEngine.playWarpSound();
    recordFlightMissionAction();
    if (phaseRef.current === 'pad') {
      phaseRef.current = 'liftoff';
      liftoffProgressRef.current = 0;
      setPhase('liftoff');
      setCameraMode('chase');
      cameraModeRef.current = 'chase';
      setActiveIndex(0);
      activeIndexRef.current = 0;
      setAutoPilot(true);
      autoPilotRef.current = true;
    } else {
      boostHoldRef.current = true;
      setTimeout(() => {
        boostHoldRef.current = false;
      }, 650);
    }
  };

  const resetToLaunchpad = () => {
    soundEngine.playClickSound();
    phaseRef.current = 'pad';
    liftoffProgressRef.current = 0;
    rocketStateRef.current.pos.set(0, 20.6, 0);
    rocketStateRef.current.quat.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
    rocketStateRef.current.speed = 0;
    setPhase('pad');
    setActiveIndex(0);
    activeIndexRef.current = 0;
    setCameraMode('pad');
    cameraModeRef.current = 'pad';
    setAutoPilot(true);
    autoPilotRef.current = true;
  };

  const handleSelectWaypoint = (idx: number) => {
    soundEngine.playWarpSound();
    const clampedIdx = (idx + TOUR_WAYPOINTS.length) % TOUR_WAYPOINTS.length;
    if (phaseRef.current === 'pad' && clampedIdx === 0) {
      triggerLiftoff();
      return;
    }
    if (phaseRef.current !== 'flight') {
      phaseRef.current = 'flight';
      setPhase('flight');
      if (cameraModeRef.current === 'pad') {
        setCameraMode('chase');
        cameraModeRef.current = 'chase';
      }
      if (clampedIdx > 0) {
        rocketStateRef.current.pos.set(0, 28, 22);
      }
    }
    setActiveIndex(clampedIdx);
    activeIndexRef.current = clampedIdx;
    setAutoPilot(true);
    autoPilotRef.current = true;

    const target = TOUR_WAYPOINTS[clampedIdx];
    if (target.exploreId) {
      recordPlanetExploration(target.exploreId);
    }
  };

  const cycleCameraMode = () => {
    soundEngine.playClickSound();
    const modes: CameraMode[] =
      phaseRef.current === 'pad'
        ? ['pad', 'chase', 'cockpit', 'orbit']
        : ['chase', 'cockpit', 'orbit', 'pad'];
    setCameraMode((prev) => {
      const next = modes[(modes.indexOf(prev) + 1) % modes.length];
      cameraModeRef.current = next;
      return next;
    });
  };

  const toggleFullscreen = async () => {
    soundEngine.playClickSound();
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch(() => {});
    } else {
      await document.exitFullscreen().catch(() => {});
    }
  };

  // Keyboard flight controls + H shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'h') {
        setHudCollapsed((prev) => !prev);
        return;
      }
      if (key === ' ' && phaseRef.current === 'pad') {
        e.preventDefault();
        triggerLiftoff();
        return;
      }
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        e.preventDefault();
      }
      keysRef.current[key] = true;
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        if (phaseRef.current === 'pad') {
          triggerLiftoff();
        }
        setAutoPilot(false);
        autoPilotRef.current = false;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main Three.js Universe Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const allGeometries: THREE.BufferGeometry[] = [];
    const allMaterials: THREE.Material[] = [];
    const allTextures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      allGeometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      allMaterials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      allTextures.push(t);
      return t;
    };

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040a);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 4000);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
      setWebglError(null);
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'Contexte WebGL indisponible');
      return;
    }

    const gl = renderer.getContext();
    const glRenderer = String(gl?.getParameter(gl.RENDERER) || '');
    const isSoftwareGl = /SwiftShader|llvmpipe|Software/i.test(glRenderer);

    renderer.debug.checkShaderErrors = false;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Optional PBR environment map (RoomEnvironment) on hardware WebGL
    let pmremTarget: THREE.WebGLRenderTarget | null = null;
    if (!isSoftwareGl) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      pmremTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = pmremTarget.texture;
      roomEnv.dispose();
      pmrem.dispose();
    }

    // Lighting rig: Solar Key Light + Space Hemisphere Fill + Subtle Ambient
    scene.add(new THREE.AmbientLight(0xcbd5e1, 0.5));
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 2.7);
    sunLight.position.set(160, 95, 220);
    scene.add(sunLight);

    // Distant Luminous Solar Corona Sphere
    const sunTex = trackTex(createSunTexture());
    const sunMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(24, 32, 32)),
      trackMat(new THREE.MeshBasicMaterial({ map: sunTex }))
    );
    sunMesh.position.set(220, 120, 290);
    scene.add(sunMesh);

    const sunCorona = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(30, 24, 24)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xfdba74,
          transparent: true,
          opacity: 0.18,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    sunMesh.add(sunCorona);

    // Deep Starfield Background (2,600 multi-spectral stars)
    const starCount = 2600;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 700 + Math.random() * 1800;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 550;
      const tint = Math.random();
      starCol[i * 3] = tint > 0.72 ? 0.78 : 1.0;
      starCol[i * 3 + 1] = tint > 0.72 ? 0.9 : 0.96;
      starCol[i * 3 + 2] = tint < 0.25 ? 0.8 : 1.0;
    }
    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = trackMat(
      new THREE.PointsMaterial({ size: 2.3, vertexColors: true, transparent: true, opacity: 0.92 })
    );
    scene.add(new THREE.Points(starGeo, starMat));

    // Dynamic Star-Streak Warp Lines ahead of Camera
    const streakCount = 150;
    const streakPositions = new Float32Array(streakCount * 6);
    const streakSeeds = Array.from({ length: streakCount }, () => ({
      angle: Math.random() * Math.PI * 2,
      radius: 3.5 + Math.random() * 19,
      zOffset: Math.random() * 65,
    }));
    const streakGeo = trackGeo(new THREE.BufferGeometry());
    streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3));
    const streakMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const warpStreaks = new THREE.LineSegments(streakGeo, streakMat);
    warpStreaks.frustumCulled = false;
    scene.add(warpStreaks);

    // ------------------------------------------------------------------
    // BUILD EARTH + LAUNCHPAD COMPLEX + ISS
    // ------------------------------------------------------------------
    const rotatingBodies: Array<{ mesh: THREE.Object3D; speed: number }> = [];
    const planetObjects: THREE.Group[] = [];

    const earthWp = TOUR_WAYPOINTS[0];
    const earthGroup = new THREE.Group();
    earthGroup.position.set(...earthWp.pos);

    const earthTex = trackTex(createEarthTexture());
    const earthBump = trackTex(createEarthBumpTexture());
    const earthRough = trackTex(createEarthRoughnessTexture());
    const earthLights = trackTex(createEarthNightLightsTexture());
    const earthCloudTex = trackTex(createEarthCloudTexture());

    const earthMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(earthWp.planetRadius, 56, 56)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: earthTex,
          bumpMap: earthBump,
          bumpScale: 0.14,
          roughnessMap: earthRough,
          roughness: 0.82,
          metalness: 0.08,
          emissiveMap: earthLights,
          emissive: new THREE.Color(0xfbbf24),
          emissiveIntensity: 0.32,
        })
      )
    );
    earthGroup.add(earthMesh);

    const earthClouds = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(earthWp.planetRadius * 1.018, 48, 48)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: earthCloudTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          roughness: 1,
        })
      )
    );
    earthGroup.add(earthClouds);

    const earthAtmosphere = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(earthWp.planetRadius * 1.075, 48, 48)),
      trackMat(createFresnelGlowMaterial(0x38bdf8, 0.78, 3.0))
    );
    earthGroup.add(earthAtmosphere);

    // Launchpad Complex at Earth's +Y crest (0, 16, 0)
    const padGroup = new THREE.Group();
    padGroup.position.set(0, earthWp.planetRadius - 0.18, 0);

    const padDeckMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.45, roughness: 0.75 })
    );
    const padTowerMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.65, roughness: 0.35 })
    );
    const padSteelMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.28 })
    );

    const concreteDeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(5.2, 5.8, 0.9, 24)), padDeckMat);
    concreteDeck.position.y = 0.25;
    padGroup.add(concreteDeck);

    const flameTrench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.5, 5.6)), padSteelMat);
    flameTrench.position.y = 0.72;
    padGroup.add(flameTrench);

    // Umbilical Gantry Lattice Tower alongside rocket
    const towerMast = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 8.6, 1.15)), padTowerMat);
    towerMast.position.set(-2.35, 4.9, 0);
    padGroup.add(towerMast);

    // Gantry top crane & retracting crew access arm
    const gantryTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.6, 0.45, 1.4)), padSteelMat);
    gantryTop.position.set(-2.2, 9.25, 0);
    padGroup.add(gantryTop);

    const crewArmPivot = new THREE.Group();
    crewArmPivot.position.set(-1.75, 6.9, 0);
    const crewArmBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 0.24, 0.28)), padSteelMat);
    crewArmBeam.position.set(0.7, 0, 0);
    crewArmPivot.add(crewArmBeam);
    padGroup.add(crewArmPivot);

    // Pad floodlight beacons
    [
      [3.6, 2.2, 3.6],
      [-3.6, 2.2, 3.6],
      [3.6, 2.2, -3.6],
    ].forEach(([lx, ly, lz]) => {
      const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 8)), padSteelMat);
      mast.position.set(lx, 1.3, lz);
      padGroup.add(mast);
      const lamp = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.18, 10, 10)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }))
      );
      lamp.position.set(lx, ly + 0.35, lz);
      padGroup.add(lamp);
    });

    earthGroup.add(padGroup);

    // Launch Smoke Cloud Particles radiating along flame trench during ignition/liftoff
    const smokeCount = 72;
    const smokePos = new Float32Array(smokeCount * 3);
    const smokeVel: Array<{ x: number; y: number; z: number; phase: number }> = [];
    for (let i = 0; i < smokeCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.6 + Math.random() * 2.4;
      smokeVel.push({ x: Math.cos(ang) * spd, y: Math.random() * 0.7, z: Math.sin(ang) * spd, phase: Math.random() });
      smokePos[i * 3] = 0;
      smokePos[i * 3 + 1] = earthWp.planetRadius + 0.9;
      smokePos[i * 3 + 2] = 0;
    }
    const smokeGeo = trackGeo(new THREE.BufferGeometry());
    smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
    const smokeMat = trackMat(
      new THREE.PointsMaterial({
        size: 2.4,
        color: 0xfef3c7,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const launchSmoke = new THREE.Points(smokeGeo, smokeMat);
    earthGroup.add(launchSmoke);

    // ISS Orbital Station around Earth
    const issPivot = new THREE.Group();
    const issCore = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 1.6, 12)),
      padSteelMat
    );
    issCore.rotation.z = Math.PI / 2;
    issPivot.add(issCore);
    const issPanel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.42, 0.03, 2.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.7, roughness: 0.25 }))
    );
    issPivot.add(issPanel);
    issPivot.position.set(earthWp.planetRadius + 4.8, 3.5, 4);
    earthGroup.add(issPivot);

    scene.add(earthGroup);
    planetObjects.push(earthGroup);
    rotatingBodies.push({ mesh: earthMesh, speed: 0.035 });
    rotatingBodies.push({ mesh: earthClouds, speed: 0.05 });

    // ------------------------------------------------------------------
    // BUILD REMAINING 7 WORLDS (Moons, Atmospheres, Rings, Asteroids)
    // ------------------------------------------------------------------
    const moonPivots: Array<{ pivot: THREE.Group; speed: number }> = [];

    // 02 · THE MOON + Apollo CSM Orbiter
    const moonWp = TOUR_WAYPOINTS[1];
    const moonGroup = new THREE.Group();
    moonGroup.position.set(...moonWp.pos);
    const moonMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(moonWp.planetRadius, 40, 40)),
      trackMat(new THREE.MeshStandardMaterial({ map: trackTex(createMoonTexture()), roughness: 0.94 }))
    );
    moonGroup.add(moonMesh);
    const lunarOrbiter = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.16, 0.2, 0.7, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.22 }))
    );
    lunarOrbiter.position.set(moonWp.planetRadius + 2.1, 0.6, 0);
    moonGroup.add(lunarOrbiter);
    scene.add(moonGroup);
    planetObjects.push(moonGroup);
    rotatingBodies.push({ mesh: moonMesh, speed: 0.04 });

    // 03 · MARS + Atmosphere + Phobos & Deimos
    const marsWp = TOUR_WAYPOINTS[2];
    const marsGroup = new THREE.Group();
    marsGroup.position.set(...marsWp.pos);
    const marsMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(marsWp.planetRadius, 48, 48)),
      trackMat(new THREE.MeshStandardMaterial({ map: trackTex(createMarsTexture()), roughness: 0.88 }))
    );
    marsGroup.add(marsMesh);
    marsGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(marsWp.planetRadius * 1.055, 36, 36)),
        trackMat(createFresnelGlowMaterial(0xf97316, 0.48, 3.4))
      )
    );
    const phobosPivot = new THREE.Group();
    const phobos = new THREE.Mesh(
      trackGeo(new THREE.DodecahedronGeometry(0.65, 1)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.92 }))
    );
    phobos.position.set(marsWp.planetRadius + 4.4, 0.8, 0);
    phobosPivot.add(phobos);
    marsGroup.add(phobosPivot);
    moonPivots.push({ pivot: phobosPivot, speed: 0.62 });
    scene.add(marsGroup);
    planetObjects.push(marsGroup);
    rotatingBodies.push({ mesh: marsMesh, speed: 0.09 });

    // 04 · ASTEROID BELT (Ceres + 380 InstancedMesh Rocks)
    const beltWp = TOUR_WAYPOINTS[3];
    const beltGroup = new THREE.Group();
    beltGroup.position.set(...beltWp.pos);
    const ceresMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(beltWp.planetRadius, 36, 36)),
      trackMat(new THREE.MeshStandardMaterial({ map: trackTex(createMoonTexture()), color: 0xd6d3d1, roughness: 0.95 }))
    );
    beltGroup.add(ceresMesh);

    const asteroidCount = 360;
    const asteroidGeo = trackGeo(new THREE.DodecahedronGeometry(0.6, 0));
    const asteroidMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9, metalness: 0.14 })
    );
    const asteroidsInstanced = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < asteroidCount; i++) {
      const ang = (i / asteroidCount) * Math.PI * 2 + Math.random() * 0.4;
      const rad = 11 + Math.random() * 34;
      dummy.position.set(
        Math.cos(ang) * rad,
        (Math.random() - 0.5) * 14,
        Math.sin(ang) * rad
      );
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      const sc = 0.38 + Math.random() * 1.45;
      dummy.scale.set(sc, sc * (0.7 + Math.random() * 0.5), sc);
      dummy.updateMatrix();
      asteroidsInstanced.setMatrixAt(i, dummy.matrix);
    }
    asteroidsInstanced.instanceMatrix.needsUpdate = true;
    asteroidsInstanced.computeBoundingSphere();
    beltGroup.add(asteroidsInstanced);
    scene.add(beltGroup);
    planetObjects.push(beltGroup);
    rotatingBodies.push({ mesh: asteroidsInstanced, speed: 0.04 });

    // 05 · JUPITER + Golden Haze + Io & Europa
    const jupWp = TOUR_WAYPOINTS[4];
    const jupGroup = new THREE.Group();
    jupGroup.position.set(...jupWp.pos);
    const jupMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(jupWp.planetRadius, 52, 52)),
      trackMat(new THREE.MeshStandardMaterial({ map: trackTex(createJupiterTexture()), roughness: 0.72 }))
    );
    jupGroup.add(jupMesh);
    jupGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(jupWp.planetRadius * 1.045, 40, 40)),
        trackMat(createFresnelGlowMaterial(0xfbbf24, 0.36, 3.6))
      )
    );
    const ioPivot = new THREE.Group();
    const io = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.75, 20, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.8 }))
    );
    io.position.set(jupWp.planetRadius + 7.5, 0.8, 0);
    ioPivot.add(io);
    jupGroup.add(ioPivot);
    moonPivots.push({ pivot: ioPivot, speed: 0.38 });

    const europaPivot = new THREE.Group();
    europaPivot.rotation.y = 2.2;
    const europa = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.5, 20, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 }))
    );
    europa.position.set(jupWp.planetRadius + 13.5, -1.2, 0);
    europaPivot.add(europa);
    jupGroup.add(europaPivot);
    moonPivots.push({ pivot: europaPivot, speed: 0.24 });

    scene.add(jupGroup);
    planetObjects.push(jupGroup);
    rotatingBodies.push({ mesh: jupMesh, speed: 0.14 });

    // 06 · SATURN + Radial Rings + Titan & Enceladus
    const satWp = TOUR_WAYPOINTS[5];
    const satGroup = new THREE.Group();
    satGroup.position.set(...satWp.pos);
    const satMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(satWp.planetRadius, 52, 52)),
      trackMat(new THREE.MeshStandardMaterial({ map: trackTex(createSaturnTexture()), roughness: 0.72 }))
    );
    satGroup.add(satMesh);
    const satRing = new THREE.Mesh(
      trackGeo(createRadialRingGeometry(satWp.planetRadius * 1.24, satWp.planetRadius * 2.38, 96)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: trackTex(createSaturnRingTexture()),
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          roughness: 0.6,
          depthWrite: false,
        })
      )
    );
    satRing.rotation.x = Math.PI / 2 - 0.36;
    satRing.rotation.y = 0.15;
    satGroup.add(satRing);

    const titanPivot = new THREE.Group();
    const titan = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(2.1, 24, 24)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.78 }))
    );
    titan.position.set(satWp.planetRadius * 2.75, 2.2, 0);
    titanPivot.add(titan);
    satGroup.add(titanPivot);
    moonPivots.push({ pivot: titanPivot, speed: 0.18 });

    scene.add(satGroup);
    planetObjects.push(satGroup);
    rotatingBodies.push({ mesh: satMesh, speed: 0.12 });

    // 07 · URANUS + 98° Tilted Ring System
    const uraWp = TOUR_WAYPOINTS[6];
    const uraGroup = new THREE.Group();
    uraGroup.position.set(...uraWp.pos);
    const uraMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(uraWp.planetRadius, 44, 44)),
      trackMat(new THREE.MeshStandardMaterial({ map: trackTex(createUranusTexture()), roughness: 0.58 }))
    );
    uraGroup.add(uraMesh);
    uraGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(uraWp.planetRadius * 1.06, 32, 32)),
        trackMat(createFresnelGlowMaterial(0x22d3ee, 0.45, 3.0))
      )
    );
    const uraRing = new THREE.Mesh(
      trackGeo(createRadialRingGeometry(uraWp.planetRadius * 1.38, uraWp.planetRadius * 1.88, 72)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: trackTex(createUranusRingTexture()),
          transparent: true,
          opacity: 0.62,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    uraRing.rotation.y = Math.PI / 2;
    uraRing.rotation.z = 0.14;
    uraGroup.add(uraRing);
    scene.add(uraGroup);
    planetObjects.push(uraGroup);
    rotatingBodies.push({ mesh: uraMesh, speed: 0.08 });

    // 08 · NEPTUNE + Deep Azure Glow + Triton
    const nepWp = TOUR_WAYPOINTS[7];
    const nepGroup = new THREE.Group();
    nepGroup.position.set(...nepWp.pos);
    const nepMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(nepWp.planetRadius, 48, 48)),
      trackMat(new THREE.MeshStandardMaterial({ map: trackTex(createNeptuneTexture()), roughness: 0.55 }))
    );
    nepGroup.add(nepMesh);
    nepGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(nepWp.planetRadius * 1.065, 36, 36)),
        trackMat(createFresnelGlowMaterial(0x3b82f6, 0.58, 3.0))
      )
    );
    const tritonPivot = new THREE.Group();
    const triton = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.5, 20, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 }))
    );
    triton.position.set(nepWp.planetRadius + 7.2, -1.6, 0);
    tritonPivot.add(triton);
    nepGroup.add(tritonPivot);
    moonPivots.push({ pivot: tritonPivot, speed: -0.28 });

    scene.add(nepGroup);
    planetObjects.push(nepGroup);
    rotatingBodies.push({ mesh: nepMesh, speed: 0.1 });

    // Interplanetary Guidance Trajectory Line (Earth -> Neptune)
    const routePts = TOUR_WAYPOINTS.map((wp) => {
      const targetPos = new THREE.Vector3(...wp.pos);
      const offset = new THREE.Vector3(...wp.orbitApproachOffset);
      return targetPos.add(offset);
    });
    const spline = new THREE.CatmullRomCurve3(routePts);
    const curveGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(spline.getPoints(240)));
    const curveMat = trackMat(
      new THREE.LineBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.25 })
    );
    scene.add(new THREE.Line(curveGeo, curveMat));

    // Detailed Multi-Part Rocket Mesh Rig
    const rocketRig = buildDetailedRocketRig();
    const {
      rocketGroup,
      solarLeftPivot,
      solarRightPivot,
      innerPlume,
      outerPlume,
      engineLight,
      exhaustPoints,
      rcsLeftJet,
      rcsRightJet,
      rcsUpJet,
      rcsDownJet,
      disposables: rocketDisposables,
    } = rocketRig;
    scene.add(rocketGroup);

    // Preallocated math temporaries (zero per-frame GC allocation)
    const timer = new THREE.Timer();
    timer.connect(document);
    const forward = new THREE.Vector3();
    const up = new THREE.Vector3();
    const right = new THREE.Vector3();
    const desiredForward = new THREE.Vector3();
    const targetPoint = new THREE.Vector3();
    const camGoal = new THREE.Vector3();
    const lookGoal = new THREE.Vector3();
    const targetQuat = new THREE.Quaternion();
    const m4 = new THREE.Matrix4();
    const originVec = new THREE.Vector3(0, 0, 0);
    const worldUp = new THREE.Vector3(0, 1, 0);
    const padQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
    const liftoffQuat = new THREE.Quaternion();
    const projVec = new THREE.Vector3();

    const missionStartMs = performance.now();
    let lastHudSync = 0;
    let rafId = 0;
    let alive = true;
    let syncTimer: number | null = null;
    let gl2: WebGL2RenderingContext | null = null;
    let fence: WebGLSync | null = null;

    const afterDraw = (fn: () => void) => {
      if (isSoftwareGl && gl && typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
        gl2 = gl;
        fence = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl2.flush();
        const poll = () => {
          if (!alive) return;
          if (!gl2 || !fence) {
            rafId = requestAnimationFrame(fn);
            return;
          }
          const st = gl2.clientWaitSync(fence, 0, 0);
          if (st === gl2.ALREADY_SIGNALED || st === gl2.CONDITION_SATISFIED) {
            gl2.deleteSync(fence);
            fence = null;
            rafId = requestAnimationFrame(fn);
          } else {
            syncTimer = window.setTimeout(poll, 16);
          }
        };
        syncTimer = window.setTimeout(poll, 16);
      } else {
        rafId = requestAnimationFrame(fn);
      }
    };

    const animate = () => {
      if (!alive) return;
      timer.update();
      const dt = Math.max(0, Math.min(timer.getDelta(), 0.05));
      const elapsed = timer.getElapsed();

      // Rotate planets & moons
      for (const item of rotatingBodies) {
        item.mesh.rotation.y += item.speed * dt;
      }
      for (const mp of moonPivots) {
        mp.pivot.rotation.y += mp.speed * dt;
      }
      issPivot.position.set(
        Math.cos(elapsed * 0.45) * (earthWp.planetRadius + 4.8),
        Math.sin(elapsed * 0.45) * 4.5,
        Math.sin(elapsed * 0.45) * (earthWp.planetRadius + 4.8)
      );
      issPivot.rotation.y = -elapsed * 0.45;

      const rState = rocketStateRef.current;
      const currentPhase = phaseRef.current;
      let isBoosting = Boolean(keysRef.current[' '] || keysRef.current['shift'] || boostHoldRef.current);
      let yawInput = 0;
      let pitchInput = 0;

      // Phase handling: PAD -> LIFTOFF -> FLIGHT
      if (currentPhase === 'pad') {
        rState.pos.set(0, 20.6, 0);
        rState.quat.copy(padQuat);
        rState.speed = 0;
        crewArmPivot.rotation.y = 0;
        solarLeftPivot.rotation.z = THREE.MathUtils.lerp(solarLeftPivot.rotation.z, -1.45, 0.15);
        solarRightPivot.rotation.z = THREE.MathUtils.lerp(solarRightPivot.rotation.z, 1.45, 0.15);
        smokeMat.opacity = 0;
      } else if (currentPhase === 'liftoff') {
        liftoffProgressRef.current += dt / 4.2;
        const p = Math.min(1, liftoffProgressRef.current);
        // Smooth S-curve ascent + gravity turn toward Earth orbital checkpoint [0, 7, 30]
        crewArmPivot.rotation.y = THREE.MathUtils.smoothstep(p, 0, 0.2) * 1.15;
        const climbY = THREE.MathUtils.lerp(20.6, 29.5, THREE.MathUtils.smoothstep(p, 0.1, 0.85));
        const turnZ = THREE.MathUtils.lerp(0, 27.5, THREE.MathUtils.smoothstep(p, 0.35, 1.0));
        const turnY = p > 0.45 ? THREE.MathUtils.lerp(climbY, 7.5, (p - 0.45) / 0.55) : climbY;
        rState.pos.set(0, p > 0.45 ? turnY : climbY, turnZ);
        rState.speed = 18 + p * 38;
        isBoosting = p > 0.12 && p < 0.88;

        // Gravity-turn rocket orientation from vertical (+Y) to LEO horizontal (-Z)
        const pitchAngle = THREE.MathUtils.lerp(Math.PI / 2, 0.05, THREE.MathUtils.smoothstep(p, 0.25, 0.98));
        liftoffQuat.setFromEuler(new THREE.Euler(pitchAngle, 0, 0));
        rState.quat.copy(liftoffQuat);

        // Animate pad smoke cloud expansion near surface
        const smokeAttr = launchSmoke.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < smokeCount; i++) {
          const sv = smokeVel[i];
          const life = (p * 1.8 + sv.phase) % 1;
          smokeAttr.setXYZ(
            i,
            sv.x * life * 5.2,
            earthWp.planetRadius + 0.6 + sv.y * life * 3.8,
            sv.z * life * 5.2
          );
        }
        smokeAttr.needsUpdate = true;
        smokeMat.opacity = Math.max(0, 0.72 * (1 - p * 1.15));

        if (p >= 1) {
          phaseRef.current = 'flight';
          setPhase('flight');
          smokeMat.opacity = 0;
        }
      } else {
        // FLIGHT PHASE: Deploy solar arrays & propel through Solar System
        crewArmPivot.rotation.y = THREE.MathUtils.lerp(crewArmPivot.rotation.y, 1.15, 0.08);
        solarLeftPivot.rotation.z = THREE.MathUtils.lerp(solarLeftPivot.rotation.z, 0, 0.06);
        solarRightPivot.rotation.z = THREE.MathUtils.lerp(solarRightPivot.rotation.z, 0, 0.06);
        smokeMat.opacity = 0;

        const wp = TOUR_WAYPOINTS[activeIndexRef.current];
        targetPoint.set(
          wp.pos[0] + wp.orbitApproachOffset[0],
          wp.pos[1] + wp.orbitApproachOffset[1],
          wp.pos[2] + wp.orbitApproachOffset[2]
        );

        if (autoPilotRef.current) {
          desiredForward.subVectors(targetPoint, rState.pos);
          const dist = desiredForward.length();

          if (dist < 4.5) {
            if (activeIndexRef.current === TOUR_WAYPOINTS.length - 1) {
              // Gentle scenic orbital figure around final stop
              rState.speed = THREE.MathUtils.lerp(rState.speed, 11, dt * 3);
              const orbitSpot = new THREE.Vector3(
                wp.pos[0] + Math.sin(elapsed * 0.25) * (wp.planetRadius + 18),
                wp.pos[1] + 5,
                wp.pos[2] + Math.cos(elapsed * 0.25) * (wp.planetRadius + 18)
              );
              desiredForward.subVectors(orbitSpot, rState.pos).normalize();
            } else {
              const nextIdx = activeIndexRef.current + 1;
              activeIndexRef.current = nextIdx;
              setActiveIndex(nextIdx);
              const nextWp = TOUR_WAYPOINTS[nextIdx];
              if (nextWp.exploreId) recordPlanetExploration(nextWp.exploreId);
            }
          } else {
            desiredForward.normalize();
            const cruiseSpeed = dist > 95 ? 74 : dist > 30 ? 44 : 20;
            rState.speed = THREE.MathUtils.lerp(
              rState.speed,
              isBoosting ? cruiseSpeed * 1.7 : cruiseSpeed,
              dt * 2.8
            );
          }

          if (desiredForward.lengthSq() > 0.0001) {
            const targetEye = new THREE.Vector3().copy(originVec);
            const targetCenter = desiredForward.clone();
            m4.lookAt(targetEye, targetCenter, worldUp);
            targetQuat.setFromRotationMatrix(m4);
            rState.quat.slerp(targetQuat, Math.min(1, dt * 3.1));
          }
        } else {
          // Manual keyboard + touch flight
          if (keysRef.current['a'] || keysRef.current['arrowleft']) yawInput += 1;
          if (keysRef.current['d'] || keysRef.current['arrowright']) yawInput -= 1;
          if (keysRef.current['w'] || keysRef.current['arrowup']) pitchInput += 1;
          if (keysRef.current['s'] || keysRef.current['arrowdown']) pitchInput -= 1;
          yawInput += touchInputRef.current.yaw;
          pitchInput += touchInputRef.current.pitch;

          const yawQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yawInput * dt * 1.55);
          const pitchQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), pitchInput * dt * 1.25);
          rState.quat.multiply(yawQ).multiply(pitchQ).normalize();

          const manualSpeed = isBoosting ? 90 : 34;
          rState.speed = THREE.MathUtils.lerp(rState.speed, manualSpeed, dt * 3.2);
        }

        forward.set(0, 0, -1).applyQuaternion(rState.quat);
        rState.pos.addScaledVector(forward, rState.speed * dt);
      }

      rocketGroup.position.copy(rState.pos);
      rocketGroup.quaternion.copy(rState.quat);

      // Thruster Plumes & RCS jets
      const thrustActive = currentPhase !== 'pad';
      const flicker = 0.88 + Math.sin(elapsed * 42) * 0.14;
      const boostFactor = isBoosting ? 1.55 : thrustActive ? 1.0 : 0.001;
      innerPlume.visible = thrustActive;
      outerPlume.visible = thrustActive;
      exhaustPoints.visible = thrustActive;
      if (thrustActive) {
        innerPlume.scale.set(1, 1, flicker * boostFactor);
        outerPlume.scale.set(isBoosting ? 1.25 : 1, isBoosting ? 1.25 : 1, flicker * boostFactor * 1.15);
        engineLight.intensity = (isBoosting ? 9.5 : 4.8) * flicker;
      } else {
        engineLight.intensity = 0.8;
      }

      rcsLeftJet.visible = yawInput > 0.15;
      rcsRightJet.visible = yawInput < -0.15;
      rcsUpJet.visible = pitchInput < -0.15;
      rcsDownJet.visible = pitchInput > 0.15;

      // Animate Rocket Exhaust Trail
      if (thrustActive) {
        const exAttr = exhaustPoints.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < exAttr.count; i++) {
          let z = exAttr.getZ(i) + dt * (isBoosting ? 40 : 20);
          if (z > 19) z = 3.2 + (i % 5) * 0.3;
          exAttr.setZ(i, z);
        }
        exAttr.needsUpdate = true;
      }

      // Camera Rigging
      forward.set(0, 0, -1).applyQuaternion(rState.quat);
      up.set(0, 1, 0).applyQuaternion(rState.quat);
      right.set(1, 0, 0).applyQuaternion(rState.quat);

      const camMode = cameraModeRef.current;
      if (camMode === 'pad' && currentPhase === 'pad') {
        camGoal.set(9.5, 22.8, 12.5);
        lookGoal.set(0, 21.8, 0);
        camera.position.lerp(camGoal, Math.min(1, dt * 6));
        camera.lookAt(lookGoal);
      } else if (camMode === 'cockpit') {
        camGoal.copy(rState.pos).addScaledVector(forward, -3.5).addScaledVector(up, 0.72);
        camera.position.copy(camGoal);
        lookGoal.copy(rState.pos).addScaledVector(forward, -42);
        camera.lookAt(lookGoal);
      } else if (camMode === 'orbit') {
        camGoal
          .copy(rState.pos)
          .addScaledVector(right, 10.5)
          .addScaledVector(up, 4.4)
          .addScaledVector(forward, 9.5);
        camera.position.lerp(camGoal, Math.min(1, dt * 5));
        lookGoal.copy(rState.pos).addScaledVector(forward, -12);
        camera.lookAt(lookGoal);
      } else {
        // Dynamic Chase Camera
        const trailDist = currentPhase === 'liftoff' ? 14 : isBoosting ? 13 : 10.2;
        camGoal
          .copy(rState.pos)
          .addScaledVector(forward, trailDist)
          .addScaledVector(up, currentPhase === 'liftoff' ? 2.4 : 3.4);
        camera.position.lerp(camGoal, Math.min(1, dt * 6.5));
        lookGoal.copy(rState.pos).addScaledVector(forward, -15);
        camera.lookAt(lookGoal);
      }

      // Warp Star-Streaks synced to velocity
      const warpIntensity = THREE.MathUtils.clamp((rState.speed - 36) / 65, 0, 1);
      streakMat.opacity = warpIntensity * 0.55;
      if (warpIntensity > 0.02) {
        const sAttr = warpStreaks.geometry.attributes.position as THREE.BufferAttribute;
        const streakLen = 1.8 + warpIntensity * 9.5;
        for (let i = 0; i < streakCount; i++) {
          const seed = streakSeeds[i];
          seed.zOffset -= dt * (35 + rState.speed * 1.4);
          if (seed.zOffset < 1.5) seed.zOffset = 65;
          const x = Math.cos(seed.angle) * seed.radius;
          const y = Math.sin(seed.angle) * seed.radius;
          const head = camGoal
            .copy(camera.position)
            .addScaledVector(forward, -seed.zOffset)
            .addScaledVector(right, x)
            .addScaledVector(up, y);
          const tail = lookGoal.copy(head).addScaledVector(forward, streakLen);
          sAttr.setXYZ(i * 2, head.x, head.y, head.z);
          sAttr.setXYZ(i * 2 + 1, tail.x, tail.y, tail.z);
        }
        sAttr.needsUpdate = true;
      }

      // Screen-Projected Target Waypoint Reticle (Zero React Re-render per Frame!)
      const activeWp = TOUR_WAYPOINTS[activeIndexRef.current];
      if (reticleRef.current && currentPhase === 'flight') {
        projVec.set(...activeWp.pos);
        const rawDist = rState.pos.distanceTo(projVec);
        projVec.project(camera);
        if (projVec.z < 1 && projVec.x > -0.94 && projVec.x < 0.94 && projVec.y > -0.88 && projVec.y < 0.88) {
          const sx = (projVec.x * 0.5 + 0.5) * container.clientWidth;
          const sy = (-projVec.y * 0.5 + 0.5) * container.clientHeight;
          reticleRef.current.style.opacity = '1';
          reticleRef.current.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
          if (reticleDistRef.current) {
            reticleDistRef.current.textContent = `${Math.max(0, Math.round(rawDist * 1850)).toLocaleString()} km`;
          }
        } else {
          reticleRef.current.style.opacity = '0';
        }
      } else if (reticleRef.current) {
        reticleRef.current.style.opacity = '0';
      }

      renderer.render(scene, camera);

      const now = performance.now();
      if (now - lastHudSync > 120) {
        lastHudSync = now;
        const speedKmh = currentPhase === 'pad' ? 0 : Math.round(rState.speed * 1380);
        const altitudeKm = Math.max(0, Math.round((rState.pos.length() - earthWp.planetRadius) * 145));
        const distanceMkm = Number((Math.max(0, rState.pos.length() - 20.6) * 3.55).toFixed(1));
        setTelemetry({
          speedKmh,
          altitudeKm,
          distanceMkm,
          elapsedSec: currentPhase === 'pad' ? 0 : Math.floor((now - missionStartMs) / 1000),
          isBoosting,
        });
      }

      afterDraw(animate);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      if (syncTimer !== null) window.clearTimeout(syncTimer);
      timer.dispose();
      if (gl2 && fence) {
        gl2.deleteSync(fence);
        fence = null;
      }
      window.removeEventListener('resize', handleResize);
      if (pmremTarget) pmremTarget.dispose();
      [...allGeometries, ...rocketDisposables.geometries].forEach((g) => g.dispose());
      [...allMaterials, ...rocketDisposables.materials].forEach((m) => m.dispose());
      [...allTextures, ...rocketDisposables.textures].forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentWaypoint = TOUR_WAYPOINTS[activeIndex];
  const progressPct = Math.round(((activeIndex + 1) / TOUR_WAYPOINTS.length) * 100);

  const setTouchSteer = (pitch: number, yaw: number) => {
    if (phaseRef.current === 'pad' && (pitch !== 0 || yaw !== 0)) {
      triggerLiftoff();
    }
    if (pitch !== 0 || yaw !== 0) {
      setAutoPilot(false);
      autoPilotRef.current = false;
    }
    touchInputRef.current = { pitch, yaw };
  };

  const formatMissionTimer = (totalSec: number) => {
    const m = Math.floor(totalSec / 60).toString().padStart(2, '0');
    const s = (totalSec % 60).toString().padStart(2, '0');
    return `T+${m}:${s}`;
  };

  return (
    <div className="relative w-full h-[100dvh] bg-[#02040a] overflow-hidden select-none text-slate-100">
      {/* Fullscreen WebGL Canvas Viewport */}
      <div ref={containerRef} className="absolute inset-0 w-full h-full cursor-crosshair" />
      {webglError && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center p-6 text-center bg-slate-950/95 text-slate-100">
          <p className="text-base font-orbitron font-bold text-orange-300 mb-2">
            {isEn ? '3D Rocket Simulation Unavailable' : 'Simulation 3D de fusée indisponible'}
          </p>
          <p className="text-xs text-slate-400 max-w-md mb-4">
            {webglError}
          </p>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-orbitron text-xs font-bold uppercase cursor-pointer"
          >
            {isEn ? 'Back to Menu' : 'Retour au Menu'}
          </button>
        </div>
      )}

      {/* Screen-Projected Target Reticle Bracket */}
      <div
        ref={reticleRef}
        className="pointer-events-none absolute top-0 left-0 z-10 opacity-0 transition-opacity duration-200"
      >
        <div className="relative flex flex-col items-center">
          <div className="w-12 h-12 rounded-lg border border-orange-400/75 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
          </div>
          <div className="mt-1 px-2 py-0.5 rounded bg-slate-950/90 border border-orange-500/40 text-[10px] font-mono tabular-nums text-orange-300 whitespace-nowrap">
            {currentWaypoint.code} · <span ref={reticleDistRef}>0 km</span>
          </div>
        </div>
      </div>

      {/* Top Flight Control & Telemetry Header */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/95 border border-slate-700 hover:border-orange-400 text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-orange-400" />
            <span className="font-orbitron text-xs font-semibold uppercase tracking-wider">
              {isEn ? 'Menu' : 'Menu'}
            </span>
          </button>

          <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-slate-950/95 border border-slate-800">
            <Rocket className="w-4 h-4 text-orange-400 shrink-0" />
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-orange-400">
                {phase === 'pad'
                  ? isEn
                    ? 'STAGE 00 · LAUNCHPAD READY'
                    : 'PHASE 00 · PAS DE TIR PRÊT'
                  : phase === 'liftoff'
                  ? isEn
                    ? 'ASCENT · MAX-Q IGNITION'
                    : 'ASCENSION · ALLUMAGE MAX-Q'
                  : `STAGE ${currentWaypoint.code}/${TOUR_WAYPOINTS.length} · ${currentWaypoint.distanceAu}`}
              </div>
              <div className="text-xs font-orbitron font-bold text-white leading-tight">
                {isEn ? currentWaypoint.nameEn : currentWaypoint.nameFr}
              </div>
            </div>
          </div>
        </div>

        {/* Aerospace Telemetry Strip */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="hidden md:flex items-center gap-4 px-3.5 py-2 rounded-xl bg-slate-950/95 border border-slate-800 font-mono tabular-nums text-xs">
            <div>
              <span className="text-[10px] text-slate-400 uppercase mr-1.5">MET</span>
              <span className="text-cyan-300 font-bold">{formatMissionTimer(telemetry.elapsedSec)}</span>
            </div>
            <div className="h-3.5 w-px bg-slate-800" />
            <div>
              <span className="text-[10px] text-slate-400 uppercase mr-1.5">VEL</span>
              <span className={`font-bold ${telemetry.isBoosting ? 'text-orange-400' : 'text-white'}`}>
                {telemetry.speedKmh.toLocaleString()} km/h
              </span>
            </div>
            <div className="h-3.5 w-px bg-slate-800" />
            <div>
              <span className="text-[10px] text-slate-400 uppercase mr-1.5">
                {telemetry.distanceMkm < 2 ? 'ALT' : 'DIST'}
              </span>
              <span className="text-emerald-300 font-bold">
                {telemetry.distanceMkm < 2
                  ? `${telemetry.altitudeKm.toLocaleString()} km`
                  : `${telemetry.distanceMkm} M km`}
              </span>
            </div>
          </div>

          <button
            onClick={cycleCameraMode}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950/95 border border-slate-700 hover:border-cyan-400 text-xs font-orbitron text-slate-200 cursor-pointer"
            title={isEn ? 'Switch Camera Angle' : 'Changer Angle Caméra'}
          >
            <Camera className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline uppercase">
              {cameraMode === 'pad'
                ? isEn
                  ? 'Launchpad'
                  : 'Pas de Tir'
                : cameraMode === 'cockpit'
                ? 'Cockpit'
                : cameraMode === 'orbit'
                ? isEn
                  ? 'Orbit'
                  : 'Orbite'
                : isEn
                ? 'Chase'
                : 'Poursuite'}
            </span>
          </button>

          {phase !== 'pad' && (
            <button
              onClick={resetToLaunchpad}
              className="p-2 rounded-xl bg-slate-950/95 border border-slate-700 hover:border-orange-400 text-slate-300 hover:text-orange-300 cursor-pointer"
              title={isEn ? 'Reset to Launchpad' : 'Retour au Pas de Tir'}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => {
              soundEngine.playClickSound();
              onToggleMute();
            }}
            className="p-2 rounded-xl bg-slate-950/95 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-white cursor-pointer"
            title={isMuted ? 'Activer le son' : 'Couper le son'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-slate-950/95 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-white cursor-pointer"
            title={isFullscreen ? 'Quitter plein écran' : 'Plein écran'}
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Launchpad Pre-Flight Countdown & Ignition Callout */}
      {phase === 'pad' && (
        <div className="absolute bottom-32 sm:bottom-36 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-3 pointer-events-auto">
          <div className="px-4 py-2 rounded-xl bg-slate-950/95 border border-orange-500/40 text-center max-w-sm">
            <div className="text-[10px] font-mono uppercase tracking-widest text-orange-400">
              {isEn ? 'T-00:00 · PAD A-39 READY FOR LIFTOFF' : 'T-00:00 · PAS DE TIR PRÊT AU DÉCOLLAGE'}
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              {isEn
                ? 'Retract crew gantry, ignite all 5 engines and climb into Earth orbit.'
                : 'Rétractez la passerelle, allumez les 5 tuyères et grimpez en orbite.'}
            </p>
          </div>
          <button
            onClick={triggerLiftoff}
            className="flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-500 border border-orange-300 text-white font-orbitron font-black text-sm uppercase tracking-widest shadow-[0_0_25px_rgba(234,88,12,0.55)] transition-transform hover:scale-105 cursor-pointer"
          >
            <Flame className="w-5 h-5" />
            <span>{isEn ? 'IGNITION · LIFTOFF' : 'ALLUMAGE · DÉCOLLER'}</span>
          </button>
        </div>
      )}

      {/* Touch / Mouse Flight Steering Pad (bottom-right above dock) */}
      {phase === 'flight' && !hudCollapsed && (
        <div className="hidden sm:flex flex-col items-center gap-1 absolute right-4 bottom-36 z-20 p-2 rounded-xl bg-slate-950/95 border border-slate-800">
          <button
            onMouseDown={() => setTouchSteer(1, 0)}
            onMouseUp={() => setTouchSteer(0, 0)}
            onMouseLeave={() => setTouchSteer(0, 0)}
            onTouchStart={() => setTouchSteer(1, 0)}
            onTouchEnd={() => setTouchSteer(0, 0)}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
            title="Pitch Up (W)"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1">
            <button
              onMouseDown={() => setTouchSteer(0, 1)}
              onMouseUp={() => setTouchSteer(0, 0)}
              onMouseLeave={() => setTouchSteer(0, 0)}
              onTouchStart={() => setTouchSteer(0, 1)}
              onTouchEnd={() => setTouchSteer(0, 0)}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
              title="Yaw Left (A)"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onMouseDown={() => {
                boostHoldRef.current = true;
              }}
              onMouseUp={() => {
                boostHoldRef.current = false;
              }}
              onMouseLeave={() => {
                boostHoldRef.current = false;
              }}
              onTouchStart={() => {
                boostHoldRef.current = true;
              }}
              onTouchEnd={() => {
                boostHoldRef.current = false;
              }}
              className="p-1.5 rounded-lg bg-orange-600/80 hover:bg-orange-500 border border-orange-400 text-white cursor-pointer"
              title="Boost (Space / Shift)"
            >
              <Flame className="w-4 h-4" />
            </button>
            <button
              onMouseDown={() => setTouchSteer(0, -1)}
              onMouseUp={() => setTouchSteer(0, 0)}
              onMouseLeave={() => setTouchSteer(0, 0)}
              onTouchStart={() => setTouchSteer(0, -1)}
              onTouchEnd={() => setTouchSteer(0, 0)}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
              title="Yaw Right (D)"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button
            onMouseDown={() => setTouchSteer(-1, 0)}
            onMouseUp={() => setTouchSteer(0, 0)}
            onMouseLeave={() => setTouchSteer(0, 0)}
            onTouchStart={() => setTouchSteer(-1, 0)}
            onTouchEnd={() => setTouchSteer(0, 0)}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
            title="Pitch Down (S)"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Collapsible Bottom Waypoint Navigation Dock */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-col items-center pointer-events-none">
        <button
          onClick={() => setHudCollapsed((c) => !c)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-950/95 border border-slate-700 text-[10px] font-mono uppercase tracking-wider text-slate-300 hover:text-white cursor-pointer"
        >
          {hudCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{hudCollapsed ? (isEn ? 'Flight Deck (H)' : 'Plan de Vol (H)') : 'HUD [H]'}</span>
        </button>

        {!hudCollapsed && (
          <div className="pointer-events-auto w-full max-w-5xl rounded-2xl bg-slate-950/95 border border-slate-800 p-3 shadow-2xl">
            {/* Destination Summary + Pilot Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-800/90">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <span
                  className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                  style={{ backgroundColor: currentWaypoint.colorHex }}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-orbitron font-bold text-xs sm:text-sm text-white">
                      {isEn ? currentWaypoint.nameEn : currentWaypoint.nameFr}
                    </span>
                    <span className="text-[10px] font-mono text-orange-400">
                      {isEn ? currentWaypoint.subtitleEn : currentWaypoint.subtitleFr}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug line-clamp-2 mt-0.5">
                    {isEn ? currentWaypoint.factEn : currentWaypoint.factFr}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleSelectWaypoint(activeIndex - 1)}
                  className="p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-orange-400 text-slate-300 hover:text-white cursor-pointer"
                  title={isEn ? 'Previous Destination' : 'Étape Précédente'}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    if (phaseRef.current === 'pad') {
                      triggerLiftoff();
                      return;
                    }
                    setAutoPilot((p) => !p);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-orbitron font-bold uppercase cursor-pointer ${
                    autoPilot
                      ? 'bg-orange-600/20 border-orange-500 text-orange-300'
                      : 'bg-cyan-600/20 border-cyan-500 text-cyan-300'
                  }`}
                >
                  {autoPilot ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>
                    {autoPilot
                      ? isEn
                        ? 'Autopilot'
                        : 'Pilote Auto'
                      : isEn
                      ? 'Manual (WASD)'
                      : 'Manuel (WASD)'}
                  </span>
                </button>
                <button
                  onClick={() => handleSelectWaypoint(activeIndex + 1)}
                  className="p-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-orange-400 text-slate-300 hover:text-white cursor-pointer"
                  title={isEn ? 'Next Destination' : 'Étape Suivante'}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 8-Destination Interactive Waypoint Selector Rail + Progress Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {TOUR_WAYPOINTS.map((wp, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={wp.id}
                    onClick={() => handleSelectWaypoint(idx)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-orbitron whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-orange-600 border-orange-400 text-white font-bold'
                        : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: wp.colorHex }}
                    />
                    <span className="font-mono text-[10px] opacity-75">{wp.code}</span>
                    <span>
                      {(isEn ? wp.nameEn : wp.nameFr).split(' · ')[0].split(',')[0].split(' &')[0]}
                    </span>
                  </button>
                );
              })}

              <div className="hidden lg:flex items-center gap-2 ml-auto pl-2 text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
                <Navigation className="w-3.5 h-3.5 text-orange-400" />
                <div className="w-16 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-orange-500 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span>{progressPct}%</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
