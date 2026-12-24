import React, { useEffect, useRef } from 'react';
import { X, Radio, Shuffle, Crosshair, Waves, Satellite, Volume2 } from 'lucide-react';
import {
  ORDERED_BODY_IDS,
  PLANETARY_DRONE_PROFILES,
  PlanetaryDroneStatus,
  PlanetaryDroneSynth,
  SoundscapeLayerMode,
} from '../utils/planetaryDroneSynth';
import { soundEngine } from '../utils/audio';

interface PlanetaryRadioAudioPanelProps {
  language: string;
  synthRef: React.MutableRefObject<PlanetaryDroneSynth | null>;
  status: PlanetaryDroneStatus;
  volume: number;
  radioMix: number;
  orbitalMix: number;
  layerMode: SoundscapeLayerMode;
  onChangeVolume: (val: number) => void;
  onChangeRadioMix: (val: number) => void;
  onChangeOrbitalMix: (val: number) => void;
  onChangeLayerMode: (mode: SoundscapeLayerMode) => void;
  onSelectBody: (bodyId: string | null) => void;
  onFocusBody?: (bodyId: string) => void;
  onSyncStatus: () => void;
  onClose: () => void;
}

export const PlanetaryRadioAudioPanel: React.FC<PlanetaryRadioAudioPanelProps> = ({
  language,
  synthRef,
  status,
  volume,
  radioMix,
  orbitalMix,
  layerMode,
  onChangeVolume,
  onChangeRadioMix,
  onChangeOrbitalMix,
  onChangeLayerMode,
  onSelectBody,
  onFocusBody,
  onSyncStatus,
  onClose,
}) => {
  const isEn = language === 'en';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const profile = status.profile;

  // Dual live Web Audio visualizer: radio spectrum bars + waveform oscilloscope
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const timeBuf = new Uint8Array(new ArrayBuffer(128));
    const freqBuf = new Uint8Array(new ArrayBuffer(128));
    let rafId = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle midline
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const hasFreq = synthRef.current?.getFrequencyData(freqBuf) ?? false;
      if (hasFreq) {
        const barCount = 32;
        const gap = 2;
        const barW = (w - gap * (barCount - 1)) / barCount;
        ctx.fillStyle = `${profile.color}40`;
        for (let b = 0; b < barCount; b++) {
          const bin = Math.min(freqBuf.length - 1, Math.floor(b * 2.2));
          const mag = freqBuf[bin] / 255;
          const barH = Math.max(2, mag * (h * 0.85));
          ctx.fillRect(b * (barW + gap), h - barH, barW, barH);
        }
      }

      const hasData = synthRef.current?.getAnalyserData(timeBuf) ?? false;
      ctx.strokeStyle = profile.color;
      ctx.lineWidth = 2;
      ctx.beginPath();

      for (let i = 0; i < timeBuf.length; i++) {
        const x = (i / (timeBuf.length - 1)) * w;
        const normalized = hasData ? (timeBuf[i] - 128) / 128 : 0;
        const y = h / 2 + normalized * (h * 0.42);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [synthRef, profile.color]);

  const isManual = status.lockedBodyId !== null;

  const modes: Array<{ id: SoundscapeLayerMode; labelFr: string; labelEn: string }> = [
    { id: 'mix', labelFr: 'Mix complet', labelEn: 'Full mix' },
    { id: 'radio-only', labelFr: 'Ondes sondes', labelEn: 'Probe radio' },
    { id: 'acoustic-only', labelFr: 'Acoustique', labelEn: 'Acoustic' },
  ];

  return (
    <div className="fixed top-16 left-3 sm:left-5 z-30 w-[min(24rem,calc(100vw-1.5rem))] max-h-[calc(100vh-8rem)] overflow-y-auto rounded-2xl bg-slate-950/88 backdrop-blur-xl border border-teal-400/40 p-4 shadow-2xl text-slate-100 space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: profile.color }}
          />
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-teal-300/90">
              {isEn ? 'Planetary soundscape' : 'Ambiance sonore planétaire'}
            </div>
            <div className="text-sm font-orbitron font-bold text-white truncate">
              {isEn ? profile.labelEn : profile.labelFr}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={isEn ? 'Stop ambient audio' : 'Arrêter l’ambiance sonore'}
          className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode toggle: Auto (3D proximity) vs Locked planet */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 border border-slate-800">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClickSound();
            onSelectBody(null);
          }}
          className={`flex-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
            !isManual
              ? 'bg-teal-500 text-slate-950 font-semibold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          {isEn ? 'Auto (3D proximity)' : 'Auto (proximité 3D)'}
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClickSound();
            onSelectBody(status.profile.id);
          }}
          className={`flex-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
            isManual
              ? 'bg-teal-500 text-slate-950 font-semibold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          {isEn ? 'Locked body' : 'Astre verrouillé'}
        </button>
      </div>

      {/* Planet selector grid */}
      <div className="flex flex-wrap gap-1">
        {ORDERED_BODY_IDS.map((bodyId) => {
          const p = PLANETARY_DRONE_PROFILES[bodyId];
          if (!p) return null;
          const active = profile.id === bodyId;
          return (
            <button
              key={bodyId}
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                onSelectBody(bodyId);
              }}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-white/15 border-teal-300/80 text-white'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: p.color }}
              />
              <span>{isEn ? p.labelEn : p.labelFr}</span>
            </button>
          );
        })}
      </div>

      {/* Listening layer mode switcher */}
      <div className="grid grid-cols-3 gap-1">
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onChangeLayerMode(m.id);
            }}
            className={`py-1.5 px-2 rounded-lg border text-[10px] font-semibold transition-colors cursor-pointer ${
              layerMode === m.id
                ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {isEn ? m.labelEn : m.labelFr}
          </button>
        ))}
      </div>

      {/* Dual Web Audio visualizer (spectrum + waveform) */}
      <div className="rounded-xl bg-slate-950/90 border border-slate-800 px-2 py-1.5">
        <canvas
          ref={canvasRef}
          width={340}
          height={56}
          className="w-full h-14 block"
          aria-hidden="true"
        />
      </div>

      {/* Spacecraft Mission Badge */}
      <div className="rounded-xl bg-sky-950/35 border border-sky-500/30 px-2.5 py-2 flex items-start gap-2">
        <Satellite className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <div className="text-[10px] text-sky-300/90 font-semibold">
            {isEn ? 'Reference space probes' : 'Sondes & missions de référence'}
          </div>
          <div className="text-[11px] font-mono text-white leading-snug">
            {profile.spacecraftMission}
          </div>
        </div>
      </div>

      {/* Scientific frequency & radio telemetry */}
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <div className="rounded-xl bg-slate-900/70 border border-slate-800/90 px-2.5 py-2">
          <div className="text-[10px] text-slate-400">
            {isEn ? 'Orbital frequency' : 'Fréquence orbitale'}
          </div>
          <div className="font-mono font-bold text-white tabular-nums">
            {status.currentFreqHz.toFixed(2)} Hz
          </div>
          {profile.orbitalPeriodDays > 0 && (
            <div className="text-[10px] font-mono text-slate-500 tabular-nums">
              T = {profile.orbitalPeriodDays} {isEn ? 'd' : 'j'}
            </div>
          )}
        </div>

        <div className="rounded-xl bg-slate-900/70 border border-slate-800/90 px-2.5 py-2">
          <div className="text-[10px] text-slate-400">
            {isEn ? 'Radio band' : 'Bande radio'}
          </div>
          <div className="font-mono font-semibold text-teal-200 text-[10px] leading-snug mt-0.5">
            {profile.radioBandLabel}
          </div>
        </div>
      </div>

      {/* Acoustic Modeling Card */}
      <div className="rounded-xl bg-slate-900/60 border border-slate-800/90 px-2.5 py-2 space-y-1">
        <div className="flex items-center justify-between gap-2 text-[10px]">
          <span className="inline-flex items-center gap-1 font-semibold text-teal-300">
            <Volume2 className="w-3 h-3" />
            <span>{isEn ? 'Acoustic model' : 'Modélisation acoustique'}</span>
          </span>
          <span className="font-mono text-slate-400 truncate">
            {isEn ? profile.acousticMediumEn : profile.acousticMediumFr}
          </span>
        </div>
        <p className="text-[11px] text-slate-300 leading-relaxed">
          {isEn ? profile.acousticModelEn : profile.acousticModelFr}
        </p>
      </div>

      {/* Independent mix sliders */}
      <div className="space-y-2 pt-2 border-t border-slate-800/90">
        <label className="flex items-center justify-between gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-slate-300 w-36 shrink-0">
            <Radio className="w-3.5 h-3.5 text-sky-400" />
            <span>{isEn ? 'Probe radio waves' : 'Ondes des sondes'}</span>
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={radioMix}
            onChange={(e) => onChangeRadioMix(parseFloat(e.target.value))}
            className="flex-1 accent-sky-400 cursor-pointer"
          />
          <span className="font-mono tabular-nums text-[10px] text-slate-400 w-8 text-right">
            {Math.round(radioMix * 100)}%
          </span>
        </label>

        <label className="flex items-center justify-between gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-slate-300 w-36 shrink-0">
            <Waves className="w-3.5 h-3.5 text-teal-400" />
            <span>{isEn ? 'Acoustic / orbital' : 'Modèle acoustique'}</span>
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={orbitalMix}
            onChange={(e) => onChangeOrbitalMix(parseFloat(e.target.value))}
            className="flex-1 accent-teal-400 cursor-pointer"
          />
          <span className="font-mono tabular-nums text-[10px] text-slate-400 w-8 text-right">
            {Math.round(orbitalMix * 100)}%
          </span>
        </label>

        <label className="flex items-center justify-between gap-3 text-[11px]">
          <span className="text-slate-400 w-36 shrink-0">
            {isEn ? 'Master volume' : 'Volume global'}
          </span>
          <input
            type="range"
            min="0.05"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
            className="flex-1 accent-cyan-400 cursor-pointer"
          />
          <span className="font-mono tabular-nums text-[10px] text-slate-400 w-8 text-right">
            {Math.round(volume * 100)}%
          </span>
        </label>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClickSound();
            synthRef.current?.randomizeNow();
            onSyncStatus();
          }}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-500/20 hover:bg-teal-500/35 border border-teal-400/50 text-teal-200 text-[11px] font-semibold cursor-pointer transition-colors"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>{isEn ? 'Radio pulse' : 'Impulsion radio'}</span>
        </button>

        {onFocusBody && profile.id !== 'deep-space' && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onFocusBody(profile.id);
            }}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer transition-colors"
            title={isEn ? 'Fly camera to this body' : 'Centrer la vue sur cet astre'}
          >
            <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isEn ? 'Focus' : 'Voir'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
