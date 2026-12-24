import React, { useMemo, useRef, useState } from 'react';
import { Upload, Trash2, Loader2, AlertCircle, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';

type PresetId = 'milkyway' | 'saturn' | 'nebula' | 'eclipse' | 'aurora' | 'explorer';

interface AvatarPreset {
  id: PresetId;
  labelFr: string;
  labelEn: string;
}

const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'milkyway', labelFr: 'Voie lactée', labelEn: 'Milky Way' },
  { id: 'saturn', labelFr: 'Saturne', labelEn: 'Saturn' },
  { id: 'nebula', labelFr: 'Nébuleuse', labelEn: 'Nebula' },
  { id: 'eclipse', labelFr: 'Éclipse', labelEn: 'Eclipse' },
  { id: 'aurora', labelFr: 'Aurore', labelEn: 'Aurora' },
  { id: 'explorer', labelFr: 'Astronaute', labelEn: 'Astronaut' },
];

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function drawStars(ctx: CanvasRenderingContext2D, size: number, seed: number, count: number) {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = rand() < 0.14 ? 1.8 : rand() < 0.45 ? 1.15 : 0.7;
    const alpha = 0.35 + rand() * 0.65;
    ctx.fillStyle = rand() < 0.18 ? `rgba(125,211,252,${alpha})` : `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderCosmicAvatar(preset: PresetId, size = 256): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const c = size / 2;

  if (preset === 'milkyway') {
    const bg = ctx.createRadialGradient(c, c, 8, c, c, c * 1.15);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.65, '#070b1a');
    bg.addColorStop(1, '#02040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    drawStars(ctx, size, 17, 70);

    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(-0.42);
    for (let arm = 0; arm < 2; arm++) {
      const offset = arm * Math.PI;
      for (let i = 0; i < 42; i++) {
        const t = i / 42;
        const angle = offset + t * 2.95;
        const rad = t * size * 0.42;
        const x = Math.cos(angle) * rad;
        const y = Math.sin(angle) * rad * 0.56;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 22 - t * 10);
        g.addColorStop(0, arm === 0 ? 'rgba(56,189,248,0.42)' : 'rgba(167,139,250,0.38)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 24 - t * 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const core = ctx.createRadialGradient(0, 0, 2, 0, 0, 56);
    core.addColorStop(0, 'rgba(255,251,235,0.98)');
    core.addColorStop(0.28, 'rgba(253,224,71,0.62)');
    core.addColorStop(0.62, 'rgba(56,189,248,0.28)');
    core.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (preset === 'saturn') {
    const bg = ctx.createRadialGradient(c * 0.7, c * 0.65, 10, c, c, c * 1.2);
    bg.addColorStop(0, '#1e1b4b');
    bg.addColorStop(0.55, '#090d1f');
    bg.addColorStop(1, '#02040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    drawStars(ctx, size, 43, 60);

    // Back ring half
    ctx.save();
    ctx.translate(c, c + 6);
    ctx.rotate(-0.28);
    ctx.strokeStyle = 'rgba(251,191,36,0.45)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.42, size * 0.125, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(254,243,199,0.5)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.34, size * 0.1, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Planet sphere
    const pRad = size * 0.23;
    const pGrad = ctx.createLinearGradient(-pRad, -pRad, pRad, pRad);
    pGrad.addColorStop(0, '#fef08a');
    pGrad.addColorStop(0.35, '#eab308');
    pGrad.addColorStop(0.68, '#b45309');
    pGrad.addColorStop(1, '#271409');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(0, 0, pRad, 0, Math.PI * 2);
    ctx.fill();

    // Front ring half
    ctx.strokeStyle = 'rgba(253,224,71,0.72)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.42, size * 0.125, 0, 0, Math.PI);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.34, size * 0.1, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  } else if (preset === 'nebula') {
    ctx.fillStyle = '#060312';
    ctx.fillRect(0, 0, size, size);
    const blobs = [
      { x: 0.32, y: 0.36, r: 0.48, color: 'rgba(236,72,153,0.48)' },
      { x: 0.68, y: 0.42, r: 0.44, color: 'rgba(34,211,238,0.42)' },
      { x: 0.48, y: 0.66, r: 0.42, color: 'rgba(139,92,246,0.52)' },
      { x: 0.5, y: 0.48, r: 0.24, color: 'rgba(255,255,255,0.22)' },
    ];
    for (const b of blobs) {
      const g = ctx.createRadialGradient(b.x * size, b.y * size, 4, b.x * size, b.y * size, b.r * size);
      g.addColorStop(0, b.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }
    drawStars(ctx, size, 99, 85);
  } else if (preset === 'eclipse') {
    const bg = ctx.createRadialGradient(c, c, 32, c, c, c * 1.1);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(1, '#02040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    drawStars(ctx, size, 131, 55);

    const corona = ctx.createRadialGradient(c, c, size * 0.21, c, c, size * 0.48);
    corona.addColorStop(0, 'rgba(254,240,138,0.95)');
    corona.addColorStop(0.22, 'rgba(249,115,22,0.58)');
    corona.addColorStop(0.55, 'rgba(56,189,248,0.22)');
    corona.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(c, c, size * 0.48, 0, Math.PI * 2);
    ctx.fill();

    // Diamond ring flare
    const flare = ctx.createRadialGradient(c + size * 0.16, c - size * 0.15, 0, c + size * 0.16, c - size * 0.15, 28);
    flare.addColorStop(0, 'rgba(255,255,255,1)');
    flare.addColorStop(0.4, 'rgba(186,230,253,0.75)');
    flare.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(c + size * 0.16, c - size * 0.15, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#030712';
    ctx.beginPath();
    ctx.arc(c, c, size * 0.215, 0, Math.PI * 2);
    ctx.fill();
  } else if (preset === 'aurora') {
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#020617');
    bg.addColorStop(0.55, '#064e3b');
    bg.addColorStop(1, '#020617');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    drawStars(ctx, size, 211, 50);

    const drawRibbon = (yBase: number, amp: number, color: string, width: number) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = -10; x <= size + 10; x += 6) {
        const y = yBase + Math.sin(x * 0.025) * amp + Math.cos(x * 0.015) * (amp * 0.45);
        if (x === -10) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    };
    drawRibbon(size * 0.44, 24, 'rgba(52,211,153,0.55)', 30);
    drawRibbon(size * 0.36, 18, 'rgba(139,92,246,0.42)', 22);
    drawRibbon(size * 0.5, 16, 'rgba(34,211,238,0.48)', 14);

    // Mountain silhouette
    ctx.fillStyle = '#030712';
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.lineTo(0, size * 0.78);
    ctx.lineTo(size * 0.24, size * 0.64);
    ctx.lineTo(size * 0.48, size * 0.76);
    ctx.lineTo(size * 0.74, size * 0.58);
    ctx.lineTo(size, size * 0.75);
    ctx.lineTo(size, size);
    ctx.closePath();
    ctx.fill();
  } else {
    // Explorer astronaut helmet silhouette with Milky Way visor
    const bg = ctx.createRadialGradient(c, c * 0.75, 10, c, c, c * 1.15);
    bg.addColorStop(0, '#1e293b');
    bg.addColorStop(0.6, '#090d1a');
    bg.addColorStop(1, '#02040a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    drawStars(ctx, size, 307, 65);

    // Shoulders
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(c, size * 0.94, size * 0.36, size * 0.2, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Helmet shell
    const hGrad = ctx.createRadialGradient(c - 22, c - 26, 8, c, c, size * 0.28);
    hGrad.addColorStop(0, '#f8fafc');
    hGrad.addColorStop(0.65, '#94a3b8');
    hGrad.addColorStop(1, '#334155');
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.arc(c, c - 4, size * 0.27, 0, Math.PI * 2);
    ctx.fill();

    // Visor
    const vGrad = ctx.createLinearGradient(c - 48, c - 44, c + 48, c + 36);
    vGrad.addColorStop(0, '#0ea5e9');
    vGrad.addColorStop(0.42, '#1e1b4b');
    vGrad.addColorStop(0.75, '#7c3aed');
    vGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = vGrad;
    ctx.beginPath();
    ctx.ellipse(c, c - 2, size * 0.2, size * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();

    // Visor reflection arc
    ctx.strokeStyle = 'rgba(255,255,255,0.68)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(c - 6, c - 6, size * 0.135, Math.PI * 1.12, Math.PI * 1.56);
    ctx.stroke();
  }

  return canvas.toDataURL('image/webp', 0.88);
}

function resizeImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
      reject(new Error('Format non supporté (PNG, JPEG ou WebP uniquement).'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Lecture du fichier impossible.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image invalide.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Conversion image impossible.'));
          return;
        }
        const scale = Math.max(size / img.width, size / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        const dx = (size - dw) / 2;
        const dy = (size - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
        resolve(canvas.toDataURL('image/webp', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const UserAvatarSettings: React.FC = () => {
  const { user, updateAvatar } = useAuth();
  const { language, effectiveTheme } = useSettings();
  const isEn = language === 'en';
  const isLight = effectiveTheme === 'light';
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [busy, setBusy] = useState<'upload' | PresetId | 'remove' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const presetPreviews = useMemo(() => {
    if (typeof document === 'undefined') return {} as Record<PresetId, string>;
    const map = {} as Record<PresetId, string>;
    for (const p of AVATAR_PRESETS) {
      map[p.id] = renderCosmicAvatar(p.id, 192);
    }
    return map;
  }, []);

  if (!user) return null;

  const flashSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setErrorMsg(null);
    window.setTimeout(() => setSuccessMsg((curr) => (curr === msg ? null : curr)), 3200);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setBusy('upload');
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      await updateAvatar(dataUrl);
      soundEngine.playVoiceSuccess();
      flashSuccess(isEn ? 'Profile photo updated.' : 'Photo de profil enregistrée.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const handleSelectPreset = async (preset: AvatarPreset) => {
    soundEngine.playClickSound();
    setErrorMsg(null);
    setBusy(preset.id);
    try {
      const dataUrl = renderCosmicAvatar(preset.id, 256);
      await updateAvatar(dataUrl);
      soundEngine.playVoiceSuccess();
      flashSuccess(
        isEn
          ? `${preset.labelEn} avatar saved.`
          : `Avatar « ${preset.labelFr} » enregistré.`
      );
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const handleRemove = async () => {
    soundEngine.playClickSound();
    setErrorMsg(null);
    setBusy('remove');
    try {
      await updateAvatar(null);
      flashSuccess(isEn ? 'Profile photo removed.' : 'Photo de profil retirée.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div
      className={`p-4 rounded-xl border space-y-3 ${
        isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/65 border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-cyan-400/60 bg-cyan-500/15 flex items-center justify-center shrink-0">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-orbitron font-bold text-cyan-400 text-base">
                {user.name.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-orbitron font-bold">
              {isEn ? 'Profile Photo' : 'Photo de profil'}
            </div>
            <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {isEn
                ? 'Import your own photo or pick a cosmic avatar.'
                : 'Importez votre photo ou choisissez un avatar cosmique.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => void handleFileChange(e)}
            className="hidden"
          />
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => fileInputRef.current?.click()}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
              isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                : 'bg-slate-800 border-slate-700 text-slate-100 hover:border-cyan-400'
            }`}
          >
            {busy === 'upload' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
            )}
            <span>{isEn ? 'Import' : 'Importer'}</span>
          </button>

          {user.avatarUrl && (
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => void handleRemove()}
              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-950/40 cursor-pointer disabled:opacity-50"
              title={isEn ? 'Remove photo' : 'Supprimer la photo'}
              aria-label={isEn ? 'Remove photo' : 'Supprimer la photo'}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Local cosmic avatar gallery (no API key required) */}
      <div className="space-y-1.5">
        <div
          className={`text-[10px] font-semibold uppercase tracking-wider ${
            isLight ? 'text-slate-500' : 'text-slate-400'
          }`}
        >
          {isEn ? 'Cosmic avatars' : 'Avatars cosmiques'}
        </div>
        <div className="grid grid-cols-6 gap-2">
          {AVATAR_PRESETS.map((preset) => {
            const preview = presetPreviews[preset.id];
            const isBusy = busy === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={busy !== null}
                onClick={() => void handleSelectPreset(preset)}
                title={isEn ? preset.labelEn : preset.labelFr}
                aria-label={isEn ? preset.labelEn : preset.labelFr}
                className={`group flex flex-col items-center gap-1 cursor-pointer disabled:opacity-50`}
              >
                <span
                  className={`relative w-11 h-11 rounded-full overflow-hidden border-2 transition-transform group-hover:scale-105 ${
                    isLight
                      ? 'border-slate-300 group-hover:border-cyan-500'
                      : 'border-slate-700 group-hover:border-cyan-400'
                  }`}
                >
                  {preview && (
                    <img
                      src={preview}
                      alt={isEn ? preset.labelEn : preset.labelFr}
                      className="w-full h-full object-cover"
                    />
                  )}
                  {isBusy && (
                    <span className="absolute inset-0 bg-slate-950/60 flex items-center justify-center">
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-300" />
                    </span>
                  )}
                </span>
                <span
                  className={`text-[9px] truncate w-full text-center ${
                    isLight ? 'text-slate-600' : 'text-slate-400'
                  }`}
                >
                  {isEn ? preset.labelEn : preset.labelFr}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div className="p-2.5 rounded-lg bg-rose-950/50 border border-rose-500/40 text-rose-200 text-[11px] flex items-start gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 text-[11px] flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}
    </div>
  );
};
