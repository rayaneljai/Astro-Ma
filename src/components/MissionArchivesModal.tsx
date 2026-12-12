import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Search,
  Play,
  Pause,
  Volume2,
  Square,
  Copy,
  Check,
  History,
  Orbit,
  Award,
  Wrench,
  X,
} from 'lucide-react';
import {
  MISSION_ARCHIVES_DATA,
  MISSION_ERA_LABELS,
  MissionArchiveRecord,
  MissionEra,
  SpacecraftCategory,
} from '../data/missionArchivesData';
import { useSettings } from '../context/SettingsContext';
import { useSpeechSynthesis } from '../utils/useSpeechSynthesis';
import { soundEngine } from '../utils/audio';

interface MissionArchivesModalProps {
  onBack: () => void;
  onOpenSimulation?: () => void;
}

const SpacecraftBlueprintSvg: React.FC<{
  type: SpacecraftCategory;
  accentColor: string;
}> = ({ type, accentColor }) => {
  if (type === 'capsule') {
    return (
      <svg viewBox="0 0 180 100" className="w-full h-24" fill="none">
        <line x1="16" y1="50" x2="164" y2="50" stroke="#334155" strokeDasharray="3 3" />
        <path
          d="M52 34 L106 34 L128 50 L106 66 L52 66 Z"
          stroke="#e2e8f0"
          strokeWidth="1.8"
          fill="rgba(15,23,42,0.85)"
        />
        <rect x="26" y="38" width="26" height="24" rx="2" stroke={accentColor} strokeWidth="1.6" fill="rgba(15,23,42,0.9)" />
        <circle cx="88" cy="50" r="6" stroke={accentColor} strokeWidth="1.5" />
        <path d="M128 46 L142 50 L128 54" stroke={accentColor} strokeWidth="1.6" />
        <path d="M26 42 L14 36 L14 64 L26 58" stroke={accentColor} strokeOpacity="0.65" strokeWidth="1.4" />
      </svg>
    );
  }
  if (type === 'rover') {
    return (
      <svg viewBox="0 0 180 100" className="w-full h-24" fill="none">
        <line x1="16" y1="80" x2="164" y2="80" stroke="#475569" strokeDasharray="4 3" />
        <rect x="46" y="38" width="80" height="22" rx="4" stroke="#e2e8f0" strokeWidth="1.8" fill="rgba(15,23,42,0.85)" />
        <line x1="68" y1="38" x2="68" y2="18" stroke="#cbd5e1" strokeWidth="2" />
        <rect x="59" y="12" width="18" height="9" rx="2" stroke={accentColor} strokeWidth="1.5" fill="rgba(15,23,42,0.95)" />
        <circle cx="68" cy="16.5" r="2" fill={accentColor} />
        <path d="M126 48 L148 40 L156 54" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="56" cy="72" r="8" stroke={accentColor} strokeWidth="1.8" fill="#0f172a" />
        <circle cx="88" cy="72" r="8" stroke={accentColor} strokeWidth="1.8" fill="#0f172a" />
        <circle cx="118" cy="72" r="8" stroke={accentColor} strokeWidth="1.8" fill="#0f172a" />
      </svg>
    );
  }
  if (type === 'telescope') {
    return (
      <svg viewBox="0 0 180 100" className="w-full h-24" fill="none">
        <polygon points="35,70 145,70 156,78 24,78" stroke={accentColor} strokeWidth="1.5" fill="rgba(15,23,42,0.75)" />
        <rect x="64" y="24" width="52" height="38" rx="4" stroke="#e2e8f0" strokeWidth="1.8" fill="rgba(30,41,59,0.9)" />
        <polygon points="90,30 102,37 102,49 90,56 78,49 78,37" stroke={accentColor} strokeWidth="1.7" />
        <line x1="20" y1="43" x2="64" y2="43" stroke="#64748b" />
        <line x1="116" y1="43" x2="160" y2="43" stroke="#64748b" />
      </svg>
    );
  }
  if (type === 'probe') {
    return (
      <svg viewBox="0 0 180 100" className="w-full h-24" fill="none">
        <ellipse cx="90" cy="30" rx="28" ry="10" stroke={accentColor} strokeWidth="1.8" fill="rgba(15,23,42,0.85)" />
        <line x1="90" y1="20" x2="90" y2="10" stroke="#e2e8f0" strokeWidth="1.6" />
        <rect x="74" y="40" width="32" height="24" rx="3" stroke="#e2e8f0" strokeWidth="1.6" fill="rgba(30,41,59,0.9)" />
        <line x1="74" y1="54" x2="26" y2="66" stroke={accentColor} strokeWidth="1.5" />
        <line x1="106" y1="54" x2="152" y2="42" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="136" y="34" width="18" height="10" rx="2" stroke={accentColor} strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 100" className="w-full h-24" fill="none">
      <circle cx="90" cy="48" r="18" stroke="#e2e8f0" strokeWidth="1.8" fill="rgba(15,23,42,0.85)" />
      <circle cx="90" cy="48" r="6" stroke={accentColor} strokeWidth="1.6" />
      <line x1="72" y1="48" x2="36" y2="28" stroke={accentColor} strokeWidth="1.6" />
      <line x1="72" y1="48" x2="36" y2="68" stroke={accentColor} strokeWidth="1.6" />
      <line x1="108" y1="48" x2="144" y2="28" stroke={accentColor} strokeWidth="1.6" />
      <line x1="108" y1="48" x2="144" y2="68" stroke={accentColor} strokeWidth="1.6" />
    </svg>
  );
};

export const MissionArchivesModal: React.FC<MissionArchivesModalProps> = ({
  onBack,
  onOpenSimulation,
}) => {
  const { effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';
  const speech = useSpeechSynthesis();

  const [eraFilter, setEraFilter] = useState<'all' | MissionEra>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('apollo-11');
  const [isAutoTour, setIsAutoTour] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const timelineRef = useRef<HTMLDivElement | null>(null);

  const filteredMissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MISSION_ARCHIVES_DATA.filter((m) => {
      if (eraFilter !== 'all' && m.era !== eraFilter) return false;
      if (q) {
        const hay = `${m.name} ${m.agency} ${m.destination} ${m.launcher} ${m.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [eraFilter, searchQuery]);

  const selectedIndex = useMemo(() => {
    const idx = filteredMissions.findIndex((m) => m.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [filteredMissions, selectedId]);

  const activeMission: MissionArchiveRecord | null =
    filteredMissions[selectedIndex] || filteredMissions[0] || null;

  // Chronological auto-tour timer
  useEffect(() => {
    if (!isAutoTour || filteredMissions.length <= 1) return;
    const timer = setInterval(() => {
      setSelectedId((prev) => {
        const currIdx = filteredMissions.findIndex((m) => m.id === prev);
        const nextIdx = (currIdx + 1) % filteredMissions.length;
        return filteredMissions[nextIdx].id;
      });
    }, 5500);
    return () => clearInterval(timer);
  }, [isAutoTour, filteredMissions]);

  useEffect(() => {
    return () => {
      speech.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll selected mission node into horizontal view on timeline
  useEffect(() => {
    const container = timelineRef.current;
    if (!container || !activeMission) return;
    const node = container.querySelector(`[data-mission-node="${activeMission.id}"]`) as HTMLElement | null;
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [activeMission?.id]);

  const handleStep = (delta: -1 | 1) => {
    if (filteredMissions.length === 0) return;
    soundEngine.playClickSound();
    setIsAutoTour(false);
    const nextIdx =
      (selectedIndex + delta + filteredMissions.length) % filteredMissions.length;
    setSelectedId(filteredMissions[nextIdx].id);
  };

  const handleCopyArchive = async (mission: MissionArchiveRecord) => {
    soundEngine.playClickSound();
    const text = `${mission.name} (${mission.year}) — ${mission.agency}\n${mission.summary}\nSuccès clés :\n- ${mission.keySuccesses.join('\n- ')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(mission.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleSpeakMission = (mission: MissionArchiveRecord) => {
    soundEngine.playClickSound();
    const text = `${mission.name}, lancée en ${mission.year} par ${mission.agency}. ${mission.summary} Principaux succès : ${mission.keySuccesses.join(' ')}`;
    speech.speak({ id: `archive-${mission.id}`, text, lang: 'fr' });
  };

  const isSpeakingCurrent =
    speech.isPlaying && activeMission && speech.currentId === `archive-${activeMission.id}`;

  return (
    <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col z-20 hide-in-astrophoto">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              speech.stop();
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400 hover:text-cyan-300'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour au Menu</span>
          </button>

          <div>
            <h1
              className={`text-xl sm:text-2xl font-bold font-orbitron tracking-tight ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              Archives des Missions
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="inline-flex items-center gap-1">
                <History className="w-3.5 h-3.5 text-amber-500" />
                Frise chronologique 1957–2026
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {filteredMissions.length} missions historiques
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setIsAutoTour((v) => !v);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isAutoTour
                ? 'bg-amber-500 border-amber-500 text-slate-950'
                : isLight
                  ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
            }`}
          >
            {isAutoTour ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAutoTour ? 'Pause Visite' : 'Visite Chronologique'}</span>
          </button>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher mission, lanceur..."
              className={`pl-9 pr-8 py-2 rounded-lg border text-xs w-56 outline-none ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-900 focus:border-cyan-500'
                  : 'bg-slate-900 border-slate-700 text-slate-100 focus:border-cyan-400'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
                aria-label="Effacer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Era Filter Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {MISSION_ERA_LABELS.map((era) => (
            <button
              key={era.id}
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setEraFilter(era.id);
              }}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                eraFilter === era.id
                  ? 'bg-amber-500 border-amber-500 text-slate-950 font-semibold'
                  : isLight
                    ? 'bg-white border-slate-300 text-slate-700 hover:border-slate-400'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              {era.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={filteredMissions.length <= 1}
            className={`p-2 rounded-lg border cursor-pointer disabled:opacity-40 ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400'
            }`}
            aria-label="Mission précédente"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            {filteredMissions.length > 0 ? `${selectedIndex + 1} / ${filteredMissions.length}` : '0 / 0'}
          </span>
          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={filteredMissions.length <= 1}
            className={`p-2 rounded-lg border cursor-pointer disabled:opacity-40 ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400'
            }`}
            aria-label="Mission suivante"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Chronological Timeline */}
      <div
        className={`mt-4 p-4 rounded-xl border relative ${
          isLight ? 'bg-white border-slate-200' : 'bg-slate-900/85 border-slate-800'
        }`}
      >
        <div
          ref={timelineRef}
          className="relative flex items-stretch gap-3 overflow-x-auto pb-2 pt-1 scroll-smooth"
        >
          {filteredMissions.map((mission) => {
            const isSelected = activeMission?.id === mission.id;
            return (
              <button
                key={mission.id}
                type="button"
                data-mission-node={mission.id}
                onClick={() => {
                  soundEngine.playClickSound();
                  setIsAutoTour(false);
                  setSelectedId(mission.id);
                }}
                className={`min-w-[170px] max-w-[190px] shrink-0 text-left p-3 rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? isLight
                      ? 'bg-amber-50 border-amber-500 shadow-sm'
                      : 'bg-slate-800 border-amber-400 shadow-sm'
                    : isLight
                      ? 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      : 'bg-slate-950/75 border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className="text-sm font-mono font-bold tabular-nums"
                    style={{ color: isSelected ? mission.accentColor : undefined }}
                  >
                    {mission.year}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 truncate">
                    {mission.agency.split(' ')[0]}
                  </span>
                </div>

                <div
                  className={`text-xs font-semibold leading-snug line-clamp-2 ${
                    isLight ? 'text-slate-900' : 'text-slate-100'
                  }`}
                >
                  {mission.name}
                </div>

                <div
                  className="mt-2.5 h-1 rounded-full transition-opacity"
                  style={{
                    backgroundColor: mission.accentColor,
                    opacity: isSelected ? 1 : 0.25,
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Mission Technical Archive & Achievements */}
      {activeMission ? (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Historical Narrative & Key Successes */}
          <article
            className={`lg:col-span-7 p-6 sm:p-8 rounded-xl border space-y-6 ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-900/85 border-slate-800'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-bold tabular-nums" style={{ color: activeMission.accentColor }}>
                    {activeMission.dateRange}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeMission.agency}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeMission.status}</span>
                </div>
                <h2
                  className={`text-2xl sm:text-3xl font-bold font-orbitron tracking-tight ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {activeMission.name}
                </h2>
              </div>

              <div className="w-40 shrink-0 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950/80 p-2">
                <SpacecraftBlueprintSvg
                  type={activeMission.spacecraftType}
                  accentColor={activeMission.accentColor}
                />
              </div>
            </div>

            {/* Functional Controls */}
            <div className="flex flex-wrap items-center gap-2">
              {speech.isSupported && (
                <>
                  <button
                    type="button"
                    onClick={() => handleSpeakMission(activeMission)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap ${
                      isSpeakingCurrent
                        ? 'bg-cyan-500 border-cyan-500 text-slate-950 font-semibold'
                        : isLight
                          ? 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                          : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-cyan-400'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isSpeakingCurrent ? 'Lecture en cours' : 'Écouter le récit'}</span>
                  </button>
                  {speech.isPlaying && (
                    <button
                      type="button"
                      onClick={speech.stop}
                      className="p-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                      aria-label="Arrêter la lecture"
                    >
                      <Square className="w-3.5 h-3.5" />
                    </button>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={() => handleCopyArchive(activeMission)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                    : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500'
                }`}
              >
                {copiedId === activeMission.id ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedId === activeMission.id ? 'Copié' : 'Copier l’archive'}</span>
              </button>

              {activeMission.solarSystemMissionId && onOpenSimulation && (
                <button
                  type="button"
                  onClick={() => {
                    speech.stop();
                    soundEngine.playWarpSound();
                    onOpenSimulation();
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Orbit className="w-3.5 h-3.5" />
                  <span>Voir la trajectoire 3D</span>
                </button>
              )}
            </div>

            {/* Summary */}
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Contexte historique
              </h3>
              <p
                className={`text-sm sm:text-[15px] leading-7 ${
                  isLight ? 'text-slate-700' : 'text-slate-200'
                }`}
              >
                {activeMission.summary}
              </p>
            </section>

            {/* Key Successes */}
            <section className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
                <Award className="w-4 h-4" />
                <span>Succès clés & découvertes</span>
              </div>
              <ul className="space-y-2.5">
                {activeMission.keySuccesses.map((item, idx) => (
                  <li
                    key={idx}
                    className={`flex items-start gap-3 text-sm leading-relaxed ${
                      isLight ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    <span
                      className="font-mono text-xs font-bold tabular-nums mt-0.5 shrink-0"
                      style={{ color: activeMission.accentColor }}
                    >
                      0{idx + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {activeMission.historicalQuote && (
              <blockquote className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <p
                  className={`text-sm italic leading-relaxed ${
                    isLight ? 'text-slate-700' : 'text-slate-300'
                  }`}
                >
                  « {activeMission.historicalQuote.text} »
                </p>
                <footer className="text-xs text-slate-500 mt-1">
                  — {activeMission.historicalQuote.author}
                </footer>
              </blockquote>
            )}
          </article>

          {/* Right 5 cols: Tabular Technical Specs */}
          <aside
            className={`lg:col-span-5 p-6 rounded-xl border space-y-5 ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-900/85 border-slate-800'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-500 pb-3 border-b border-slate-200 dark:border-slate-800">
              <Wrench className="w-4 h-4" />
              <span>Fiche Technique Détaillée</span>
            </div>

            <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {[
                { label: 'Destination', value: activeMission.destination },
                { label: 'Lanceur', value: activeMission.launcher },
                { label: 'Site de lancement', value: activeMission.launchSite },
                { label: 'Masse au lancement', value: activeMission.mass },
                { label: 'Distance / Orbite', value: activeMission.distanceOrOrbit },
                { label: 'Durée de mission', value: activeMission.duration },
              ].map((row) => (
                <div key={row.label} className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-slate-400 shrink-0">{row.label}</dt>
                  <dd
                    className={`font-mono tabular-nums text-right font-medium ${
                      isLight ? 'text-slate-900' : 'text-slate-100'
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Paramètres d’ingénierie
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeMission.technicalSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className={`p-3 rounded-lg border ${
                      isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/75 border-slate-800'
                    }`}
                  >
                    <div className="text-[11px] text-slate-400 mb-0.5">{spec.label}</div>
                    <div
                      className={`text-xs font-mono tabular-nums font-semibold ${
                        isLight ? 'text-slate-900' : 'text-slate-100'
                      }`}
                    >
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <div
          className={`mt-6 p-10 rounded-xl border text-center text-sm text-slate-400 ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-900/75 border-slate-800'
          }`}
        >
          Aucune mission trouvée pour ce filtre.
        </div>
      )}
    </div>
  );
};
