import React, { useEffect, useMemo, useState } from 'react';
import {
  Target,
  Award,
  Flame,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Users,
  Globe2,
  Sparkles,
  CalendarDays,
  MapPin,
  Navigation,
  Eye,
  LocateFixed,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';
import {
  CareerProgressState,
  DAILY_ENGAGEMENT_OBJECTIVES,
  DailyEngagementObjective,
  MissionActionView,
  claimDailyObjectiveReward,
  getAstronautRank,
  getObjectiveCurrentCount,
  loadCareerProgress,
} from '../data/careerChallengesData';
import { POPULAR_LOCATIONS } from '../data/nightSkyData';
import {
  ContextualGeoMission,
  SavedUserGeolocation,
  completeGeoMissionWithXp,
  computeContextualGeoMissions,
  formatCoordPair,
  getEffectiveGeolocation,
  loadCompletedGeoMissionsToday,
  loadObservedConstellationsToday,
  saveUserGeolocation,
} from '../data/geoMissionsEngine';
import { CareerDailyChallengesTab } from './CareerDailyChallengesTab';
import { TeamChallengesTab } from './TeamChallengesTab';
import { CommunityChallengesTab } from './CommunityChallengesTab';
import { MissionWeeklyCalendarTab } from './MissionWeeklyCalendarTab';

export type MissionTabId = 'objectives' | 'calendar' | 'daily' | 'team' | 'community';

interface HomeMissionsSectionProps {
  onNavigateView: (view: MissionActionView) => void;
  onExplorePlanet: (planetId: string) => void;
}

export const HomeMissionsSection: React.FC<HomeMissionsSectionProps> = ({
  onNavigateView,
  onExplorePlanet,
}) => {
  const { language, effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [activeTab, setActiveTab] = useState<MissionTabId>('objectives');
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [progress, setProgress] = useState<CareerProgressState>(() => loadCareerProgress());

  // Geolocation contextual mission states
  const [geoLocation, setGeoLocation] = useState<SavedUserGeolocation>(() =>
    getEffectiveGeolocation()
  );
  const [geoClock, setGeoClock] = useState<Date>(() => new Date());
  const [geoLoading, setGeoLoading] = useState<boolean>(false);
  const [geoStatusMessage, setGeoStatusMessage] = useState<string | null>(null);
  const [completedGeoIds, setCompletedGeoIds] = useState<string[]>(() =>
    loadCompletedGeoMissionsToday()
  );
  const [observedConstellations, setObservedConstellations] = useState<string[]>(() =>
    loadObservedConstellationsToday()
  );
  const [activeQuizMissionId, setActiveQuizMissionId] = useState<string | null>(null);
  const [quizFeedbackById, setQuizFeedbackById] = useState<Record<string, 'wrong' | 'right'>>({});

  useEffect(() => {
    const sync = () => setProgress(loadCareerProgress());
    const syncGeo = () => setGeoLocation(getEffectiveGeolocation());
    const syncGeoMissions = () => {
      setCompletedGeoIds(loadCompletedGeoMissionsToday());
      setObservedConstellations(loadObservedConstellationsToday());
    };
    window.addEventListener('astroma:career-updated', sync);
    window.addEventListener('astroma:geo-updated', syncGeo);
    window.addEventListener('astroma:geo-mission-updated', syncGeoMissions);
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('astroma:career-updated', sync);
      window.removeEventListener('astroma:geo-updated', syncGeo);
      window.removeEventListener('astroma:geo-mission-updated', syncGeoMissions);
      window.removeEventListener('focus', sync);
    };
  }, []);

  // Refresh local sky telemetry every 30s while expanded
  useEffect(() => {
    const timer = window.setInterval(() => {
      setGeoClock(new Date());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const geoSnapshot = useMemo(
    () => computeContextualGeoMissions(geoLocation, geoClock),
    [geoLocation, geoClock]
  );

  const handleRequestBrowserGeolocation = () => {
    if (!navigator.geolocation) {
      setGeoStatusMessage(
        isEn
          ? 'Browser geolocation is unavailable. Select a reference observatory below.'
          : 'Géolocalisation navigateur indisponible. Choisissez un observatoire de référence.'
      );
      return;
    }
    soundEngine.playClickSound();
    setGeoLoading(true);
    setGeoStatusMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoLoading(false);
        const lat = Math.round(position.coords.latitude * 1000) / 1000;
        const lng = Math.round(position.coords.longitude * 1000) / 1000;
        const nextLoc: SavedUserGeolocation = {
          id: 'user_gps',
          name: isEn ? 'Current GPS Position' : 'Ma Position GPS',
          country: isEn ? 'Live coordinates' : 'Coordonnées en direct',
          latitude: lat,
          longitude: lng,
          elevationM: Math.round(position.coords.altitude || 40),
          accuracyM: Math.round(position.coords.accuracy || 0),
          source: 'gps',
          updatedAt: Date.now(),
        };
        setGeoLocation(nextLoc);
        setGeoClock(new Date());
        saveUserGeolocation(nextLoc);
        setGeoStatusMessage(
          isEn
            ? `GPS locked (${formatCoordPair(lat, lng)}). Contextual sky targets updated.`
            : `Position GPS acquise (${formatCoordPair(lat, lng)}). Cibles célestes actualisées.`
        );
      },
      (err) => {
        setGeoLoading(false);
        const msg =
          err.code === err.PERMISSION_DENIED
            ? isEn
              ? 'Location permission denied. Reference coordinates remain active.'
              : 'Autorisation GPS refusée. Les coordonnées de référence restent actives.'
            : isEn
            ? 'Unable to acquire GPS signal. Use the observatory selector.'
            : 'Signal GPS indisponible. Utilisez le sélecteur de ville ci-contre.';
        setGeoStatusMessage(msg);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleSelectPresetLocation = (locId: string) => {
    const found = POPULAR_LOCATIONS.find((l) => l.id === locId);
    if (!found) return;
    soundEngine.playClickSound();
    const nextLoc: SavedUserGeolocation = {
      ...found,
      source: 'preset',
      updatedAt: Date.now(),
    };
    setGeoLocation(nextLoc);
    setGeoClock(new Date());
    saveUserGeolocation(nextLoc);
    setGeoStatusMessage(null);
  };

  const handleAnswerGeoVerification = (
    mission: ContextualGeoMission,
    selectedOptionId: string
  ) => {
    if (selectedOptionId === mission.verification.correctOptionId) {
      soundEngine.playVoiceSuccess();
      setQuizFeedbackById((prev) => ({ ...prev, [mission.id]: 'right' }));
      const res = completeGeoMissionWithXp(mission.id, mission.xpReward);
      if (res.newlyCompleted) {
        setProgress(res.state);
        setCompletedGeoIds(loadCompletedGeoMissionsToday());
      }
      setActiveQuizMissionId(null);
    } else {
      soundEngine.playClickSound();
      setQuizFeedbackById((prev) => ({ ...prev, [mission.id]: 'wrong' }));
    }
  };

  const handleClaimObservedGeoMission = (mission: ContextualGeoMission) => {
    soundEngine.playVoiceSuccess();
    const res = completeGeoMissionWithXp(mission.id, mission.xpReward);
    if (res.newlyCompleted) {
      setProgress(res.state);
      setCompletedGeoIds(loadCompletedGeoMissionsToday());
    }
  };

  const rank = getAstronautRank(progress.xp);
  const rankRange = Math.max(1, rank.nextXp - rank.minXp);
  const rankPct = Math.min(
    100,
    Math.round(((progress.xp - rank.minXp) / rankRange) * 100)
  );

  const completedGeoCount = geoSnapshot.missions.filter((m) =>
    completedGeoIds.includes(m.id)
  ).length;
  const totalDailyAndGeoCount =
    DAILY_ENGAGEMENT_OBJECTIVES.length + geoSnapshot.missions.length;

  const completedObjectivesCount =
    DAILY_ENGAGEMENT_OBJECTIVES.filter(
      (obj) =>
        progress.claimedObjectiveIds.includes(obj.id) ||
        getObjectiveCurrentCount(obj, progress) >= obj.targetCount
    ).length + completedGeoCount;

  const handleClaimObjective = (obj: DailyEngagementObjective) => {
    soundEngine.playVoiceSuccess();
    const res = claimDailyObjectiveReward(obj);
    if (res.claimed) {
      setProgress(res.state);
    }
  };

  return (
    <section
      aria-label={isEn ? 'Missions & Daily Objectives' : 'Missions & Objectifs Quotidiens'}
      className={`my-4 rounded-3xl border-2 p-5 sm:p-6 shadow-xl backdrop-blur-md transition-colors ${
        isLight
          ? 'bg-gradient-to-br from-white/95 via-amber-50/75 to-cyan-50/75 border-amber-300/90'
          : 'bg-gradient-to-br from-[#0e1424]/95 via-[#13192b]/95 to-[#0a101d]/95 border-amber-500/45 shadow-[0_0_30px_rgba(245,158,11,0.12)]'
      }`}
    >
      {/* Top Mission Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-700/30">
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className="w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0"
            style={{
              borderColor: rank.color,
              backgroundColor: `${rank.color}20`,
              color: rank.color,
            }}
          >
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-orbitron uppercase tracking-widest">
              <span className="font-bold text-amber-500">
                {isEn ? 'Mission Control' : 'Centre de Missions'}
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="font-mono tabular-nums text-cyan-400 font-semibold">
                {completedObjectivesCount}/{totalDailyAndGeoCount}{' '}
                {isEn ? 'daily & geo goals' : 'objectifs du jour'}
              </span>
            </div>
            <h2
              className={`text-lg sm:text-xl font-black font-orbitron mt-0.5 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isEn
                ? 'Daily Missions & Explorer Challenges'
                : 'Missions Quotidiennes & Défis Spatiaux'}
            </h2>
          </div>
        </div>

        {/* Right Telemetry Metrics + Collapse Toggle */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`flex items-center gap-4 px-3.5 py-2 rounded-xl border font-mono tabular-nums text-xs ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-950/85 border-slate-800'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              <div>
                <div className="text-[10px] uppercase text-slate-400 leading-none">
                  {isEn ? `Lv.${rank.level}` : `Niv.${rank.level}`}
                </div>
                <div className="font-bold text-amber-400">{progress.xp} XP</div>
              </div>
            </div>

            <div className={`h-6 w-px ${isLight ? 'bg-slate-200' : 'bg-slate-800'}`} />

            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-400" />
              <div>
                <div className="text-[10px] uppercase text-slate-400 leading-none">
                  {isEn ? 'Streak' : 'Série'}
                </div>
                <div className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {progress.streakDays} {isEn ? 'd' : 'j'}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setIsExpanded((prev) => !prev);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-semibold cursor-pointer transition-colors ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'
                : 'bg-slate-900/90 border-slate-700 text-slate-200 hover:border-amber-400'
            }`}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            <span>{isExpanded ? (isEn ? 'Minimize' : 'Réduire') : (isEn ? 'Expand' : 'Afficher')}</span>
          </button>
        </div>
      </div>

      {/* Rank XP Bar */}
      <div className="mt-3 mb-4">
        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums mb-1">
          <span className={isLight ? 'text-slate-600 font-semibold' : 'text-slate-300 font-semibold'}>
            {isEn ? rank.titleEn : rank.titleFr}
          </span>
          <span className="text-slate-400">
            {progress.xp} / {rank.nextXp} XP
          </span>
        </div>
        <div className={`w-full h-2 rounded-full overflow-hidden ${isLight ? 'bg-slate-200' : 'bg-slate-800'}`}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${rankPct}%`,
              background: `linear-gradient(90deg, ${rank.color}, #f59e0b)`,
            }}
          />
        </div>
      </div>

      {isExpanded && (
        <>
          {/* Mission Sub-Navigation Tabs (Daily Goals + Migrated Career Challenges) */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setActiveTab('objectives');
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-orbitron font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                activeTab === 'objectives'
                  ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-md'
                  : isLight
                  ? 'bg-white text-slate-700 border-slate-300 hover:border-amber-400'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-amber-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isEn ? 'Daily Objectives' : 'Objectifs Quotidiens'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setActiveTab('calendar');
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-orbitron font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                activeTab === 'calendar'
                  ? 'bg-violet-500 text-white border-violet-300 shadow-md'
                  : isLight
                  ? 'bg-white text-slate-700 border-slate-300 hover:border-violet-400'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-violet-400'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>{isEn ? 'Weekly Calendar' : 'Calendrier Hebdo'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setActiveTab('daily');
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-orbitron font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                activeTab === 'daily'
                  ? 'bg-orange-500 text-slate-950 border-orange-300 shadow-md'
                  : isLight
                  ? 'bg-white text-slate-700 border-slate-300 hover:border-orange-400'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-orange-400'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{isEn ? 'Planetary Challenges' : 'Défis d’Exploration'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setActiveTab('team');
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-orbitron font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                activeTab === 'team'
                  ? 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-md'
                  : isLight
                  ? 'bg-white text-slate-700 border-slate-300 hover:border-cyan-400'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-cyan-400'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{isEn ? 'Team Challenges' : 'Défis d’Équipe'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setActiveTab('community');
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-orbitron font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                activeTab === 'community'
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-md'
                  : isLight
                  ? 'bg-white text-slate-700 border-slate-300 hover:border-emerald-400'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-emerald-400'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>{isEn ? 'Community Challenges' : 'Défis de Communauté'}</span>
            </button>
          </div>

          {/* TAB 1: DAILY ENGAGEMENT OBJECTIVES + CONTEXTUAL GEOLOCATION MISSIONS */}
          {activeTab === 'objectives' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
                {DAILY_ENGAGEMENT_OBJECTIVES.map((obj) => {
                  const rawCount = getObjectiveCurrentCount(obj, progress);
                  const currentCount = Math.min(obj.targetCount, rawCount);
                  const pct = Math.round((currentCount / obj.targetCount) * 100);
                  const isReady = currentCount >= obj.targetCount;
                  const isClaimed = progress.claimedObjectiveIds.includes(obj.id);

                  return (
                    <div
                      key={obj.id}
                      className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all ${
                        isClaimed
                          ? isLight
                            ? 'bg-emerald-50/90 border-emerald-300'
                            : 'bg-emerald-950/25 border-emerald-500/40'
                          : isReady
                          ? isLight
                            ? 'bg-amber-50 border-amber-400 shadow-md'
                            : 'bg-amber-950/30 border-amber-400/70 shadow-md'
                          : isLight
                          ? 'bg-white border-slate-200 hover:border-amber-300'
                          : 'bg-slate-950/75 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums mb-1.5">
                          <span className="font-bold text-amber-400">+{obj.xpReward} XP</span>
                          <span className={isReady ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                            {currentCount} / {obj.targetCount}
                          </span>
                        </div>

                        <h3
                          className={`text-sm font-bold font-orbitron leading-snug ${
                            isLight ? 'text-slate-900' : 'text-white'
                          }`}
                        >
                          {isEn ? obj.titleEn : obj.titleFr}
                        </h3>

                        <p
                          className={`text-xs mt-1.5 leading-relaxed ${
                            isLight ? 'text-slate-600' : 'text-slate-300'
                          }`}
                        >
                          {isEn ? obj.descriptionEn : obj.descriptionFr}
                        </p>

                        {/* Progress bar */}
                        <div
                          className={`w-full h-1.5 rounded-full mt-3 overflow-hidden ${
                            isLight ? 'bg-slate-200' : 'bg-slate-800'
                          }`}
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isReady || isClaimed ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-700/30">
                        {isClaimed ? (
                          <div className="flex items-center gap-1.5 text-xs font-orbitron font-bold text-emerald-400 py-1">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>{isEn ? 'Completed today' : 'Validé aujourd’hui'}</span>
                          </div>
                        ) : isReady ? (
                          <button
                            type="button"
                            onClick={() => handleClaimObjective(obj)}
                            className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors"
                          >
                            {isEn ? `Claim +${obj.xpReward} XP` : `Réclamer +${obj.xpReward} XP`}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playWarpSound();
                              onNavigateView(obj.actionView);
                            }}
                            className={`w-full flex items-center justify-between py-2 px-3 rounded-xl border text-xs font-orbitron font-semibold cursor-pointer transition-colors ${
                              isLight
                                ? 'bg-slate-100 hover:bg-amber-100 border-slate-300 text-slate-800'
                                : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-cyan-300'
                            }`}
                          >
                            <span>{isEn ? obj.actionLabelEn : obj.actionLabelFr}</span>
                            <ChevronRight className="w-4 h-4 shrink-0" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* GEOLOCATION CONTEXTUAL OBJECTIVES PANEL */}
              <div
                className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                  isLight
                    ? 'bg-cyan-50/75 border-cyan-300/80'
                    : 'bg-slate-950/70 border-cyan-500/35'
                }`}
              >
                <div className="flex flex-wrap items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-700/30">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-orbitron uppercase tracking-wider">
                      <span className="inline-flex items-center gap-1.5 font-bold text-cyan-400">
                        <MapPin className="w-3.5 h-3.5" />
                        {isEn
                          ? 'Geolocation Sky Missions'
                          : 'Objectifs Contextuels Géolocalisés'}
                      </span>
                      <span aria-hidden="true" className="text-slate-500">·</span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {geoLocation.source === 'gps'
                          ? isEn
                            ? 'Browser GPS'
                            : 'GPS Navigateur'
                          : isEn
                          ? 'Reference Observatory'
                          : 'Position de référence'}{' '}
                        ({geoLocation.name})
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums text-slate-400">
                      <span className={isLight ? 'text-slate-800 font-semibold' : 'text-slate-200 font-semibold'}>
                        {formatCoordPair(geoLocation.latitude, geoLocation.longitude)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>TSL {geoSnapshot.lstFormatted}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {isEn ? 'Sun' : 'Soleil'} {geoSnapshot.sunAltitudeDeg}° ({geoSnapshot.skyState})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {geoSnapshot.moonPhaseName} ({geoSnapshot.moonIlluminationPercent}%)
                      </span>
                    </div>
                  </div>

                  {/* GPS Action + Observatory Preset Fallback */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRequestBrowserGeolocation}
                      disabled={geoLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-orbitron font-bold text-[11px] uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      <LocateFixed className={`w-3.5 h-3.5 ${geoLoading ? 'animate-spin' : ''}`} />
                      <span>
                        {geoLoading
                          ? isEn
                            ? 'Locating...'
                            : 'Localisation...'
                          : isEn
                          ? 'Use My Position'
                          : 'Utiliser ma position'}
                      </span>
                    </button>

                    <select
                      aria-label={isEn ? 'Select observatory' : 'Choisir un observatoire'}
                      value={geoLocation.source === 'preset' ? geoLocation.id : ''}
                      onChange={(e) => {
                        if (e.target.value) handleSelectPresetLocation(e.target.value);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono cursor-pointer ${
                        isLight
                          ? 'bg-white border-slate-300 text-slate-800'
                          : 'bg-slate-900 border-slate-700 text-slate-200'
                      }`}
                    >
                      {geoLocation.source === 'gps' && (
                        <option value="">
                          {isEn ? 'GPS Active' : 'GPS Actif'}
                        </option>
                      )}
                      {POPULAR_LOCATIONS.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name} ({loc.latitude > 0 ? `${loc.latitude.toFixed(1)}°N` : `${Math.abs(loc.latitude).toFixed(1)}°S`})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {geoStatusMessage && (
                  <p className="mt-2 text-xs font-mono text-cyan-400">{geoStatusMessage}</p>
                )}

                {/* Live visible constellations telemetry strip */}
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-slate-400">
                  <span className="uppercase font-orbitron font-semibold text-cyan-400">
                    {isEn ? 'Visible above horizon:' : 'Constellations visibles ici :'}
                  </span>
                  {geoSnapshot.visibleConstellations.slice(0, 4).map((vc, idx) => (
                    <React.Fragment key={vc.id}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span className={isLight ? 'text-slate-700' : 'text-slate-200'}>
                        {vc.name} ({vc.altitudeDeg}° {vc.compassDirection})
                      </span>
                    </React.Fragment>
                  ))}
                </div>

                {/* Contextual Geolocation Mission Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 mt-4">
                  {geoSnapshot.missions.map((mission) => {
                    const isDone = completedGeoIds.includes(mission.id);
                    const isObservedInGuide =
                      Boolean(mission.targetConstellationId) &&
                      observedConstellations.includes(mission.targetConstellationId!);
                    const isQuizOpen = activeQuizMissionId === mission.id;
                    const feedback = quizFeedbackById[mission.id];

                    return (
                      <div
                        key={mission.id}
                        className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-colors ${
                          isDone
                            ? isLight
                              ? 'bg-emerald-50/90 border-emerald-300'
                              : 'bg-emerald-950/25 border-emerald-500/45'
                            : isLight
                            ? 'bg-white border-slate-200'
                            : 'bg-slate-900/80 border-slate-800'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums mb-1.5">
                            <span className="font-bold text-amber-400">+{mission.xpReward} XP</span>
                            <span className="text-cyan-400 flex items-center gap-1">
                              <Navigation className="w-3 h-3" />
                              {mission.kind === 'constellation'
                                ? isEn
                                  ? 'Sky Target'
                                  : 'Cible Stellaire'
                                : mission.kind === 'hemisphere'
                                ? isEn
                                  ? 'Latitude Anchor'
                                  : 'Repère Polaire'
                                : isEn
                                ? 'Local Window'
                                : 'Conditions Ciel'}
                            </span>
                          </div>

                          <h3
                            className={`text-sm font-bold font-orbitron leading-snug ${
                              isLight ? 'text-slate-900' : 'text-white'
                            }`}
                          >
                            {isEn ? mission.titleEn : mission.titleFr}
                          </h3>

                          <div className="mt-1.5 text-[11px] font-mono tabular-nums text-cyan-400">
                            {isEn ? mission.telemetryLineEn : mission.telemetryLineFr}
                          </div>

                          <p
                            className={`text-xs mt-1.5 leading-relaxed ${
                              isLight ? 'text-slate-600' : 'text-slate-300'
                            }`}
                          >
                            {isEn ? mission.descriptionEn : mission.descriptionFr}
                          </p>

                          <p className="text-[11px] mt-1.5 text-slate-400 leading-relaxed">
                            {isEn ? mission.howToHintEn : mission.howToHintFr}
                          </p>

                          {/* Inline Quick Verification Quiz */}
                          {isQuizOpen && !isDone && (
                            <div
                              className={`mt-3 p-3 rounded-xl border ${
                                isLight
                                  ? 'bg-slate-50 border-slate-300'
                                  : 'bg-slate-950/90 border-cyan-500/35'
                              }`}
                            >
                              <p
                                className={`text-xs font-semibold mb-2 ${
                                  isLight ? 'text-slate-900' : 'text-white'
                                }`}
                              >
                                {isEn ? mission.verification.questionEn : mission.verification.questionFr}
                              </p>
                              <div className="space-y-1.5">
                                {mission.verification.options.map((opt) => (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => handleAnswerGeoVerification(mission, opt.id)}
                                    className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                                      isLight
                                        ? 'bg-white border-slate-300 hover:border-cyan-500 text-slate-800'
                                        : 'bg-slate-900 border-slate-700 hover:border-cyan-400 text-slate-200'
                                    }`}
                                  >
                                    {isEn ? opt.labelEn : opt.labelFr}
                                  </button>
                                ))}
                              </div>
                              {feedback === 'wrong' && (
                                <p className="mt-2 text-[11px] text-rose-400 font-mono">
                                  {isEn
                                    ? 'Incorrect reading — inspect the telemetry or Sky Guide.'
                                    : 'Indice incorrect — vérifiez la télémétrie ou le Guide du Ciel.'}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="pt-2 border-t border-slate-700/30 space-y-2">
                          {isDone ? (
                            <div className="flex items-center gap-1.5 text-xs font-orbitron font-bold text-emerald-400 py-1">
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              <span>
                                {isEn ? 'Geo-objective completed' : 'Objectif géolocalisé validé'}
                              </span>
                            </div>
                          ) : isObservedInGuide ? (
                            <button
                              type="button"
                              onClick={() => handleClaimObservedGeoMission(mission)}
                              className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors"
                            >
                              {isEn
                                ? `Observed! Claim +${mission.xpReward} XP`
                                : `Repérée ! Réclamer +${mission.xpReward} XP`}
                            </button>
                          ) : (
                            <div className="flex flex-col sm:flex-row gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playClickSound();
                                  setActiveQuizMissionId((prev) =>
                                    prev === mission.id ? null : mission.id
                                  );
                                }}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-orbitron font-bold text-[11px] uppercase tracking-wider cursor-pointer transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5 shrink-0" />
                                <span>{isEn ? 'Identify' : 'Identifier'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playWarpSound();
                                  onNavigateView('sky-guide');
                                }}
                                className={`flex-1 inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl border text-[11px] font-orbitron font-semibold cursor-pointer transition-colors ${
                                  isLight
                                    ? 'bg-slate-100 hover:bg-cyan-100 border-slate-300 text-slate-800'
                                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                                }`}
                              >
                                <span>{isEn ? 'Sky Guide' : 'Guide du Ciel'}</span>
                                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INTERACTIVE WEEKLY CALENDAR */}
          {activeTab === 'calendar' && (
            <MissionWeeklyCalendarTab
              isEn={isEn}
              isLight={isLight}
              progress={progress}
              onProgressChange={setProgress}
              onNavigateView={onNavigateView}
              onExplorePlanet={onExplorePlanet}
            />
          )}

          {/* TAB 3: TRANSFERRED PLANETARY CHALLENGES */}
          {activeTab === 'daily' && (
            <CareerDailyChallengesTab
              isEn={isEn}
              isLight={isLight}
              progress={progress}
              onProgressChange={setProgress}
              onExplorePlanet={onExplorePlanet}
            />
          )}

          {/* TAB 4: TRANSFERRED TEAM CHALLENGES */}
          {activeTab === 'team' && <TeamChallengesTab isEn={isEn} isLight={isLight} />}

          {/* TAB 5: TRANSFERRED COMMUNITY CHALLENGES */}
          {activeTab === 'community' && <CommunityChallengesTab isEn={isEn} isLight={isLight} />}
        </>
      )}
    </section>
  );
};
