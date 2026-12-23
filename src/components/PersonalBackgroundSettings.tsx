import React, { useEffect, useRef, useState } from 'react';
import {
  Image as ImageIcon,
  Film,
  RotateCcw,
  Check,
  AlertCircle,
  Loader2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';
import {
  BACKGROUND_UPDATED_EVENT,
  ResolvedBackgroundState,
  formatFileSize,
  loadResolvedBackground,
  resetCustomBackground,
  saveBackgroundOverlayOpacity,
  saveCustomBackgroundFile,
} from '../utils/customBackgroundStore';

export const PersonalBackgroundSettings: React.FC = () => {
  const { user } = useAuth();
  const { effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const currentObjectUrlRef = useRef<string | null>(null);

  const [bgState, setBgState] = useState<ResolvedBackgroundState | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      const next = await loadResolvedBackground(user?.id);
      if (!active) {
        if (next.isObjectUrl) URL.revokeObjectURL(next.src);
        return;
      }
      if (currentObjectUrlRef.current && currentObjectUrlRef.current !== next.src) {
        URL.revokeObjectURL(currentObjectUrlRef.current);
      }
      currentObjectUrlRef.current = next.isObjectUrl ? next.src : null;
      setBgState(next);
    };

    void refresh();

    const onUpdated = (evt: Event) => {
      const detail = (evt as CustomEvent<{ overlayOnly?: number }>).detail;
      if (typeof detail?.overlayOnly === 'number') {
        const nextOpacity = detail.overlayOnly;
        setBgState((prev) => (prev ? { ...prev, overlayOpacity: nextOpacity } : prev));
        return;
      }
      void refresh();
    };
    window.addEventListener(BACKGROUND_UPDATED_EVENT, onUpdated);

    return () => {
      active = false;
      window.removeEventListener(BACKGROUND_UPDATED_EVENT, onUpdated);
      if (currentObjectUrlRef.current) {
        URL.revokeObjectURL(currentObjectUrlRef.current);
        currentObjectUrlRef.current = null;
      }
    };
  }, [user?.id]);

  const showTempNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setBusy(true);
    setNotice(null);
    try {
      await saveCustomBackgroundFile(user?.id, file);
      soundEngine.playClickSound();
      showTempNotice(
        'ok',
        user
          ? `Fond personnel enregistré sur votre AstroCompte (${user.name}).`
          : 'Fond personnel enregistré dans ce navigateur.'
      );
    } catch (err) {
      showTempNotice(
        'err',
        err instanceof Error ? err.message : 'Impossible d’importer ce fichier.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setBusy(true);
    try {
      await resetCustomBackground(user?.id);
      soundEngine.playClickSound();
      showTempNotice('ok', 'Vidéo de fond par défaut restaurée.');
    } catch {
      showTempNotice('err', 'Impossible de réinitialiser le fond.');
    } finally {
      setBusy(false);
    }
  };

  const handleOpacityChange = async (value: number) => {
    setBgState((prev) => (prev ? { ...prev, overlayOpacity: value } : prev));
    await saveBackgroundOverlayOpacity(user?.id, value);
  };

  const isCustom = bgState && bgState.kind !== 'default';
  const overlayOpacity = bgState?.overlayOpacity ?? 0.45;

  return (
    <div
      className={`p-4 rounded-2xl border space-y-3.5 ${
        isLight
          ? 'bg-slate-50 border-slate-200 text-slate-900'
          : 'bg-slate-900/70 border-slate-800 text-slate-100'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-bold font-orbitron flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>Fond d’écran personnel (image ou vidéo)</span>
          </div>
          <p className={`text-[11px] mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            {user
              ? `Sauvegardé et privé pour votre AstroCompte : ${user.name}`
              : 'Sauvegardé localement. Connectez-vous pour lier votre fond à votre AstroCompte.'}
          </p>
        </div>
        {user && (
          <UserCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        )}
      </div>

      {/* Live Preview */}
      <div className="relative h-28 rounded-xl overflow-hidden border border-slate-700/70 bg-slate-950">
        {bgState?.kind === 'image' ? (
          <img
            src={bgState.src}
            alt="Aperçu du fond personnel"
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <video
            key={bgState?.src || 'default-preview'}
            src={bgState?.src || '/assets/default-bg.mp4'}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover object-center"
          />
        )}
        <div
          className="absolute inset-0 transition-opacity duration-150 pointer-events-none"
          style={{
            backgroundColor: isLight
              ? `rgba(241, 245, 249, ${overlayOpacity})`
              : `rgba(4, 5, 13, ${overlayOpacity})`,
          }}
        />
        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 text-[10px] font-mono">
          <span className="px-2 py-0.5 rounded bg-slate-950/80 border border-white/15 text-slate-100 truncate">
            {isCustom
              ? `${bgState.kind === 'video' ? 'Vidéo' : 'Image'} · ${bgState.fileName} (${formatFileSize(bgState.sizeBytes)})`
              : 'Vidéo par défaut (Astro-Ma)'}
          </span>
        </div>
      </div>

      {/* Import buttons */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void handleFileChange(e)}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => void handleFileChange(e)}
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => imageInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
        >
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
          <span>Importer une image</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => videoInputRef.current?.click()}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer disabled:opacity-60 ${
            isLight
              ? 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
              : 'border-slate-700 bg-slate-800/80 text-slate-100 hover:bg-slate-700'
          }`}
        >
          <Film className="w-3.5 h-3.5 text-cyan-400" />
          <span>Importer une vidéo</span>
        </button>

        {isCustom && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleReset()}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer disabled:opacity-60 ${
              isLight
                ? 'border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                : 'border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Vidéo par défaut</span>
          </button>
        )}
      </div>

      {/* Overlay darkness slider */}
      <label className="flex items-center justify-between gap-3 text-[11px] pt-1">
        <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>
          Opacité du voile de lisibilité
        </span>
        <input
          type="range"
          min="0"
          max="0.9"
          step="0.05"
          value={overlayOpacity}
          onChange={(e) => void handleOpacityChange(parseFloat(e.target.value))}
          className="w-32 sm:w-40 accent-cyan-400 cursor-pointer"
        />
        <span className="font-mono tabular-nums text-[10px] w-8 text-right text-cyan-400">
          {Math.round(overlayOpacity * 100)}%
        </span>
      </label>

      {notice && (
        <div
          className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1.5 rounded-lg border ${
            notice.type === 'ok'
              ? isLight
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-emerald-950/40 border-emerald-500/35 text-emerald-300'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
          }`}
        >
          {notice.type === 'ok' ? (
            <Check className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}
    </div>
  );
};
