import React, { useEffect, useRef } from 'react';
import { X, Radio, Shuffle, Crosshair, Waves } from 'lucide-react';
import {
  ORDERED_BODY_IDS,
  PLANETARY_DRONE_PROFILES,
  PlanetaryDroneStatus,
  PlanetaryDroneSynth,
} from '../utils/planetaryDroneSynth';
import { soundEngine } from '../utils/audio';

interface PlanetaryRadioAudioPanelProps {
  language: string;
  synthRef: React.MutableRefObject<PlanetaryDroneSynth | null>;
  status: PlanetaryDroneStatus;
  volume: number;
  radioMix: number;
  orbitalMix: number;
  onChangeVolume: (val: number) => void;
  onChangeRadioMix: (val: number) => void;
  onChangeOrbitalMix: (val: number) => void;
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
  onChangeVolume,
  onChangeRadioMix,
  onChangeOrbitalMix,
  onSelectBody,
  onFocusBody,
  onSyncStatus,
  onClose,
}) => {
  const isEn = language === 'en';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const profile = status.profile;

  // Live Web Audio waveform oscilloscope
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const buffer = new Uint8Array(new ArrayBuffer(128));
    let rafId = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle midline
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const hasData = synthRef.current?.getAnalyserData(buffer) ?? false;
      ctx.strokeStyle = profile.color;
      ctx.lineWidth = 2;
      ctx.beginPath();

      for (let i = 0; i < buffer.length; i++) {
        const x = (i / (buffer.length - 1)) * w;
        const normalized = hasData ? (buffer[i] - 128) / 128 : 0;
        const y = h / 2 + normalized * (h * 0.44);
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

  return (
    <div className="fixed top-16 left-3 sm:left-5 z-30 w-[min(23rem,calc(100vw-1.5rem))] max-h-[calc(100vh-8rem)] overflow-y-auto rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-teal-400/40 p-4 shadow-2xl text-slate-100 space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: profile.color }}
          />
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-wider text-teal-300/90">
              {isEn ? 'Radio & orbital synth' : 'Ondes radio & fréquences orbitales'}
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

      {/* Mode toggle: Auto (3D proximity) vs Manual planet */}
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
          {isEn ? 'Locked planet' : 'Astre verrouillé'}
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

      {/* Live Web Audio oscilloscope */}
      <div className="rounded-xl bg-slate-950/90 border border-slate-800 px-2 py-1.5">
        <canvas
          ref={canvasRef}
          width={320}
          height={48}
          className="w-full h-12 block"
          aria-hidden="true"
        />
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

      <p className="text-[11px] text-slate-300 leading-relaxed">
        {isEn ? profile.radioSourceEn : profile.radioSourceFr}
      </p>

      {/* Independent mix sliders */}
      <div className="space-y-2 pt-2 border-t border-slate-800/90">
        <label className="flex items-center justify-between gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-slate-300 w-32 shrink-0">
            <Radio className="w-3.5 h-3.5 text-sky-400" />
            <span>{isEn ? 'Radio waves' : 'Ondes radio'}</span>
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
          <span className="inline-flex items-center gap-1.5 text-slate-300 w-32 shrink-0">
            <Waves className="w-3.5 h-3.5 text-teal-400" />
            <span>{isEn ? 'Orbital tone' : 'Fréq. orbitale'}</span>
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
          <span className="text-slate-400 w-32 shrink-0">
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
