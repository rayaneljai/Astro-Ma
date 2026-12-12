import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Crosshair,
  Eye,
  EyeOff,
  Flame,
  Radar,
  Sparkles,
  X,
} from 'lucide-react';
import {
  SMALL_BODIES_CATALOG,
  SmallBodyKind,
  SmallBodyTrajectoryProfile,
  computeClosestFlybyEncounter,
  computeSmallBodyStateAtDate,
  formatFlybyDistanceLabel,
  FlybyEncounterSummary,
} from '../data/cometFlybyData';
import { soundEngine } from '../utils/audio';

interface CometFlybyTrackerPanelProps {
  isOpen: boolean;
  onClose: () => void;
  language: 'fr' | 'en';
  simDateMs: number;
  selectedBodyId: string | null;
  showComets: boolean;
  onToggleShowComets: (next: boolean) => void;
  showFlybyVectors: boolean;
  onToggleFlybyVectors: (next: boolean) => void;
  onFocusSmallBody: (bodyId: string) => void;
  onSimulateFlyby: (body: SmallBodyTrajectoryProfile, flybyDateMs: number) => void;
}

type FilterTab = 'all' | SmallBodyKind;
type SortMode = 'earthDist' | 'minFlyby' | 'speed';

export const CometFlybyTrackerPanel: React.FC<CometFlybyTrackerPanelProps> = ({
  isOpen,
  onClose,
  language,
  simDateMs,
  selectedBodyId,
  showComets,
  onToggleShowComets,
  showFlybyVectors,
  onToggleFlybyVectors,
  onFocusSmallBody,
  onSimulateFlyby,
}) => {
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [sortMode, setSortMode] = useState<SortMode>('earthDist');

  const isEn = language === 'en';

  // Precompute static closest-flyby encounters once per catalog
  const encounterMap = useMemo(() => {
    const map = new Map<string, FlybyEncounterSummary>();
    for (const body of SMALL_BODIES_CATALOG) {
      map.set(body.id, computeClosestFlybyEncounter(body));
    }
    return map;
  }, []);

  // Recompute live instantaneous Keplerian states for the current simulation epoch
  const liveRows = useMemo(() => {
    // Round timestamp to 6-hour buckets during rapid playback so React UI stays ultra-smooth while 3D animates at 60 FPS
    const quantizedMs = Math.round(simDateMs / 21600000) * 21600000;
    const rows = SMALL_BODIES_CATALOG.filter((b) =>
      filterTab === 'all' ? true : b.kind === filterTab
    ).map((body) => {
      const state = computeSmallBodyStateAtDate(body, quantizedMs);
      const encounter = encounterMap.get(body.id)!;
      return { body, state, encounter };
    });

    rows.sort((a, b) => {
      if (sortMode === 'earthDist') return a.state.earthDistAu - b.state.earthDistAu;
      if (sortMode === 'minFlyby') return a.encounter.minDistAu - b.encounter.minDistAu;
      return b.state.velocityKmS - a.state.velocityKmS;
    });

    return rows;
  }, [simDateMs, filterTab, sortMode, encounterMap]);

  if (!isOpen) return null;

  const epochLabel = new Date(simDateMs).toLocaleDateString(isEn ? 'en-US' : 'fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

  const cometCount = SMALL_BODIES_CATALOG.filter((b) => b.kind === 'comet').length;
  const asteroidCount = SMALL_BODIES_CATALOG.filter((b) => b.kind === 'asteroid').length;

  return (
    <aside
      aria-label={isEn ? '3D Comet & Near-Earth Flyby Tracker' : 'Traqueur 3D Comètes et Géocroiseurs'}
      className="fixed top-20 left-5 sm:left-6 z-40 w-[min(25.5rem,calc(100vw-2.5rem))] max-h-[calc(100vh-14.5rem)] flex flex-col rounded-2xl bg-slate-950/88 backdrop-blur-2xl border border-cyan-500/35 shadow-[0_24px_64px_rgba(0,0,0,0.75)] text-slate-100 overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 pt-3.5 pb-3 border-b border-slate-800/90 flex items-start justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Radar className="w-4 h-4 text-sky-400 shrink-0" />
            <h3 className="text-sm font-black font-orbitron tracking-wide text-white truncate">
              {isEn ? 'Comet & NEA Flyby Tracker' : 'Comètes & Géocroiseurs 3D'}
            </h3>
          </div>
          <div className="mt-1 flex items-center gap-2 text-[10.5px] font-mono tabular-nums text-slate-400">
            <span>{isEn ? 'Epoch' : 'Époque'} {epochLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{SMALL_BODIES_CATALOG.length} {isEn ? 'tracked orbits' : 'orbites suivies'}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClickSound();
            onClose();
          }}
          aria-label={isEn ? 'Close flyby tracker' : 'Fermer le traqueur'}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Controls Strip: Filter + Visibility Toggles */}
      <div className="px-4 py-2.5 border-b border-slate-800/80 space-y-2 shrink-0 bg-slate-900/45">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {(
              [
                ['all', isEn ? `All (${SMALL_BODIES_CATALOG.length})` : `Tous (${SMALL_BODIES_CATALOG.length})`],
                ['comet', isEn ? `Comets (${cometCount})` : `Comètes (${cometCount})`],
                ['asteroid', isEn ? `NEAs (${asteroidCount})` : `NEA (${asteroidCount})`],
              ] as Array<[FilterTab, string]>
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setFilterTab(tabKey);
                }}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-orbitron font-semibold transition-colors cursor-pointer ${
                  filterTab === tabKey
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-900/90 text-slate-300 hover:text-white border border-slate-700/70'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            aria-label={isEn ? 'Sort tracked objects' : 'Trier les objets'}
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="bg-slate-900/90 border border-slate-700/80 rounded-lg px-2 py-1 text-[10px] font-mono text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="earthDist">{isEn ? 'Sort: Earth Dist' : 'Tri : Dist. Terre'}</option>
            <option value="minFlyby">{isEn ? 'Sort: Min Flyby' : 'Tri : Survol min'}</option>
            <option value="speed">{isEn ? 'Sort: Velocity' : 'Tri : Vitesse'}</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-2 text-[10.5px]">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onToggleShowComets(!showComets);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-colors cursor-pointer font-orbitron ${
              showComets
                ? 'bg-sky-950/75 border-sky-400/60 text-sky-200'
                : 'bg-slate-900/80 border-slate-700 text-slate-400'
            }`}
          >
            {showComets ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{isEn ? '3D Trajectories' : 'Trajectoires 3D'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onToggleFlybyVectors(!showFlybyVectors);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-colors cursor-pointer font-orbitron ${
              showFlybyVectors
                ? 'bg-rose-950/70 border-rose-400/60 text-rose-200'
                : 'bg-slate-900/80 border-slate-700 text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isEn ? 'Earth Approach Line' : 'Vecteur Terre'}</span>
          </button>
        </div>
      </div>

      {/* Scrollable Object Catalog & Flyby Telemetry */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/80 px-3 py-1">
        {liveRows.map(({ body, state, encounter }) => {
          const isSelected = selectedBodyId === body.id;
          const isClosePass = state.earthDistLd < 5;
          const encDateStr = new Date(encounter.closestDateMs).toLocaleDateString(
            isEn ? 'en-US' : 'fr-FR',
            { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }
          );

          return (
            <div
              key={body.id}
              className={`py-3 px-1.5 transition-colors rounded-xl ${
                isSelected ? 'bg-sky-500/10' : 'hover:bg-white/[0.03]'
              }`}
            >
              {/* Title Line */}
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    onFocusSmallBody(body.id);
                  }}
                  className="text-left group flex-1 min-w-0 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: body.color }}
                    />
                    <span className="font-orbitron font-bold text-xs text-white group-hover:text-sky-300 transition-colors truncate">
                      {body.name}
                    </span>
                    {body.phaHazard && (
                      <AlertTriangle
                        className="w-3.5 h-3.5 text-rose-400 shrink-0"
                        aria-label={isEn ? 'Potentially Hazardous Asteroid' : 'Astéroïde potentiellement dangereux'}
                      />
                    )}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-400 truncate">
                    {isEn ? body.classificationEn : body.classificationFr}
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono">Ø {body.diameterKm} km</span>
                  </div>
                </button>

                <span
                  className={`font-mono tabular-nums text-[10.5px] font-bold shrink-0 ${
                    isClosePass ? 'text-rose-300' : 'text-sky-300'
                  }`}
                >
                  {state.earthDistLd < 20
                    ? `${state.earthDistLd.toFixed(2)} ${isEn ? 'LD' : 'DL'}`
                    : `${state.earthDistAu.toFixed(2)} ${isEn ? 'AU' : 'UA'}`}
                </span>
              </div>

              {/* Live Metrics Line */}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10.5px] font-mono tabular-nums text-slate-300">
                <span>
                  <span className="text-slate-500">{isEn ? 'Sun' : 'Soleil'}</span>{' '}
                  {state.sunDistAu.toFixed(2)} {isEn ? 'AU' : 'UA'}
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span>
                  <span className="text-slate-500">v</span> {state.velocityKmS.toFixed(1)} km/s
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span>
                  <span className="text-slate-500">e</span> {body.e.toFixed(3)}
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span>
                  <span className="text-slate-500">i</span> {body.iDeg.toFixed(1)}°
                </span>
              </div>

              {/* Closest Flyby Encounter Summary */}
              <div className="mt-1.5 flex items-center justify-between gap-2 text-[10.5px] text-slate-300">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Flame className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="truncate font-mono tabular-nums">
                    {encDateStr} ·{' '}
                    <span className={encounter.minDistLd < 5 ? 'text-rose-300 font-semibold' : 'text-amber-200'}>
                      {formatFlybyDistanceLabel(encounter.minDistAu, encounter.minDistLd, language)}
                    </span>
                  </span>
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    onFocusSmallBody(body.id);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-sky-400/60 text-[10.5px] font-orbitron font-semibold text-slate-200 cursor-pointer transition-colors"
                >
                  <Crosshair className="w-3 h-3 text-sky-400" />
                  <span>{isEn ? 'Track in 3D' : 'Cibler en 3D'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playWarpSound();
                    onSimulateFlyby(body, encounter.closestDateMs);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-[10.5px] font-orbitron font-semibold text-amber-200 cursor-pointer transition-colors"
                  title={isEn ? body.notableFlybyLabelEn : body.notableFlybyLabelFr}
                >
                  <CalendarClock className="w-3 h-3 text-amber-400" />
                  <span>{isEn ? 'Jump to Flyby' : 'Simuler Survol'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};
