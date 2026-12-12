import * as THREE from 'three';

/**
 * High-quality 360° equirectangular panoramic sky dome textures for all 8 planets, the Moon, and 5 dwarf planets
 * Procedurally generated in 2048x1024 resolution.
 * Zero external network requests, zero 404 risk.
 */

export function createPlanetPanorama(planetId: string): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  switch (planetId) {
    case 'mercury':
      renderMercuryPanorama(ctx, width, height);
      break;
    case 'venus':
      renderVenusPanorama(ctx, width, height);
      break;
    case 'earth':
      renderEarthPanorama(ctx, width, height);
      break;
    case 'moon':
      renderMoonPanorama(ctx, width, height);
      break;
    case 'mars':
      renderMarsPanorama(ctx, width, height);
      break;
    case 'jupiter':
      renderJupiterPanorama(ctx, width, height);
      break;
    case 'saturn':
      renderSaturnPanorama(ctx, width, height);
      break;
    case 'uranus':
      renderUranusPanorama(ctx, width, height);
      break;
    case 'neptune':
      renderNeptunePanorama(ctx, width, height);
      break;
    case 'pluto':
      renderPlutoPanorama(ctx, width, height);
      break;
    case 'ceres':
      renderCeresPanorama(ctx, width, height);
      break;
    case 'eris':
      renderErisPanorama(ctx, width, height);
      break;
    case 'haumea':
      renderHaumeaPanorama(ctx, width, height);
      break;
    case 'makemake':
      renderMakemakePanorama(ctx, width, height);
      break;
    case 'io':
      renderIoPanorama(ctx, width, height);
      break;
    case 'europa':
      renderEuropaPanorama(ctx, width, height);
      break;
    case 'ganymede':
      renderGanymedePanorama(ctx, width, height);
      break;
    case 'titan':
      renderTitanPanorama(ctx, width, height);
      break;
    case 'enceladus':
      renderEnceladusPanorama(ctx, width, height);
      break;
    case 'phobos':
      renderPhobosPanorama(ctx, width, height);
      break;
    case 'triton':
      renderTritonPanorama(ctx, width, height);
      break;
    default:
      renderMarsPanorama(ctx, width, height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

// 1. MERCURY: Blinding giant Sun, dark space with stars, harsh crater rims
function renderMercuryPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Deep black space
  ctx.fillStyle = '#010206';
  ctx.fillRect(0, 0, w, h);

  // Dense field of crisp stars
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * w;
    const y = Math.random() * (h * 0.7);
    const r = Math.random() * 1.5;
    ctx.fillStyle = Math.random() > 0.3 ? '#ffffff' : '#93c5fd';
    ctx.fillRect(x, y, r, r);
  }

  // Giant Blinding Sun (3x larger than from Earth)
  const sunX = w * 0.45;
  const sunY = h * 0.38;
  
  // Huge corona glow
  const corona = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 260);
  corona.addColorStop(0, 'rgba(255, 255, 240, 1.0)');
  corona.addColorStop(0.12, 'rgba(255, 235, 160, 0.9)');
  corona.addColorStop(0.35, 'rgba(255, 180, 50, 0.45)');
  corona.addColorStop(0.7, 'rgba(255, 100, 0, 0.15)');
  corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 260, 0, Math.PI * 2);
  ctx.fill();

  // Sun core
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 55, 0, Math.PI * 2);
  ctx.fill();

  // Distant stark crater mountain ridges on horizon
  ctx.fillStyle = '#222329';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.58);
  for (let x = 0; x <= w; x += 30) {
    const y = h * 0.58 + Math.sin(x * 0.015) * 20 + Math.sin(x * 0.05) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// 2. VENUS: Dense amber sulfur fog, boiling yellow sky, heavy clouds
function renderVenusPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#593208');
  grad.addColorStop(0.3, '#9c5f18');
  grad.addColorStop(0.55, '#d99432');
  grad.addColorStop(0.75, '#f5ba5d');
  grad.addColorStop(1, '#663c0e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Swirling sulfuric cloud banks
  for (let i = 0; i < 40; i++) {
    const y = h * 0.15 + (h * 0.5) * (i / 40);
    ctx.fillStyle = `rgba(255, 220, 140, ${0.08 + Math.random() * 0.12})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 80) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 25);
    }
    ctx.lineTo(w, y + 35);
    ctx.lineTo(0, y + 35);
    ctx.fill();
  }

  // Dim diffused Sun through thick atmosphere
  const sunX = w * 0.3;
  const sunY = h * 0.35;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 180);
  sunGlow.addColorStop(0, 'rgba(255, 240, 200, 0.6)');
  sunGlow.addColorStop(0.5, 'rgba(245, 170, 50, 0.3)');
  sunGlow.addColorStop(1, 'rgba(180, 100, 20, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 180, 0, Math.PI * 2);
  ctx.fill();

  // Volcanic ridge silhouettes
  ctx.fillStyle = '#3a2007';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.62);
  for (let x = 0; x <= w; x += 40) {
    const y = h * 0.62 + Math.sin(x * 0.01) * 18 + Math.cos(x * 0.03) * 12;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
}

// 3. EARTH: New York 360° Panorama (Manhattan Skyline, One WTC, Empire State, Chrysler Building & Central Park)
function renderEarthPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Clear, crisp New York sky: gradient from deep azure zenith to soft warm horizon
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  skyGrad.addColorStop(0, '#0284c7');
  skyGrad.addColorStop(0.35, '#38bdf8');
  skyGrad.addColorStop(0.65, '#bae6fd');
  skyGrad.addColorStop(0.85, '#fef08a');
  skyGrad.addColorStop(1, '#fde68a');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft drifting cumulus clouds
  for (let i = 0; i < 35; i++) {
    const cx = (i * 65 + Math.sin(i * 2.5) * 50) % w;
    const cy = h * 0.10 + (i % 5) * 38;
    const rw = 80 + (i % 6) * 30;
    const rh = 18 + (i % 4) * 8;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.45 + (i % 3) * 0.15})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Radiant NYC Sun
  const sunX = w * 0.42;
  const sunY = h * 0.24;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 190);
  sunGlow.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  sunGlow.addColorStop(0.2, 'rgba(254, 240, 138, 0.7)');
  sunGlow.addColorStop(0.55, 'rgba(251, 146, 60, 0.2)');
  sunGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 190, 0, Math.PI * 2);
  ctx.fill();

  const horizonY = h * 0.54;

  // ==========================================
  // MANHATTAN SKYLINE (360° SKYSCRAPER PANORAMA)
  // ==========================================

  // Background layer of skyscrapers (depth atmospheric haze)
  ctx.fillStyle = '#64748b';
  for (let x = 0; x < w; x += 24) {
    const bH = 60 + ((x * 37) % 110);
    ctx.fillRect(x, horizonY - bH, 20, bH + 20);
  }

  // Foreground Manhattan towers (Midtown & Downtown)
  for (let x = 0; x < w; x += 38) {
    // Leave room for featured landmark towers
    if (Math.abs(x - w * 0.22) < 30 || Math.abs(x - w * 0.5) < 35 || Math.abs(x - w * 0.75) < 30) continue;

    const bH = 80 + ((x * 47) % 140);
    // Skyscraper glass & steel facade
    ctx.fillStyle = (x % 3 === 0) ? '#1e293b' : (x % 3 === 1) ? '#334155' : '#0f172a';
    ctx.fillRect(x, horizonY - bH, 34, bH + 30);

    // Grid of illuminated skyscraper windows
    ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
    for (let wy = horizonY - bH + 6; wy < horizonY - 10; wy += 8) {
      for (let wx = x + 4; wx < x + 30; wx += 6) {
        if ((wx + wy) % 5 !== 0) {
          ctx.fillRect(wx, wy, 3, 4);
        }
      }
    }

    // Rooftop water tank or HVAC unit
    if (x % 76 === 0) {
      ctx.fillStyle = '#78350f'; // Iconic NYC wooden water tower
      ctx.fillRect(x + 10, horizonY - bH - 12, 12, 12);
      ctx.fillStyle = '#0f172a';
    }
  }

  // 1. ONE WORLD TRADE CENTER (Freedom Tower) at x = w * 0.22
  const wtcX = w * 0.22;
  const wtcBaseY = horizonY;
  const wtcTopY = h * 0.16;
  ctx.save();
  // Monolithic tapering glass tower
  const wtcGrad = ctx.createLinearGradient(wtcX - 25, 0, wtcX + 25, 0);
  wtcGrad.addColorStop(0, '#38bdf8');
  wtcGrad.addColorStop(0.4, '#0284c7');
  wtcGrad.addColorStop(0.7, '#0f172a');
  wtcGrad.addColorStop(1, '#64748b');
  ctx.fillStyle = wtcGrad;
  ctx.beginPath();
  ctx.moveTo(wtcX - 22, wtcBaseY);
  ctx.lineTo(wtcX - 12, wtcTopY + 35);
  ctx.lineTo(wtcX + 12, wtcTopY + 35);
  ctx.lineTo(wtcX + 22, wtcBaseY);
  ctx.closePath();
  ctx.fill();
  // Spire Communication Mast (124 m spire)
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(wtcX - 1.5, wtcTopY, 3, 35);
  // Red aviation beacon
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(wtcX, wtcTopY, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. EMPIRE STATE BUILDING at x = w * 0.50 (Centerpiece of the NYC panorama)
  const esbX = w * 0.50;
  const esbBaseY = horizonY;
  const esbTopY = h * 0.13;
  ctx.save();
  ctx.fillStyle = '#334155';
  // Base tier
  ctx.fillRect(esbX - 32, esbBaseY - 80, 64, 80);
  // Tier 2 setback
  ctx.fillRect(esbX - 22, esbBaseY - 170, 44, 90);
  // Tier 3 setback
  ctx.fillRect(esbX - 14, esbBaseY - 260, 28, 90);
  // Art Deco Tower Shaft
  ctx.fillStyle = '#475569';
  ctx.fillRect(esbX - 9, esbTopY + 45, 18, esbBaseY - 260 - (esbTopY + 45));
  // Mooring Mast & Spire Needle
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(esbX - 5, esbTopY + 25, 10, 20);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(esbX - 1.5, esbTopY, 3, 25);
  // Top Beacon Light
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(esbX, esbTopY, 3, 0, Math.PI * 2);
  ctx.fill();
  // Window vertical strips
  ctx.fillStyle = '#fef08a';
  for (let wy = esbTopY + 55; wy < esbBaseY - 10; wy += 7) {
    ctx.fillRect(esbX - 6, wy, 2, 4);
    ctx.fillRect(esbX + 4, wy, 2, 4);
  }
  ctx.restore();

  // 3. CHRYSLER BUILDING at x = w * 0.75
  const chX = w * 0.75;
  const chBaseY = horizonY;
  const chTopY = h * 0.17;
  ctx.save();
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(chX - 20, chBaseY - 210, 40, 210);
  // Terraced Sunburst Crown (Art Deco Arches)
  ctx.fillStyle = '#cbd5e1'; // Stainless steel sunburst
  ctx.beginPath();
  ctx.moveTo(chX - 16, chBaseY - 210);
  ctx.lineTo(chX - 8, chTopY + 30);
  ctx.lineTo(chX + 8, chTopY + 30);
  ctx.lineTo(chX + 16, chBaseY - 210);
  ctx.closePath();
  ctx.fill();
  // Spire needle
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(chX - 1.5, chTopY, 3, 30);
  ctx.restore();

  // 4. CENTRAL PARK RESERVOIR / THE LAKE (Shimmering blue water)
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, horizonY + 6, w, 22);
  ctx.fillStyle = 'rgba(254, 240, 138, 0.4)';
  for (let sx = 0; sx < w; sx += 35) {
    ctx.fillRect(sx, horizonY + 12, 22, 2.5);
  }

  // 5. CENTRAL PARK LUSH TREE CANOPY (American Elms, Maples, Oaks)
  for (let tx = 0; tx < w; tx += 20) {
    const treeH = 35 + ((tx * 13) % 25);
    const treeY = horizonY + 20;
    // Tree trunk
    ctx.fillStyle = '#451a03';
    ctx.fillRect(tx + 4, treeY, 4, 16);
    // Tree leafy foliage
    ctx.fillStyle = (tx % 40 === 0) ? '#166534' : (tx % 3 === 0) ? '#15803d' : '#14532d';
    ctx.beginPath();
    ctx.ellipse(tx + 6, treeY - 8, 15, treeH * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. CENTRAL PARK SHEEP MEADOW FOREGROUND LAWN
  const lawnGrad = ctx.createLinearGradient(0, horizonY + 30, 0, h);
  lawnGrad.addColorStop(0, '#166534');
  lawnGrad.addColorStop(0.35, '#15803d');
  lawnGrad.addColorStop(0.7, '#14532d');
  lawnGrad.addColorStop(1, '#052e16');
  ctx.fillStyle = lawnGrad;
  ctx.fillRect(0, horizonY + 32, w, h - (horizonY + 32));

  // Central Park asphalt pedestrian winding path
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.moveTo(esbX - 35, horizonY + 32);
  ctx.bezierCurveTo(esbX - 80, horizonY + 180, esbX + 120, horizonY + 340, esbX - 160, h);
  ctx.lineTo(esbX + 180, h);
  ctx.bezierCurveTo(esbX + 220, horizonY + 340, esbX + 20, horizonY + 180, esbX + 35, horizonY + 32);
  ctx.closePath();
  ctx.fill();
}

// 4. MOON: Pitch black, dense stars, iconic glowing Earthrise
function renderMoonPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#000104';
  ctx.fillRect(0, 0, w, h);

  // Thousands of crisp stars
  for (let i = 0; i < 1200; i++) {
    const x = Math.random() * w;
    const y = Math.random() * (h * 0.65);
    const sz = Math.random() * 1.8;
    ctx.fillStyle = Math.random() > 0.4 ? '#ffffff' : Math.random() > 0.5 ? '#93c5fd' : '#fef08a';
    ctx.fillRect(x, y, sz, sz);
  }

  // EARTHRISE (The glowing blue marble in the lunar sky)
  const earthX = w * 0.62;
  const earthY = h * 0.32;
  
  // Earth halo
  const earthHalo = ctx.createRadialGradient(earthX, earthY, 40, earthX, earthY, 90);
  earthHalo.addColorStop(0, 'rgba(56, 189, 248, 0.8)');
  earthHalo.addColorStop(0.6, 'rgba(14, 116, 144, 0.3)');
  earthHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = earthHalo;
  ctx.beginPath();
  ctx.arc(earthX, earthY, 90, 0, Math.PI * 2);
  ctx.fill();

  // Earth body
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(earthX, earthY, 44, 0, Math.PI * 2);
  ctx.fill();

  // Earth clouds & continents on disk
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.arc(earthX - 10, earthY + 5, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.beginPath();
  ctx.arc(earthX + 12, earthY - 8, 16, 0, Math.PI * 2);
  ctx.arc(earthX - 15, earthY - 14, 12, 0, Math.PI * 2);
  ctx.fill();

  // Lunar horizon with rolling Apennine mountain hills
  ctx.fillStyle = '#27272a';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.6);
  for (let x = 0; x <= w; x += 30) {
    const y = h * 0.6 + Math.sin(x * 0.008) * 18 + Math.sin(x * 0.03) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
}

// 5. MARS: Salmon/butterscotch sky, dust haze, Olympus Mons silhouette
function renderMarsPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, '#521d12');
  skyGrad.addColorStop(0.3, '#944123');
  skyGrad.addColorStop(0.55, '#c86f43');
  skyGrad.addColorStop(0.68, '#e09867');
  skyGrad.addColorStop(1, '#4a190f');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Pale bluish-white Sun (Martian sunsets have blue halos due to fine dust scattering)
  const sunX = w * 0.42;
  const sunY = h * 0.4;
  const sunG = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 110);
  sunG.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  sunG.addColorStop(0.25, 'rgba(186, 230, 253, 0.6)');
  sunG.addColorStop(0.65, 'rgba(125, 211, 252, 0.2)');
  sunG.addColorStop(1, 'rgba(200, 111, 67, 0)');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 110, 0, Math.PI * 2);
  ctx.fill();

  // Phobos in the sky
  ctx.fillStyle = '#d4d4d8';
  ctx.beginPath();
  ctx.ellipse(w * 0.72, h * 0.22, 10, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Distant Olympus Mons and red rock ridges on horizon
  ctx.fillStyle = '#612011';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.6);
  for (let x = 0; x <= w; x += 35) {
    let y = h * 0.6 + Math.sin(x * 0.01) * 15 + Math.sin(x * 0.04) * 8;
    // Giant Olympus Mons mound at x ~ w * 0.2
    if (Math.abs(x - w * 0.2) < 220) {
      const dist = Math.abs(x - w * 0.2);
      y -= Math.cos((dist / 220) * (Math.PI / 2)) * 55;
    }
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
}

// 6. JUPITER: Swirling ammonia storms, lightning, giant vortex bands
function renderJupiterPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Swirling banded sky
  const bands = [
    '#3b1808', '#78350f', '#b45309', '#fde68a',
    '#92400e', '#d97706', '#fef3c7', '#7c2d12',
    '#451a03', '#b45309', '#fef08a', '#291004'
  ];
  const bH = h / bands.length;
  bands.forEach((b, i) => {
    ctx.fillStyle = b;
    ctx.fillRect(0, i * bH, w, bH + 2);
  });

  // Violent turbulent waves & vortexes
  for (let i = 0; i < 50; i++) {
    const y = Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 245, 220, 0.2)' : 'rgba(80, 25, 5, 0.25)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 60) {
      ctx.lineTo(x, y + Math.sin(x * 0.02) * 18);
    }
    ctx.lineTo(w, y + 25);
    ctx.lineTo(0, y + 25);
    ctx.fill();
  }

  // Giant Red Spot visible across the horizon
  const grsX = w * 0.5;
  const grsY = h * 0.45;
  const grsG = ctx.createRadialGradient(grsX, grsY, 15, grsX, grsY, 180);
  grsG.addColorStop(0, 'rgba(185, 28, 28, 0.85)');
  grsG.addColorStop(0.6, 'rgba(234, 88, 12, 0.6)');
  grsG.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = grsG;
  ctx.beginPath();
  ctx.ellipse(grsX, grsY, 220, 100, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lightning bolts in the distance
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 2;
  for (let l = 0; l < 4; l++) {
    const lx = (w * 0.15) + Math.random() * (w * 0.7);
    let ly = h * 0.35;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    for (let step = 0; step < 6; step++) {
      ly += 20;
      ctx.lineTo(lx + (Math.random() - 0.5) * 20, ly);
    }
    ctx.stroke();
  }
}

// 7. SATURNE: Upper golden cloud deck with majestic giant icy rings arching overhead
function renderSaturnPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, '#1c1304');
  skyGrad.addColorStop(0.35, '#5c4114');
  skyGrad.addColorStop(0.55, '#c79c4a');
  skyGrad.addColorStop(0.7, '#fef08a');
  skyGrad.addColorStop(1, '#2e1f06');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // GIANT ICY RINGS ARCHING ACROSS THE SKY
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 230, 190, 0.75)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.15, w * 0.55, h * 0.35, 0.1, 0, Math.PI);
  ctx.stroke();

  // Ring shadows and concentric divisions
  ctx.strokeStyle = 'rgba(255, 245, 220, 0.9)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.15, w * 0.52, h * 0.33, 0.1, 0, Math.PI);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(180, 140, 70, 0.4)';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.15, w * 0.60, h * 0.38, 0.1, 0, Math.PI);
  ctx.stroke();
  ctx.restore();

  // Subtle clouds
  for (let i = 0; i < 20; i++) {
    const y = h * 0.45 + (h * 0.3) * (i / 20);
    ctx.fillStyle = 'rgba(255, 250, 220, 0.12)';
    ctx.fillRect(0, y, w, 6 + Math.random() * 10);
  }
}

// 8. URANUS: Pale aquamarine mist, thin delicate rings vertically piercing the sky
function renderUranusPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#04252a');
  grad.addColorStop(0.35, '#0e5f68');
  grad.addColorStop(0.6, '#38bdf8');
  grad.addColorStop(0.75, '#a5f3fc');
  grad.addColorStop(1, '#052327');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Vertical thin rings
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(w * 0.48, 0);
  ctx.lineTo(w * 0.52, h * 0.7);
  ctx.stroke();

  // Tiny distant Sun
  const sunX = w * 0.25;
  const sunY = h * 0.35;
  const sunG = ctx.createRadialGradient(sunX, sunY, 3, sunX, sunY, 50);
  sunG.addColorStop(0, '#ffffff');
  sunG.addColorStop(0.5, 'rgba(186, 230, 253, 0.5)');
  sunG.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 50, 0, Math.PI * 2);
  ctx.fill();
}

// 9. NEPTUNE: Deep azure blue, supersonic white cirrus streaks, dark blue abyss
function renderNeptunePanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#030d2e');
  grad.addColorStop(0.3, '#0e2b7a');
  grad.addColorStop(0.55, '#1d4ed8');
  grad.addColorStop(0.7, '#60a5fa');
  grad.addColorStop(1, '#020921');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Supersonic white methane ice cloud streaks
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  for (let i = 0; i < 25; i++) {
    const x = Math.random() * w;
    const y = h * 0.3 + Math.random() * (h * 0.35);
    const len = 120 + Math.random() * 260;
    ctx.fillRect(x, y, len, 3 + Math.random() * 5);
  }

  // Crescent of Triton moon
  const mx = w * 0.75;
  const my = h * 0.28;
  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.arc(mx, my, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0e2b7a';
  ctx.beginPath();
  ctx.arc(mx + 4, my - 2, 11, 0, Math.PI * 2);
  ctx.fill();
}

// 10. PLUTO: Kuiper black starfield, pale blue tenuous nitrogen limb haze, giant Charon with crimson cap
function renderPlutoPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  skyGrad.addColorStop(0, '#010207');
  skyGrad.addColorStop(0.65, '#04091a');
  skyGrad.addColorStop(0.9, '#162d54');
  skyGrad.addColorStop(1, '#3b6ea5');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Crisp Kuiper Belt starfield
  for (let i = 0; i < 1100; i++) {
    const x = Math.random() * w;
    const y = Math.random() * (h * 0.62);
    const sz = Math.random() * 1.7;
    ctx.fillStyle = Math.random() > 0.35 ? '#ffffff' : '#bfdbfe';
    ctx.fillRect(x, y, sz, sz);
  }

  // Distant intense pinpoint Sun (39.5 AU)
  const sunX = w * 0.32;
  const sunY = h * 0.34;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 1, sunX, sunY, 34);
  sunGlow.addColorStop(0, '#ffffff');
  sunGlow.addColorStop(0.25, 'rgba(224, 242, 254, 0.7)');
  sunGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Giant Charon hanging stationary in Pluto's sky (~8x larger than Earth's Moon!)
  const charonX = w * 0.66;
  const charonY = h * 0.30;
  const charonR = 62;
  const charonHalo = ctx.createRadialGradient(charonX, charonY, charonR * 0.85, charonX, charonY, charonR * 1.45);
  charonHalo.addColorStop(0, 'rgba(148, 163, 184, 0.35)');
  charonHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = charonHalo;
  ctx.beginPath();
  ctx.arc(charonX, charonY, charonR * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(charonX, charonY, charonR, 0, Math.PI * 2);
  ctx.clip();
  const cGrad = ctx.createRadialGradient(charonX - 18, charonY - 18, 6, charonX, charonY, charonR);
  cGrad.addColorStop(0, '#cbd5e1');
  cGrad.addColorStop(0.65, '#94a3b8');
  cGrad.addColorStop(1, '#334155');
  ctx.fillStyle = cGrad;
  ctx.fillRect(charonX - charonR, charonY - charonR, charonR * 2, charonR * 2);
  // Mordor Macula crimson-brown north polar cap on Charon
  ctx.fillStyle = 'rgba(124, 45, 18, 0.72)';
  ctx.beginPath();
  ctx.ellipse(charonX, charonY - charonR * 0.68, charonR * 0.65, charonR * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Faint blue atmospheric haze layers
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = `rgba(96, 165, 250, ${0.06 - i * 0.008})`;
    ctx.fillRect(0, h * (0.50 + i * 0.015), w, 12);
  }

  // Water-ice Norgay Montes mountains & pinkish nitrogen horizon
  ctx.fillStyle = '#5c493e';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.59);
  for (let x = 0; x <= w; x += 28) {
    const peak = Math.sin(x * 0.011) * 24 + Math.cos(x * 0.037) * 14;
    ctx.lineTo(x, h * 0.59 + peak);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// 11. CERES: Asteroid belt pitch-black sky, crisp Sun, drifting asteroids, Occator salt crater ridges
function renderCeresPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#010205';
  ctx.fillRect(0, 0, w, h);

  // Starfield
  for (let i = 0; i < 1000; i++) {
    const x = Math.random() * w;
    const y = Math.random() * (h * 0.64);
    const sz = Math.random() * 1.6;
    ctx.fillStyle = Math.random() > 0.25 ? '#ffffff' : '#fef08a';
    ctx.fillRect(x, y, sz, sz);
  }

  // Smaller bright Sun at 2.77 AU
  const sunX = w * 0.46;
  const sunY = h * 0.35;
  const sunG = ctx.createRadialGradient(sunX, sunY, 5, sunX, sunY, 95);
  sunG.addColorStop(0, 'rgba(255, 255, 255, 1)');
  sunG.addColorStop(0.22, 'rgba(254, 249, 195, 0.8)');
  sunG.addColorStop(0.55, 'rgba(251, 191, 36, 0.22)');
  sunG.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 95, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 16, 0, Math.PI * 2);
  ctx.fill();

  // Distant asteroid belt neighbors silhouetted against stars
  const asteroids = [
    { x: w * 0.18, y: h * 0.26, rx: 9, ry: 5, rot: 0.4 },
    { x: w * 0.72, y: h * 0.22, rx: 12, ry: 7, rot: -0.3 },
    { x: w * 0.84, y: h * 0.38, rx: 6, ry: 4, rot: 0.7 },
  ];
  ctx.fillStyle = '#9ca3af';
  asteroids.forEach((a) => {
    ctx.beginPath();
    ctx.ellipse(a.x, a.y, a.rx, a.ry, a.rot, 0, Math.PI * 2);
    ctx.fill();
  });

  // Rugged cratered rim + bright sodium carbonate salt highlights (Cerealia Facula)
  ctx.fillStyle = '#3f3f46';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.59);
  for (let x = 0; x <= w; x += 26) {
    let y = h * 0.59 + Math.sin(x * 0.014) * 16 + Math.sin(x * 0.048) * 9;
    // Ahuna Mons cryovolcano dome on horizon
    if (Math.abs(x - w * 0.25) < 110) {
      y -= Math.cos(((x - w * 0.25) / 110) * (Math.PI / 2)) * 38;
    }
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Pale salt rim streak
  ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
  ctx.fillRect(w * 0.48, h * 0.62, 160, 6);
}

// 12. ERIS: Scattered disc extreme frontier, star-bright Sun, Dysnomia, ultra-bright methane frost horizon
function renderErisPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#010208';
  ctx.fillRect(0, 0, w, h);

  // Dense crisp stars
  for (let i = 0; i < 1300; i++) {
    const x = Math.random() * w;
    const y = Math.random() * (h * 0.65);
    const sz = Math.random() * 1.6;
    ctx.fillStyle = Math.random() > 0.3 ? '#ffffff' : '#e2e8f0';
    ctx.fillRect(x, y, sz, sz);
  }

  // Ultra-distant pinpoint Sun (67.8 AU - looks like a blinding super-star)
  const sunX = w * 0.52;
  const sunY = h * 0.32;
  const sunG = ctx.createRadialGradient(sunX, sunY, 1, sunX, sunY, 26);
  sunG.addColorStop(0, '#ffffff');
  sunG.addColorStop(0.35, 'rgba(224, 242, 254, 0.65)');
  sunG.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();
  // Diffraction spikes
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sunX - 18, sunY); ctx.lineTo(sunX + 18, sunY);
  ctx.moveTo(sunX, sunY - 18); ctx.lineTo(sunX, sunY + 18);
  ctx.stroke();

  // Moon Dysnomia
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(w * 0.24, h * 0.28, 10, 0, Math.PI * 2);
  ctx.fill();

  // High-albedo gleaming methane snow horizon hills
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.60);
  for (let x = 0; x <= w; x += 32) {
    const y = h * 0.60 + Math.sin(x * 0.01) * 14 + Math.cos(x * 0.03) * 8;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// 13. HAUMEA: Ellipsoid fast rotator with arching crystalline ring & moons Hi'iaka and Namaka
function renderHaumeaPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  skyGrad.addColorStop(0, '#02020a');
  skyGrad.addColorStop(0.75, '#0b0d24');
  skyGrad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Slight rotational star streaks to evoke 3.9h fast spin
  for (let i = 0; i < 950; i++) {
    const x = Math.random() * w;
    const y = Math.random() * (h * 0.64);
    ctx.fillStyle = Math.random() > 0.3 ? 'rgba(255,255,255,0.9)' : 'rgba(196,181,253,0.85)';
    ctx.fillRect(x, y, 2.8, 1.3);
  }

  // Luminous narrow icy ring arching overhead
  ctx.save();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.16, w * 0.56, h * 0.34, 0.04, 0, Math.PI);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.38)';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.16, w * 0.56, h * 0.34, 0.04, 0, Math.PI);
  ctx.stroke();
  ctx.restore();

  // Pinpoint Sun + Moons Hi'iaka & Namaka
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w * 0.36, h * 0.36, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(w * 0.72, h * 0.27, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(w * 0.65, h * 0.33, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Bright crystalline water-ice horizon
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.59);
  for (let x = 0; x <= w; x += 32) {
    const y = h * 0.59 + Math.sin(x * 0.012) * 18 + Math.sin(x * 0.04) * 7;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// 14. MAKEMAKE: Reddish tholin Kuiper plains, subtle amber twilight rim, charcoal moon MK2
function renderMakemakePanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  skyGrad.addColorStop(0, '#040206');
  skyGrad.addColorStop(0.7, '#190a0c');
  skyGrad.addColorStop(0.92, '#451a12');
  skyGrad.addColorStop(1, '#7c2d12');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 1000; i++) {
    const x = Math.random() * w;
    const y = Math.random() * (h * 0.60);
    const sz = Math.random() * 1.6;
    ctx.fillStyle = Math.random() > 0.3 ? '#ffffff' : '#fed7aa';
    ctx.fillRect(x, y, sz, sz);
  }

  // Distant Sun
  const sunX = w * 0.44;
  const sunY = h * 0.36;
  const sunG = ctx.createRadialGradient(sunX, sunY, 1, sunX, sunY, 30);
  sunG.addColorStop(0, '#ffffff');
  sunG.addColorStop(0.3, 'rgba(254, 215, 170, 0.65)');
  sunG.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
  ctx.fill();

  // Tiny dark moon MK2
  ctx.fillStyle = '#57534e';
  ctx.beginPath();
  ctx.arc(w * 0.70, h * 0.30, 6, 0, Math.PI * 2);
  ctx.fill();

  // Reddish-orange methane/tholin hills on horizon
  ctx.fillStyle = '#5a2314';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.60);
  for (let x = 0; x <= w; x += 30) {
    const y = h * 0.60 + Math.sin(x * 0.013) * 16 + Math.cos(x * 0.032) * 9;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// Helper: draw banded gas/ice giant disk in a moon's sky
function drawSkyPlanetDisk(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  bands: string[],
  hasRing: boolean = false,
  ringColor: string = 'rgba(245, 226, 178, 0.72)'
) {
  ctx.save();
  if (hasRing) {
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = Math.max(4, radius * 0.18);
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius * 2.15, radius * 0.42, -0.22, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const bH = (radius * 2) / bands.length;
  bands.forEach((col, idx) => {
    ctx.fillStyle = col;
    ctx.fillRect(cx - radius, cy - radius + idx * bH, radius * 2, bH + 2);
  });

  // Night terminator shadow across half the planet
  const shadow = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
  shadow.addColorStop(0, 'rgba(0,0,0,0)');
  shadow.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  shadow.addColorStop(0.88, 'rgba(2,4,12,0.88)');
  shadow.addColorStop(1, 'rgba(1,2,8,0.96)');
  ctx.fillStyle = shadow;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.restore();

  if (hasRing) {
    ctx.save();
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = Math.max(4, radius * 0.18);
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius * 2.15, radius * 0.42, -0.22, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }
}

function drawMoonStarfield(ctx: CanvasRenderingContext2D, w: number, h: number, count = 950) {
  for (let i = 0; i < count; i++) {
    const x = Math.random() * w;
    const y = Math.random() * (h * 0.65);
    const sz = Math.random() * 1.5;
    ctx.fillStyle = Math.random() > 0.25 ? '#ffffff' : '#bae6fd';
    ctx.fillRect(x, y, sz, sz);
  }
}

// 15. IO (Jupiter's Volcanic Moon)
function renderIoPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  sky.addColorStop(0, '#020207');
  sky.addColorStop(0.8, '#0f0812');
  sky.addColorStop(1, '#3b150c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  drawMoonStarfield(ctx, w, h, 850);

  // Giant Jupiter looming hugely in Io's sky
  drawSkyPlanetDisk(ctx, w * 0.36, h * 0.28, 128, [
    '#9a5226', '#f2cf94', '#c26b32', '#fef3c7', '#b45309', '#e5b26b', '#7c2d12',
  ]);

  // Glowing volcanic sulfur plume on horizon
  const plX = w * 0.72;
  const plY = h * 0.56;
  const plumeG = ctx.createRadialGradient(plX, plY, 8, plX, plY - 40, 140);
  plumeG.addColorStop(0, 'rgba(255, 190, 60, 0.85)');
  plumeG.addColorStop(0.4, 'rgba(234, 88, 12, 0.42)');
  plumeG.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = plumeG;
  ctx.beginPath();
  ctx.arc(plX, plY - 30, 140, 0, Math.PI * 2);
  ctx.fill();

  // Sulfur caldera mountain ridges
  ctx.fillStyle = '#4a260a';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.6);
  for (let x = 0; x <= w; x += 28) {
    const y = h * 0.6 + Math.sin(x * 0.01) * 20 + Math.cos(x * 0.03) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// 16. EUROPA (Jupiter's Subsurface Ocean Ice Moon)
function renderEuropaPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#01030a';
  ctx.fillRect(0, 0, w, h);
  drawMoonStarfield(ctx, w, h, 1000);

  drawSkyPlanetDisk(ctx, w * 0.44, h * 0.27, 94, [
    '#9a5226', '#f2cf94', '#c26b32', '#fef3c7', '#b45309', '#e5b26b', '#7c2d12',
  ]);

  // Jagged pressure-ridge ice horizon
  ctx.fillStyle = '#8aa8c4';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.60);
  for (let x = 0; x <= w; x += 24) {
    const y = h * 0.60 + Math.sin(x * 0.014) * 14 + Math.abs(Math.sin(x * 0.05)) * 8;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// 17. GANYMEDE (Largest Moon, faint auroral band + Jupiter)
function renderGanymedePanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  sky.addColorStop(0, '#01030b');
  sky.addColorStop(0.65, '#071024');
  sky.addColorStop(1, '#12243f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  drawMoonStarfield(ctx, w, h, 950);

  // Subtle green-cyan intrinsic magnetosphere aurora ribbon
  const aur = ctx.createLinearGradient(0, h * 0.14, 0, h * 0.34);
  aur.addColorStop(0, 'rgba(34, 211, 238, 0)');
  aur.addColorStop(0.5, 'rgba(52, 211, 153, 0.18)');
  aur.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = aur;
  ctx.fillRect(0, h * 0.14, w, h * 0.2);

  drawSkyPlanetDisk(ctx, w * 0.56, h * 0.29, 64, [
    '#9a5226', '#f2cf94', '#c26b32', '#fef3c7', '#b45309', '#e5b26b', '#7c2d12',
  ]);

  ctx.fillStyle = '#3f4754';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.61);
  for (let x = 0; x <= w; x += 30) {
    const y = h * 0.61 + Math.sin(x * 0.011) * 16 + Math.cos(x * 0.033) * 8;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// 18. TITAN (Saturn's Dense Orange Nitrogen-Methane Haze Moon)
function renderTitanPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#3b1c08');
  sky.addColorStop(0.28, '#854213');
  sky.addColorStop(0.56, '#d97706');
  sky.addColorStop(0.72, '#f59e0b');
  sky.addColorStop(1, '#451a03');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Diffuse backlit Saturn silhouette glowing faintly behind upper orange smog
  const satGlow = ctx.createRadialGradient(w * 0.48, h * 0.28, 12, w * 0.48, h * 0.28, 130);
  satGlow.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
  satGlow.addColorStop(0.5, 'rgba(245, 158, 11, 0.16)');
  satGlow.addColorStop(1, 'rgba(217, 119, 6, 0)');
  ctx.fillStyle = satGlow;
  ctx.beginPath();
  ctx.arc(w * 0.48, h * 0.28, 130, 0, Math.PI * 2);
  ctx.fill();

  // Rolling organic tholin dune hills
  ctx.fillStyle = '#5c2b0c';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.60);
  for (let x = 0; x <= w; x += 32) {
    const y = h * 0.60 + Math.sin(x * 0.008) * 16 + Math.cos(x * 0.022) * 8;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// 19. ENCELADUS (Saturn's Tiger-Stripe Cryo-Geyser Moon)
function renderEnceladusPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#01030a';
  ctx.fillRect(0, 0, w, h);
  drawMoonStarfield(ctx, w, h, 1050);

  // Huge Saturn with rings arching across the sky
  drawSkyPlanetDisk(
    ctx,
    w * 0.42,
    h * 0.27,
    82,
    ['#d9b86c', '#fef3c7', '#e5c16c', '#b48a3e', '#fef08a'],
    true,
    'rgba(248, 240, 210, 0.85)'
  );

  // Backlit sunlit ice geyser plumes venting at horizon
  for (let i = 0; i < 3; i++) {
    const gx = w * (0.66 + i * 0.08);
    const gy = h * 0.58;
    const gGlow = ctx.createRadialGradient(gx, gy - 50, 4, gx, gy - 50, 95);
    gGlow.addColorStop(0, 'rgba(186, 230, 253, 0.55)');
    gGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = gGlow;
    ctx.beginPath();
    ctx.ellipse(gx, gy - 45, 36, 95, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#b4d2ec';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.60);
  for (let x = 0; x <= w; x += 26) {
    const y = h * 0.60 + Math.sin(x * 0.015) * 15;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// 20. PHOBOS (Mars's Tiny Capture Moon — Huge Mars in Sky)
function renderPhobosPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#010205';
  ctx.fillRect(0, 0, w, h);
  drawMoonStarfield(ctx, w, h, 1050);

  // Gigantic Rust-Red Mars dominating half the sky
  drawSkyPlanetDisk(ctx, w * 0.52, h * 0.28, 165, [
    '#7c2d12', '#c2410c', '#9a3412', '#d97706', '#7c2d12', '#b45309',
  ]);

  ctx.fillStyle = '#292524';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.59);
  for (let x = 0; x <= w; x += 24) {
    const y = h * 0.59 + Math.sin(x * 0.012) * 24 + Math.cos(x * 0.04) * 12;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}

// 21. TRITON (Neptune's Retrograde Cryogenic Moon)
function renderTritonPanorama(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  sky.addColorStop(0, '#01030a');
  sky.addColorStop(0.75, '#070f26');
  sky.addColorStop(1, '#1e2949');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  drawMoonStarfield(ctx, w, h, 1100);

  // Vivid Azure Neptune disk in the Kuiper sky
  drawSkyPlanetDisk(ctx, w * 0.45, h * 0.28, 86, [
    '#1d4ed8', '#2563eb', '#3b82f6', '#1e40af', '#60a5fa', '#1e3a8a',
  ]);

  ctx.fillStyle = '#6f6574';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.61);
  for (let x = 0; x <= w; x += 28) {
    const y = h * 0.61 + Math.sin(x * 0.014) * 16 + Math.cos(x * 0.036) * 8;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
}


