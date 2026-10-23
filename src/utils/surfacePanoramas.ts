import * as THREE from 'three';

/**
 * High-quality 360° equirectangular panoramic sky dome textures for all 8 planets + the Moon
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
