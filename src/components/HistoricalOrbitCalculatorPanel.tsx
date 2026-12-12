import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  Compass,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  computeSolarSystemEphemeris,
  HISTORICAL_EPHEMERIS_EVENTS,
  EphemerisSnapshot,
} from '../utils/ephemeris';
import { PLANETS_DATA } from '../data/solarSystemData';
import { soundEngine } from '../utils/audio';

interface HistoricalOrbitCalculatorPanelProps {
  isLight: boolean;
  isEn?: boolean;
  onOpenSimulationAtDate?: (dateMs: number) => void;
}

interface OrbitPresetItem {
  id: string;
  labelFr: string;
  labelEn: string;
  isoDate: string;
  noteFr: string;
  noteEn: string;
}

const ALIGNMENT_PRESETS: OrbitPresetItem[] = [
  {
    id: 'june-2024',
    labelFr: 'Alignement Planétaire · Juin 2024',
    labelEn: 'Planetary Alignment · June 2024',
    isoDate: '2024-06-03T06:00',
    noteFr: 'Parade matinale 2024 de Mercure, Mars, Jupiter, Saturne, Uranus et Neptune.',
    noteEn: '2024 morning parade featuring Mercury, Mars, Jupiter, Saturn, Uranus & Neptune.',
  },
  {
    id: 'eclipse-2024',
    labelFr: 'Éclipse Solaire Totale · 8 Avr 2024',
    labelEn: 'Total Solar Eclipse · Apr 8, 2024',
    isoDate: '2024-04-08T18:17',
    noteFr: 'Syzygie exacte Soleil–Lune–Terre à travers l’Amérique du Nord.',
    noteEn: 'Exact Sun–Moon–Earth syzygy across North America.',
  },
  {
    id: 'parade-2025',
    labelFr: 'Parade des 7 Planètes · Fév 2025',
    labelEn: 'Seven-Planet Parade · Feb 2025',
    isoDate: '2025-02-28T20:00',
    noteFr: 'Alignement nocturne complet de Mercure à Neptune le long de l’écliptique.',
    noteEn: 'Twilight ecliptic alignment of all 7 sibling planets.',
  },
  {
    id: 'syzygy-1982',
    labelFr: 'Grand Alignement · Mars 1982',
    labelEn: '1982 Grand Syzygy · Mar 1982',
    isoDate: '1982-03-10T12:00',
    noteFr: 'Toutes les planètes réunies dans un secteur héliocentrique étroit (< 96°).',
    noteEn: 'All major planets gathered inside a single narrow heliocentric sector.',
  },
  {
    id: 'future-2040',
    labelFr: 'Alignement Futur · Sept 2040',
    labelEn: 'Future Alignment · Sep 2040',
    isoDate: '2040-09-08T19:00',
    noteFr: 'Regroupement serré des 5 planètes visibles à l’œil nu dans le ciel du soir.',
    noteEn: 'Tight future grouping of all five naked-eye planets in evening twilight.',
  },
  ...HISTORICAL_EPHEMERIS_EVENTS.slice(0, 2).map((ev) => ({
    id: ev.id,
    labelFr: ev.titleFr,
    labelEn: ev.titleEn,
    isoDate: ev.isoDate.slice(0, 16),
    noteFr: ev.subtitleFr,
    noteEn: ev.subtitleEn,
  })),
];

function toInputDateTimeValue(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const HistoricalOrbitCalculatorPanel: React.FC<HistoricalOrbitCalculatorPanelProps> = ({
  isLight,
  isEn = false,
  onOpenSimulationAtDate,
}) => {
  const [dateInput, setDateInput] = useState<string>('2024-06-03T06:00');

  const dateMs = useMemo(() => {
    const parsed = Date.parse(dateInput);
    return Number.isFinite(parsed) ? parsed : Date.parse('2024-06-03T06:00:00Z');
  }, [dateInput]);

  const ephemeris: EphemerisSnapshot = useMemo(
    () => computeSolarSystemEphemeris(dateMs),
    [dateMs]
  );

  // Orbit radial mapping for clean SVG top-down schematic
  const radialScaleRings = [
    { id: 'mercury', rSvg: 34 },
    { id: 'venus', rSvg: 52 },
    { id: 'earth', rSvg: 72 },
    { id: 'mars', rSvg: 94 },
    { id: 'jupiter', rSvg: 124 },
    { id: 'saturn', rSvg: 152 },
    { id: 'uranus', rSvg: 178 },
    { id: 'neptune', rSvg: 202 },
  ];

  return (
    <div className="space-y-5">
      {/* Header + Date Controls */}
      <div
        className={`p-5 rounded-2xl border space-y-4 ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5" />
              <span>
                {isEn
                  ? 'Historical & Future Orbital Position Calculator'
                  : 'Calculateur de Position Orbitale Historique (Éphémérides J2000)'}
              </span>
            </div>
            <h3 className={`text-base sm:text-lg font-orbitron font-bold mt-0.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {isEn
                ? 'Compute Past or Future Planetary Coordinates & Launch 3D Simulation'
                : 'Calculer les coordonnées passées/futures et visualiser en 3D'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="datetime-local"
              value={dateInput}
              min="1850-01-01T00:00"
              max="2100-12-31T23:59"
              onChange={(e) => setDateInput(e.target.value)}
              aria-label={isEn ? 'Select orbital date and time' : 'Sélectionner date et heure orbitale'}
              className={`px-3 py-2 rounded-xl border text-xs font-mono cursor-pointer ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900'
                  : 'bg-slate-950 border-slate-700 text-slate-100'
              }`}
            />

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setDateInput(toInputDateTimeValue(Date.now()));
              }}
              className={`px-3 py-2 rounded-xl border text-xs font-mono cursor-pointer ${
                isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400'
              }`}
            >
              {isEn ? 'Now' : 'Aujourd’hui'}
            </button>

            {onOpenSimulationAtDate && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playWarpSound();
                  onOpenSimulationAtDate(dateMs);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs uppercase cursor-pointer shadow-md"
              >
                <Play className="w-3.5 h-3.5 fill-slate-950" />
                <span>
                  {isEn
                    ? 'Visualize in 3D Simulation'
                    : 'Visualiser dans la Simulation 3D'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Preset Historical & Future Alignments */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/40">
          {ALIGNMENT_PRESETS.map((preset) => {
            const isSelected = dateInput === preset.isoDate;
            return (
              <button
                key={preset.id}
                type="button"
                title={isEn ? preset.noteEn : preset.noteFr}
                onClick={() => {
                  soundEngine.playClickSound();
                  setDateInput(preset.isoDate);
                }}
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-mono cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-cyan-500 border-cyan-400 text-slate-950 font-bold'
                    : isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-700 hover:border-cyan-500'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-cyan-500/60'
                }`}
              >
                {isEn ? preset.labelEn : preset.labelFr}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Top-Down Polar Ecliptic Orbit Diagram + Body Coordinates Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Polar Diagram */}
        <div
          className={`lg:col-span-6 p-5 rounded-2xl border flex flex-col items-center ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
          }`}
        >
          <div className="w-full flex items-center justify-between text-xs font-mono mb-3">
            <span className="text-cyan-400 font-semibold flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              {isEn ? 'Heliocentric Ecliptic Plane (Top-Down)' : 'Plan Écliptique Héliocentrique (Vue Polaire)'}
            </span>
            <span className="text-slate-400">JD {ephemeris.julianDate.toFixed(1)}</span>
          </div>

          <svg viewBox="0 0 460 460" className="w-full max-w-[430px] aspect-square">
            <defs>
              <radialGradient id="histSunGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="60%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect
              x="0"
              y="0"
              width="460"
              height="460"
              rx="24"
              fill={isLight ? '#0f172a' : '#030712'}
            />

            {/* Cardinal ecliptic longitude axes */}
            <line x1="230" y1="16" x2="230" y2="444" stroke="#1e293b" strokeDasharray="3 3" />
            <line x1="16" y1="230" x2="444" y2="230" stroke="#1e293b" strokeDasharray="3 3" />
            <text x="438" y="224" fill="#64748b" fontSize="10" textAnchor="end" fontFamily="monospace">0°</text>
            <text x="235" y="28" fill="#64748b" fontSize="10" fontFamily="monospace">90°</text>
            <text x="22" y="224" fill="#64748b" fontSize="10" fontFamily="monospace">180°</text>
            <text x="235" y="440" fill="#64748b" fontSize="10" fontFamily="monospace">270°</text>

            {/* Orbit Rings & Planets */}
            {radialScaleRings.map((ring) => {
              const pData = PLANETS_DATA.find((p) => p.id === ring.id);
              const ephem = ephemeris.bodies[ring.id];
              if (!pData || !ephem) return null;
              const angle = -ephem.longitudeRad; // CCW prograde view
              const px = 230 + Math.cos(angle) * ring.rSvg;
              const py = 230 + Math.sin(angle) * ring.rSvg;

              return (
                <g key={ring.id}>
                  <circle
                    cx="230"
                    cy="230"
                    r={ring.rSvg}
                    fill="none"
                    stroke="rgba(148,163,184,0.22)"
                    strokeWidth="1"
                  />
                  <line
                    x1="230"
                    y1="230"
                    x2={px}
                    y2={py}
                    stroke={pData.colors.primary}
                    strokeOpacity="0.22"
                    strokeDasharray="2 3"
                  />
                  <circle
                    cx={px}
                    cy={py}
                    r={ring.id === 'jupiter' || ring.id === 'saturn' ? 6.5 : 4.8}
                    fill={pData.colors.primary}
                    stroke="#ffffff"
                    strokeWidth="1"
                  />
                  <text
                    x={px + 8}
                    y={py + 3}
                    fill="#e2e8f0"
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {isEn ? pData.name : pData.frenchName}
                  </text>
                </g>
              );
            })}

            {/* Sun Center */}
            <circle cx="230" cy="230" r="18" fill="url(#histSunGlow)" />
            <circle cx="230" cy="230" r="8" fill="#fef08a" />
          </svg>

          {/* Alignment Summary Banner */}
          <div className="w-full mt-3 grid grid-cols-2 gap-2.5 text-xs font-mono tabular-nums">
            <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
              <div className="text-[10px] text-slate-400">
                {isEn ? 'Planetary Arc Spread' : 'Secteur d’Alignement (8 planètes)'}
              </div>
              <div className={`text-base font-bold mt-0.5 ${ephemeris.isMajorAlignment ? 'text-emerald-400' : 'text-cyan-400'}`}>
                {ephemeris.planetaryArcSpreadDeg.toFixed(1)}°
              </div>
              <div className="text-[10px] text-slate-400">
                {ephemeris.isMajorAlignment
                  ? isEn
                    ? 'Major Planetary Alignment'
                    : 'Alignement / Regroupement notable'
                  : isEn
                    ? 'Distributed around Sun'
                    : 'Répartition orbitale ouverte'}
              </div>
            </div>

            <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
              <div className="text-[10px] text-slate-400">
                {isEn ? 'Jupiter–Saturn Angle' : 'Écart Jupiter – Saturne'}
              </div>
              <div className="text-base font-bold text-amber-400 mt-0.5">
                {ephemeris.jupiterSaturnSeparationDeg.toFixed(1)}°
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                {isEn ? ephemeris.syzygyLabelEn : ephemeris.syzygyLabelFr}
              </div>
            </div>
          </div>
        </div>

        {/* Right Coordinate Telemetry Table */}
        <div
          className={`lg:col-span-6 p-5 rounded-2xl border space-y-3 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-800/40">
            <div className="flex items-center gap-2 text-xs font-orbitron font-bold text-cyan-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isEn
                  ? 'Exact Heliocentric Coordinates'
                  : 'Éphémérides Héliocentriques Exactes'}
              </span>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {new Date(dateMs).toLocaleDateString(isEn ? 'en-US' : 'fr-FR', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead>
                <tr className="text-left text-[10px] uppercase text-slate-400 border-b border-slate-800/50">
                  <th className="py-2 pr-2">{isEn ? 'Body' : 'Astre'}</th>
                  <th className="py-2 px-2">{isEn ? 'Helio. Long.' : 'Long. Éclipt.'}</th>
                  <th className="py-2 px-2">{isEn ? 'Lat.' : 'Lat.'}</th>
                  <th className="py-2 pl-2 text-right">{isEn ? 'Distance (AU)' : 'Distance (UA)'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/35">
                {[...PLANETS_DATA.map((p) => ({
                  id: p.id,
                  name: isEn ? p.name : p.frenchName,
                  color: p.colors.primary,
                })), { id: 'pluto', name: isEn ? 'Pluto' : 'Pluton', color: '#cbd5e1' }].map((item) => {
                  const pos = ephemeris.bodies[item.id];
                  if (!pos) return null;
                  return (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-2 font-semibold flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span>{item.name}</span>
                      </td>
                      <td className="py-2.5 px-2 text-cyan-400">
                        {pos.longitudeDeg.toFixed(2)}°
                      </td>
                      <td className="py-2.5 px-2 text-slate-400">
                        {pos.latitudeDeg >= 0 ? '+' : ''}
                        {pos.latitudeDeg.toFixed(2)}°
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        {pos.radiusAu.toFixed(3)} UA
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
