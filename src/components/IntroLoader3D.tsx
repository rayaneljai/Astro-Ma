import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SkipForward, Play } from 'lucide-react';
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
} from '../utils/threeTextures';
import {
  createMilkyWayBackdropTexture,
  createRadialGlowTexture,
  createAstroMaFaceTexture,
  createNasaEmblemTexture,
  createCsaEmblemTexture,
  createRibbonGradientTexture,
  createDirectorMedallionTexture,
  createGoldSpinnerTexture,
} from '../utils/introBadgeTextures';
import { useSettings } from '../context/SettingsContext';

interface IntroLoader3DProps {
  onComplete: () => void;
}

interface IntroChapter {
  id: 'astro-ma' | 'nasa' | 'csa' | 'tool' | 'director' | 'welcome';
  titleFr: string;
  titleEn: string;
  titleColor: string;
  subtitleFr?: string;
  subtitleEn?: string;
  durationSec: number;
}

const CHAPTERS: IntroChapter[] = [
  {
    id: 'astro-ma',
    titleFr: 'Astro-Ma',
    titleEn: 'Astro-Ma',
    titleColor: '#ffffff',
    subtitleFr: 'Chargement...',
    subtitleEn: 'Loading...',
    durationSec: 3.4,
  },
  {
    id: 'nasa',
    titleFr: 'Source 1:',
    titleEn: 'Source 1:',
    titleColor: '#ffffff',
    durationSec: 3.1,
  },
  {
    id: 'csa',
    titleFr: 'Source 2:',
    titleEn: 'Source 2:',
    titleColor: '#ffffff',
    durationSec: 3.1,
  },
  {
    id: 'tool',
    titleFr: 'Outil:',
    titleEn: 'Tool:',
    titleColor: '#ffffff',
    durationSec: 3.1,
  },
  {
    id: 'director',
    titleFr: 'Réalisateur:',
    titleEn: 'Creator:',
    titleColor: '#ef4444',
    durationSec: 3.4,
  },
  {
    id: 'welcome',
    titleFr: 'Bienvenue et bonne visite du site',
    titleEn: 'Welcome and enjoy exploring the site',
    titleColor: '#ffffff',
    durationSec: 3.5,
  },
];

const CHAPTER_STARTS: number[] = [];
let _acc = 0;
for (const c of CHAPTERS) {
  CHAPTER_STARTS.push(_acc);
  _acc += c.durationSec;
}
const TOTAL_DURATION_SEC = _acc;

function createRoundedRectShape(size: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const h = size / 2;
  const r = Math.min(radius, h * 0.92);
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  return s;
}

/** Normalize ExtrudeGeometry UVs into [0..1] based on X/Y bounding box so gradients span smoothly. */
function normalizePlanarUVs(geo: THREE.BufferGeometry): void {
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  if (!bb) return;
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  if (!pos || !uv) return;
  const dx = Math.max(0.0001, bb.max.x - bb.min.x);
  const dy = Math.max(0.0001, bb.max.y - bb.min.y);
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) - bb.min.x) / dx;
    const v = (pos.getY(i) - bb.min.y) / dy;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
}

/** Give RingGeometry concentric radial UVs (inner -> outer along U) so planet ring textures wrap correctly. */
function applyRadialRingUVs(geo: THREE.RingGeometry, innerR: number, outerR: number): void {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const span = Math.max(0.0001, outerR - innerR);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.sqrt(x * x + y * y);
    const u = Math.min(1, Math.max(0, (r - innerR) / span));
    uv.setXY(i, u, 0.5);
  }
  uv.needsUpdate = true;
}

/** Build the curved beveled ribbon shape for the upper half of the geometric 'S' emblem. */
function createTopRibbonShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-0.52, 0.08);
  shape.quadraticCurveTo(-0.62, 0.14, -0.62, 0.28);
  shape.lineTo(-0.62, 0.42);
  shape.quadraticCurveTo(-0.62, 0.62, -0.4, 0.62);
  shape.lineTo(0.42, 0.62);
  shape.quadraticCurveTo(0.62, 0.62, 0.62, 0.46);
  shape.quadraticCurveTo(0.62, 0.36, 0.46, 0.28);
  shape.lineTo(-0.26, 0.06);
  shape.quadraticCurveTo(-0.42, 0.02, -0.52, 0.08);
  return shape;
}

/** Build the curved beveled ribbon shape for the lower half of the geometric 'S' emblem. */
function createBottomRibbonShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(0.52, -0.08);
  shape.quadraticCurveTo(0.62, -0.14, 0.62, -0.28);
  shape.lineTo(0.62, -0.42);
  shape.quadraticCurveTo(0.62, -0.62, 0.4, -0.62);
  shape.lineTo(-0.42, -0.62);
  shape.quadraticCurveTo(-0.62, -0.62, -0.62, -0.46);
  shape.quadraticCurveTo(-0.62, -0.36, -0.46, -0.28);
  shape.lineTo(0.26, -0.06);
  shape.quadraticCurveTo(0.42, -0.02, 0.52, -0.08);
  return shape;
}

// Reusable module-scope math objects (zero GC churn inside animation loop)
const _mouseTarget = { x: 0, y: 0 };

export const IntroLoader3D: React.FC<IntroLoader3DProps> = ({ onComplete }) => {
  const { language } = useSettings();
  const isEn = language === 'en';

  const mountRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const elapsedRef = useRef(0);
  const finishedRef = useRef(false);

  const [chapterIdx, setChapterIdx] = useState(0);
  const [typedTitle, setTypedTitle] = useState('');
  const [typedSubtitle, setTypedSubtitle] = useState('');
  const [progressPct, setProgressPct] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  const triggerExit = useRef(() => {});
  triggerExit.current = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setFadingOut(true);
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 650);
  };

  const jumpToChapter = (idx: number) => {
    const safe = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    elapsedRef.current = CHAPTER_STARTS[safe] + 0.02;
    setChapterIdx(safe);
    setProgressPct((elapsedRef.current / TOTAL_DURATION_SEC) * 100);
  };

  // Allow skipping with Escape / Space
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        triggerExit.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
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

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040a1d');

    // Procedural studio environment map for crisp metallic gold/chrome speculars
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 160);
    // Slightly widen FOV on narrow portrait viewports so all 8 planets + Sun stay nicely framed
    const applyResponsiveCamera = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      camera.aspect = aspect;
      camera.fov = aspect < 1.15 ? 58 : aspect < 1.45 ? 48 : 42;
      camera.position.z = aspect < 1.0 ? 18.5 : aspect < 1.35 ? 16.2 : 14.4;
      camera.updateProjectionMatrix();
    };
    applyResponsiveCamera(width, height);
    camera.position.set(0, 0.15, camera.position.z);

    // Track disposable resources
    const texturesToDispose: THREE.Texture[] = [];
    const geosToDispose: THREE.BufferGeometry[] = [];
    const matsToDispose: THREE.Material[] = [];

    const trackTex = <T extends THREE.Texture>(t: T): T => {
      texturesToDispose.push(t);
      return t;
    };
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geosToDispose.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      matsToDispose.push(m);
      return m;
    };

    // -----------------------------------------------------------------------
    // 1. LIGHTING RIG (Warm solar key on left + cool cosmic hemisphere + rim)
    // -----------------------------------------------------------------------
    const hemi = new THREE.HemisphereLight('#9cc3ff', '#0b1636', 0.95);
    scene.add(hemi);

    const sunKey = new THREE.DirectionalLight('#fff2cf', 3.1);
    sunKey.position.set(-14, 2.2, 8.5);
    scene.add(sunKey);

    const badgeFill = new THREE.DirectionalLight('#e6f0ff', 1.4);
    badgeFill.position.set(3.5, 4.5, 11);
    scene.add(badgeFill);

    const rimLight = new THREE.DirectionalLight('#60a5fa', 1.15);
    rimLight.position.set(14, 3.5, -6);
    scene.add(rimLight);

    const badgeSparkle = new THREE.PointLight('#fff8e1', 2.4, 18);
    badgeSparkle.position.set(-1.2, 2.0, 6.2);
    scene.add(badgeSparkle);

    // -----------------------------------------------------------------------
    // 2. MILKY WAY BACKDROP & 3D STARFIELD
    // -----------------------------------------------------------------------
    const backdropTex = trackTex(createMilkyWayBackdropTexture(maxAniso));
    const backdropGeo = trackGeo(new THREE.PlaneGeometry(66, 38));
    const backdropMat = trackMat(
      new THREE.MeshBasicMaterial({ map: backdropTex, depthWrite: false })
    );
    const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
    backdropMesh.position.set(0, 0, -24);
    scene.add(backdropMesh);

    const starCount = 1400;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starColTmp = new THREE.Color();
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 52;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 28;
      starPos[i * 3 + 2] = -20 + Math.random() * 24;
      const pick = Math.random();
      if (pick < 0.22) starColTmp.set('#bfdbfe');
      else if (pick < 0.34) starColTmp.set('#fde68a');
      else starColTmp.set('#ffffff');
      starColors[i * 3] = starColTmp.r;
      starColors[i * 3 + 1] = starColTmp.g;
      starColors[i * 3 + 2] = starColTmp.b;
    }
    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starSprite = trackTex(
      createRadialGlowTexture('rgba(255,255,255,1)', 'rgba(200,225,255,0.45)', 'rgba(0,0,0,0)')
    );
    const starMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.24,
        map: starSprite,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const starsPoints = new THREE.Points(starGeo, starMat);
    scene.add(starsPoints);

    // -----------------------------------------------------------------------
    // 3. ALIGNED 3D SOLAR SYSTEM (Matches exact video composition left -> right)
    // -----------------------------------------------------------------------
    const solarGroup = new THREE.Group();
    solarGroup.position.set(0, -0.35, -1.2);
    scene.add(solarGroup);

    // Giant Sun peeking dramatically from the far left edge
    const sunTex = trackTex(createSunTexture());
    sunTex.anisotropy = maxAniso;
    const sunGeo = trackGeo(new THREE.SphereGeometry(6.2, 48, 48));
    const sunMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: sunTex,
        color: '#ffe58f',
      })
    );
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(-14.6, 0, -0.5);
    solarGroup.add(sunMesh);

    const coronaTex = trackTex(
      createRadialGlowTexture(
        'rgba(255, 220, 90, 0.72)',
        'rgba(255, 130, 15, 0.30)',
        'rgba(255, 70, 0, 0)'
      )
    );
    const coronaGeo = trackGeo(new THREE.PlaneGeometry(18.5, 18.5));
    const coronaMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: coronaTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
    coronaMesh.position.set(-14.2, 0, -1.6);
    solarGroup.add(coronaMesh);

    interface PlanetActor {
      pivot: THREE.Group;
      mesh: THREE.Mesh;
      clouds?: THREE.Mesh;
      baseY: number;
      phase: number;
      spinSpeed: number;
    }
    const planetActors: PlanetActor[] = [];

    const addPlanet = (cfg: {
      x: number;
      y?: number;
      z?: number;
      r: number;
      tex: THREE.CanvasTexture;
      roughness?: number;
      metalness?: number;
      tiltZ?: number;
      spinSpeed: number;
      phase: number;
      flattenY?: number;
      ring?: {
        inner: number;
        outer: number;
        tex: THREE.CanvasTexture;
        tiltX: number;
        tiltY?: number;
        tiltZ: number;
        opacity: number;
      };
      cloudsTex?: THREE.CanvasTexture;
      atmosphereColor?: string;
    }) => {
      cfg.tex.anisotropy = maxAniso;
      const pivot = new THREE.Group();
      pivot.position.set(cfg.x, cfg.y ?? 0, cfg.z ?? 0);
      pivot.rotation.z = cfg.tiltZ ?? 0;
      solarGroup.add(pivot);

      const geo = trackGeo(new THREE.SphereGeometry(cfg.r, 40, 32));
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          map: cfg.tex,
          roughness: cfg.roughness ?? 0.78,
          metalness: cfg.metalness ?? 0.05,
        })
      );
      const mesh = new THREE.Mesh(geo, mat);
      if (cfg.flattenY) mesh.scale.y = cfg.flattenY;
      pivot.add(mesh);

      let clouds: THREE.Mesh | undefined;
      if (cfg.cloudsTex) {
        cfg.cloudsTex.anisotropy = maxAniso;
        const cGeo = trackGeo(new THREE.SphereGeometry(cfg.r * 1.025, 36, 28));
        const cMat = trackMat(
          new THREE.MeshStandardMaterial({
            map: cfg.cloudsTex,
            transparent: true,
            opacity: 0.75,
            depthWrite: false,
            roughness: 0.85,
          })
        );
        clouds = new THREE.Mesh(cGeo, cMat);
        pivot.add(clouds);
      }

      if (cfg.atmosphereColor) {
        const aGeo = trackGeo(new THREE.SphereGeometry(cfg.r * 1.11, 32, 24));
        const aMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: cfg.atmosphereColor,
            transparent: true,
            opacity: 0.16,
            side: THREE.BackSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        pivot.add(new THREE.Mesh(aGeo, aMat));
      }

      if (cfg.ring) {
        cfg.ring.tex.anisotropy = maxAniso;
        const rGeo = trackGeo(new THREE.RingGeometry(cfg.ring.inner, cfg.ring.outer, 80, 2));
        applyRadialRingUVs(rGeo, cfg.ring.inner, cfg.ring.outer);
        const rMat = trackMat(
          new THREE.MeshStandardMaterial({
            map: cfg.ring.tex,
            transparent: true,
            opacity: cfg.ring.opacity,
            side: THREE.DoubleSide,
            depthWrite: false,
            roughness: 0.7,
            metalness: 0.1,
          })
        );
        const rMesh = new THREE.Mesh(rGeo, rMat);
        rMesh.rotation.set(cfg.ring.tiltX, cfg.ring.tiltY ?? 0, cfg.ring.tiltZ);
        pivot.add(rMesh);
      }

      planetActors.push({
        pivot,
        mesh,
        clouds,
        baseY: cfg.y ?? 0,
        phase: cfg.phase,
        spinSpeed: cfg.spinSpeed,
      });
    };

    // Mercury
    addPlanet({
      x: -7.55,
      r: 0.31,
      tex: trackTex(createMercuryTexture()),
      roughness: 0.92,
      spinSpeed: 0.18,
      phase: 0.1,
    });
    // Venus
    addPlanet({
      x: -6.1,
      r: 0.7,
      tex: trackTex(createVenusTexture()),
      roughness: 0.72,
      atmosphereColor: '#fdba74',
      spinSpeed: -0.11,
      phase: 0.8,
    });
    // Earth
    addPlanet({
      x: -4.25,
      r: 0.74,
      tex: trackTex(createEarthTexture()),
      cloudsTex: trackTex(createEarthCloudTexture()),
      atmosphereColor: '#38bdf8',
      roughness: 0.62,
      tiltZ: 0.41,
      spinSpeed: 0.32,
      phase: 1.5,
    });
    // Mars
    addPlanet({
      x: -2.65,
      r: 0.48,
      tex: trackTex(createMarsTexture()),
      roughness: 0.88,
      atmosphereColor: '#fb923c',
      spinSpeed: 0.28,
      phase: 2.2,
    });
    // Jupiter (centered behind the hero 3D badges!)
    addPlanet({
      x: -0.05,
      y: -0.05,
      z: -0.45,
      r: 1.72,
      flattenY: 0.94,
      tex: trackTex(createJupiterTexture()),
      roughness: 0.68,
      spinSpeed: 0.42,
      phase: 3.0,
    });
    // Saturn with bold tilted double rings
    addPlanet({
      x: 3.2,
      r: 1.12,
      flattenY: 0.91,
      tex: trackTex(createSaturnTexture()),
      roughness: 0.68,
      tiltZ: 0.36,
      spinSpeed: 0.36,
      phase: 3.7,
      ring: {
        inner: 1.44,
        outer: 2.65,
        tex: trackTex(createSaturnRingTexture()),
        tiltX: Math.PI / 2 - 0.36,
        tiltY: 0.28,
        tiltZ: -0.58,
        opacity: 0.92,
      },
    });
    // Uranus with vertical icy rings
    addPlanet({
      x: 6.1,
      r: 0.84,
      tex: trackTex(createUranusTexture()),
      roughness: 0.56,
      atmosphereColor: '#67e8f9',
      spinSpeed: -0.25,
      phase: 4.4,
      ring: {
        inner: 1.12,
        outer: 1.42,
        tex: trackTex(createUranusRingTexture()),
        tiltX: 0.14,
        tiltY: 0.22,
        tiltZ: 0,
        opacity: 0.78,
      },
    });
    // Neptune
    addPlanet({
      x: 8.45,
      r: 0.82,
      tex: trackTex(createNeptuneTexture()),
      roughness: 0.58,
      atmosphereColor: '#3b82f6',
      spinSpeed: 0.26,
      phase: 5.1,
    });

    // -----------------------------------------------------------------------
    // 4. CENTER 3D HERO BADGES (Composite 3–12 Part Groups per chapter)
    // -----------------------------------------------------------------------
    const badgeStage = new THREE.Group();
    badgeStage.position.set(0, 0.72, 2.7);
    scene.add(badgeStage);

    // Helper: create a thick beveled rounded-squircle badge body
    const makeSquirclePlate = (
      size: number,
      radius: number,
      depth: number,
      faceColor: string,
      rimColor: string,
      faceTex?: THREE.CanvasTexture,
      roughness = 0.22,
      metalness = 0.08
    ): THREE.Group => {
      const grp = new THREE.Group();
      const bodyShape = createRoundedRectShape(size, radius);
      const bodyGeo = trackGeo(
        new THREE.ExtrudeGeometry(bodyShape, {
          depth,
          bevelEnabled: true,
          bevelSegments: 5,
          steps: 1,
          bevelSize: 0.06,
          bevelThickness: 0.06,
          curveSegments: 24,
        })
      );
      bodyGeo.center();
      normalizePlanarUVs(bodyGeo);

      const sideMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: rimColor,
          roughness: 0.24,
          metalness: 0.82,
        })
      );
      const faceMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: faceColor,
          ...(faceTex ? { map: faceTex } : {}),
          roughness,
          metalness,
          clearcoat: 0.85,
          clearcoatRoughness: 0.14,
        })
      );
      // Use solid plate + dedicated front decal face so textures NEVER distort on bevels
      const plate = new THREE.Mesh(bodyGeo, sideMat);
      grp.add(plate);

      const frontGeo = trackGeo(new THREE.ShapeGeometry(createRoundedRectShape(size * 0.96, radius * 0.92), 24));
      normalizePlanarUVs(frontGeo);
      const frontMesh = new THREE.Mesh(frontGeo, faceMat);
      frontMesh.position.z = depth / 2 + 0.065;
      grp.add(frontMesh);

      const backMesh = new THREE.Mesh(frontGeo, faceMat);
      backMesh.position.z = -(depth / 2 + 0.065);
      backMesh.rotation.y = Math.PI;
      grp.add(backMesh);

      return grp;
    };

    // --- BADGE 1: Astro-Ma Dark Plum Squircle + True 3D Golden/Ivory Atom ---
    const astroBadge = new THREE.Group();
    const astroPlate = makeSquirclePlate(
      2.35,
      0.72,
      0.18,
      '#ffffff',
      '#583d4a',
      trackTex(createAstroMaFaceTexture(maxAniso)),
      0.34,
      0.12
    );
    astroBadge.add(astroPlate);

    const atomGroup = new THREE.Group();
    atomGroup.position.z = 0.24;
    astroBadge.add(atomGroup);

    // Central golden glowing nucleus
    const nucGeo = trackGeo(new THREE.SphereGeometry(0.18, 24, 24));
    const nucMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#facc15',
        emissive: '#f59e0b',
        emissiveIntensity: 0.9,
        metalness: 0.65,
        roughness: 0.18,
      })
    );
    atomGroup.add(new THREE.Mesh(nucGeo, nucMat));

    const innerRingGeo = trackGeo(new THREE.TorusGeometry(0.28, 0.032, 16, 48));
    const ivoryMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        emissive: '#fde68a',
        emissiveIntensity: 0.22,
        metalness: 0.3,
        roughness: 0.25,
      })
    );
    atomGroup.add(new THREE.Mesh(innerRingGeo, ivoryMat));

    // 3 inclined elliptical 3D orbital rings + orbiting electrons
    interface ElectronOrbit {
      pivot: THREE.Group;
      electron: THREE.Mesh;
      rx: number;
      ry: number;
      speed: number;
      phase: number;
    }
    const electronOrbits: ElectronOrbit[] = [];
    const orbitConfigs = [
      { rotZ: 0, color: '#facc15', speed: 2.3, phase: 0.4 },
      { rotZ: Math.PI / 3, color: '#fef9c3', speed: -2.0, phase: 2.1 },
      { rotZ: -Math.PI / 3, color: '#f59e0b', speed: 2.5, phase: 4.3 },
    ];
    const elecGeo = trackGeo(new THREE.SphereGeometry(0.085, 18, 18));
    orbitConfigs.forEach((cfg) => {
      const oPivot = new THREE.Group();
      oPivot.rotation.z = cfg.rotZ;
      const ringGeo = trackGeo(new THREE.TorusGeometry(0.84, 0.042, 16, 64));
      ringGeo.scale(1, 0.4, 1);
      const ringMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: cfg.color,
          emissive: cfg.color,
          emissiveIntensity: 0.35,
          metalness: 0.72,
          roughness: 0.2,
        })
      );
      oPivot.add(new THREE.Mesh(ringGeo, ringMat));

      const eMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#fef08a',
          emissive: '#f59e0b',
          emissiveIntensity: 1.0,
          metalness: 0.4,
          roughness: 0.15,
        })
      );
      const electron = new THREE.Mesh(elecGeo, eMat);
      oPivot.add(electron);
      atomGroup.add(oPivot);
      electronOrbits.push({
        pivot: oPivot,
        electron,
        rx: 0.84,
        ry: 0.84 * 0.4,
        speed: cfg.speed,
        phase: cfg.phase,
      });
    });

    // --- BADGE 2: Source 1 — NASA Emblem ---
    const nasaBadge = makeSquirclePlate(
      2.35,
      0.56,
      0.18,
      '#ffffff',
      '#cbd5e1',
      trackTex(createNasaEmblemTexture(maxAniso)),
      0.2,
      0.04
    );
    const nasaRimGeo = trackGeo(new THREE.TorusGeometry(1.0, 0.032, 16, 64));
    const nasaRimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#60a5fa',
        emissive: '#1d4ed8',
        emissiveIntensity: 0.45,
        metalness: 0.9,
        roughness: 0.15,
      })
    );
    const nasaRim = new THREE.Mesh(nasaRimGeo, nasaRimMat);
    nasaRim.position.z = 0.19;
    nasaBadge.add(nasaRim);

    // --- BADGE 3: Source 2 — CSA/ASC Emblem ---
    const csaBadge = makeSquirclePlate(
      2.35,
      0.56,
      0.18,
      '#ffffff',
      '#cbd5e1',
      trackTex(createCsaEmblemTexture(maxAniso)),
      0.2,
      0.04
    );
    const csaRimGeo = trackGeo(new THREE.TorusGeometry(1.01, 0.032, 16, 64));
    const csaRimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0284c7',
        emissiveIntensity: 0.35,
        metalness: 0.88,
        roughness: 0.16,
      })
    );
    const csaRim = new THREE.Mesh(csaRimGeo, csaRimMat);
    csaRim.position.z = 0.19;
    csaBadge.add(csaRim);

    // --- BADGE 4: Outil — White Squircle + True 3D Extruded Dual-Ribbon 'S' ---
    const toolBadge = makeSquirclePlate(2.35, 0.56, 0.18, '#ffffff', '#cbd5e1', undefined, 0.22, 0.03);
    const topRibbonGeo = trackGeo(
      new THREE.ExtrudeGeometry(createTopRibbonShape(), {
        depth: 0.12,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.035,
        bevelThickness: 0.035,
        curveSegments: 24,
      })
    );
    normalizePlanarUVs(topRibbonGeo);
    const topRibbonMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: trackTex(createRibbonGradientTexture('top')),
        roughness: 0.18,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
      })
    );
    const topRibbon = new THREE.Mesh(topRibbonGeo, topRibbonMat);
    topRibbon.scale.set(1.22, 1.22, 1);
    topRibbon.position.set(0, 0.02, 0.16);
    toolBadge.add(topRibbon);

    const botRibbonGeo = trackGeo(
      new THREE.ExtrudeGeometry(createBottomRibbonShape(), {
        depth: 0.12,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.035,
        bevelThickness: 0.035,
        curveSegments: 24,
      })
    );
    normalizePlanarUVs(botRibbonGeo);
    const botRibbonMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: trackTex(createRibbonGradientTexture('bottom')),
        roughness: 0.18,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
      })
    );
    const botRibbon = new THREE.Mesh(botRibbonGeo, botRibbonMat);
    botRibbon.scale.set(1.22, 1.22, 1);
    botRibbon.position.set(0, -0.02, 0.16);
    toolBadge.add(botRibbon);

    // --- BADGE 5: Réalisateur — Circular Metallic Red/Navy Rayan Eljai Medallion ---
    const directorBadge = new THREE.Group();
    const coinGeo = trackGeo(new THREE.CylinderGeometry(1.28, 1.28, 0.24, 64));
    coinGeo.rotateX(Math.PI / 2);
    const coinEdgeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        metalness: 0.92,
        roughness: 0.18,
      })
    );
    const dirTex = trackTex(createDirectorMedallionTexture(maxAniso));
    const coinFaceMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: dirTex,
        roughness: 0.26,
        metalness: 0.35,
        clearcoat: 0.9,
        clearcoatRoughness: 0.14,
      })
    );
    const coinMesh = new THREE.Mesh(coinGeo, coinEdgeMat);
    directorBadge.add(coinMesh);

    const discFaceGeo = trackGeo(new THREE.CircleGeometry(1.24, 64));
    const frontDisc = new THREE.Mesh(discFaceGeo, coinFaceMat);
    frontDisc.position.z = 0.125;
    directorBadge.add(frontDisc);

    const backDisc = new THREE.Mesh(discFaceGeo, coinFaceMat);
    backDisc.position.z = -0.125;
    backDisc.rotation.y = Math.PI;
    directorBadge.add(backDisc);

    const medallionBezelGeo = trackGeo(new THREE.TorusGeometry(1.28, 0.055, 20, 72));
    const medallionBezelMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#f87171',
        emissive: '#7f1d1d',
        emissiveIntensity: 0.25,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    directorBadge.add(new THREE.Mesh(medallionBezelGeo, medallionBezelMat));

    const chapterBadges: Array<THREE.Group | null> = [
      astroBadge,
      nasaBadge,
      csaBadge,
      toolBadge,
      directorBadge,
      null, // Chapter 6 ("Bienvenue") clears the center to reveal the Solar System!
    ];
    chapterBadges.forEach((b, idx) => {
      if (!b) return;
      b.scale.setScalar(idx === 0 ? 1 : 0.001);
      b.visible = idx === 0;
      badgeStage.add(b);
    });

    // -----------------------------------------------------------------------
    // 5. BOTTOM-CENTER 3D GOLDEN ROTATING LOADING ARROW SPINNER
    // -----------------------------------------------------------------------
    const spinnerPivot = new THREE.Group();
    spinnerPivot.position.set(0, -2.05, 3.2);
    spinnerPivot.rotation.x = -0.22;
    scene.add(spinnerPivot);

    const spinnerSpin = new THREE.Group();
    spinnerPivot.add(spinnerSpin);

    const goldTex = trackTex(createGoldSpinnerTexture());
    const goldMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#facc15',
        map: goldTex,
        emissive: '#b45309',
        emissiveIntensity: 0.35,
        metalness: 0.88,
        roughness: 0.16,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
      })
    );

    const arcAngle = Math.PI * 1.56;
    const arcRadius = 0.56;
    const arcGeo = trackGeo(new THREE.TorusGeometry(arcRadius, 0.092, 18, 56, arcAngle));
    const arcMesh = new THREE.Mesh(arcGeo, goldMat);
    spinnerSpin.add(arcMesh);

    // Arrowhead cone positioned tangent to the leading end of the torus arc
    const headGeo = trackGeo(new THREE.ConeGeometry(0.22, 0.42, 18));
    const headMesh = new THREE.Mesh(headGeo, goldMat);
    const tipX = Math.cos(arcAngle) * arcRadius;
    const tipY = Math.sin(arcAngle) * arcRadius;
    headMesh.position.set(tipX, tipY, 0);
    // Point cone tangent in counter-clockwise direction (rotated by arcAngle around Z)
    headMesh.rotation.z = arcAngle;
    spinnerSpin.add(headMesh);

    // Pre-compile shaders on real GPUs for stutter-free opening frame
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Resize & subtle pointer parallax handlers
    const onResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      renderer.setSize(w, h);
      applyResponsiveCamera(w, h);
    };
    const onPointerMove = (e: PointerEvent) => {
      _mouseTarget.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      _mouseTarget.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Animation loop using modern THREE.Timer (no deprecated THREE.Clock!)
    const timer = new THREE.Timer();
    let frameId = 0;
    let disposed = false;
    let lastChapterIdx = -1;
    let lastTypedTitle = '';
    let lastTypedSub = '';
    let lastPct = -1;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = (nowMs?: number) => {
      if (disposed) return;
      timer.update(nowMs);
      const dt = Math.min(0.08, Math.max(0.001, timer.getDelta()));
      const totalT = timer.getElapsed();

      if (!finishedRef.current) {
        elapsedRef.current += dt;
      }
      const seqT = Math.min(TOTAL_DURATION_SEC, elapsedRef.current);

      // Compute active chapter & local chapter time
      let activeIdx = CHAPTERS.length - 1;
      for (let i = 0; i < CHAPTERS.length; i++) {
        if (seqT < CHAPTER_STARTS[i] + CHAPTERS[i].durationSec) {
          activeIdx = i;
          break;
        }
      }
      const ch = CHAPTERS[activeIdx];
      const localT = Math.max(0, seqT - CHAPTER_STARTS[activeIdx]);

      // Update React typewriter overlay only when values change
      const fullTitle = isEn ? ch.titleEn : ch.titleFr;
      const fullSub = (isEn ? ch.subtitleEn : ch.subtitleFr) || '';
      const typeDur = Math.min(1.45, ch.durationSec * 0.42);
      const charsTitle = Math.min(fullTitle.length, Math.floor((localT / Math.max(0.25, typeDur)) * fullTitle.length + 0.5));
      const nextTitle = fullTitle.slice(0, charsTitle);
      const subStart = 0.25;
      const charsSub = fullSub
        ? Math.min(fullSub.length, Math.floor((Math.max(0, localT - subStart) / 0.85) * fullSub.length + 0.5))
        : 0;
      const nextSub = fullSub.slice(0, charsSub);
      const nextPct = Math.min(100, Math.round((seqT / TOTAL_DURATION_SEC) * 100));

      if (activeIdx !== lastChapterIdx) {
        lastChapterIdx = activeIdx;
        setChapterIdx(activeIdx);
      }
      if (nextTitle !== lastTypedTitle) {
        lastTypedTitle = nextTitle;
        setTypedTitle(nextTitle);
      }
      if (nextSub !== lastTypedSub) {
        lastTypedSub = nextSub;
        setTypedSubtitle(nextSub);
      }
      if (nextPct !== lastPct) {
        lastPct = nextPct;
        setProgressPct(nextPct);
      }

      // Smoothly trigger exit when final welcome chapter ends
      if (!finishedRef.current && elapsedRef.current >= TOTAL_DURATION_SEC) {
        triggerExit.current();
      }

      // Animate Solar System planets & corona pulse
      sunMesh.rotation.y += dt * 0.04;
      const coronaScale = 1 + Math.sin(totalT * 1.8) * 0.035;
      coronaMesh.scale.set(coronaScale, coronaScale, 1);
      starsPoints.rotation.z = totalT * 0.008;

      for (const p of planetActors) {
        p.mesh.rotation.y += dt * p.spinSpeed;
        if (p.clouds) p.clouds.rotation.y += dt * (p.spinSpeed * 1.28);
        p.pivot.position.y = p.baseY + Math.sin(totalT * 0.9 + p.phase) * 0.09;
      }

      // Animate Astro-Ma 3D electrons along their elliptical rings
      for (const eo of electronOrbits) {
        const a = totalT * eo.speed + eo.phase;
        eo.electron.position.set(Math.cos(a) * eo.rx, Math.sin(a) * eo.ry, 0);
      }

      // Smoothly morph/flip the 3D hero badges per chapter
      chapterBadges.forEach((badge, idx) => {
        if (!badge) return;
        const isCurrent = idx === activeIdx;
        const exitStart = ch.durationSec - 0.35;
        const shouldShow = isCurrent && (idx === CHAPTERS.length - 1 ? false : localT < exitStart);
        const targetScale = shouldShow ? 1 : 0.001;
        const nextScale = THREE.MathUtils.damp(badge.scale.x, targetScale, shouldShow ? 8.5 : 10, dt);
        badge.scale.setScalar(nextScale);
        badge.visible = nextScale > 0.015;

        if (badge.visible) {
          // Subtle cinematic float + 3D metallic sheen rock (shows bevels & extrusion!)
          badge.position.y = Math.sin(totalT * 2.1 + idx) * 0.07;
          const entrySpin = shouldShow ? Math.max(0, 1 - localT * 2.4) * 1.15 : 0.95;
          badge.rotation.y = Math.sin(totalT * 1.15 + idx) * 0.24 + entrySpin;
          badge.rotation.x = Math.cos(totalT * 0.85 + idx) * 0.08;
        }
      });

      // Continuous golden 3D loading arrow rotation (clockwise visually, matching video)
      spinnerSpin.rotation.z -= dt * 3.1;
      spinnerPivot.rotation.y = Math.sin(totalT * 1.4) * 0.2;
      spinnerPivot.visible = activeIdx < CHAPTERS.length - 1 || localT < ch.durationSec - 0.5;

      // Gentle damped camera parallax
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _mouseTarget.x * 0.55, 2.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.15 - _mouseTarget.y * 0.35, 2.5, dt);
      camera.lookAt(0, 0, -0.5);

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      geosToDispose.forEach((g) => g.dispose());
      matsToDispose.forEach((m) => m.dispose());
      texturesToDispose.forEach((t) => t.dispose());
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isEn]);

  const activeChapter = CHAPTERS[chapterIdx];

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#040a1d] overflow-hidden select-none transition-opacity duration-[650ms] ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="dialog"
      aria-label={isEn ? 'Astro-Ma 3D Loading Intro' : 'Animation 3D de chargement Astro-Ma'}
    >
      {/* Isolated WebGL mount (no sibling overlays inside ref div) */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Crisp Typewriter Chapter Title (top center, matching video framing) */}
      <div className="pointer-events-none fixed inset-x-0 top-[7%] sm:top-[9%] flex justify-center px-4">
        <h1
          className="text-center font-serif font-bold tracking-wide transition-colors duration-300"
          style={{
            fontSize: 'clamp(1.75rem, 4.6vw, 3.6rem)',
            color: activeChapter.titleColor,
            textShadow:
              activeChapter.titleColor === '#ef4444'
                ? '0 4px 24px rgba(239, 68, 68, 0.55), 0 2px 6px rgba(0, 0, 0, 0.85)'
                : '0 4px 22px rgba(96, 165, 250, 0.45), 0 2px 8px rgba(0, 0, 0, 0.85)',
          }}
        >
          {typedTitle}
          <span className="inline-block w-[2px] h-[0.82em] ml-1 align-middle bg-current opacity-70" />
        </h1>
      </div>

      {/* Scene 1 Subtitle ("Chargement...") positioned just under the central badge */}
      {typedSubtitle && (
        <div className="pointer-events-none fixed inset-x-0 top-[56%] sm:top-[58%] flex justify-center px-4">
          <p
            className="text-center font-serif font-semibold tracking-wider"
            style={{
              fontSize: 'clamp(1.35rem, 3.4vw, 2.5rem)',
              color: '#ff4d4d',
              textShadow: '0 3px 18px rgba(239, 68, 68, 0.65), 0 2px 6px rgba(0, 0, 0, 0.9)',
            }}
          >
            {typedSubtitle}
          </p>
        </div>
      )}

      {/* Minimal Bottom Control Bar (NO backdrop-filter over WebGL, NO pulsating dots) */}
      <div className="fixed inset-x-0 bottom-5 flex items-center justify-between gap-4 px-5 sm:px-8 max-w-5xl mx-auto">
        {/* Chapter Jump Dots + Progress Track */}
        <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-xs sm:max-w-sm">
          <div className="flex items-center gap-2">
            {CHAPTERS.map((c, idx) => {
              const isActive = idx === chapterIdx;
              const isPast = idx < chapterIdx;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  aria-label={isEn ? c.titleEn : c.titleFr}
                  className="h-2 rounded-full transition-all cursor-pointer border-0"
                  style={{
                    width: isActive ? 28 : 10,
                    backgroundColor: isActive
                      ? '#facc15'
                      : isPast
                      ? 'rgba(250, 204, 21, 0.6)'
                      : 'rgba(255, 255, 255, 0.3)',
                  }}
                />
              );
            })}
            <span className="ml-1 text-[11px] font-mono text-slate-200/80 tabular-nums">
              {chapterIdx + 1}/{CHAPTERS.length}
            </span>
          </div>
          <div className="h-[3px] w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: `${progressPct}%`,
                backgroundColor: '#facc15',
              }}
            />
          </div>
        </div>

        {/* Skip Intro Button */}
        <button
          type="button"
          onClick={() => triggerExit.current()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-amber-400/60 text-xs font-orbitron font-bold tracking-wider uppercase text-amber-100 hover:text-white cursor-pointer transition-colors shrink-0"
          style={{ backgroundColor: 'rgba(8, 15, 38, 0.88)' }}
        >
          {chapterIdx === CHAPTERS.length - 1 ? (
            <>
              <Play className="w-3.5 h-3.5 text-amber-300" />
              <span>{isEn ? 'Enter Site' : 'Entrer'}</span>
            </>
          ) : (
            <>
              <span>{isEn ? 'Skip Intro' : 'Passer l’intro'}</span>
              <SkipForward className="w-3.5 h-3.5 text-amber-300" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
