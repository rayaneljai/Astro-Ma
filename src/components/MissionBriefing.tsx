import React, { useEffect, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  CheckCircle2,
  BookOpen,
  Orbit,
  Mountain,
  Rocket,
  ChevronRight,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  MISSION_BRIEFING_CHALLENGES,
  MissionBriefingChallenge,
  MissionBriefingProgress,
  computeIssOrbitalTelemetry,
  getTodayIsoDate,
  loadBriefingProgress,
  saveBriefingProgress,
} from '../data/missionBriefingData';
import {
  addBriefingChallengeTaskToLogbook,
  isBriefingTaskInLogbook,
} from '../data/astronautLogbookData';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';

interface MissionBriefingProps {
  onOpenLogbook: () => void;
  onExplorePlanet?: (planetId: string) => void;
}

export const MissionBriefing: React.FC<MissionBriefingProps> = ({
  onOpenLogbook,
  onExplorePlanet,
}) => {
  const { effectiveTheme, language } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [progress, setProgress] = useState<MissionBriefingProgress>(() =>
    loadBriefingProgress()
  );
  const [selectedId, setSelectedId] = useState<string>(
    MISSION_BRIEFING_CHALLENGES[0].id
  );

  // Interactive solver states
  const [issAltitudeKm, setIssAltitudeKm] = useState<number>(385);
  const [selectedClueIds, setSelectedClueIds] = useState<string[]>([]);
  const [selectedOptionByChallenge, setSelectedOptionByChallenge] = useState<
    Record<string, string>
  >({});
  const [feedbackByChallenge, setFeedbackByChallenge] = useState<
    Record<string, { type: 'ok' | 'err'; message: string }>
  >({});

  // Sync logbook additions when logbook updates externally
  useEffect(() => {
    const sync = () => {
      const today = getTodayIsoDate();
      setProgress((prev) => {
        const loggedIds = MISSION_BRIEFING_CHALLENGES.filter((c) =>
          isBriefingTaskInLogbook(c.id, today)
        ).map((c) => c.id);
        return { ...prev, loggedTaskIds: loggedIds };
      });
    };
    window.addEventListener('astroma:logbook-updated', sync);
    return () => window.removeEventListener('astroma:logbook-updated', sync);
  }, []);

  const activeChallenge: MissionBriefingChallenge = useMemo(
    () =>
      MISSION_BRIEFING_CHALLENGES.find((c) => c.id === selectedId) ||
      MISSION_BRIEFING_CHALLENGES[0],
    [selectedId]
  );

  const issTelemetry = useMemo(
    () => computeIssOrbitalTelemetry(issAltitudeKm),
    [issAltitudeKm]
  );

  const isIssCalibrated =
    activeChallenge.issParams !== undefined &&
    Math.abs(issAltitudeKm - activeChallenge.issParams.targetAltitudeKm) <= 4;

  const isCompleted = progress.completedIds.includes(activeChallenge.id);
  const isLoggedTask =
    progress.loggedTaskIds.includes(activeChallenge.id) ||
    isBriefingTaskInLogbook(activeChallenge.id, progress.dateStr);

  const completedCount = progress.completedIds.length;
  const totalCount = MISSION_BRIEFING_CHALLENGES.length;
  const earnedXp = MISSION_BRIEFING_CHALLENGES.filter((c) =>
    progress.completedIds.includes(c.id)
  ).reduce((acc, c) => acc + c.xpReward, 0);

  const handleToggleClue = (clueId: string) => {
    soundEngine.playClickSound();
    setSelectedClueIds((prev) =>
      prev.includes(clueId) ? prev.filter((id) => id !== clueId) : [...prev, clueId]
    );
  };

  const handleValidateChallenge = () => {
    const c = activeChallenge;

    // 1. Validate ISS altitude calibration if applicable
    if (c.kind === 'orbital-iss' && c.issParams) {
      if (Math.abs(issAltitudeKm - c.issParams.targetAltitudeKm) > 4) {
        soundEngine.playClickSound();
        setFeedbackByChallenge((prev) => ({
          ...prev,
          [c.id]: {
            type: 'err',
            message: isEn
              ? `Adjust the orbital altitude slider to ${c.issParams!.targetAltitudeKm} km (±4 km) before validating.`
              : `Réglez d’abord le curseur d’altitude orbitale sur ${c.issParams!.targetAltitudeKm} km (±4 km).`,
          },
        }));
        return;
      }
    }

    // 2. Validate Valles Marineris authentic geological clue selection
    if (c.kind === 'valles-marineris' && c.surfaceClues) {
      const expectedIds = c.surfaceClues
        .filter((cl) => cl.isAuthenticFeature)
        .map((cl) => cl.id);
      const hasAllExpected = expectedIds.every((id) => selectedClueIds.includes(id));
      const hasNoDistractor = selectedClueIds.every((id) => expectedIds.includes(id));
      if (!hasAllExpected || !hasNoDistractor) {
        soundEngine.playClickSound();
        setFeedbackByChallenge((prev) => ({
          ...prev,
          [c.id]: {
            type: 'err',
            message: isEn
              ? 'Select all 3 authentic Martian canyon features and deselect the Triton geysers distractor.'
              : 'Sélectionnez les 3 formations authentiques de Valles Marineris et décochez l’intrus (geysers de Triton).',
          },
        }));
        return;
      }
    }

    // 3. Validate briefing diagnostic question
    const chosenOptionId = selectedOptionByChallenge[c.id];
    const chosenOption = c.options.find((o) => o.id === chosenOptionId);
    if (!chosenOption) {
      soundEngine.playClickSound();
      setFeedbackByChallenge((prev) => ({
        ...prev,
        [c.id]: {
          type: 'err',
          message: isEn
            ? 'Select a verification answer below to complete the briefing.'
            : 'Choisissez une réponse de vérification ci-dessous pour valider le briefing.',
        },
      }));
      return;
    }

    if (!chosenOption.isCorrect) {
      soundEngine.playClickSound();
      setFeedbackByChallenge((prev) => ({
        ...prev,
        [c.id]: {
          type: 'err',
          message: isEn ? chosenOption.explanationEn : chosenOption.explanationFr,
        },
      }));
      return;
    }

    // Completed -> log task directly to Astronaut Logbook!
    soundEngine.playVoiceSuccess();
    const extraNote =
      c.kind === 'orbital-iss'
        ? `${isEn ? 'Computed Telemetry' : 'Télémétrie calculée'} : h = ${issAltitudeKm} km · v = ${issTelemetry.velocityKms.toFixed(2)} km/s · T = ${issTelemetry.periodMin.toFixed(1)} min`
        : undefined;

    addBriefingChallengeTaskToLogbook(c, isEn, extraNote);

    const nextProgress: MissionBriefingProgress = {
      dateStr: getTodayIsoDate(),
      completedIds: progress.completedIds.includes(c.id)
        ? progress.completedIds
        : [...progress.completedIds, c.id],
      loggedTaskIds: progress.loggedTaskIds.includes(c.id)
        ? progress.loggedTaskIds
        : [...progress.loggedTaskIds, c.id],
    };
    setProgress(nextProgress);
    saveBriefingProgress(nextProgress);

    setFeedbackByChallenge((prev) => ({
      ...prev,
      [c.id]: {
        type: 'ok',
        message: isEn
          ? `${chosenOption.explanationEn} Added as a completed task in your Astronaut Logbook.`
          : `${chosenOption.explanationFr} Tâche ajoutée à votre Journal de Bord de l'Astronaute.`,
      },
    }));
  };

  const getChallengeIcon = (kind: MissionBriefingChallenge['kind']) => {
    if (kind === 'orbital-iss') return <Orbit className="w-4 h-4 text-cyan-400" />;
    if (kind === 'valles-marineris') return <Mountain className="w-4 h-4 text-red-400" />;
    return <Rocket className="w-4 h-4 text-amber-400" />;
  };

  const activeFeedback = feedbackByChallenge[activeChallenge.id];

  return (
    <section
      aria-label="Mission Briefing"
      className={`my-4 rounded-3xl border-2 p-5 sm:p-6 shadow-xl backdrop-blur-md transition-colors ${
        isLight
          ? 'bg-gradient-to-br from-white/95 via-sky-50/75 to-indigo-50/75 border-cyan-400/80'
          : 'bg-gradient-to-br from-[#071525]/92 via-[#0d182b]/92 to-[#070d1c]/95 border-cyan-500/45 shadow-[0_0_28px_rgba(6,182,212,0.14)]'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/70 dark:border-slate-800">
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0 ${
              isLight
                ? 'bg-cyan-100 border-cyan-400 text-cyan-700'
                : 'bg-cyan-950/80 border-cyan-400/60 text-cyan-300'
            }`}
          >
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-widest">
              <span className="font-bold text-cyan-500">Mission Briefing</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="tabular-nums font-semibold text-emerald-500">
                {completedCount}/{totalCount} {isEn ? 'completed' : 'validés'} · {earnedXp} XP
              </span>
            </div>
            <h2
              className={`text-lg sm:text-xl font-black font-orbitron mt-0.5 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isEn
                ? 'Daily Operations & Logbook Tasks'
                : 'Briefing de Mission & Tâches du Journal'}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClickSound();
            onOpenLogbook();
          }}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-orbitron font-bold cursor-pointer transition-colors ${
            isLight
              ? 'bg-white border-cyan-400 text-cyan-800 hover:bg-cyan-50'
              : 'bg-slate-950/85 border-cyan-500/45 text-cyan-300 hover:border-cyan-300'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>
            {isEn ? 'Open Logbook Tasks' : 'Voir mes Tâches dans le Journal'}
          </span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Split: Daily Briefing Queue (Left) + Interactive Solver (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4">
        {/* Left Queue */}
        <div className="lg:col-span-5 flex flex-col gap-2.5">
          {MISSION_BRIEFING_CHALLENGES.map((challenge) => {
            const done = progress.completedIds.includes(challenge.id);
            const active = selectedId === challenge.id;
            return (
              <button
                key={challenge.id}
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setSelectedId(challenge.id);
                }}
                className={`w-full text-left rounded-2xl border p-3.5 transition-all cursor-pointer ${
                  active
                    ? isLight
                      ? 'bg-cyan-50 border-cyan-500 shadow-xs'
                      : 'bg-cyan-950/60 border-cyan-400'
                    : isLight
                    ? 'bg-white/90 border-slate-200 hover:border-slate-300'
                    : 'bg-slate-950/65 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="flex items-center gap-1.5 text-slate-400 font-semibold">
                    {getChallengeIcon(challenge.kind)}
                    <span>{challenge.code}</span>
                  </span>
                  <span
                    className={`font-bold tabular-nums ${
                      done ? 'text-emerald-500' : 'text-amber-500'
                    }`}
                  >
                    {done
                      ? isEn
                        ? 'Logged ✓'
                        : 'Dans Journal ✓'
                      : `+${challenge.xpReward} XP`}
                  </span>
                </div>

                <div
                  className={`text-sm font-bold font-orbitron mt-1.5 leading-snug ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {isEn ? challenge.titleEn : challenge.titleFr}
                </div>

                <div
                  className={`text-xs mt-1 ${
                    isLight ? 'text-slate-600' : 'text-slate-400'
                  }`}
                >
                  {isEn ? challenge.subtitleEn : challenge.subtitleFr}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Interactive Briefing Terminal */}
        <div
          className={`lg:col-span-7 rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 ${
            isLight
              ? 'bg-white/95 border-slate-200'
              : 'bg-slate-950/75 border-slate-800'
          }`}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-slate-800">
              <div>
                <div className="text-[11px] font-mono text-cyan-500 font-bold">
                  {activeChallenge.code} ·{' '}
                  {isEn
                    ? activeChallenge.targetCelestialEn
                    : activeChallenge.targetCelestialFr}
                </div>
                <h3
                  className={`text-base sm:text-lg font-bold font-orbitron mt-0.5 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {isEn ? activeChallenge.titleEn : activeChallenge.titleFr}
                </h3>
              </div>

              {onExplorePlanet && activeChallenge.kind === 'valles-marineris' && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playWarpSound();
                    onExplorePlanet('mars');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-orbitron font-bold cursor-pointer"
                >
                  {isEn ? 'Inspect Mars 360°' : 'Survoler Mars 360°'}
                </button>
              )}
            </div>

            <p
              className={`text-xs sm:text-sm leading-relaxed ${
                isLight ? 'text-slate-700' : 'text-slate-300'
              }`}
            >
              {isEn ? activeChallenge.briefingTextEn : activeChallenge.briefingTextFr}
            </p>

            {/* Formula / Physics Reference Line */}
            <div
              className={`px-3 py-2 rounded-xl border font-mono text-xs tabular-nums ${
                isLight
                  ? 'bg-slate-50 border-slate-200 text-slate-700'
                  : 'bg-slate-900/80 border-slate-800 text-cyan-300'
              }`}
            >
              {isEn
                ? activeChallenge.telemetryFormulaEn
                : activeChallenge.telemetryFormulaFr}
            </div>

            {/* Interactive Module A: ISS Orbital Trajectory Calculator */}
            {activeChallenge.kind === 'orbital-iss' && (
              <div
                className={`p-3.5 rounded-xl border space-y-3 ${
                  isLight
                    ? 'bg-sky-50/70 border-sky-200'
                    : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-semibold">
                    {isEn ? 'Orbital Altitude (h)' : 'Altitude orbitale (h)'}
                  </span>
                  <span
                    className={`font-bold tabular-nums ${
                      isIssCalibrated ? 'text-emerald-500' : 'text-cyan-500'
                    }`}
                  >
                    {issAltitudeKm} km{' '}
                    {isIssCalibrated
                      ? isEn
                        ? '(ISS Locked)'
                        : '(Cible ISS verrouillée)'
                      : '(Cible : 408 km)'}
                  </span>
                </div>

                <input
                  type="range"
                  min={350}
                  max={450}
                  step={1}
                  value={issAltitudeKm}
                  aria-label={isEn ? 'ISS orbital altitude in km' : 'Altitude orbitale ISS en km'}
                  onChange={(e) => setIssAltitudeKm(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />

                <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-xs">
                  <div
                    className={`p-2 rounded-lg border ${
                      isLight ? 'bg-white border-slate-200' : 'bg-slate-950/80 border-slate-800'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400">
                      {isEn ? 'Velocity' : 'Vitesse'}
                    </div>
                    <div className="font-bold text-cyan-500">
                      {issTelemetry.velocityKms.toFixed(2)} km/s
                    </div>
                  </div>
                  <div
                    className={`p-2 rounded-lg border ${
                      isLight ? 'bg-white border-slate-200' : 'bg-slate-950/80 border-slate-800'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400">
                      {isEn ? 'Period' : 'Période'}
                    </div>
                    <div className="font-bold">
                      {issTelemetry.periodMin.toFixed(1)} min
                    </div>
                  </div>
                  <div
                    className={`p-2 rounded-lg border ${
                      isLight ? 'bg-white border-slate-200' : 'bg-slate-950/80 border-slate-800'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400">
                      {isEn ? 'Orbits / 24h' : 'Orbites / 24h'}
                    </div>
                    <div className="font-bold text-emerald-500">
                      {issTelemetry.orbitsPerDay.toFixed(1)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Module B: Valles Marineris Surface Feature Selector */}
            {activeChallenge.kind === 'valles-marineris' && activeChallenge.surfaceClues && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeChallenge.surfaceClues.map((clue) => {
                  const checked = selectedClueIds.includes(clue.id);
                  return (
                    <button
                      key={clue.id}
                      type="button"
                      onClick={() => handleToggleClue(clue.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        checked
                          ? isLight
                            ? 'bg-red-50 border-red-400 text-red-900'
                            : 'bg-red-950/50 border-red-400 text-red-100'
                          : isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                          : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold flex items-start gap-2">
                        <span className="font-mono text-cyan-500">
                          {checked ? '[x]' : '[ ]'}
                        </span>
                        <span>{isEn ? clue.labelEn : clue.labelFr}</span>
                      </div>
                      <div
                        className={`text-[11px] mt-1 pl-6 ${
                          isLight ? 'text-slate-600' : 'text-slate-400'
                        }`}
                      >
                        {isEn ? clue.detailEn : clue.detailFr}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Diagnostic Verification Question */}
            <div className="space-y-2 pt-1">
              <div className="text-xs font-orbitron font-bold">
                {isEn ? activeChallenge.questionEn : activeChallenge.questionFr}
              </div>
              <div className="space-y-1.5">
                {activeChallenge.options.map((opt) => {
                  const isPicked = selectedOptionByChallenge[activeChallenge.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        setSelectedOptionByChallenge((prev) => ({
                          ...prev,
                          [activeChallenge.id]: opt.id,
                        }));
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition-all cursor-pointer ${
                        isPicked
                          ? isLight
                            ? 'bg-cyan-50 border-cyan-500 text-cyan-900 font-semibold'
                            : 'bg-cyan-950/70 border-cyan-400 text-cyan-200 font-semibold'
                          : isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                          : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {isEn ? opt.labelEn : opt.labelFr}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Feedback + Action Footer */}
          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-2.5">
            {activeFeedback && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  activeFeedback.type === 'ok'
                    ? isLight
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                    : isLight
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-amber-950/50 border-amber-500/40 text-amber-200'
                }`}
              >
                {activeFeedback.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                )}
                <span>{activeFeedback.message}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] font-mono text-slate-400">
                {isLoggedTask
                  ? isEn
                    ? 'Task recorded in Astronaut Logbook'
                    : 'Tâche enregistrée dans le Journal de Bord'
                  : isEn
                  ? 'Logs automatically as a task upon completion'
                  : 'Ajout automatique comme tâche dans le Journal dès validation'}
              </span>

              <button
                type="button"
                onClick={handleValidateChallenge}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-orbitron font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                  isCompleted
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                }`}
              >
                {isCompleted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isEn ? 'Briefing Completed' : 'Briefing Validé'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {isEn
                        ? 'Validate & Add Task to Logbook'
                        : 'Valider & Ajouter au Journal'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
