import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Lock,
  Orbit,
  Radio,
  Sparkles,
  Trophy,
  BookPlus,
} from 'lucide-react';
import {
  LAGRANGE_POINTS_DATA,
  NAVIGATION_ACHIEVEMENTS,
  NavigationAchievement,
  SpaceNavigationProgress,
  getAchievementProgressRatio,
  loadSpaceNavigationProgress,
} from '../data/spaceAchievementsData';
import { PLANETS_DATA } from '../data/solarSystemData';
import {
  ObservationLog,
  addAchievementBadgeToLogbook,
  isAchievementBadgeInLogbook,
} from '../data/astronautLogbookData';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';

interface LogbookAchievementsPanelProps {
  isLight: boolean;
  logs: ObservationLog[];
  onOpenSimulation?: () => void;
  onBadgeArchived?: (badgeTitle: string, added: boolean) => void;
}

const TIER_STYLES: Record<
  NavigationAchievement['tier'],
  {
    labelFr: string;
    labelEn: string;
    accentDark: string;
    accentLight: string;
    iconBgDark: string;
    iconBgLight: string;
    barColor: string;
  }
> = {
  bronze: {
    labelFr: 'Bronze',
    labelEn: 'Bronze',
    accentDark: 'border-amber-700/60 text-amber-300',
    accentLight: 'border-amber-300 text-amber-800',
    iconBgDark: 'bg-amber-950/80 text-amber-400 border-amber-600/50',
    iconBgLight: 'bg-amber-100 text-amber-700 border-amber-300',
    barColor: 'bg-amber-500',
  },
  silver: {
    labelFr: 'Argent',
    labelEn: 'Silver',
    accentDark: 'border-slate-500/60 text-slate-200',
    accentLight: 'border-slate-300 text-slate-700',
    iconBgDark: 'bg-slate-800 text-slate-200 border-slate-500/50',
    iconBgLight: 'bg-slate-100 text-slate-700 border-slate-300',
    barColor: 'bg-slate-300',
  },
  gold: {
    labelFr: 'Or',
    labelEn: 'Gold',
    accentDark: 'border-yellow-500/60 text-yellow-300',
    accentLight: 'border-yellow-400 text-yellow-800',
    iconBgDark: 'bg-yellow-950/70 text-yellow-400 border-yellow-500/50',
    iconBgLight: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    barColor: 'bg-yellow-400',
  },
  platinum: {
    labelFr: 'Platine',
    labelEn: 'Platinum',
    accentDark: 'border-cyan-400/60 text-cyan-200',
    accentLight: 'border-cyan-400 text-cyan-800',
    iconBgDark: 'bg-cyan-950/80 text-cyan-300 border-cyan-400/50',
    iconBgLight: 'bg-cyan-100 text-cyan-700 border-cyan-300',
    barColor: 'bg-cyan-400',
  },
  cyan: {
    labelFr: 'Sentinelle',
    labelEn: 'Sentinel',
    accentDark: 'border-sky-500/60 text-sky-300',
    accentLight: 'border-sky-300 text-sky-800',
    iconBgDark: 'bg-sky-950/80 text-sky-300 border-sky-500/50',
    iconBgLight: 'bg-sky-100 text-sky-700 border-sky-300',
    barColor: 'bg-sky-400',
  },
  violet: {
    labelFr: 'Troyen',
    labelEn: 'Trojan',
    accentDark: 'border-violet-500/60 text-violet-300',
    accentLight: 'border-violet-300 text-violet-800',
    iconBgDark: 'bg-violet-950/80 text-violet-300 border-violet-500/50',
    iconBgLight: 'bg-violet-100 text-violet-700 border-violet-300',
    barColor: 'bg-violet-400',
  },
};

export const LogbookAchievementsPanel: React.FC<LogbookAchievementsPanelProps> = ({
  isLight,
  logs,
  onOpenSimulation,
  onBadgeArchived,
}) => {
  const { language } = useSettings();
  const isEn = language === 'en';

  const [progress, setProgress] = useState<SpaceNavigationProgress>(() =>
    loadSpaceNavigationProgress()
  );
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [filterMode, setFilterMode] = useState<'all' | 'unlocked' | 'locked'>('all');

  useEffect(() => {
    const refresh = () => {
      setProgress(loadSpaceNavigationProgress());
    };
    window.addEventListener('astroma:achievements-updated', refresh);
    window.addEventListener('astroma:career-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('astroma:achievements-updated', refresh);
      window.removeEventListener('astroma:career-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const unlockedCount = progress.unlockedAchievementIds.length;
  const totalBadges = NAVIGATION_ACHIEVEMENTS.length;
  const planetsVisitedCount = progress.visitedPlanetIds.length;
  const lagrangeVisitedCount = progress.visitedLagrangeIds.length;

  const earnedXpBonus = useMemo(() => {
    return NAVIGATION_ACHIEVEMENTS.filter((a) =>
      progress.unlockedAchievementIds.includes(a.id)
    ).reduce((acc, a) => acc + a.xpBonus, 0);
  }, [progress.unlockedAchievementIds]);

  const filteredAchievements = useMemo(() => {
    return NAVIGATION_ACHIEVEMENTS.filter((ach) => {
      const unlocked = progress.unlockedAchievementIds.includes(ach.id);
      if (filterMode === 'unlocked') return unlocked;
      if (filterMode === 'locked') return !unlocked;
      return true;
    });
  }, [filterMode, progress.unlockedAchievementIds]);

  const getMissingTargetsText = (ach: NavigationAchievement): string | null => {
    const missingPlanets = (ach.requiredPlanetIds ?? [])
      .filter((id) => !progress.visitedPlanetIds.includes(id))
      .map((id) => {
        const p = PLANETS_DATA.find((item) => item.id === id);
        return p ? (isEn ? p.name : p.frenchName) : id;
      });
    const missingLagrange = (ach.requiredLagrangeIds ?? [])
      .filter((id) => !progress.visitedLagrangeIds.includes(id))
      .map((id) => {
        const lp = LAGRANGE_POINTS_DATA.find((item) => item.id === id);
        return lp ? lp.code : id;
      });

    const parts: string[] = [];
    if (missingPlanets.length > 0) {
      parts.push(
        `${isEn ? 'Planets' : 'Planètes'} : ${missingPlanets.slice(0, 4).join(', ')}${
          missingPlanets.length > 4 ? ` (+${missingPlanets.length - 4})` : ''
        }`
      );
    }
    if (missingLagrange.length > 0) {
      parts.push(`Lagrange : ${missingLagrange.join(', ')}`);
    }
    return parts.length > 0 ? parts.join(' · ') : null;
  };

  const renderBadgeIcon = (ach: NavigationAchievement, unlocked: boolean) => {
    if (!unlocked) return <Lock className="w-4 h-4 opacity-70" />;
    if (ach.category === 'master') return <Trophy className="w-4 h-4" />;
    if (ach.category === 'lagrange') return <Radio className="w-4 h-4" />;
    if (ach.tier === 'gold') return <Award className="w-4 h-4" />;
    return <Orbit className="w-4 h-4" />;
  };

  return (
    <section
      aria-label={isEn ? 'Space Navigation Achievements' : 'Succès de Navigation Spatiale'}
      className={`max-w-7xl w-full mx-auto rounded-2xl border backdrop-blur-md mb-6 overflow-hidden transition-colors ${
        isLight
          ? 'bg-white/95 border-slate-200 shadow-sm'
          : 'bg-slate-900/75 border-slate-800 shadow-[0_12px_36px_rgba(0,0,0,0.4)]'
      }`}
    >
      {/* HEADER BAR */}
      <div
        className={`px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b ${
          isLight ? 'border-slate-200 bg-slate-50/70' : 'border-slate-800/80 bg-slate-950/40'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
              isLight
                ? 'bg-cyan-50 border-cyan-200 text-cyan-700'
                : 'bg-cyan-950/80 border-cyan-500/40 text-cyan-300'
            }`}
          >
            <Trophy className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2
              className={`text-sm sm:text-base font-orbitron font-bold tracking-wide truncate ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isEn
                ? 'Space Navigation Achievements & Badges'
                : 'Succès de Navigation Spatiale & Badges'}
            </h2>
            <p className="text-[11px] font-mono tabular-nums text-slate-400">
              <span>
                {isEn ? 'Badges' : 'Badges'} :{' '}
                <strong className={isLight ? 'text-cyan-700' : 'text-cyan-300'}>
                  {unlockedCount}/{totalBadges}
                </strong>
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>
                {isEn ? 'Planetary Systems' : 'Systèmes Planétaires'} :{' '}
                <strong className={isLight ? 'text-slate-800' : 'text-slate-200'}>
                  {planetsVisitedCount}/{PLANETS_DATA.length}
                </strong>
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>
                {isEn ? 'Lagrange Points' : 'Points de Lagrange'} :{' '}
                <strong className={isLight ? 'text-teal-700' : 'text-teal-300'}>
                  {lagrangeVisitedCount}/{LAGRANGE_POINTS_DATA.length}
                </strong>
              </span>
              <span className="mx-2 hidden sm:inline" aria-hidden="true">·</span>
              <span className="hidden sm:inline text-amber-400 font-semibold">
                +{earnedXpBonus} XP
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick filter tabs */}
          {isExpanded && (
            <div
              className={`flex items-center rounded-xl border p-0.5 text-[11px] font-orbitron ${
                isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-950 border-slate-800'
              }`}
            >
              {(
                [
                  { id: 'all', labelFr: `Tous (${totalBadges})`, labelEn: `All (${totalBadges})` },
                  { id: 'unlocked', labelFr: `Débloqués (${unlockedCount})`, labelEn: `Unlocked (${unlockedCount})` },
                  { id: 'locked', labelFr: `À débloquer`, labelEn: `Locked` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setFilterMode(tab.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    filterMode === tab.id
                      ? isLight
                        ? 'bg-white text-slate-900 font-bold shadow-xs'
                        : 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {isEn ? tab.labelEn : tab.labelFr}
                </button>
              ))}
            </div>
          )}

          {onOpenSimulation && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                onOpenSimulation();
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-orbitron font-semibold transition-colors cursor-pointer ${
                isLight
                  ? 'bg-cyan-600 hover:bg-cyan-500 text-white border-cyan-700'
                  : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border-cyan-500/40'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{isEn ? 'Navigate 3D' : 'Explorer en 3D'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setIsExpanded((prev) => !prev);
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-orbitron transition-colors cursor-pointer ${
              isLight
                ? 'bg-white hover:bg-slate-100 border-slate-300 text-slate-700'
                : 'bg-slate-800/80 hover:bg-slate-800 border-slate-700 text-slate-300'
            }`}
            aria-expanded={isExpanded}
          >
            <span>{isExpanded ? (isEn ? 'Hide' : 'Masquer') : (isEn ? 'Show' : 'Afficher')}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* BODY */}
      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* CHECKLIST MATRICES: 8 PLANETS + 5 LAGRANGE POINTS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* 8 Planetary Systems Checklist */}
            <div
              className={`lg:col-span-7 p-3.5 rounded-xl border ${
                isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-slate-950/60 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-orbitron font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Orbit className="w-3.5 h-3.5" />
                  <span>
                    {isEn ? 'Planetary Systems Visited' : 'Systèmes Planétaires Visités'}
                  </span>
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {planetsVisitedCount} / {PLANETS_DATA.length}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PLANETS_DATA.map((p) => {
                  const visited = progress.visitedPlanetIds.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs flex items-center justify-between gap-1.5 transition-colors ${
                        visited
                          ? isLight
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold'
                            : 'bg-emerald-950/40 border-emerald-500/45 text-emerald-200 font-semibold'
                          : isLight
                            ? 'bg-white border-slate-200 text-slate-500'
                            : 'bg-slate-900/60 border-slate-800 text-slate-500'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: visited ? p.colors.primary : '#475569' }}
                        />
                        <span className="truncate">{isEn ? p.name : p.frenchName}</span>
                      </div>
                      {visited && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5 Sun-Earth Lagrange Points Checklist */}
            <div
              className={`lg:col-span-5 p-3.5 rounded-xl border ${
                isLight ? 'bg-slate-50/80 border-slate-200' : 'bg-slate-950/60 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-orbitron font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5" />
                  <span>
                    {isEn ? 'Sun–Earth Lagrange Points' : 'Points de Lagrange Soleil–Terre'}
                  </span>
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {lagrangeVisitedCount} / {LAGRANGE_POINTS_DATA.length}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {LAGRANGE_POINTS_DATA.map((lp) => {
                  const visited = progress.visitedLagrangeIds.includes(lp.id);
                  const missionHint =
                    lp.code === 'L1'
                      ? 'SOHO'
                      : lp.code === 'L2'
                        ? 'JWST'
                        : lp.code === 'L3'
                          ? 'Anti-Sun'
                          : lp.code === 'L4'
                            ? '+60°'
                            : '−60°';
                  return (
                    <div
                      key={lp.id}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs flex items-center justify-between gap-1 transition-colors ${
                        visited
                          ? isLight
                            ? 'bg-teal-50 border-teal-300 text-teal-900 font-semibold'
                            : 'bg-teal-950/45 border-teal-500/45 text-teal-200 font-semibold'
                          : isLight
                            ? 'bg-white border-slate-200 text-slate-500'
                            : 'bg-slate-900/60 border-slate-800 text-slate-500'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: visited ? lp.color : '#475569' }}
                        />
                        <span className="font-mono font-bold">{lp.code}</span>
                        <span className="text-[10px] opacity-75 truncate">{missionHint}</span>
                      </div>
                      {visited && <Check className="w-3.5 h-3.5 text-teal-400 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ACHIEVEMENT BADGES GRID */}
          {filteredAchievements.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400">
              {isEn
                ? 'No badges match this filter yet. Visit planets and Lagrange points in the 3D Solar System.'
                : 'Aucun badge dans cette catégorie pour le moment. Explorez les planètes et points de Lagrange dans la simulation 3D.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              {filteredAchievements.map((ach) => {
                const unlocked = progress.unlockedAchievementIds.includes(ach.id);
                const unlockedAt = progress.unlockedAtById[ach.id];
                const ratio = getAchievementProgressRatio(ach, progress);
                const tierStyle = TIER_STYLES[ach.tier];
                const missingText = !unlocked ? getMissingTargetsText(ach) : null;
                const alreadyInLogbook = unlocked && isAchievementBadgeInLogbook(ach.id, logs);
                const title = isEn ? ach.titleEn : ach.titleFr;
                const desc = isEn ? ach.descriptionEn : ach.descriptionFr;

                return (
                  <article
                    key={ach.id}
                    className={`p-3.5 rounded-xl border flex flex-col justify-between gap-3 transition-all ${
                      unlocked
                        ? isLight
                          ? `bg-white ${tierStyle.accentLight} shadow-xs`
                          : `bg-slate-950/70 ${tierStyle.accentDark}`
                        : isLight
                          ? 'bg-slate-50/70 border-slate-200 text-slate-600'
                          : 'bg-slate-950/35 border-slate-800/90 text-slate-400'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                              unlocked
                                ? isLight
                                  ? tierStyle.iconBgLight
                                  : tierStyle.iconBgDark
                                : isLight
                                  ? 'bg-slate-100 border-slate-200 text-slate-400'
                                  : 'bg-slate-900 border-slate-800 text-slate-500'
                            }`}
                          >
                            {renderBadgeIcon(ach, unlocked)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider">
                              <span className="font-bold">
                                {isEn ? tierStyle.labelEn : tierStyle.labelFr}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-400 font-semibold">+{ach.xpBonus} XP</span>
                            </div>
                            <h3
                              className={`text-xs font-orbitron font-bold leading-snug ${
                                unlocked
                                  ? isLight
                                    ? 'text-slate-900'
                                    : 'text-white'
                                  : isLight
                                    ? 'text-slate-700'
                                    : 'text-slate-300'
                              }`}
                            >
                              {title}
                            </h3>
                          </div>
                        </div>
                      </div>

                      <p className="text-[11px] leading-relaxed opacity-90 mb-2.5">{desc}</p>

                      {missingText && (
                        <p className="text-[10px] font-mono text-slate-400 leading-snug mb-2">
                          {isEn ? 'Remaining' : 'Restant'} · {missingText}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 pt-1 border-t border-slate-800/40">
                      {/* Progress Bar */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                          <span>
                            {unlocked
                              ? unlockedAt
                                ? `${isEn ? 'Unlocked' : 'Débloqué'} · ${new Date(unlockedAt).toLocaleDateString(isEn ? 'en-US' : 'fr-FR')}`
                                : isEn
                                  ? 'Unlocked'
                                  : 'Débloqué'
                              : `${isEn ? 'Progress' : 'Progression'} : ${ratio.current}/${ratio.total}`}
                          </span>
                          <span className="font-bold">{ratio.pct}%</span>
                        </div>
                        <div
                          className={`h-1.5 w-full rounded-full overflow-hidden ${
                            isLight ? 'bg-slate-200' : 'bg-slate-800'
                          }`}
                        >
                          <div
                            className={`h-full transition-all duration-300 ${
                              unlocked ? tierStyle.barColor : 'bg-cyan-500/60'
                            }`}
                            style={{ width: `${ratio.pct}%` }}
                          />
                        </div>
                      </div>

                      {/* Archive Badge Milestone into Logbook */}
                      {unlocked && (
                        <button
                          type="button"
                          disabled={alreadyInLogbook}
                          onClick={() => {
                            soundEngine.playVoiceSuccess();
                            const res = addAchievementBadgeToLogbook(ach, isEn);
                            onBadgeArchived?.(title, res.added);
                          }}
                          className={`w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[10px] font-orbitron font-semibold transition-colors ${
                            alreadyInLogbook
                              ? isLight
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 cursor-default'
                                : 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300 cursor-default'
                              : isLight
                                ? 'bg-slate-100 hover:bg-cyan-50 border-slate-300 hover:border-cyan-400 text-slate-800 cursor-pointer'
                                : 'bg-slate-900 hover:bg-cyan-950/60 border-slate-700 hover:border-cyan-400/60 text-cyan-300 cursor-pointer'
                          }`}
                        >
                          {alreadyInLogbook ? (
                            <>
                              <Sparkles className="w-3 h-3" />
                              <span>{isEn ? 'Recorded in Logbook' : 'Consigné dans le journal'}</span>
                            </>
                          ) : (
                            <>
                              <BookPlus className="w-3 h-3" />
                              <span>{isEn ? 'Save Badge to Logbook' : 'Consigner au journal'}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
