import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Compass,
  Clock,
  Rocket,
  Sparkles,
  Flag,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import {
  CareerProgressState,
  DailyChallenge,
  EXPLORABLE_WORLDS_CATALOG,
  MissionActionView,
  PlannedMissionGoal,
  PlannedMissionPriority,
  PlannedMissionSlot,
  addPlannedMission,
  claimDailyChallengeReward,
  deletePlannedMission,
  getChallengesForDateKey,
  getTodayUtcKey,
  getWeekDays,
  loadPlannedMissions,
  togglePlannedMissionComplete,
} from '../data/careerChallengesData';

interface MissionWeeklyCalendarTabProps {
  isEn: boolean;
  isLight: boolean;
  progress: CareerProgressState;
  onProgressChange: (next: CareerProgressState) => void;
  onNavigateView: (view: MissionActionView) => void;
  onExplorePlanet: (planetId: string) => void;
}

const VIEW_LABELS: Array<{ id: MissionActionView; labelFr: string; labelEn: string }> = [
  { id: 'exploration', labelFr: 'Exploration Surface 360°', labelEn: '360° Surface Walk' },
  { id: 'simulation', labelFr: 'Schéma Système Solaire 3D', labelEn: '3D Solar System' },
  { id: 'rocket-tour', labelFr: 'Visite en Fusée 3D', labelEn: '3D Rocket Tour' },
  { id: 'structure', labelFr: 'Structure Interne 3D', labelEn: '3D Internal Structure' },
  { id: 'information', labelFr: 'Fiches Scientifiques', labelEn: 'Planetary Dossiers' },
  { id: 'quiz', labelFr: 'Quiz Astronomie', labelEn: 'Astronomy Quiz' },
  { id: 'sky-guide', labelFr: 'Guide du Ciel Nocturne', labelEn: 'Night Sky Guide' },
];

export const MissionWeeklyCalendarTab: React.FC<MissionWeeklyCalendarTabProps> = ({
  isEn,
  isLight,
  progress,
  onProgressChange,
  onNavigateView,
  onExplorePlanet,
}) => {
  const todayKey = getTodayUtcKey();
  const [weekOffset, setWeekOffset] = useState<number>(0);
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [plannedMissions, setPlannedMissions] = useState<PlannedMissionGoal[]>(() =>
    loadPlannedMissions()
  );

  // Planner creation form state
  const [newTitle, setNewTitle] = useState<string>('');
  const [newPlanetId, setNewPlanetId] = useState<string>('mars');
  const [newView, setNewView] = useState<MissionActionView>('exploration');
  const [newSlot, setNewSlot] = useState<PlannedMissionSlot>('evening');
  const [newPriority, setNewPriority] = useState<PlannedMissionPriority>('normal');
  const [plannerToast, setPlannerToast] = useState<string | null>(null);

  useEffect(() => {
    const syncPlanner = () => setPlannedMissions(loadPlannedMissions());
    window.addEventListener('astroma:planner-updated', syncPlanner);
    return () => window.removeEventListener('astroma:planner-updated', syncPlanner);
  }, []);

  const weekDays = useMemo(() => getWeekDays(weekOffset), [weekOffset]);

  // Keep selected date inside displayed week when switching weeks
  useEffect(() => {
    const existsInWeek = weekDays.some((d) => d.dateKey === selectedDateKey);
    if (!existsInWeek && weekDays.length > 0) {
      const todayMatch = weekDays.find((d) => d.isToday);
      setSelectedDateKey(todayMatch ? todayMatch.dateKey : weekDays[0].dateKey);
    }
  }, [weekOffset, weekDays, selectedDateKey]);

  const selectedDay = useMemo(
    () => weekDays.find((d) => d.dateKey === selectedDateKey) || weekDays[0],
    [weekDays, selectedDateKey]
  );

  const dayChallenges: DailyChallenge[] = useMemo(
    () => getChallengesForDateKey(selectedDay.dateKey),
    [selectedDay.dateKey]
  );

  const selectedDayPlans = useMemo(
    () => plannedMissions.filter((p) => p.dateKey === selectedDay.dateKey),
    [plannedMissions, selectedDay.dateKey]
  );

  const weekTotalPlanned = useMemo(() => {
    const weekSet = new Set(weekDays.map((d) => d.dateKey));
    const list = plannedMissions.filter((p) => weekSet.has(p.dateKey));
    return {
      total: list.length,
      done: list.filter((p) => p.completed).length,
    };
  }, [plannedMissions, weekDays]);

  const showToast = (msg: string) => {
    setPlannerToast(msg);
    setTimeout(() => {
      setPlannerToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playClickSound();
    const world = EXPLORABLE_WORLDS_CATALOG.find((w) => w.id === newPlanetId);
    const defaultLabel = isEn
      ? `Explore ${world?.nameEn || newPlanetId}`
      : `Explorer ${world?.nameFr || newPlanetId}`;
    const updated = addPlannedMission({
      dateKey: selectedDay.dateKey,
      title: newTitle.trim() || defaultLabel,
      targetPlanetId: newPlanetId,
      targetView: newView,
      slot: newSlot,
      priority: newPriority,
    });
    setPlannedMissions(updated);
    setNewTitle('');
    showToast(
      isEn
        ? `Mission scheduled for ${selectedDay.dateKey}`
        : `Objectif planifié pour le ${selectedDay.dateKey}`
    );
  };

  const handleScheduleChallenge = (ch: DailyChallenge) => {
    soundEngine.playClickSound();
    const updated = addPlannedMission({
      dateKey: selectedDay.dateKey,
      title: isEn ? ch.titleEn : ch.titleFr,
      targetPlanetId: ch.targetPlanets[0] || 'mars',
      targetView: 'exploration',
      slot: 'afternoon',
      priority: 'high',
    });
    setPlannedMissions(updated);
    showToast(
      isEn
        ? `"${ch.titleEn}" added to ${selectedDay.dateKey}`
        : `« ${ch.titleFr} » ajouté au ${selectedDay.dateKey}`
    );
  };

  const handleToggleComplete = (id: string) => {
    soundEngine.playClickSound();
    const res = togglePlannedMissionComplete(id);
    setPlannedMissions(res.items);
    if (res.xpAwarded > 0) {
      soundEngine.playVoiceSuccess();
      showToast(
        isEn ? `Objective completed! +${res.xpAwarded} XP` : `Objectif validé ! +${res.xpAwarded} XP`
      );
    }
  };

  const handleDeleteGoal = (id: string) => {
    soundEngine.playClickSound();
    setPlannedMissions(deletePlannedMission(id));
  };

  const handleLaunchPlanned = (plan: PlannedMissionGoal) => {
    soundEngine.playWarpSound();
    if (plan.targetView === 'exploration') {
      onExplorePlanet(plan.targetPlanetId);
    } else {
      onNavigateView(plan.targetView);
    }
  };

  const handleClaimChallenge = (ch: DailyChallenge) => {
    const res = claimDailyChallengeReward(ch);
    if (res.claimed) {
      soundEngine.playVoiceSuccess();
      onProgressChange(res.state);
      showToast(`+${ch.xpReward} XP`);
    }
  };

  const slotLabel = (slot: PlannedMissionSlot) => {
    if (isEn) {
      return slot === 'morning' ? 'Morning' : slot === 'afternoon' ? 'Afternoon' : 'Evening';
    }
    return slot === 'morning' ? 'Matin' : slot === 'afternoon' ? 'Après-midi' : 'Soirée';
  };

  const weekRangeLabel = `${weekDays[0].date.toLocaleDateString(isEn ? 'en-US' : 'fr-FR', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })} — ${weekDays[6].date.toLocaleDateString(isEn ? 'en-US' : 'fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })}`;

  return (
    <div className="space-y-4">
      {/* Week Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setWeekOffset((w) => w - 1);
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-orbitron font-semibold cursor-pointer transition-colors ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'
                : 'bg-slate-900/90 border-slate-700 text-slate-200 hover:border-amber-400'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>{isEn ? 'Prev Week' : 'Sem. préc.'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setWeekOffset(0);
              setSelectedDateKey(todayKey);
            }}
            className={`px-3 py-1.5 rounded-xl border text-xs font-orbitron font-bold cursor-pointer transition-colors ${
              weekOffset === 0
                ? 'bg-amber-500 text-slate-950 border-amber-300'
                : isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:border-amber-400'
                : 'bg-slate-900/90 border-slate-700 text-amber-300 hover:border-amber-400'
            }`}
          >
            {isEn ? 'This Week' : 'Cette semaine'}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setWeekOffset((w) => w + 1);
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-orbitron font-semibold cursor-pointer transition-colors ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'
                : 'bg-slate-900/90 border-slate-700 text-slate-200 hover:border-amber-400'
            }`}
          >
            <span>{isEn ? 'Next Week' : 'Sem. suiv.'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
          <span className={isLight ? 'text-slate-700 font-semibold' : 'text-slate-200 font-semibold'}>
            <CalendarDays className="w-3.5 h-3.5 inline mr-1.5 text-amber-400" />
            {weekRangeLabel}
          </span>
          <span
            className={`px-2.5 py-1 rounded-lg border text-[11px] ${
              isLight
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-slate-900/90 border-slate-700 text-cyan-300'
            }`}
          >
            {weekTotalPlanned.done}/{weekTotalPlanned.total}{' '}
            {isEn ? 'planned goals done' : 'objectifs planifiés complétés'}
          </span>
        </div>
      </div>

      {/* 7-Day Interactive Strip (Past / Present / Future) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {weekDays.map((day) => {
          const isSelected = day.dateKey === selectedDay.dateKey;
          const dayPlans = plannedMissions.filter((p) => p.dateKey === day.dateKey);
          const donePlans = dayPlans.filter((p) => p.completed).length;
          const dayChallengesCount = getChallengesForDateKey(day.dateKey).length;

          return (
            <button
              key={day.dateKey}
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setSelectedDateKey(day.dateKey);
              }}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                isSelected
                  ? 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400/40 shadow-md'
                  : day.isToday
                  ? isLight
                    ? 'bg-cyan-50 border-cyan-400'
                    : 'bg-cyan-950/35 border-cyan-500/50'
                  : day.isPast
                  ? isLight
                    ? 'bg-slate-100/90 border-slate-200 opacity-85 hover:opacity-100'
                    : 'bg-slate-950/60 border-slate-800/80 opacity-85 hover:opacity-100'
                  : isLight
                  ? 'bg-white border-slate-200 hover:border-amber-300'
                  : 'bg-slate-900/75 border-slate-800 hover:border-amber-400/50'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-orbitron font-bold uppercase text-slate-400">
                  {isEn ? day.shortLabelEn : day.shortLabelFr}
                </span>
                <span
                  className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${
                    day.isToday
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                      : day.isPast
                      ? isLight
                        ? 'bg-slate-200 text-slate-600 border-slate-300'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                      : isLight
                      ? 'bg-violet-100 text-violet-700 border-violet-300'
                      : 'bg-violet-950/70 text-violet-300 border-violet-500/40'
                  }`}
                >
                  {day.isToday
                    ? isEn
                      ? 'Today'
                      : "Auj."
                    : day.isPast
                    ? isEn
                      ? 'Past'
                      : 'Passé'
                    : isEn
                    ? 'Future'
                    : 'À venir'}
                </span>
              </div>

              <div
                className={`text-xl font-black font-orbitron tabular-nums ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {day.dayOfMonth}
              </div>

              <div className="space-y-1 text-[10px] font-mono tabular-nums">
                <div className="text-amber-400">
                  {dayChallengesCount} {isEn ? 'challenges' : 'défis'}
                </div>
                <div className={dayPlans.length > 0 ? 'text-emerald-400 font-semibold' : 'text-slate-500'}>
                  {dayPlans.length > 0
                    ? `${donePlans}/${dayPlans.length} ${isEn ? 'planned' : 'planifiés'}`
                    : isEn
                    ? '0 planned'
                    : '0 planifié'}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Inline Feedback Toast */}
      {plannerToast && (
        <div className="px-4 py-2 rounded-xl bg-emerald-950/90 border border-emerald-400/60 text-emerald-200 text-xs font-orbitron flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{plannerToast}</span>
        </div>
      )}

      {/* Selected Day Two-Column Inspector: Daily Challenges (Left) + Exploration Planner (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT COLUMN: Past / Present / Future Challenges for selectedDay */}
        <div
          className={`lg:col-span-6 p-4 rounded-2xl border space-y-3 ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-950/80 border-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-700/30">
            <div>
              <div className="text-[10px] font-orbitron uppercase tracking-wider text-amber-400 font-bold">
                {selectedDay.isToday
                  ? isEn
                    ? 'Active Today Challenges'
                    : 'Défis Actifs du Jour'
                  : selectedDay.isPast
                  ? isEn
                    ? 'Past Day Challenge Archive'
                    : 'Archive des Défis Passés'
                  : isEn
                  ? 'Upcoming Scheduled Challenges'
                  : 'Aperçu des Défis Futurs'}
              </div>
              <h3
                className={`text-sm font-bold font-orbitron capitalize ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {isEn ? selectedDay.fullLabelEn : selectedDay.fullLabelFr}
              </h3>
            </div>
          </div>

          <div className="space-y-2.5">
            {dayChallenges.map((ch) => {
              const allTargetsDone = ch.targetPlanets.every((p) =>
                progress.exploredPlanets.includes(p)
              );
              const isClaimedToday =
                selectedDay.isToday && progress.claimedDailyIds.includes(ch.id);

              return (
                <div
                  key={`${selectedDay.dateKey}-${ch.id}`}
                  className={`p-3 rounded-xl border flex flex-col gap-2 ${
                    isLight
                      ? 'bg-slate-50 border-slate-200'
                      : 'bg-slate-900/75 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-400 font-bold">
                      {ch.badgeLabel} · +{ch.xpReward} XP
                    </span>
                    <div className="flex items-center gap-1">
                      {ch.targetPlanets.map((pid) => {
                        const world = EXPLORABLE_WORLDS_CATALOG.find((w) => w.id === pid);
                        return (
                          <span
                            key={pid}
                            className={`px-1.5 py-0.5 rounded border text-[10px] ${
                              isLight
                                ? 'bg-white border-slate-300 text-slate-700'
                                : 'bg-slate-950 border-slate-700 text-cyan-300'
                            }`}
                          >
                            {isEn ? world?.nameEn || pid : world?.nameFr || pid}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    className={`text-xs font-bold font-orbitron ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {isEn ? ch.titleEn : ch.titleFr}
                  </div>
                  <p className={`text-[11px] leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                    {isEn ? ch.descriptionEn : ch.descriptionFr}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {selectedDay.isToday ? (
                      <>
                        {isClaimedToday ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-orbitron font-bold text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Claimed today' : 'Validé aujourd’hui'}</span>
                          </span>
                        ) : allTargetsDone ? (
                          <button
                            type="button"
                            onClick={() => handleClaimChallenge(ch)}
                            className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-[11px] uppercase cursor-pointer"
                          >
                            {isEn ? `Claim +${ch.xpReward} XP` : `Réclamer +${ch.xpReward} XP`}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playWarpSound();
                              onExplorePlanet(ch.targetPlanets[0] || 'mars');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-orbitron font-semibold text-[11px] cursor-pointer"
                          >
                            <Compass className="w-3 h-3" />
                            <span>{isEn ? 'Launch Surface' : 'Explorer'}</span>
                          </button>
                        )}
                      </>
                    ) : selectedDay.isPast ? (
                      <span className="text-[11px] font-mono text-slate-400">
                        {allTargetsDone
                          ? isEn
                            ? '✓ Targets already explored in career'
                            : '✓ Cibles déjà explorées dans votre carrière'
                          : isEn
                          ? 'Archived cycle (can still schedule catch-up)'
                          : 'Cycle archivé (rattrapage planifiable)'}
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-violet-300">
                        {isEn ? 'Scheduled window upcoming' : 'Fenêtre d’ouverture à venir'}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleScheduleChallenge(ch)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-orbitron font-semibold cursor-pointer transition-colors ${
                        isLight
                          ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'
                          : 'bg-slate-950 border-slate-700 text-amber-300 hover:border-amber-400'
                      }`}
                    >
                      <Plus className="w-3 h-3" />
                      <span>{isEn ? 'Add to Day Plan' : 'Planifier ce jour'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Personal Weekly Exploration Planner */}
        <div
          className={`lg:col-span-6 p-4 rounded-2xl border space-y-3.5 ${
            isLight ? 'bg-white border-slate-200' : 'bg-slate-950/80 border-slate-800'
          }`}
        >
          <div className="pb-2 border-b border-slate-700/30 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-orbitron uppercase tracking-wider text-cyan-400 font-bold">
                {isEn ? 'Personal Weekly Planner' : 'Planificateur Hebdomadaire'}
              </div>
              <h3
                className={`text-sm font-bold font-orbitron ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {isEn
                  ? `Planned Objectives (${selectedDayPlans.length})`
                  : `Objectifs Planifiés (${selectedDayPlans.length})`}
              </h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
              +30 XP / objectif
            </span>
          </div>

          {/* Add Objective Form */}
          <form
            onSubmit={handleAddGoal}
            className={`p-3 rounded-xl border space-y-2.5 ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/75 border-slate-800'
            }`}
          >
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={
                isEn
                  ? 'Objective title (e.g. Inspect Europa ice surface)...'
                  : 'Titre de l’objectif (ex : Observer les cratères de Mercure)...'
              }
              className={`w-full px-3 py-2 rounded-lg border text-xs outline-none ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-900 focus:border-cyan-500'
                  : 'bg-slate-950 border-slate-700 text-white focus:border-cyan-400'
              }`}
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <select
                value={newPlanetId}
                onChange={(e) => setNewPlanetId(e.target.value)}
                aria-label={isEn ? 'Target World' : 'Astre cible'}
                className={`px-2 py-1.5 rounded-lg border text-[11px] font-orbitron outline-none cursor-pointer ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-800'
                    : 'bg-slate-950 border-slate-700 text-slate-200'
                }`}
              >
                {EXPLORABLE_WORLDS_CATALOG.map((w) => (
                  <option key={w.id} value={w.id}>
                    {isEn ? w.nameEn : w.nameFr}
                  </option>
                ))}
              </select>

              <select
                value={newView}
                onChange={(e) => setNewView(e.target.value as MissionActionView)}
                aria-label={isEn ? 'Module' : 'Module'}
                className={`px-2 py-1.5 rounded-lg border text-[11px] font-orbitron outline-none cursor-pointer ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-800'
                    : 'bg-slate-950 border-slate-700 text-slate-200'
                }`}
              >
                {VIEW_LABELS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {isEn ? v.labelEn : v.labelFr}
                  </option>
                ))}
              </select>

              <select
                value={newSlot}
                onChange={(e) => setNewSlot(e.target.value as PlannedMissionSlot)}
                aria-label={isEn ? 'Time slot' : 'Créneau'}
                className={`px-2 py-1.5 rounded-lg border text-[11px] font-orbitron outline-none cursor-pointer ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-800'
                    : 'bg-slate-950 border-slate-700 text-slate-200'
                }`}
              >
                <option value="morning">{isEn ? 'Morning' : 'Matin'}</option>
                <option value="afternoon">{isEn ? 'Afternoon' : 'Après-midi'}</option>
                <option value="evening">{isEn ? 'Evening' : 'Soirée'}</option>
              </select>

              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as PlannedMissionPriority)}
                aria-label={isEn ? 'Priority' : 'Priorité'}
                className={`px-2 py-1.5 rounded-lg border text-[11px] font-orbitron outline-none cursor-pointer ${
                  isLight
                    ? 'bg-white border-slate-300 text-slate-800'
                    : 'bg-slate-950 border-slate-700 text-slate-200'
                }`}
              >
                <option value="normal">{isEn ? 'Normal' : 'Normale'}</option>
                <option value="high">{isEn ? 'Priority High' : 'Prioritaire'}</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2 px-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {isEn
                  ? `Schedule for ${selectedDay.dateKey}`
                  : `Planifier pour le ${selectedDay.dateKey}`}
              </span>
            </button>
          </form>

          {/* Planned Goals List for selected day */}
          {selectedDayPlans.length === 0 ? (
            <div
              className={`p-5 rounded-xl border border-dashed text-center text-xs ${
                isLight ? 'border-slate-300 text-slate-500' : 'border-slate-800 text-slate-400'
              }`}
            >
              {isEn
                ? 'No personal exploration objectives planned for this day yet. Add one above or import a challenge on the left.'
                : 'Aucun objectif personnel planifié ce jour. Ajoutez-en un ci-dessus ou importez un défi depuis la colonne de gauche.'}
            </div>
          ) : (
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {selectedDayPlans.map((plan) => {
                const world = EXPLORABLE_WORLDS_CATALOG.find((w) => w.id === plan.targetPlanetId);
                return (
                  <div
                    key={plan.id}
                    className={`p-3 rounded-xl border flex items-start justify-between gap-3 transition-colors ${
                      plan.completed
                        ? isLight
                          ? 'bg-emerald-50/80 border-emerald-300'
                          : 'bg-emerald-950/20 border-emerald-500/40'
                        : isLight
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-slate-900/75 border-slate-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleComplete(plan.id)}
                      className="mt-0.5 text-slate-400 hover:text-emerald-400 cursor-pointer shrink-0"
                      title={isEn ? 'Mark complete' : 'Valider l’objectif'}
                    >
                      {plan.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono mb-0.5">
                        <span className="inline-flex items-center gap-1 text-cyan-400">
                          <Clock className="w-2.5 h-2.5" />
                          {slotLabel(plan.slot)}
                        </span>
                        {plan.priority === 'high' && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold">
                            <Flag className="w-2.5 h-2.5" />
                            {isEn ? 'HIGH' : 'HAUTE'}
                          </span>
                        )}
                        <span className="text-slate-400">
                          · {isEn ? world?.nameEn || plan.targetPlanetId : world?.nameFr || plan.targetPlanetId}
                        </span>
                      </div>

                      <div
                        className={`text-xs font-orbitron font-bold ${
                          plan.completed
                            ? 'line-through text-slate-400'
                            : isLight
                            ? 'text-slate-900'
                            : 'text-white'
                        }`}
                      >
                        {plan.title}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLaunchPlanned(plan)}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-300 font-orbitron text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer"
                        title={isEn ? 'Launch target module' : 'Ouvrir le module cible'}
                      >
                        <Rocket className="w-3 h-3" />
                        <span>{isEn ? 'Go' : 'Lancer'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteGoal(plan.id)}
                        className="p-1.5 rounded-lg hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 cursor-pointer"
                        title={isEn ? 'Delete objective' : 'Supprimer'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
