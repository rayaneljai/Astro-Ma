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

// 4. EARTH TEXTURE
export function createEarthTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    // Deep Ocean blue
    ctx.fillStyle = '#10376d';
    ctx.fillRect(0, 0, w, h);

    // Continental landmasses
    ctx.fillStyle = '#2d6b38';

    // Africa & Eurasia shape approximation
    ctx.beginPath();
    ctx.ellipse(w * 0.55, h * 0.45, w * 0.18, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Americas approximation
    ctx.beginPath();
    ctx.ellipse(w * 0.25, h * 0.35, w * 0.08, h * 0.18, -0.3, 0, Math.PI * 2);
    ctx.ellipse(w * 0.30, h * 0.65, w * 0.07, h * 0.16, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Australia
    ctx.beginPath();
    ctx.ellipse(w * 0.82, h * 0.72, w * 0.06, h * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // Deserts (Sahara, Australia, Gobi)
    ctx.fillStyle = '#bd9e54';
    ctx.beginPath();
    ctx.ellipse(w * 0.52, h * 0.42, w * 0.09, h * 0.06, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.65, h * 0.38, w * 0.07, h * 0.05, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.82, h * 0.72, w * 0.04, h * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();

    // Polar ice caps
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h * 0.08); // North pole
    ctx.fillRect(0, h * 0.90, w, h * 0.10); // Antarctica
  }, 1024, 512);
}

// Earth Clouds Texture (translucent overlay)
export function createEarthCloudTexture(): THREE.CanvasTexture {
  return createProceduralTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < 400; i++) {
      const x = Math.random() * w;
      const y = h * 0.12 + Math.random() * (h * 0.76);
      const rx = 15 + Math.random() * 60;
      const ry = 6 + Math.random() * 20;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.12 + Math.random() * 0.25})`;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (Math.random() - 0.5) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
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
