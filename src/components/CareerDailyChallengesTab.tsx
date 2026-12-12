import React from 'react';
import {
  Compass,
  CheckCircle2,
  Award,
  Sparkles,
  Rocket,
  Globe,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import {
  CareerProgressState,
  DailyChallenge,
  EXPLORABLE_WORLDS_CATALOG,
  claimDailyChallengeReward,
  getAstronautRank,
  getDailyChallengesForToday,
} from '../data/careerChallengesData';

interface CareerDailyChallengesTabProps {
  isEn: boolean;
  isLight: boolean;
  progress: CareerProgressState;
  onProgressChange: (next: CareerProgressState) => void;
  onExplorePlanet?: (planetId: string) => void;
}

export const CareerDailyChallengesTab: React.FC<CareerDailyChallengesTabProps> = ({
  isEn,
  isLight,
  progress,
  onProgressChange,
  onExplorePlanet,
}) => {
  const dailyChallenges = getDailyChallengesForToday();
  const rank = getAstronautRank(progress.xp);
  const rankRange = Math.max(1, rank.nextXp - rank.minXp);
  const rankPct = Math.min(
    100,
    Math.round(((progress.xp - rank.minXp) / rankRange) * 100)
  );

  const handleClaim = (challenge: DailyChallenge) => {
    soundEngine.playVoiceSuccess();
    const res = claimDailyChallengeReward(challenge);
    if (res.claimed) {
      onProgressChange(res.state);
    }
  };

  return (
    <div className="space-y-6">
      {/* Astronaut XP & Rank Progress Card */}
      <div
        className={`p-5 sm:p-6 rounded-2xl border-2 shadow-xl ${
          isLight
            ? 'bg-gradient-to-r from-amber-50 via-white to-cyan-50 border-amber-300'
            : 'bg-gradient-to-r from-[#161229]/90 via-slate-900/95 to-[#0b1b2b]/90 border-amber-500/40'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center border-2 shrink-0"
              style={{
                borderColor: rank.color,
                backgroundColor: `${rank.color}22`,
                color: rank.color,
              }}
            >
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-orbitron uppercase tracking-wider text-amber-400">
                {isEn ? `Rank Level ${rank.level}` : `Grade Spatial Niveau ${rank.level}`}
              </div>
              <h3
                className={`text-lg sm:text-xl font-black font-orbitron ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {isEn ? rank.titleEn : rank.titleFr}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-5 text-right font-orbitron">
            <div>
              <div className="text-[10px] uppercase text-slate-400">
                {isEn ? 'Experience' : 'Expérience'}
              </div>
              <div className="text-xl font-black text-amber-400">{progress.xp} XP</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-400">
                {isEn ? 'Worlds Explored' : 'Astres Explorés'}
              </div>
              <div className="text-xl font-black text-cyan-400">
                {progress.exploredPlanets.length} / {EXPLORABLE_WORLDS_CATALOG.length}
              </div>
            </div>
          </div>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-800/80 overflow-hidden border border-slate-700/60">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${rankPct}%`,
              background: `linear-gradient(90deg, ${rank.color}, #f59e0b)`,
            }}
          />
        </div>
        <div className="flex items-center justify-between mt-1.5 text-[11px] font-mono text-slate-400">
          <span>
            {progress.xp} / {rank.nextXp} XP
          </span>
          <span>
            {isEn
              ? '+60 XP each new planet explored · Bonus XP for completing Daily Missions'
              : '+60 XP par nouvelle planète explorée · Bonus XP sur chaque Défi Quotidien'}
          </span>
        </div>
      </div>

      {/* Daily Exploration Challenges Grid */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h4
            className={`text-base sm:text-lg font-bold font-orbitron flex items-center gap-2 ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>
              {isEn
                ? 'Daily Planetary Exploration Challenges'
                : 'Défis Quotidiens d’Exploration Planétaire'}
            </span>
          </h4>
          <span className="text-xs font-mono text-slate-400">
            {isEn
              ? 'Visit target worlds in 360° Exploration or 3D Solar System to unlock rewards'
              : 'Visitez les astres cibles en Exploration 360° ou Schéma 3D pour débloquer les XP'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dailyChallenges.map((ch) => {
            const visitedCount = ch.targetPlanets.filter((pid) =>
              progress.exploredPlanets.includes(pid)
            ).length;
            const isCompleted = visitedCount === ch.targetPlanets.length;
            const isClaimed = progress.claimedDailyIds.includes(ch.id);

            return (
              <div
                key={ch.id}
                className={`p-5 rounded-2xl border-2 transition-all flex flex-col justify-between gap-4 ${
                  isClaimed
                    ? isLight
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : 'bg-emerald-950/25 border-emerald-500/40'
                    : isLight
                      ? 'bg-white border-slate-200 hover:border-amber-400'
                      : 'bg-slate-900/85 border-slate-800 hover:border-amber-400/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-orbitron font-bold uppercase tracking-wider text-amber-400">
                      {ch.badgeLabel} · +{ch.xpReward} XP
                    </span>
                    <span className="text-xs font-mono text-cyan-400 font-bold">
                      {visitedCount} / {ch.targetPlanets.length}
                    </span>
                  </div>

                  <h5
                    className={`text-base font-bold font-orbitron mb-1.5 ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {isEn ? ch.titleEn : ch.titleFr}
                  </h5>

                  <p
                    className={`text-xs leading-relaxed mb-3 ${
                      isLight ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    {isEn ? ch.descriptionEn : ch.descriptionFr}
                  </p>

                  {/* Target Planets with Quick Explore Jump */}
                  <div className="flex flex-wrap gap-2">
                    {ch.targetPlanets.map((pid) => {
                      const world = EXPLORABLE_WORLDS_CATALOG.find((w) => w.id === pid);
                      const done = progress.exploredPlanets.includes(pid);
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => {
                            if (onExplorePlanet) {
                              soundEngine.playWarpSound();
                              onExplorePlanet(pid);
                            }
                          }}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-orbitron font-semibold transition-all cursor-pointer whitespace-nowrap ${
                            done
                              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                              : isLight
                                ? 'bg-slate-100 hover:bg-amber-100 border-slate-300 text-slate-800'
                                : 'bg-slate-950/90 hover:bg-slate-800 border-slate-700 text-slate-200'
                          }`}
                          title={
                            isEn
                              ? `Explore ${world?.nameEn || pid} in 360°`
                              : `Explorer ${world?.nameFr || pid} à 360°`
                          }
                        >
                          {done ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Compass className="w-3.5 h-3.5 text-amber-400" />
                          )}
                          <span>{isEn ? world?.nameEn : world?.nameFr}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between gap-2">
                  {isClaimed ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-orbitron font-bold text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isEn ? 'XP Claimed Today' : 'Récompense Réclamée'}</span>
                    </span>
                  ) : isCompleted ? (
                    <button
                      type="button"
                      onClick={() => handleClaim(ch)}
                      className="w-full py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md"
                    >
                      {isEn
                        ? `Claim +${ch.xpReward} XP Reward`
                        : `Réclamer +${ch.xpReward} XP`}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const nextPlanet = ch.targetPlanets.find(
                          (pid) => !progress.exploredPlanets.includes(pid)
                        );
                        if (nextPlanet && onExplorePlanet) {
                          soundEngine.playWarpSound();
                          onExplorePlanet(nextPlanet);
                        }
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-orbitron font-bold text-xs uppercase tracking-wider cursor-pointer"
                    >
                      <Rocket className="w-3.5 h-3.5" />
                      <span>
                        {isEn ? 'Launch 360° Exploration' : 'Explorer Maintenant (360°)'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Planetary Exploration Atlas Checklist */}
      <div
        className={`p-5 rounded-2xl border ${
          isLight
            ? 'bg-white border-slate-200'
            : 'bg-slate-900/75 border-slate-800'
        }`}
      >
        <div className="flex items-center gap-2 mb-3">
          <Globe className="w-4 h-4 text-cyan-400" />
          <h4
            className={`text-sm font-orbitron font-bold uppercase tracking-wider ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            {isEn ? '14-World Exploration Passport' : 'Passeport d’Exploration des 14 Mondes'}
          </h4>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {EXPLORABLE_WORLDS_CATALOG.map((world) => {
            const visited = progress.exploredPlanets.includes(world.id);
            return (
              <button
                key={world.id}
                type="button"
                onClick={() => {
                  if (onExplorePlanet) {
                    soundEngine.playWarpSound();
                    onExplorePlanet(world.id);
                  }
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  visited
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                    : isLight
                      ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                      : 'bg-slate-950/80 hover:bg-slate-800 border-slate-800 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: world.color }}
                  />
                  {visited && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <div className="text-xs font-orbitron font-bold truncate">
                  {isEn ? world.nameEn : world.nameFr}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
