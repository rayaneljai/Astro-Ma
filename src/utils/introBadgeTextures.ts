import * as THREE from 'three';

/**
 * Procedural 2D Canvas texture generators for the 3D Astro-Ma intro loader.
 * Zero external image requests / zero 404s. All color maps use SRGBColorSpace.
 */

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext('2d')];
}

function finalizeTexture(canvas: HTMLCanvasElement, maxAnisotropy = 4): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/** Deep sapphire Milky Way nebula backdrop matching the intro video palette. */
export function createMilkyWayBackdropTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const [canvas, ctx] = makeCanvas(w, h);
  if (!ctx) return finalizeTexture(canvas, maxAnisotropy);

  // Deep royal-indigo base gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#040a1f');
  bg.addColorStop(0.35, '#09183b');
  bg.addColorStop(0.65, '#071433');
  bg.addColorStop(1, '#020614');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Diagonal Milky Way luminous band
  ctx.save();
  ctx.translate(w * 0.48, h * 0.46);
  ctx.rotate(-0.34);
  const bandGrad = ctx.createLinearGradient(0, -h * 0.34, 0, h * 0.34);
  bandGrad.addColorStop(0, 'rgba(30, 58, 138, 0)');
  bandGrad.addColorStop(0.28, 'rgba(79, 108, 189, 0.22)');
  bandGrad.addColorStop(0.5, 'rgba(176, 196, 255, 0.34)');
  bandGrad.addColorStop(0.72, 'rgba(99, 102, 241, 0.2)');
  bandGrad.addColorStop(1, 'rgba(30, 58, 138, 0)');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(-w * 0.85, -h * 0.34, w * 1.7, h * 0.68);

  // Soft nebula gas clouds along the band
  for (let i = 0; i < 65; i++) {
    const cx = (Math.random() - 0.5) * w * 1.3;
    const cy = (Math.random() - 0.5) * h * 0.42;
    const r = 28 + Math.random() * 90;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    const pick = Math.random();
    if (pick < 0.45) {
      g.addColorStop(0, 'rgba(196, 214, 255, 0.16)');
      g.addColorStop(0.5, 'rgba(96, 145, 235, 0.08)');
      g.addColorStop(1, 'rgba(30, 58, 138, 0)');
    } else if (pick < 0.8) {
      g.addColorStop(0, 'rgba(139, 92, 246, 0.13)');
      g.addColorStop(0.6, 'rgba(59, 130, 246, 0.05)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    } else {
      g.addColorStop(0, 'rgba(6, 10, 28, 0.28)');
      g.addColorStop(1, 'rgba(6, 10, 28, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Subtle distant micro-stars baked into the backdrop
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const s = Math.random() < 0.9 ? 0.5 + Math.random() * 0.8 : 1.1 + Math.random() * 1.1;
    const alpha = 0.22 + Math.random() * 0.72;
    const tint = Math.random();
    if (tint < 0.2) ctx.fillStyle = `rgba(190, 218, 255, ${alpha})`;
    else if (tint < 0.3) ctx.fillStyle = `rgba(255, 236, 196, ${alpha})`;
    else ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(canvas, maxAnisotropy);
}

/** Soft radial glow texture for the solar corona halo & twinkling star sprites. */
export function createRadialGlowTexture(
  innerColor: string,
  midColor: string,
  outerColor: string
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.35, midColor);
    g.addColorStop(1, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  return finalizeTexture(canvas, 1);
}

/** Dark plum-obsidian backdrop face for the 3D Astro-Ma atom badge. */
export function createAstroMaFaceTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  if (ctx) {
    const g = ctx.createRadialGradient(256, 210, 40, 256, 256, 360);
    g.addColorStop(0, '#442c39');
    g.addColorStop(0.55, '#2b1d28');
    g.addColorStop(1, '#160f19');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle concentric sheen rings
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.14)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 256, 215, 0, Math.PI * 2);
    ctx.stroke();
  }
  return finalizeTexture(canvas, maxAnisotropy);
}

/** Crisp NASA meatball-inspired circular emblem for Source 1. */
export function createNasaEmblemTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const s = 512;
  const [canvas, ctx] = makeCanvas(s, s);
  if (!ctx) return finalizeTexture(canvas, maxAnisotropy);

  ctx.clearRect(0, 0, s, s);
  const cx = s / 2;
  const cy = s / 2;
  const r = 216;

  // White background padding
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, s, s);

  // Outer blue sphere circle
  const blueGrad = ctx.createRadialGradient(cx - 50, cy - 60, 20, cx, cy, r);
  blueGrad.addColorStop(0, '#1652b8');
  blueGrad.addColorStop(0.75, '#0b3d91');
  blueGrad.addColorStop(1, '#072459');
  ctx.fillStyle = blueGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Clip stars inside blue disc
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
  ctx.clip();

  // Twinkling stars & cross-flares
  for (let i = 0; i < 48; i++) {
    const a = Math.random() * Math.PI * 2;
    const dist = Math.sqrt(Math.random()) * (r - 18);
    const sx = cx + Math.cos(a) * dist;
    const sy = cy + Math.sin(a) * dist;
    const sr = 1.6 + Math.random() * 2.5;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orbit ellipse (white swoosh)
  ctx.save();
  ctx.translate(cx + 8, cy + 4);
  ctx.rotate(-0.42);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(0, 0, 178, 56, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // Red vector chevron wing crossing the disc
  ctx.save();
  ctx.fillStyle = '#fc3d21';
  ctx.beginPath();
  ctx.moveTo(cx - 196, cy - 38);
  ctx.quadraticCurveTo(cx - 10, cy - 115, cx + 195, cy - 88);
  ctx.quadraticCurveTo(cx + 15, cy - 68, cx - 155, cy + 12);
  ctx.lineTo(cx - 115, cy + 148);
  ctx.quadraticCurveTo(cx + 25, cy - 22, cx + 195, cy - 88);
  ctx.quadraticCurveTo(cx - 5, cy - 42, cx - 135, cy + 158);
  ctx.lineTo(cx - 185, cy + 115);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Bold white serif NASA lettering
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10;
  ctx.font = 'bold 116px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NASA', cx + 4, cy + 10);
  ctx.shadowBlur = 0;

  return finalizeTexture(canvas, maxAnisotropy);
}

/** Crisp Canadian Space Agency / Agence spatiale canadienne emblem for Source 2. */
export function createCsaEmblemTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const s = 512;
  const [canvas, ctx] = makeCanvas(s, s);
  if (!ctx) return finalizeTexture(canvas, maxAnisotropy);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, s, s);

  const cx = s / 2;
  const cy = s / 2;

  // Bright cobalt blue outer circle
  const ringGrad = ctx.createRadialGradient(cx, cy - 40, 80, cx, cy, 224);
  ringGrad.addColorStop(0, '#0284c7');
  ringGrad.addColorStop(1, '#0057b8');
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 220, 0, Math.PI * 2);
  ctx.fill();

  // Inner white disc
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 168, 0, Math.PI * 2);
  ctx.fill();

  // Curved text helper
  const drawArcText = (text: string, radius: number, startAngle: number, endAngle: number, flip = false) => {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 21px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const step = (endAngle - startAngle) / Math.max(1, text.length - 1);
    for (let i = 0; i < text.length; i++) {
      const a = startAngle + i * step;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      ctx.rotate(flip ? a - Math.PI / 2 : a + Math.PI / 2);
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  };

  drawArcText('CANADIAN SPACE AGENCY', 194, -Math.PI * 0.88, -Math.PI * 0.12, false);
  drawArcText('AGENCE SPATIALE CANADIENNE', 194, Math.PI * 0.88, Math.PI * 0.12, true);

  // Subtle curved red/blue orbital ribbons + stylized red maple-burst center
  ctx.save();
  ctx.translate(cx, cy + 6);

  // Blue orbital sweep
  ctx.strokeStyle = '#0057b8';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(0, 12, 92, Math.PI * 0.82, Math.PI * 1.92);
  ctx.stroke();

  // Stylized red maple-leaf delta crest
  ctx.fillStyle = '#e11d48';
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.lineTo(22, -48);
  ctx.lineTo(74, -64);
  ctx.lineTo(52, -14);
  ctx.lineTo(106, 2);
  ctx.lineTo(44, 34);
  ctx.lineTo(52, 68);
  ctx.lineTo(8, 56);
  ctx.lineTo(8, 108);
  ctx.lineTo(-8, 108);
  ctx.lineTo(-8, 56);
  ctx.lineTo(-52, 68);
  ctx.lineTo(-44, 34);
  ctx.lineTo(-106, 2);
  ctx.lineTo(-52, -14);
  ctx.lineTo(-74, -64);
  ctx.lineTo(-22, -48);
  ctx.closePath();
  ctx.fill();

  // White dynamic speed arc cutting through
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-115, 76);
  ctx.quadraticCurveTo(-5, -18, 122, -52);
  ctx.stroke();

  // Red highlight crescent beneath
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-98, 92);
  ctx.quadraticCurveTo(10, 6, 118, -22);
  ctx.stroke();

  ctx.restore();

  return finalizeTexture(canvas, maxAnisotropy);
}

/** Smooth green->blue and blue->amber->red gradient textures for the 3D dual-ribbon 'S' emblem. */
export function createRibbonGradientTexture(variant: 'top' | 'bottom'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    if (variant === 'top') {
      g.addColorStop(0, '#10b981');
      g.addColorStop(0.38, '#22c55e');
      g.addColorStop(0.68, '#0ea5e9');
      g.addColorStop(1, '#2563eb');
    } else {
      g.addColorStop(0, '#2563eb');
      g.addColorStop(0.45, '#3b82f6');
      g.addColorStop(0.75, '#f59e0b');
      g.addColorStop(1, '#ef4444');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  return finalizeTexture(canvas, 4);
}

/** Brushed diagonal red-to-navy metallic medallion texture with crisp "Rayan Eljai". */
export function createDirectorMedallionTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const s = 512;
  const [canvas, ctx] = makeCanvas(s, s);
  if (!ctx) return finalizeTexture(canvas, maxAnisotropy);

  const g = ctx.createLinearGradient(s * 0.85, 0, s * 0.15, s);
  g.addColorStop(0, '#ef4444');
  g.addColorStop(0.38, '#b91c1c');
  g.addColorStop(0.62, '#2d2638');
  g.addColorStop(1, '#101828');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Subtle brushed sheen
  const sheen = ctx.createRadialGradient(s * 0.34, s * 0.28, 20, s * 0.5, s * 0.5, s * 0.6);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0.04)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, s, s);

  // Inner metallic ring
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(s / 2, s / 2, 224, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp serif name matching the video
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 14;
  ctx.font = 'bold 94px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Rayan', s / 2, s / 2 - 52);
  ctx.fillText('Eljai', s / 2, s / 2 + 56);
  ctx.shadowBlur = 0;

  return finalizeTexture(canvas, maxAnisotropy);
}

/** Smooth gold-amber gradient texture for the 3D circular loading arrow. */
export function createGoldSpinnerTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 64);
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, '#78350f');
    g.addColorStop(0.28, '#d97706');
    g.addColorStop(0.68, '#facc15');
    g.addColorStop(1, '#fef08a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 64);
  }
  return finalizeTexture(canvas, 4);
}
