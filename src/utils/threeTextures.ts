import * as THREE from 'three';

/**
 * Procedural texture generators using HTML5 2D Canvas
 * Ensures 100% reliability, zero network requests, zero 404s.
 */

// Helper to configure procedural canvas textures
function createProceduralTexture(
  drawFn: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
  width: number = 1024,
  height: number = 512,
  isColor: boolean = true
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawFn(ctx, width, height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  if (isColor) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

// 1. SUN TEXTURE
export function createSunTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    // Intense glowing orange-yellow plasma base
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ff9900');
    grad.addColorStop(0.3, '#ffcc00');
    grad.addColorStop(0.5, '#ffdd33');
    grad.addColorStop(0.7, '#ffaa00');
    grad.addColorStop(1, '#ff6600');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Plasma granulation cells
    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const rad = 2 + Math.random() * 18;
      const alpha = 0.08 + Math.random() * 0.18;
      ctx.fillStyle = Math.random() > 0.4 ? `rgba(255, 255, 200, ${alpha})` : `rgba(230, 70, 0, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Solar flares and convection cells
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 20 + Math.random() * 60;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255, 255, 240, 0.4)');
      g.addColorStop(0.5, 'rgba(255, 170, 0, 0.2)');
      g.addColorStop(1, 'rgba(255, 80, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 1024, 512);
}

// 2. MERCURY TEXTURE
export function createMercuryTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    ctx.fillStyle = '#827f79';
    ctx.fillRect(0, 0, w, h);

    // Crater noise and maria
    for (let i = 0; i < 1200; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 1 + Math.random() * 8;
      ctx.fillStyle = Math.random() > 0.6 ? 'rgba(40, 40, 40, 0.35)' : 'rgba(220, 220, 220, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Impact basins
    for (let i = 0; i < 25; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 15 + Math.random() * 45;
      const g = ctx.createRadialGradient(x, y, r * 0.7, x, y, r);
      g.addColorStop(0, 'rgba(60, 60, 60, 0.4)');
      g.addColorStop(0.9, 'rgba(190, 190, 190, 0.3)');
      g.addColorStop(1, 'rgba(100, 100, 100, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 512, 256);
}

// 3. VENUS TEXTURE
export function createVenusTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    // Sulfuric acid clouds gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c79c5e');
    grad.addColorStop(0.2, '#e0b870');
    grad.addColorStop(0.5, '#edd298');
    grad.addColorStop(0.8, '#d4a361');
    grad.addColorStop(1, '#be8f4f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Swirling atmospheric chevron bands
    for (let i = 0; i < 25; i++) {
      const y = (h / 25) * i;
      ctx.fillStyle = `rgba(245, 230, 180, ${0.1 + Math.random() * 0.15})`;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.25, y + 20, w * 0.75, y - 20, w, y);
      ctx.lineTo(w, y + 15);
      ctx.bezierCurveTo(w * 0.75, y - 5, w * 0.25, y + 35, 0, y + 15);
      ctx.closePath();
      ctx.fill();
    }
  }, 512, 256);
}

// Deterministic 2D hash & FBM noise for high-detail Earth synthesis
function earthHash2(ix: number, iy: number, periodX: number): number {
  const wx = ((ix % periodX) + periodX) % periodX;
  const n = Math.sin(wx * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function earthNoise2(x: number, y: number, periodX: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = earthHash2(ix, iy, periodX);
  const b = earthHash2(ix + 1, iy, periodX);
  const c = earthHash2(ix, iy + 1, periodX);
  const d = earthHash2(ix + 1, iy + 1, periodX);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function earthFbm(u: number, v: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 6;
  for (let o = 0; o < octaves; o++) {
    sum += amp * earthNoise2(u * freq, v * freq * 0.5, freq);
    freq *= 2;
    amp *= 0.5;
  }
  return sum;
}

type EarthBlobs = Array<{ lon: number; lat: number; rx: number; ry: number; weight?: number }>;

const CONTINENT_BLOBS: EarthBlobs = [
  // North America
  { lon: -108, lat: 54, rx: 28, ry: 14, weight: 1.05 },
  { lon: -96, lat: 41, rx: 22, ry: 12, weight: 1.0 },
  { lon: -120, lat: 46, rx: 12, ry: 12, weight: 0.95 },
  { lon: -146, lat: 63, rx: 16, ry: 6, weight: 0.9 },
  { lon: -102, lat: 24, rx: 9, ry: 9, weight: 0.9 },
  { lon: -84, lat: 14, rx: 7, ry: 6, weight: 0.8 },
  // Greenland
  { lon: -42, lat: 73, rx: 18, ry: 8, weight: 1.05 },
  // South America
  { lon: -62, lat: -8, rx: 16, ry: 13, weight: 1.08 },
  { lon: -50, lat: -15, rx: 14, ry: 11, weight: 1.0 },
  { lon: -67, lat: -33, rx: 7, ry: 16, weight: 0.96 },
  // Europe
  { lon: 14, lat: 51, rx: 22, ry: 9, weight: 0.98 },
  { lon: 18, lat: 64, rx: 15, ry: 7, weight: 0.94 },
  { lon: -4, lat: 40, rx: 6, ry: 5, weight: 0.88 },
  { lon: -2, lat: 54, rx: 4, ry: 4, weight: 0.82 },
  // Africa
  { lon: 10, lat: 21, rx: 24, ry: 14, weight: 1.1 },
  { lon: 25, lat: 5, rx: 15, ry: 14, weight: 1.06 },
  { lon: 25, lat: -19, rx: 10, ry: 14, weight: 1.02 },
  { lon: 47, lat: -19, rx: 3.5, ry: 6, weight: 0.88 },
  // Arabia & Middle East
  { lon: 46, lat: 24, rx: 11, ry: 9, weight: 1.0 },
  // Eurasia & Asia
  { lon: 62, lat: 58, rx: 38, ry: 14, weight: 1.08 },
  { lon: 108, lat: 58, rx: 34, ry: 13, weight: 1.05 },
  { lon: 96, lat: 36, rx: 28, ry: 14, weight: 1.12 },
  { lon: 78, lat: 21, rx: 9, ry: 10, weight: 1.02 },
  { lon: 103, lat: 17, rx: 7, ry: 9, weight: 0.92 },
  { lon: 139, lat: 37, rx: 4.5, ry: 7, weight: 0.85 },
  { lon: 114, lat: -1, rx: 14, ry: 5, weight: 0.82 },
  // Australia & New Zealand
  { lon: 134, lat: -24, rx: 18, ry: 11, weight: 1.04 },
  { lon: 172, lat: -42, rx: 3.5, ry: 5, weight: 0.82 },
];

const CITY_CORRIDORS: Array<{ lon: number; lat: number; r: number; density: number }> = [
  { lon: -77, lat: 39, r: 12, density: 1.0 },   // US East Coast
  { lon: -88, lat: 41, r: 10, density: 0.85 },  // Great Lakes
  { lon: -119, lat: 35, r: 7, density: 0.85 },  // California
  { lon: -99, lat: 19, r: 6, density: 0.75 },   // Mexico City
  { lon: -46, lat: -22, r: 7, density: 0.8 },   // Sao Paulo / Rio
  { lon: -58, lat: -34, r: 5, density: 0.7 },   // Buenos Aires
  { lon: 4, lat: 49, r: 14, density: 1.0 },     // Western Europe
  { lon: 14, lat: 44, r: 10, density: 0.85 },   // Italy / Central Europe
  { lon: 36, lat: 54, r: 11, density: 0.75 },   // Moscow / Eastern Europe
  { lon: 31, lat: 28, r: 6, density: 0.9 },     // Nile Delta / Cairo
  { lon: 4, lat: 7, r: 7, density: 0.65 },      // West Africa Coast
  { lon: 50, lat: 26, r: 9, density: 0.75 },    // Persian Gulf
  { lon: 77, lat: 24, r: 14, density: 0.95 },   // India
  { lon: 115, lat: 32, r: 16, density: 1.0 },   // Eastern China
  { lon: 138, lat: 36, r: 6, density: 1.0 },    // Japan / Korea
  { lon: 107, lat: -6, r: 6, density: 0.8 },    // Java / SE Asia
  { lon: 150, lat: -33, r: 5, density: 0.75 },  // SE Australia
];

interface CachedEarthField {
  w: number;
  h: number;
  elevation: Float32Array;
  moisture: Float32Array;
  cityGlow: Float32Array;
}

let cachedEarthField: CachedEarthField | null = null;

function getEarthElevationField(w = 1024, h = 512): CachedEarthField {
  if (cachedEarthField && cachedEarthField.w === w && cachedEarthField.h === h) {
    return cachedEarthField;
  }
  const elevation = new Float32Array(w * h);
  const moisture = new Float32Array(w * h);
  const cityGlow = new Float32Array(w * h);

  for (let py = 0; py < h; py++) {
    const v = py / h;
    const lat = 90 - v * 180;
    for (let px = 0; px < w; px++) {
      const u = px / w;
      const lon = u * 360 - 180;
      const idx = py * w + px;

      let mask = 0;
      for (let b = 0; b < CONTINENT_BLOBS.length; b++) {
        const blob = CONTINENT_BLOBS[b];
        const dl = (lon - blob.lon) / blob.rx;
        const da = (lat - blob.lat) / blob.ry;
        const d2 = dl * dl + da * da;
        if (d2 < 2.1) {
          const val = Math.exp(-d2 * 1.45) * (blob.weight ?? 1);
          if (val > mask) mask = val;
        }
      }

      // Antarctica irregular shelf
      if (lat < -65) {
        const antWave = 3.5 * Math.sin((lon * Math.PI) / 60) + 2.5 * Math.cos((lon * Math.PI) / 36);
        if (lat < -70 + antWave) {
          mask = Math.max(mask, 1.05);
        }
      }

      const f1 = earthFbm(u, v, 5);
      const ridge = 1 - Math.abs(earthFbm(u + 0.37, v + 0.19, 3) * 2 - 1);
      const elev = mask * 0.85 + (f1 - 0.48) * 0.65 + (mask > 0.35 ? ridge * 0.22 : 0);
      elevation[idx] = elev;

      // Moisture / temperature proxy for deserts vs forests
      const mNoise = earthFbm(u + 0.71, v + 0.43, 3);
      moisture[idx] = mNoise;

      // Night lights intensity on populated landmasses
      if (elev > 0.43 && Math.abs(lat) < 62) {
        let city = 0;
        for (let c = 0; c < CITY_CORRIDORS.length; c++) {
          const cc = CITY_CORRIDORS[c];
          const dl = (lon - cc.lon) / cc.r;
          const da = (lat - cc.lat) / (cc.r * 0.65);
          const d2 = dl * dl + da * da;
          if (d2 < 1.8) {
            city = Math.max(city, Math.exp(-d2 * 1.6) * cc.density);
          }
        }
        const sparkle = earthNoise2(u * 140, v * 70, 140);
        const cluster = earthNoise2(u * 48, v * 24, 48);
        if (city > 0.12 && sparkle > 0.56 && cluster > 0.42) {
          cityGlow[idx] = Math.min(1, city * (sparkle - 0.45) * 2.2);
        }
      }
    }
  }

  cachedEarthField = { w, h, elevation, moisture, cityGlow };
  return cachedEarthField;
}

// 4. EARTH TEXTURE (Photoreal continents, bathymetry shelves, mountain chains, deserts & polar caps)
export function createEarthTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    const { elevation, moisture } = getEarthElevationField(w, h);
    const img = ctx.createImageData(w, h);
    const data = img.data;

    for (let py = 0; py < h; py++) {
      const v = py / h;
      const lat = 90 - v * 180;
      const absLat = Math.abs(lat);

      for (let px = 0; px < w; px++) {
        const idx = py * w + px;
        const p4 = idx * 4;
        const elev = elevation[idx];
        const moist = moisture[idx];
        const iceNoise = earthNoise2((px / w) * 32, (py / h) * 16, 32) * 5;

        let r = 10;
        let g = 45;
        let b = 95;

        if (lat < -68 + iceNoise || (lat > 76 + iceNoise && elev > 0.36) || (absLat > 83 + iceNoise * 0.5)) {
          // Polar ice sheets & Arctic sea ice
          const shade = 228 + Math.round(moist * 27);
          r = shade;
          g = Math.min(255, shade + 4);
          b = 255;
        } else if (elev < 0.42) {
          // Ocean bathymetry (deep abyssal to turquoise continental shelf)
          const depthT = Math.max(0, Math.min(1, elev / 0.42));
          const shelfBoost = depthT > 0.82 ? (depthT - 0.82) / 0.18 : 0;
          r = Math.round(6 + depthT * 14 + shelfBoost * 18);
          g = Math.round(24 + depthT * 46 + shelfBoost * 58);
          b = Math.round(64 + depthT * 72 + shelfBoost * 36);
        } else {
          // Continental land biomes
          const height = Math.min(1, (elev - 0.42) / 0.65);
          const subtropicalAridity = Math.exp(-Math.pow((absLat - 24) / 13, 2));
          const isArid = moist < 0.48 + subtropicalAridity * 0.18 && absLat < 46;

          if (height > 0.72 || (height > 0.58 && absLat > 42)) {
            // Alpine peaks & snow ridges
            const snow = Math.min(1, (height - 0.58) * 2.5);
            r = Math.round(125 + snow * 115);
            g = Math.round(115 + snow * 125);
            b = Math.round(105 + snow * 142);
          } else if (isArid) {
            // Deserts (Sahara, Arabia, Outback, Southwest US)
            const dune = moist * 35;
            r = Math.round(176 + dune);
            g = Math.round(145 + dune * 0.75);
            b = Math.round(92 + dune * 0.4);
          } else if (absLat > 55) {
            // Boreal taiga & tundra
            r = Math.round(58 + height * 45);
            g = Math.round(86 + height * 32);
            b = Math.round(52 + height * 25);
          } else {
            // Tropical rainforests & temperate greens
            const lush = Math.max(0, 1 - absLat / 52) * 0.5 + moist * 0.5;
            r = Math.round(34 + (1 - lush) * 58 + height * 30);
            g = Math.round(84 + lush * 34 + height * 16);
            b = Math.round(38 + (1 - lush) * 24 + height * 12);
          }
        }

        data[p4] = Math.max(0, Math.min(255, r));
        data[p4 + 1] = Math.max(0, Math.min(255, g));
        data[p4 + 2] = Math.max(0, Math.min(255, b));
        data[p4 + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);
  }, 1024, 512, true);
}

// 4b. EARTH ELEVATION BUMP MAP
export function createEarthBumpTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    const { elevation } = getEarthElevationField(w, h);
    const img = ctx.createImageData(w, h);
    const data = img.data;
    for (let i = 0; i < w * h; i++) {
      const e = elevation[i];
      const val = e < 0.42 ? 28 : Math.min(255, Math.round(70 + ((e - 0.42) / 0.65) * 185));
      const p4 = i * 4;
      data[p4] = val;
      data[p4 + 1] = val;
      data[p4 + 2] = val;
      data[p4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, 1024, 512, false);
}

// 4c. EARTH ROUGHNESS MAP (Water glossy specular glint vs matte continents)
export function createEarthRoughnessTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    const { elevation } = getEarthElevationField(w, h);
    const img = ctx.createImageData(w, h);
    const data = img.data;
    for (let py = 0; py < h; py++) {
      const lat = 90 - (py / h) * 180;
      for (let px = 0; px < w; px++) {
        const idx = py * w + px;
        const p4 = idx * 4;
        const isPolarIce = Math.abs(lat) > 74;
        const val = isPolarIce ? 185 : elevation[idx] < 0.42 ? 62 : 218;
        data[p4] = val;
        data[p4 + 1] = val;
        data[p4 + 2] = val;
        data[p4 + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, 1024, 512, false);
}

// 4d. EARTH NIGHT CITY LIGHTS TEXTURE
export function createEarthNightLightsTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    const { cityGlow } = getEarthElevationField(w, h);
    const img = ctx.createImageData(w, h);
    const data = img.data;
    for (let i = 0; i < w * h; i++) {
      const g = cityGlow[i];
      const p4 = i * 4;
      if (g > 0.02) {
        data[p4] = Math.min(255, Math.round(255 * g));
        data[p4 + 1] = Math.min(255, Math.round(195 * g));
        data[p4 + 2] = Math.min(255, Math.round(95 * g));
        data[p4 + 3] = Math.min(255, Math.round(255 * Math.min(1, g * 1.2)));
      } else {
        data[p4] = 0;
        data[p4 + 1] = 0;
        data[p4 + 2] = 0;
        data[p4 + 3] = 0;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, 1024, 512, true);
}

// Earth Clouds Texture (FBM cyclonic weather systems & trade-wind cloud belts)
export function createEarthCloudTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    const data = img.data;
    for (let py = 0; py < h; py++) {
      const v = py / h;
      const lat = Math.abs(90 - v * 180);
      // Higher cloud cover along ITCZ (~5°) and mid-latitude storm tracks (~45-60°)
      const stormTrack =
        0.12 * Math.exp(-Math.pow((lat - 4) / 10, 2)) +
        0.15 * Math.exp(-Math.pow((lat - 50) / 14, 2));

      for (let px = 0; px < w; px++) {
        const u = px / w;
        const swirl = earthFbm(u + 0.13, v * 1.35 + 0.07, 4);
        const detail = earthFbm(u * 2.1 + swirl * 0.25, v * 2.1, 4);
        const density = detail + stormTrack - 0.51;
        const alpha = density > 0 ? Math.min(255, Math.round(Math.pow(density * 2.4, 1.35) * 255)) : 0;
        const p4 = (py * w + px) * 4;
        data[p4] = 250;
        data[p4 + 1] = 252;
        data[p4 + 2] = 255;
        data[p4 + 3] = alpha;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, 1024, 512, false);
}

// 5. MARS TEXTURE
export function createMarsTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    // Rusty red base
    ctx.fillStyle = '#b34728';
    ctx.fillRect(0, 0, w, h);

    // Dark volcanic basalt regions (Syrtis Major, Sinus Sabaeus)
    ctx.fillStyle = '#5c2214';
    for (let i = 0; i < 35; i++) {
      const x = (w * 0.3) + Math.random() * (w * 0.5);
      const y = (h * 0.35) + Math.random() * (h * 0.35);
      const rx = 20 + Math.random() * 70;
      const ry = 10 + Math.random() * 35;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, Math.random() * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Canyon ochre streaks
    ctx.fillStyle = '#d96c43';
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.fillRect(x, y, 40 + Math.random() * 120, 4 + Math.random() * 10);
    }

    // White CO2 / water-ice polar caps
    ctx.fillStyle = 'rgba(240, 245, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(w * 0.5, 0, 45, 0, Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w * 0.5, h, 38, Math.PI, 0);
    ctx.fill();
  }, 1024, 512);
}

// 6. JUPITER TEXTURE
export function createJupiterTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    // Atmospheric horizontal bands
    const bandColors = [
      '#d7aa79', '#965b38', '#cf9968', '#f2deb5',
      '#a26c4b', '#e2c49b', '#b0653c', '#d5aa80',
      '#995632', '#ebd0a5', '#b67049', '#e0c7a2'
    ];

    const bandH = h / bandColors.length;
    bandColors.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, i * bandH, w, bandH + 2);
    });

    // Swirling turbulent waves across bands
    for (let i = 0; i < 30; i++) {
      const y = Math.random() * h;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 245, 225, 0.25)' : 'rgba(120, 50, 20, 0.25)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x < w; x += 60) {
        ctx.lineTo(x, y + Math.sin(x * 0.03) * 8);
      }
      ctx.lineTo(w, y + 12);
      ctx.lineTo(0, y + 12);
      ctx.fill();
    }

    // Great Red Spot (Anticyclone)
    const grsX = w * 0.65;
    const grsY = h * 0.65;
    const grsG = ctx.createRadialGradient(grsX, grsY, 5, grsX, grsY, 50);
    grsG.addColorStop(0, '#c2410c');
    grsG.addColorStop(0.7, '#ea580c');
    grsG.addColorStop(1, 'rgba(217, 119, 6, 0)');
    ctx.fillStyle = grsG;
    ctx.beginPath();
    ctx.ellipse(grsX, grsY, 65, 38, 0, 0, Math.PI * 2);
    ctx.fill();
  }, 1024, 512);
}

// 7. SATURN TEXTURE
export function createSaturnTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    const bandColors = [
      '#d5b98a', '#e6cf9f', '#c9ad7c', '#f0dcad',
      '#dfc793', '#ecd5a4', '#d8be8c', '#e9d29e'
    ];
    const bandH = h / bandColors.length;
    bandColors.forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, i * bandH, w, bandH + 2);
    });

    // Subtle storms
    for (let i = 0; i < 15; i++) {
      const y = Math.random() * h;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.fillRect(0, y, w, 3 + Math.random() * 6);
    }
  }, 1024, 512);
}

// SATURN RINGS TEXTURE (radial alpha gradient)
export function createSaturnRingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0.00, 'rgba(0, 0, 0, 0)');
    g.addColorStop(0.08, 'rgba(195, 175, 135, 0.2)');
    g.addColorStop(0.30, 'rgba(225, 205, 160, 0.85)'); // Ring B
    g.addColorStop(0.55, 'rgba(210, 190, 145, 0.9)');
    g.addColorStop(0.57, 'rgba(0, 0, 0, 0.05)'); // Cassini Division
    g.addColorStop(0.62, 'rgba(180, 160, 125, 0.7)'); // Ring A
    g.addColorStop(0.85, 'rgba(165, 145, 115, 0.5)');
    g.addColorStop(0.87, 'rgba(0, 0, 0, 0.0)'); // Encke gap
    g.addColorStop(0.92, 'rgba(150, 130, 105, 0.3)');
    g.addColorStop(1.00, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

// 8. URANUS TEXTURE
export function createUranusTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#58c7cc');
    grad.addColorStop(0.4, '#7de0e4');
    grad.addColorStop(0.6, '#6dd7db');
    grad.addColorStop(1, '#50bec3');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Faint atmospheric streaks
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(0, Math.random() * h, w, 4);
    }
  }, 512, 256);
}

// URANUS RINGS TEXTURE
export function createUranusRingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0.0, 'rgba(0,0,0,0)');
    g.addColorStop(0.3, 'rgba(120, 180, 200, 0.3)');
    g.addColorStop(0.5, 'rgba(150, 210, 230, 0.6)');
    g.addColorStop(0.7, 'rgba(100, 160, 180, 0.2)');
    g.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 1);
  }
  return new THREE.CanvasTexture(canvas);
}

// 9. NEPTUNE TEXTURE
export function createNeptuneTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#1d4ed8');
    grad.addColorStop(0.3, '#2563eb');
    grad.addColorStop(0.6, '#1e40af');
    grad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Methane white clouds streaks
    for (let i = 0; i < 20; i++) {
      const y = Math.random() * h;
      ctx.fillStyle = `rgba(220, 240, 255, ${0.15 + Math.random() * 0.25})`;
      ctx.fillRect(Math.random() * w, y, 60 + Math.random() * 150, 3 + Math.random() * 4);
    }

    // Great Dark Spot
    const dsX = w * 0.45;
    const dsY = h * 0.55;
    const dsG = ctx.createRadialGradient(dsX, dsY, 5, dsX, dsY, 35);
    dsG.addColorStop(0, '#0f172a');
    dsG.addColorStop(0.8, '#172554');
    dsG.addColorStop(1, 'rgba(30, 64, 175, 0)');
    ctx.fillStyle = dsG;
    ctx.beginPath();
    ctx.ellipse(dsX, dsY, 45, 25, 0, 0, Math.PI * 2);
    ctx.fill();
  }, 512, 256);
}

// 10. MOON / ROCKY SURFACE TEXTURE
export function createMoonTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    ctx.fillStyle = '#a1a1aa';
    ctx.fillRect(0, 0, w, h);

    // Lunar Maria (dark basaltic seas)
    ctx.fillStyle = '#52525b';
    ctx.beginPath();
    ctx.ellipse(w * 0.4, h * 0.35, 60, 45, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.6, h * 0.5, 70, 50, 0.4, 0, Math.PI * 2);
    ctx.ellipse(w * 0.3, h * 0.65, 45, 35, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Thousands of impact craters with bright rims
    for (let i = 0; i < 800; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 1 + Math.random() * 6;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(30, 30, 30, 0.4)' : 'rgba(255, 255, 255, 0.3)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 512, 256);
}
