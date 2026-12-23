import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import type { PlanetData } from '../data/solarSystemData';
import type { CosmosInfographicEntry } from '../data/cosmosInfographicsData';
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
} from './threeTextures';

export interface GltfExportResult {
  fileName: string;
  sizeBytes: number;
}

interface DisposableResources {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
}

function createTracker(): DisposableResources {
  return { geometries: [], materials: [], textures: [] };
}

function disposeTracker(tracker: DisposableResources): void {
  tracker.geometries.forEach((g) => g.dispose());
  tracker.materials.forEach((m) => m.dispose());
  tracker.textures.forEach((t) => t.dispose());
}

function slugifyFileName(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseAxialTiltDeg(raw: string | undefined): number {
  if (!raw) return 0;
  const normalized = raw.replace(',', '.');
  const match = normalized.match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

function seededRandom(seedStr: string): () => number {
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/**
 * Remaps RingGeometry UVs radially (u: 0 = inner edge -> 1 = outer edge, v: 0.5)
 * so 1D radial CanvasTextures (Saturn/Uranus rings) wrap cleanly around the ring.
 */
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

function createRingBandTexture(
  primaryHex: string,
  secondaryHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0.0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.2, primaryHex);
    grad.addColorStop(0.5, secondaryHex);
    grad.addColorStop(0.62, 'rgba(0,0,0,0.08)');
    grad.addColorStop(0.82, primaryHex);
    grad.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createCosmosSurfaceTexture(entry: CosmosInfographicEntry): THREE.CanvasTexture {
  const { visualConfig, id } = entry;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const rng = seededRandom(id);

  if (ctx) {
    const w = canvas.width;
    const h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, visualConfig.secondaryHex || visualConfig.primaryHex);
    grad.addColorStop(0.5, visualConfig.primaryHex);
    grad.addColorStop(1, visualConfig.secondaryHex || visualConfig.primaryHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (visualConfig.type === 'star') {
      // Solar / stellar plasma granulation cells
      for (let i = 0; i < 650; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const r = 3 + rng() * 16;
        ctx.fillStyle =
          rng() > 0.45
            ? 'rgba(255, 255, 230, 0.16)'
            : 'rgba(0, 0, 0, 0.12)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (visualConfig.hasOcean) {
      // Icy surface with linear fractures (Europa / Enceladus style)
      ctx.strokeStyle = 'rgba(130, 95, 70, 0.42)';
      for (let i = 0; i < 42; i++) {
        ctx.lineWidth = 0.8 + rng() * 2;
        ctx.beginPath();
        let x = rng() * w;
        let y = rng() * h;
        ctx.moveTo(x, y);
        for (let s = 0; s < 4; s++) {
          x += (rng() - 0.5) * 120;
          y += (rng() - 0.5) * 45;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else {
      // Surface marbling & craters
      const craterCount = Math.round(120 + (visualConfig.craterDensity ?? 0.5) * 320);
      for (let i = 0; i < craterCount; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const r = 1.5 + rng() * (rng() > 0.88 ? 16 : 6);
        ctx.fillStyle =
          rng() > 0.5
            ? 'rgba(255, 255, 255, 0.16)'
            : 'rgba(15, 18, 28, 0.24)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (visualConfig.hasVolcanoes) {
      for (let i = 0; i < 24; i++) {
        const x = rng() * w;
        const y = rng() * h;
        const r = 3 + rng() * 10;
        const vg = ctx.createRadialGradient(x, y, 0, x, y, r);
        vg.addColorStop(0, 'rgba(255, 110, 25, 0.85)');
        vg.addColorStop(1, 'rgba(80, 20, 0, 0)');
        ctx.fillStyle = vg;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (visualConfig.hasHeartGlacier) {
      // Subtle bright nitrogen glacier heart (Tombaugh Regio on Pluto)
      ctx.fillStyle = 'rgba(242, 236, 224, 0.82)';
      ctx.beginPath();
      ctx.ellipse(w * 0.48, h * 0.52, 42, 34, -0.15, 0, Math.PI * 2);
      ctx.ellipse(w * 0.55, h * 0.5, 36, 32, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createGalaxyDiscTexture(entry: CosmosInfographicEntry): THREE.CanvasTexture {
  const { visualConfig, id } = entry;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = seededRandom(`${id}-galaxy`);

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);

    const coreGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.48);
    coreGrad.addColorStop(0, 'rgba(255, 248, 225, 1)');
    coreGrad.addColorStop(0.18, visualConfig.glowHex);
    coreGrad.addColorStop(0.45, visualConfig.primaryHex);
    coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
    ctx.fill();

    const arms = visualConfig.galaxyType === 'barred' ? 2 : 4;
    for (let a = 0; a < arms; a++) {
      const baseAngle = (a / arms) * Math.PI * 2;
      for (let i = 0; i < 220; i++) {
        const t = i / 220;
        const angle = baseAngle + t * 4.4 + (rng() - 0.5) * 0.55;
        const radius = (0.08 + t * 0.4) * size;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        const dotR = 1 + rng() * 3.5;
        ctx.fillStyle =
          rng() > 0.35
            ? 'rgba(235, 245, 255, 0.55)'
            : 'rgba(255, 210, 160, 0.42)';
        ctx.beginPath();
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function getPlanetSurfaceTexture(planet: PlanetData): THREE.CanvasTexture {
  switch (planet.id) {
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
      return createMercuryTexture();
  }
}

function buildPlanetGroup(
  planet: PlanetData,
  tracker: DisposableResources,
  isEn: boolean
): THREE.Group {
  const root = new THREE.Group();
  root.name = `AstroMa_${slugifyFileName(planet.name)}`;
  const tiltDeg = parseAxialTiltDeg(planet.axialTilt);

  root.userData = {
    source: 'Astro-Ma',
    type: 'planet',
    id: planet.id,
    name: isEn ? planet.name : planet.frenchName,
    classification: planet.type,
    axialTiltDeg: tiltDeg,
    avgTemp: planet.avgTemp,
    ringsCount: planet.ringsCount,
  };

  const axisGroup = new THREE.Group();
  axisGroup.name = `${slugifyFileName(planet.name)}_AxialTilt`;
  axisGroup.rotation.z = THREE.MathUtils.degToRad(tiltDeg);
  root.add(axisGroup);

  const surfaceTex = getPlanetSurfaceTexture(planet);
  surfaceTex.colorSpace = THREE.SRGBColorSpace;
  tracker.textures.push(surfaceTex);

  const isGas = planet.type === 'gazeuse';
  const isIce = planet.type === 'glace';
  const sphereGeo = new THREE.SphereGeometry(1, 32, 24);
  tracker.geometries.push(sphereGeo);

  const sphereMat = new THREE.MeshStandardMaterial({
    name: `${planet.id}_SurfaceMaterial`,
    map: surfaceTex,
    roughness: planet.id === 'earth' ? 0.62 : isGas || isIce ? 0.78 : 0.88,
    metalness: 0.04,
  });
  tracker.materials.push(sphereMat);

  const planetMesh = new THREE.Mesh(sphereGeo, sphereMat);
  planetMesh.name = `${slugifyFileName(planet.name)}_Globe`;

  // Slight realistic oblateness for gas giants
  if (planet.id === 'saturn') {
    planetMesh.scale.set(1, 0.9, 1);
  } else if (planet.id === 'jupiter') {
    planetMesh.scale.set(1, 0.935, 1);
  }
  axisGroup.add(planetMesh);

  // Earth cloud layer
  if (planet.id === 'earth') {
    const cloudTex = createEarthCloudTexture();
    cloudTex.colorSpace = THREE.SRGBColorSpace;
    tracker.textures.push(cloudTex);

    const cloudGeo = new THREE.SphereGeometry(1.022, 32, 24);
    tracker.geometries.push(cloudGeo);

    const cloudMat = new THREE.MeshStandardMaterial({
      name: 'earth_CloudsMaterial',
      map: cloudTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      roughness: 0.95,
      metalness: 0.0,
    });
    tracker.materials.push(cloudMat);

    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.name = 'earth_Clouds';
    axisGroup.add(cloudMesh);
  }

  // Subtle translucent atmosphere shell for planets with notable atmospheres
  if (planet.id !== 'mercury') {
    const atmoGeo = new THREE.SphereGeometry(1.055, 28, 20);
    tracker.geometries.push(atmoGeo);

    const atmoMat = new THREE.MeshStandardMaterial({
      name: `${planet.id}_AtmosphereMaterial`,
      color: new THREE.Color(planet.colors.glow || planet.colors.primary),
      emissive: new THREE.Color(planet.colors.glow || planet.colors.primary),
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: planet.id === 'mars' ? 0.12 : 0.18,
      depthWrite: false,
      roughness: 1.0,
      metalness: 0.0,
    });
    tracker.materials.push(atmoMat);

    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    atmoMesh.name = `${slugifyFileName(planet.name)}_Atmosphere`;
    axisGroup.add(atmoMesh);
  }

  // Planetary rings (Saturn & Uranus)
  if (planet.id === 'saturn') {
    const ringTex = createSaturnRingTexture();
    ringTex.colorSpace = THREE.SRGBColorSpace;
    tracker.textures.push(ringTex);

    const ringGeo = createRadialRingGeometry(1.26, 2.35, 64);
    tracker.geometries.push(ringGeo);

    const ringMat = new THREE.MeshStandardMaterial({
      name: 'saturn_RingsMaterial',
      map: ringTex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      roughness: 0.92,
      metalness: 0.02,
    });
    tracker.materials.push(ringMat);

    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.name = 'saturn_Rings';
    axisGroup.add(ringMesh);
  } else if (planet.id === 'uranus') {
    const ringTex = createUranusRingTexture();
    ringTex.colorSpace = THREE.SRGBColorSpace;
    tracker.textures.push(ringTex);

    const ringGeo = createRadialRingGeometry(1.38, 1.88, 64);
    tracker.geometries.push(ringGeo);

    const ringMat = new THREE.MeshStandardMaterial({
      name: 'uranus_RingsMaterial',
      map: ringTex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      roughness: 0.92,
      metalness: 0.02,
    });
    tracker.materials.push(ringMat);

    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.name = 'uranus_Rings';
    axisGroup.add(ringMesh);
  }

  return root;
}

function buildCosmosBodyGroup(
  entry: CosmosInfographicEntry,
  tracker: DisposableResources,
  isEn: boolean
): THREE.Group {
  const { visualConfig } = entry;
  const slug = slugifyFileName(entry.nameEn || entry.id);
  const root = new THREE.Group();
  root.name = `AstroMa_${slug}`;
  root.userData = {
    source: 'Astro-Ma',
    type: entry.category,
    id: entry.id,
    name: isEn ? entry.nameEn : entry.name,
    classification: isEn ? entry.classificationEn : entry.classification,
  };

  if (visualConfig.type === 'galaxy') {
    const discTex = createGalaxyDiscTexture(entry);
    tracker.textures.push(discTex);

    const discGeo = new THREE.CylinderGeometry(2.2, 2.2, 0.08, 48, 1, false);
    tracker.geometries.push(discGeo);
    const discMat = new THREE.MeshStandardMaterial({
      name: `${entry.id}_DiscMaterial`,
      map: discTex,
      transparent: true,
      opacity: 0.92,
      emissive: new THREE.Color(visualConfig.glowHex),
      emissiveIntensity: 0.35,
      roughness: 0.9,
      metalness: 0.0,
    });
    tracker.materials.push(discMat);
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.name = `${slug}_SpiralDisc`;
    discMesh.rotation.z = THREE.MathUtils.degToRad(22);
    root.add(discMesh);

    const bulgeGeo = new THREE.SphereGeometry(0.42, 24, 18);
    tracker.geometries.push(bulgeGeo);
    const bulgeMat = new THREE.MeshStandardMaterial({
      name: `${entry.id}_CoreBulgeMaterial`,
      color: new THREE.Color('#fff5d6'),
      emissive: new THREE.Color(visualConfig.glowHex),
      emissiveIntensity: 0.9,
      roughness: 0.6,
      metalness: 0.0,
    });
    tracker.materials.push(bulgeMat);
    const bulgeMesh = new THREE.Mesh(bulgeGeo, bulgeMat);
    bulgeMesh.name = `${slug}_CentralBulge`;
    bulgeMesh.scale.set(1.25, 0.6, 1.25);
    discMesh.add(bulgeMesh);

    return root;
  }

  if (visualConfig.type === 'comet') {
    const nucGeo = new THREE.IcosahedronGeometry(0.55, 2);
    tracker.geometries.push(nucGeo);
    const nucTex = createCosmosSurfaceTexture(entry);
    tracker.textures.push(nucTex);
    const nucMat = new THREE.MeshStandardMaterial({
      name: `${entry.id}_NucleusMaterial`,
      map: nucTex,
      roughness: 0.95,
      metalness: 0.04,
      flatShading: true,
    });
    tracker.materials.push(nucMat);
    const nucMesh = new THREE.Mesh(nucGeo, nucMat);
    nucMesh.name = `${slug}_Nucleus`;
    nucMesh.scale.set(1.25, 0.85, 0.9);
    root.add(nucMesh);

    // Translucent coma shell
    const comaGeo = new THREE.SphereGeometry(0.95, 24, 18);
    tracker.geometries.push(comaGeo);
    const comaMat = new THREE.MeshStandardMaterial({
      name: `${entry.id}_ComaMaterial`,
      color: new THREE.Color(visualConfig.glowHex),
      emissive: new THREE.Color(visualConfig.glowHex),
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      roughness: 1.0,
    });
    tracker.materials.push(comaMat);
    const comaMesh = new THREE.Mesh(comaGeo, comaMat);
    comaMesh.name = `${slug}_Coma`;
    root.add(comaMesh);

    // Ion tail cone
    const tailGeo = new THREE.ConeGeometry(0.52, 3.6, 20, 1, true);
    tracker.geometries.push(tailGeo);
    const tailMat = new THREE.MeshStandardMaterial({
      name: `${entry.id}_IonTailMaterial`,
      color: new THREE.Color(visualConfig.glowHex),
      emissive: new THREE.Color(visualConfig.glowHex),
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
      roughness: 1.0,
    });
    tracker.materials.push(tailMat);
    const tailMesh = new THREE.Mesh(tailGeo, tailMat);
    tailMesh.name = `${slug}_IonTail`;
    tailMesh.rotation.z = -Math.PI / 2;
    tailMesh.position.set(1.9, 0, 0);
    root.add(tailMesh);

    return root;
  }

  // Dwarf planets, moons, and stars
  const surfaceTex =
    entry.id === 'sun'
      ? createSunTexture()
      : entry.id === 'moon'
      ? createMoonTexture()
      : createCosmosSurfaceTexture(entry);
  surfaceTex.colorSpace = THREE.SRGBColorSpace;
  tracker.textures.push(surfaceTex);

  const globeGeo = new THREE.SphereGeometry(1, 32, 24);
  tracker.geometries.push(globeGeo);

  const isStar = visualConfig.type === 'star';
  const globeMat = new THREE.MeshStandardMaterial({
    name: `${entry.id}_SurfaceMaterial`,
    map: surfaceTex,
    emissive: isStar ? new THREE.Color(visualConfig.glowHex) : new THREE.Color(0x000000),
    emissiveIntensity: isStar ? 0.85 : 0.0,
    emissiveMap: isStar ? surfaceTex : null,
    roughness: isStar ? 0.55 : visualConfig.hasOcean ? 0.48 : 0.88,
    metalness: 0.04,
  });
  tracker.materials.push(globeMat);

  const globeMesh = new THREE.Mesh(globeGeo, globeMat);
  globeMesh.name = `${slug}_Globe`;
  if (visualConfig.isEllipsoid) {
    globeMesh.scale.set(1.38, 0.72, 1.0);
  }
  root.add(globeMesh);

  if (isStar) {
    const coronaGeo = new THREE.SphereGeometry(1.18, 28, 20);
    tracker.geometries.push(coronaGeo);
    const coronaMat = new THREE.MeshStandardMaterial({
      name: `${entry.id}_CoronaMaterial`,
      color: new THREE.Color(visualConfig.glowHex),
      emissive: new THREE.Color(visualConfig.glowHex),
      emissiveIntensity: 0.7,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      roughness: 1.0,
    });
    tracker.materials.push(coronaMat);
    const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
    coronaMesh.name = `${slug}_Corona`;
    root.add(coronaMesh);
  }

  if (visualConfig.hasRing) {
    const ringTex = createRingBandTexture(
      visualConfig.secondaryHex,
      visualConfig.glowHex
    );
    tracker.textures.push(ringTex);
    const ringGeo = createRadialRingGeometry(1.52, 2.02, 64);
    tracker.geometries.push(ringGeo);
    const ringMat = new THREE.MeshStandardMaterial({
      name: `${entry.id}_RingMaterial`,
      map: ringTex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      roughness: 0.9,
      metalness: 0.02,
    });
    tracker.materials.push(ringMat);
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.name = `${slug}_Ring`;
    root.add(ringMesh);
  }

  return root;
}

function serializeAndDownloadGltf(
  root: THREE.Object3D,
  fileName: string
): Promise<GltfExportResult> {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      root,
      (result) => {
        try {
          const jsonText = JSON.stringify(result, null, 2);
          const blob = new Blob([jsonText], { type: 'model/gltf+json' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = fileName;
          link.style.display = 'none';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.setTimeout(() => URL.revokeObjectURL(url), 1500);
          resolve({ fileName, sizeBytes: blob.size });
        } catch (err) {
          reject(err);
        }
      },
      (error) => {
        reject(error instanceof Error ? error : new Error('GLTF export failed'));
      },
      {
        binary: false,
        embedImages: true,
        onlyVisible: true,
      }
    );
  });
}

/**
 * Exports a simplified self-contained 3D GLTF model of any Solar System planet.
 */
export async function exportPlanetModelToGltf(
  planet: PlanetData,
  isEn = false
): Promise<GltfExportResult> {
  const tracker = createTracker();
  try {
    const group = buildPlanetGroup(planet, tracker, isEn);
    const fileSlug = slugifyFileName(isEn ? planet.name : planet.frenchName);
    const fileName = `astroma-${fileSlug}-3d.gltf`;
    return await serializeAndDownloadGltf(group, fileName);
  } finally {
    disposeTracker(tracker);
  }
}

/**
 * Exports a simplified self-contained 3D GLTF model of any cosmos catalog entry
 * (dwarf planets, moons, stars, comets, galaxies).
 */
export async function exportCosmosBodyModelToGltf(
  entry: CosmosInfographicEntry,
  isEn = false
): Promise<GltfExportResult> {
  const tracker = createTracker();
  try {
    const group = buildCosmosBodyGroup(entry, tracker, isEn);
    const fileSlug = slugifyFileName(isEn ? entry.nameEn : entry.name);
    const fileName = `astroma-${fileSlug}-3d.gltf`;
    return await serializeAndDownloadGltf(group, fileName);
  } finally {
    disposeTracker(tracker);
  }
}

interface OrreryPlanetSpec {
  orbitRadius: number;
  planetScale: number;
  defaultAngleDeg: number;
}

const SOLAR_SYSTEM_ORRERY_LAYOUT: Record<string, OrreryPlanetSpec> = {
  mercury: { orbitRadius: 5.2, planetScale: 0.42, defaultAngleDeg: 35 },
  venus: { orbitRadius: 7.4, planetScale: 0.68, defaultAngleDeg: 145 },
  earth: { orbitRadius: 10.2, planetScale: 0.72, defaultAngleDeg: 255 },
  mars: { orbitRadius: 13.0, planetScale: 0.54, defaultAngleDeg: 20 },
  jupiter: { orbitRadius: 19.6, planetScale: 1.75, defaultAngleDeg: 118 },
  saturn: { orbitRadius: 26.2, planetScale: 1.48, defaultAngleDeg: 295 },
  uranus: { orbitRadius: 32.2, planetScale: 1.05, defaultAngleDeg: 62 },
  neptune: { orbitRadius: 37.2, planetScale: 1.02, defaultAngleDeg: 208 },
};

/**
 * Exports a complete, self-contained simplified 3D Solar System (.gltf)
 * containing the Sun (with corona), all 8 planets (axial tilt, atmosphere,
 * Earth clouds & Moon, Saturn & Uranus rings), orbital torus rings, and a
 * stylized main asteroid belt between Mars and Jupiter.
 */
export async function exportSolarSystemModelToGltf(
  planets: PlanetData[],
  isEn = false
): Promise<GltfExportResult> {
  const tracker = createTracker();
  try {
    const root = new THREE.Group();
    root.name = 'AstroMa_SolarSystem';
    root.userData = {
      source: 'Astro-Ma',
      type: 'solar-system',
      planetCount: planets.length,
      scaleNote:
        'Schematic compressed distances and radii for clear 3D visualization in GLTF viewers.',
    };

    // 1. Sun & subtle corona shell
    const sunGroup = new THREE.Group();
    sunGroup.name = 'Sun';
    const sunTex = createSunTexture();
    sunTex.colorSpace = THREE.SRGBColorSpace;
    tracker.textures.push(sunTex);

    const sunGeo = new THREE.SphereGeometry(2.8, 32, 24);
    tracker.geometries.push(sunGeo);
    const sunMat = new THREE.MeshStandardMaterial({
      name: 'Sun_SurfaceMaterial',
      map: sunTex,
      emissive: new THREE.Color('#ffaa22'),
      emissiveMap: sunTex,
      emissiveIntensity: 0.95,
      roughness: 0.5,
      metalness: 0.0,
    });
    tracker.materials.push(sunMat);
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.name = 'Sun_Core';
    sunGroup.add(sunMesh);

    const coronaGeo = new THREE.SphereGeometry(3.22, 24, 18);
    tracker.geometries.push(coronaGeo);
    const coronaMat = new THREE.MeshStandardMaterial({
      name: 'Sun_CoronaMaterial',
      color: new THREE.Color('#ffcc55'),
      emissive: new THREE.Color('#ff9900'),
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      roughness: 1.0,
      metalness: 0.0,
    });
    tracker.materials.push(coronaMat);
    const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
    coronaMesh.name = 'Sun_Corona';
    sunGroup.add(coronaMesh);
    root.add(sunGroup);

    // Shared orbit ring material
    const orbitMat = new THREE.MeshStandardMaterial({
      name: 'OrbitRing_Material',
      color: new THREE.Color('#64748b'),
      emissive: new THREE.Color('#38bdf8'),
      emissiveIntensity: 0.25,
      roughness: 0.7,
      metalness: 0.1,
    });
    tracker.materials.push(orbitMat);

    // 2. All 8 Planets + Orbital Rings
    planets.forEach((planet, idx) => {
      const layout = SOLAR_SYSTEM_ORRERY_LAYOUT[planet.id] ?? {
        orbitRadius: 6 + idx * 4,
        planetScale: 0.7,
        defaultAngleDeg: idx * 45,
      };

      const orbitGeo = new THREE.TorusGeometry(layout.orbitRadius, 0.045, 8, 96);
      orbitGeo.rotateX(Math.PI / 2);
      tracker.geometries.push(orbitGeo);
      const orbitMesh = new THREE.Mesh(orbitGeo, orbitMat);
      orbitMesh.name = `Orbit_${slugifyFileName(planet.name)}`;
      root.add(orbitMesh);

      const planetGroup = buildPlanetGroup(planet, tracker, isEn);
      planetGroup.name = `Planet_${slugifyFileName(planet.name)}`;
      const angleRad = THREE.MathUtils.degToRad(layout.defaultAngleDeg);
      planetGroup.position.set(
        Math.cos(angleRad) * layout.orbitRadius,
        0,
        Math.sin(angleRad) * layout.orbitRadius
      );
      planetGroup.scale.setScalar(layout.planetScale);

      // Include Earth's Moon for instant visual recognition
      if (planet.id === 'earth') {
        const moonTex = createMoonTexture();
        moonTex.colorSpace = THREE.SRGBColorSpace;
        tracker.textures.push(moonTex);
        const moonGeo = new THREE.SphereGeometry(0.27, 20, 16);
        tracker.geometries.push(moonGeo);
        const moonMat = new THREE.MeshStandardMaterial({
          name: 'Moon_SurfaceMaterial',
          map: moonTex,
          roughness: 0.92,
          metalness: 0.02,
        });
        tracker.materials.push(moonMat);
        const moonMesh = new THREE.Mesh(moonGeo, moonMat);
        moonMesh.name = 'Earth_Moon';
        moonMesh.position.set(1.85, 0.14, 0.4);
        planetGroup.add(moonMesh);
      }

      root.add(planetGroup);
    });

    // 3. Stylized Main Asteroid Belt between Mars (13.0) and Jupiter (19.6)
    const beltGroup = new THREE.Group();
    beltGroup.name = 'Main_Asteroid_Belt';
    const rng = seededRandom('astroma-main-belt');
    const asteroidGeo = new THREE.IcosahedronGeometry(0.14, 0);
    tracker.geometries.push(asteroidGeo);
    const asteroidMat = new THREE.MeshStandardMaterial({
      name: 'Asteroid_RockMaterial',
      color: new THREE.Color('#94a3b8'),
      roughness: 0.95,
      metalness: 0.08,
      flatShading: true,
    });
    tracker.materials.push(asteroidMat);

    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2 + (rng() - 0.5) * 0.18;
      const r = 15.1 + rng() * 2.1;
      const y = (rng() - 0.5) * 0.55;
      const rock = new THREE.Mesh(asteroidGeo, asteroidMat);
      rock.name = `Asteroid_${i + 1}`;
      rock.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      const sx = 0.7 + rng() * 1.1;
      const sy = 0.6 + rng() * 0.9;
      const sz = 0.7 + rng() * 1.0;
      rock.scale.set(sx, sy, sz);
      rock.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
      beltGroup.add(rock);
    }
    root.add(beltGroup);

    const fileName = isEn
      ? 'astroma-solar-system-3d.gltf'
      : 'astroma-systeme-solaire-3d.gltf';
    return await serializeAndDownloadGltf(root, fileName);
  } finally {
    disposeTracker(tracker);
  }
}
