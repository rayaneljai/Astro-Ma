import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Crosshair,
  ScanSearch,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface VisualSpaceScannerPanelProps {
  isLight: boolean;
  onSelectGlossaryTerm: (termId: string) => void;
  onClose: () => void;
}

interface ScanRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DetectedCelestialMatch {
  objectName: string;
  classification: string;
  confidencePct: number;
  signatureNotes: string;
  glossaryTermId: string;
  glossaryTermLabel: string;
  colorSwatch: string;
}

type ScenePresetId = 'inner-outer-panoramic' | 'gas-giants-closeup' | 'terrestrial-sun-horizon';

function drawSpaceScenePreset(ctx: CanvasRenderingContext2D, width: number, height: number, preset: ScenePresetId) {
  // Deep cosmic space background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#02050d');
  bg.addColorStop(0.55, '#070b1a');
  bg.addColorStop(1, '#03060f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Deterministic background starfield
  let seed = preset.length * 917 + 13;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 160; i++) {
    const sx = rand() * width;
    const sy = rand() * height;
    const r = 0.5 + rand() * 1.3;
    ctx.fillStyle = `rgba(226, 232, 240, ${0.35 + rand() * 0.6})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const drawSun = (cx: number, cy: number, r: number) => {
    const corona = ctx.createRadialGradient(cx, cy, r * 0.25, cx, cy, r * 2.5);
    corona.addColorStop(0, '#fffbeb');
    corona.addColorStop(0.32, '#fde047');
    corona.addColorStop(0.62, 'rgba(249, 115, 22, 0.55)');
    corona.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawMars = (cx: number, cy: number, r: number) => {
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#fb923c');
    g.addColorStop(0.55, '#dc2626');
    g.addColorStop(1, '#450a0a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Polar cap glint
    ctx.fillStyle = 'rgba(248, 250, 252, 0.65)';
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.82, r * 0.28, r * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawEarth = (cx: number, cy: number, r: number) => {
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#38bdf8');
    g.addColorStop(0.65, '#1d4ed8');
    g.addColorStop(1, '#091540');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Continents & cloud wisps
    ctx.fillStyle = 'rgba(34, 197, 94, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.15, cy - r * 0.1, r * 0.32, r * 0.45, 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.18, cy + r * 0.2, r * 0.45, r * 0.12, -0.2, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawSaturn = (cx: number, cy: number, r: number) => {
    // Back ring half
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.26);
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.72)';
    ctx.lineWidth = Math.max(4, r * 0.28);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 2.25, r * 0.6, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    g.addColorStop(0, '#fef3c7');
    g.addColorStop(0.45, '#d97706');
    g.addColorStop(0.75, '#b45309');
    g.addColorStop(1, '#78350f');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Front ring half
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.26);
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = Math.max(4, r * 0.28);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 2.25, r * 0.6, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  };

  const drawNeptune = (cx: number, cy: number, r: number) => {
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#67e8f9');
    g.addColorStop(0.55, '#0284c7');
    g.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawMoon = (cx: number, cy: number, r: number) => {
    const g = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#e2e8f0');
    g.addColorStop(0.65, '#94a3b8');
    g.addColorStop(1, '#334155');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };

  if (preset === 'inner-outer-panoramic') {
    drawSun(width * 0.16, height * 0.48, 34);
    drawEarth(width * 0.39, height * 0.60, 26);
    drawMars(width * 0.58, height * 0.35, 24);
    drawSaturn(width * 0.80, height * 0.56, 30);
  } else if (preset === 'gas-giants-closeup') {
    drawSaturn(width * 0.34, height * 0.50, 42);
    drawNeptune(width * 0.74, height * 0.46, 34);
  } else {
    drawSun(width * 0.22, height * 0.34, 30);
    drawEarth(width * 0.50, height * 0.56, 34);
    drawMoon(width * 0.65, height * 0.38, 13);
    drawMars(width * 0.82, height * 0.52, 26);
  }
}

/**
 * Basic client-side computer vision chromatic + brightness + structural heuristic matcher
 * operating on raw RGBA pixels returned by Canvas getImageData().
 */
function analyzeCanvasRegion(
  imgData: ImageData
): DetectedCelestialMatch[] {
  const { data, width, height } = imgData;
  const totalPixels = width * height;
  if (totalPixels === 0) return [];

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let brightCount = 0;
  let veryBrightGoldCount = 0;
  let redMarsCount = 0;
  let blueOceanCount = 0;
  let cyanIceCount = 0;
  let amberOchreCount = 0;
  let silverMoonCount = 0;
  let nonBlackCount = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    sumR += r;
    sumG += g;
    sumB += b;

    if (lum > 34) {
      nonBlackCount++;
      if (lum > 180) brightCount++;
      if (r > 215 && g > 175 && b < 170) veryBrightGoldCount++;
      if (r > 140 && r > g * 1.45 && r > b * 1.9) redMarsCount++;
      if (b > 130 && b > r * 1.35 && g < 185) blueOceanCount++;
      if (b > 155 && g > 130 && r < 115) cyanIceCount++;
      if (r > 150 && g > 105 && g < r * 0.92 && b < 110) amberOchreCount++;
      if (Math.abs(r - g) < 22 && Math.abs(g - b) < 26 && lum > 95 && lum < 225) {
        silverMoonCount++;
      }
    }
  }

  const active = Math.max(1, nonBlackCount);
  const aspect = width / Math.max(1, height);
  const goldRatio = veryBrightGoldCount / active;
  const redRatio = redMarsCount / active;
  const blueRatio = blueOceanCount / active;
  const cyanRatio = cyanIceCount / active;
  const amberRatio = amberOchreCount / active;
  const moonRatio = silverMoonCount / active;
  const brightRatio = brightCount / active;

  const candidates: DetectedCelestialMatch[] = [];

  if (nonBlackCount / totalPixels < 0.025) {
    return [
      {
        objectName: 'Vide Interstellaire & Étoiles Lointaines',
        classification: 'Milieu spatial profond',
        confidencePct: 89,
        signatureNotes: `Luminance moyenne ${( (sumR + sumG + sumB) / (3 * totalPixels) ).toFixed(1)} · Fond stellaire sombre`,
        glossaryTermId: 'annee-lumiere',
        glossaryTermLabel: 'Année-lumière (al)',
        colorSwatch: '#64748b',
      },
    ];
  }

  if (goldRatio > 0.18 || brightRatio > 0.45) {
    candidates.push({
      objectName: 'Étoile / Soleil (Couronne Solaire)',
      classification: 'Étoile Naine Jaune G2V',
      confidencePct: Math.min(97, Math.round(68 + goldRatio * 60 + brightRatio * 20)),
      signatureNotes: `Pic photosphérique jaune-blanc (${Math.round(goldRatio * 100)}% pixels haute luminance)`,
      glossaryTermId: 'vent-solaire',
      glossaryTermLabel: 'Vent solaire',
      colorSwatch: '#fde047',
    });
  }

  if (redRatio > 0.14) {
    candidates.push({
      objectName: 'Mars (Oxyde de fer / Régolithe)',
      classification: 'Planète Tellurique',
      confidencePct: Math.min(96, Math.round(64 + redRatio * 75)),
      signatureNotes: `Dominante rouge-hématite (${Math.round(redRatio * 100)}% pixels R >> G,B)`,
      glossaryTermId: 'tellurique-vs-gazeuse',
      glossaryTermLabel: 'Planète tellurique vs Géante gazeuse',
      colorSwatch: '#ef4444',
    });
  }

  if (amberRatio > 0.16) {
    const ringBonus = aspect > 1.35 ? 12 : 0;
    candidates.push({
      objectName: ringBonus > 0 ? 'Saturne & Système d’Anneaux' : 'Saturne / Géante Gazeuse',
      classification: 'Géante Gazeuse à Anneaux',
      confidencePct: Math.min(95, Math.round(60 + amberRatio * 65 + ringBonus)),
      signatureNotes: `Spectre ocre-doré (${Math.round(amberRatio * 100)}%)${ringBonus ? ' + géométrie d’anneaux étirée' : ''}`,
      glossaryTermId: 'albedo',
      glossaryTermLabel: 'Albédo',
      colorSwatch: '#f59e0b',
    });
  }

  if (blueRatio > 0.16) {
    candidates.push({
      objectName: 'Terre (Océans & Atmosphère Azote-Oxygène)',
      classification: 'Planète Tellurique Habitable',
      confidencePct: Math.min(95, Math.round(62 + blueRatio * 70)),
      signatureNotes: `Diffusion atmosphérique bleue (${Math.round(blueRatio * 100)}% pixels azur)`,
      glossaryTermId: 'zone-habitable',
      glossaryTermLabel: 'Zone habitable (Zone Boucle d’Or)',
      colorSwatch: '#3b82f6',
    });
  }

  if (cyanRatio > 0.18) {
    candidates.push({
      objectName: 'Neptune / Uranus (Méthane Glacé)',
      classification: 'Géante de Glaces',
      confidencePct: Math.min(93, Math.round(60 + cyanRatio * 72)),
      signatureNotes: `Bandes méthane cyan-cobalt (${Math.round(cyanRatio * 100)}%)`,
      glossaryTermId: 'tellurique-vs-gazeuse',
      glossaryTermLabel: 'Planète tellurique vs Géante gazeuse',
      colorSwatch: '#06b6d4',
    });
  }

  if (moonRatio > 0.25 && redRatio < 0.1 && blueRatio < 0.1) {
    candidates.push({
      objectName: 'Lune / Corps Silicaté Cratérisé',
      classification: 'Satellite Naturel / Planète Naine',
      confidencePct: Math.min(91, Math.round(58 + moonRatio * 55)),
      signatureNotes: `Spectre gris régolithe neutre (${Math.round(moonRatio * 100)}%)`,
      glossaryTermId: 'rotation-synchrone',
      glossaryTermLabel: 'Rotation synchrone (Verrouillage)',
      colorSwatch: '#cbd5e1',
    });
  }

  if (candidates.length === 0) {
    candidates.push({
      objectName: 'Objet Planétaire Non Classifié',
      classification: 'Signature Spectrale Mixte',
      confidencePct: 62,
      signatureNotes: `RGB moyen (${Math.round(sumR / totalPixels)}, ${Math.round(sumG / totalPixels)}, ${Math.round(sumB / totalPixels)})`,
      glossaryTermId: 'spectroscopie',
      glossaryTermLabel: 'Spectroscopie',
      colorSwatch: '#38bdf8',
    });
  }

  return candidates.sort((a, b) => b.confidencePct - a.confidencePct).slice(0, 3);
}

export const VisualSpaceScannerPanel: React.FC<VisualSpaceScannerPanelProps> = ({
  isLight,
  onSelectGlossaryTerm,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [preset, setPreset] = useState<ScenePresetId>('inner-outer-panoramic');
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [scanRect, setScanRect] = useState<ScanRect | null>({
    x: 440,
    y: 120,
    w: 190,
    h: 130,
  });
  const [matches, setMatches] = useState<DetectedCelestialMatch[]>([]);

  const renderAndAnalyze = useCallback(
    (rectToScan: ScanRect | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (uploadedImage) {
        ctx.fillStyle = '#02050d';
        ctx.fillRect(0, 0, w, h);
        const scale = Math.min(
          w / Math.max(1, uploadedImage.width),
          h / Math.max(1, uploadedImage.height)
        );
        const dw = uploadedImage.width * scale;
        const dh = uploadedImage.height * scale;
        ctx.drawImage(uploadedImage, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        drawSpaceScenePreset(ctx, w, h, preset);
      }

      // Analyze pixel buffer BEFORE drawing scan reticle overlay
      const target = rectToScan && rectToScan.w > 12 && rectToScan.h > 12
        ? rectToScan
        : { x: 0, y: 0, w, h };

      const sx = Math.max(0, Math.min(w - 1, Math.round(target.x)));
      const sy = Math.max(0, Math.min(h - 1, Math.round(target.y)));
      const sw = Math.max(4, Math.min(w - sx, Math.round(target.w)));
      const sh = Math.max(4, Math.min(h - sy, Math.round(target.h)));

      try {
        const imgData = ctx.getImageData(sx, sy, sw, sh);
        const found = analyzeCanvasRegion(imgData);
        setMatches(found);
      } catch {
        setMatches([]);
      }

      // Draw interactive targeting frame overlay
      if (rectToScan && rectToScan.w > 6 && rectToScan.h > 6) {
        ctx.save();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(sx, sy, sw, sh);
        ctx.fillStyle = 'rgba(34, 211, 238, 0.08)';
        ctx.fillRect(sx, sy, sw, sh);
        ctx.restore();
      }
    },
    [preset, uploadedImage]
  );

  useEffect(() => {
    renderAndAnalyze(scanRect);
  }, [renderAndAnalyze, scanRect]);

  const toCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toCanvasCoords(e);
    setDragStart(pt);
    setScanRect({ x: pt.x, y: pt.y, w: 4, h: 4 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStart) return;
    const pt = toCanvasCoords(e);
    setScanRect({
      x: Math.min(dragStart.x, pt.x),
      y: Math.min(dragStart.y, pt.y),
      w: Math.abs(pt.x - dragStart.x),
      h: Math.abs(pt.y - dragStart.y),
    });
  };

  const handlePointerUp = () => {
    if (!dragStart) return;
    setDragStart(null);
    soundEngine.playClickSound();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        setUploadedImage(img);
        setScanRect({ x: 180, y: 70, w: 280, h: 200 });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className={`mt-5 p-5 rounded-2xl border space-y-4 ${
        isLight ? 'bg-white border-cyan-300 shadow-lg' : 'bg-[#0b101d] border-cyan-500/45 shadow-2xl'
      }`}
    >
      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/40">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
            <ScanSearch className="w-4 h-4" />
            <span>Recherche Visuelle · Reconnaissance Chromatique 3D</span>
          </div>
          <h2 className={`text-base sm:text-lg font-orbitron font-bold mt-0.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
            Scanner une zone de l’écran 3D pour identifier un objet céleste
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la recherche visuelle"
          className="p-2 rounded-lg border border-slate-700/60 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scene Preset & Upload Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'inner-outer-panoramic' as ScenePresetId, label: 'Scène 3D : Soleil → Saturne' },
            { id: 'gas-giants-closeup' as ScenePresetId, label: 'Scène 3D : Géantes Gazeuses' },
            { id: 'terrestrial-sun-horizon' as ScenePresetId, label: 'Scène 3D : Terre, Lune & Mars' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setUploadedImage(null);
                setPreset(item.id);
              }}
              className={`px-3 py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
                !uploadedImage && preset === item.id
                  ? 'bg-cyan-500 border-cyan-400 text-slate-950 font-bold'
                  : isLight
                    ? 'bg-slate-100 border-slate-300 text-slate-700'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
              isLight ? 'bg-white border-slate-300 text-slate-700' : 'bg-slate-900 border-slate-700 text-slate-200'
            }`}
          >
            <Upload className="w-3.5 h-3.5 text-cyan-400" />
            <span>Importer une capture 3D</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setScanRect(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/50 text-cyan-400 text-xs font-mono cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Scanner tout l’écran</span>
          </button>
        </div>
      </div>

      {/* Main Split: Draggable Scan Viewport + Instant Identification Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-2">
          <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-[#02050d]">
            <canvas
              ref={canvasRef}
              width={680}
              height={360}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="w-full h-auto cursor-crosshair block touch-none"
            />
            <div className="px-3 py-2 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
                Cliquez-glissez sur une planète ou zone pour analyser son spectre RVB
              </span>
              {scanRect && (
                <span className="text-cyan-400">
                  Zone : {Math.round(scanRect.w)}×{Math.round(scanRect.h)} px
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-orbitron font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Objets Célestes Identifiés</span>
          </div>

          {matches.map((m, idx) => (
            <div
              key={`${m.objectName}-${idx}`}
              className={`p-3.5 rounded-xl border space-y-2 ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: m.colorSwatch }}
                  />
                  <div className="min-w-0">
                    <div className={`font-orbitron font-bold text-sm truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {m.objectName}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">{m.classification}</div>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-emerald-400 shrink-0">
                  {m.confidencePct}%
                </span>
              </div>

              <div className="text-[11px] font-mono text-slate-400">
                {m.signatureNotes}
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  onSelectGlossaryTerm(m.glossaryTermId);
                }}
                className="w-full py-1.5 px-3 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-400 text-xs font-semibold cursor-pointer text-center"
              >
                Ouvrir « {m.glossaryTermLabel} » dans le Glossaire →
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
