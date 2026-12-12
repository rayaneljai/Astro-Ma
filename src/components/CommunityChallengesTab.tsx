import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Globe2,
  Award,
  Send,
  Sparkles,
  CheckCircle2,
  Lock,
  Trophy,
  MapPin,
  Users,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useAuth } from '../context/AuthContext';

export interface CommunityReport {
  id: string;
  observerName: string;
  location: string;
  summary: string;
  contributionPoints: number;
  createdAt: number;
}

export interface CommunityContributor {
  observerName: string;
  location: string;
  points: number;
}

export interface ExclusiveBadgeInfo {
  id: string;
  name: string;
  nameEn: string;
  rarity: 'Rare' | 'Épique' | 'Légendaire';
  motif: 'meteor' | 'eclipse' | 'aurora' | 'lunar';
  description: string;
  descriptionEn: string;
}

export interface CommunityEventCampaign {
  id: string;
  title: string;
  titleEn: string;
  eventWindow: string;
  eventWindowEn: string;
  category: 'meteor' | 'eclipse' | 'aurora' | 'lunar';
  unitLabel: string;
  unitLabelEn: string;
  summary: string;
  summaryEn: string;
  targetGoal: number;
  currentProgress: number;
  participantCount: number;
  badge: ExclusiveBadgeInfo;
  reports: CommunityReport[];
  topContributors: CommunityContributor[];
  unlockedBy: string[];
}

interface CommunityChallengesTabProps {
  isEn: boolean;
  isLight: boolean;
}

const LOCAL_BADGES_KEY = 'astroma_community_badges_v1';

const BadgeEmblemSvg: React.FC<{
  motif: ExclusiveBadgeInfo['motif'];
  unlocked: boolean;
}> = ({ motif, unlocked }) => {
  const stroke = unlocked ? '#fbbf24' : '#64748b';
  const accent = unlocked ? '#22d3ee' : '#475569';

  return (
    <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" fill="none">
      <polygon
        points="32,4 58,18 58,46 32,60 6,46 6,18"
        stroke={stroke}
        strokeWidth="2.2"
        fill={unlocked ? 'rgba(245, 158, 11, 0.14)' : 'rgba(15, 23, 42, 0.7)'}
      />
      {motif === 'meteor' && (
        <>
          <line x1="16" y1="44" x2="46" y2="18" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="20" y1="30" x2="36" y2="16" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="46" cy="18" r="4" fill={stroke} />
        </>
      )}
      {motif === 'eclipse' && (
        <>
          <circle cx="32" cy="32" r="14" stroke={stroke} strokeWidth="2" />
          <circle cx="35" cy="32" r="10.5" fill="#090d1a" stroke={accent} strokeWidth="1.4" />
        </>
      )}
      {motif === 'aurora' && (
        <>
          <path d="M16 40 Q24 22 32 32 T48 22" stroke="#34d399" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M18 46 Q26 30 34 38 T46 30" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {motif === 'lunar' && (
        <>
          <path
            d="M36 18 A14 14 0 1 0 46 42 A11 11 0 1 1 36 18 Z"
            stroke={stroke}
            strokeWidth="2"
            fill={unlocked ? 'rgba(251, 191, 36, 0.25)' : 'none'}
          />
          <circle cx="26" cy="30" r="2" fill={accent} />
        </>
      )}
    </svg>
  );
};

export const CommunityChallengesTab: React.FC<CommunityChallengesTabProps> = ({
  isEn,
  isLight,
}) => {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<CommunityEventCampaign[]>([]);
  const [onlineObservers, setOnlineObservers] = useState<number>(1);
  const [wsLive, setWsLive] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<string>('global-meteor-watch');

  const [observerName, setObserverName] = useState<string>(
    () => user?.name || localStorage.getItem('astroma_squad_callsign') || 'Explorateur'
  );
  const [observerLocation, setObserverLocation] = useState<string>(
    () => localStorage.getItem('astroma_community_location') || 'Paris, France'
  );
  const [reportText, setReportText] = useState<string>('');
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_BADGES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [statusBanner, setStatusBanner] = useState<string>('');

  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (user?.name) setObserverName(user.name);
  }, [user?.name]);

  const fetchInitial = useCallback(async () => {
    try {
      const resp = await fetch('/api/community');
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data.campaigns)) {
          setCampaigns(data.campaigns);
        }
        if (typeof data.onlineObservers === 'number') {
          setOnlineObservers(Math.max(1, data.onlineObservers));
        }
      }
    } catch {
      // non-blocking
    }
  }, []);

  useEffect(() => {
    fetchInitial();
  }, [fetchInitial]);

  useEffect(() => {
    let unmounted = false;
    let timer: ReturnType<typeof setTimeout>;

    const connect = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/community-challenges`);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsLive(true);
        ws.send(
          JSON.stringify({
            type: 'community:join',
            observerName,
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'community:state') {
            if (Array.isArray(msg.campaigns)) setCampaigns(msg.campaigns);
            if (typeof msg.onlineObservers === 'number') {
              setOnlineObservers(Math.max(1, msg.onlineObservers));
            }
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = () => {
        setWsLive(false);
        if (!unmounted) {
          timer = setTimeout(connect, 2500);
        }
      };

      ws.onerror = () => ws.close();
    };

    connect();
    return () => {
      unmounted = true;
      clearTimeout(timer);
      wsRef.current?.close();
    };
  }, []);

  const persistIdentity = () => {
    localStorage.setItem('astroma_squad_callsign', observerName.trim() || 'Observateur');
    localStorage.setItem('astroma_community_location', observerLocation.trim() || 'Terre');
  };

  const contribute = async (campaignId: string, amount: number, summary?: string) => {
    persistIdentity();
    soundEngine.playVoiceSuccess();
    const payload = {
      observerName: observerName.trim() || 'Observateur',
      location: observerLocation.trim() || 'Terre',
      amount,
      summary,
    };

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'community:contribute',
          campaignId,
          ...payload,
        })
      );
      setStatusBanner(
        isEn
          ? `Recorded +${amount} shared community points!`
          : `+${amount} contributions ajoutées à l’effort mondial !`
      );
      setTimeout(() => setStatusBanner(''), 3500);
      return;
    }

    const resp = await fetch(`/api/community/campaigns/${campaignId}/contribute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data.campaigns)) setCampaigns(data.campaigns);
      setStatusBanner(
        isEn
          ? `Recorded +${amount} shared community points!`
          : `+${amount} contributions ajoutées à l’effort mondial !`
      );
      setTimeout(() => setStatusBanner(''), 3500);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCampaign || !reportText.trim()) return;
    const text = reportText.trim();
    setReportText('');
    await contribute(activeCampaign.id, 15, text);
  };

  const handleClaimBadge = async (campaign: CommunityEventCampaign) => {
    if (campaign.currentProgress < campaign.targetGoal) return;
    soundEngine.playVoiceSuccess();
    const cleanName = observerName.trim() || 'Observateur';

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'community:claim_badge',
          campaignId: campaign.id,
          observerName: cleanName,
        })
      );
    } else {
      const resp = await fetch(`/api/community/campaigns/${campaign.id}/claim-badge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ observerName: cleanName }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data.campaigns)) setCampaigns(data.campaigns);
      }
    }

    if (!unlockedBadges.includes(campaign.badge.id)) {
      const next = [...unlockedBadges, campaign.badge.id];
      setUnlockedBadges(next);
      try {
        localStorage.setItem(LOCAL_BADGES_KEY, JSON.stringify(next));
      } catch {
        // ignore storage restrictions
      }
    }
    setStatusBanner(
      isEn
        ? `Exclusive badge unlocked: ${campaign.badge.nameEn}!`
        : `Badge exclusif débloqué : ${campaign.badge.name} !`
    );
    setTimeout(() => setStatusBanner(''), 4000);
  };

  const activeCampaign =
    campaigns.find((c) => c.id === selectedId) || campaigns[0] || null;

  return (
    <div className="space-y-6">
      {/* Global Live Status & Observer Identity */}
      <div
        className={`p-5 rounded-xl border ${
          isLight
            ? 'bg-white border-slate-200'
            : 'bg-slate-900/90 border-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-1">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
                <Globe2 className="w-4 h-4" />
                {isEn ? 'Global Community Observatory' : 'Réseau Mondial d’Observation'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-cyan-400">
                {wsLive ? '● Synchro Temps Réel' : 'Synchro Serveur'} ({onlineObservers} connecté{onlineObservers > 1 ? 's' : ''})
              </span>
            </div>
            <h3
              className={`text-lg sm:text-xl font-bold font-orbitron ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isEn
                ? 'Global Astronomical Community Challenges'
                : 'Défis de Communauté & Badges d’Événements Réels'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={observerName}
              onChange={(e) => setObserverName(e.target.value)}
              placeholder="Votre nom d’observateur"
              className={`px-3 py-1.5 rounded-lg border text-xs w-40 ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
              }`}
            />
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={observerLocation}
                onChange={(e) => setObserverLocation(e.target.value)}
                placeholder="Ville / Pays"
                className={`pl-8 pr-3 py-1.5 rounded-lg border text-xs w-40 ${
                  isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Exclusive Collectible Badges Vault */}
        <div className="mt-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <Award className="w-4 h-4" />
              <span>
                {isEn
                  ? 'Exclusive Event Badges Vault'
                  : 'Coffre des Badges Exclusifs d’Événements'}
              </span>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {campaigns.filter(
                (c) =>
                  unlockedBadges.includes(c.badge.id) ||
                  c.unlockedBy.some(
                    (n) => n.toLowerCase() === observerName.trim().toLowerCase()
                  )
              ).length}{' '}
              / {campaigns.length} débloqué(s)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {campaigns.map((camp) => {
              const goalReached = camp.currentProgress >= camp.targetGoal;
              const isClaimed =
                unlockedBadges.includes(camp.badge.id) ||
                camp.unlockedBy.some(
                  (n) => n.toLowerCase() === observerName.trim().toLowerCase()
                );

              return (
                <div
                  key={camp.badge.id}
                  className={`p-3.5 rounded-xl border flex items-center gap-3 ${
                    isClaimed
                      ? 'bg-amber-500/10 border-amber-400/60'
                      : isLight
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-slate-950/75 border-slate-800'
                  }`}
                >
                  <BadgeEmblemSvg motif={camp.badge.motif} unlocked={isClaimed} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                      <span>{camp.badge.rarity}</span>
                      <span aria-hidden="true">·</span>
                      {isClaimed ? (
                        <span className="text-emerald-400 font-semibold">Débloqué</span>
                      ) : goalReached ? (
                        <span className="text-amber-400 font-semibold">Prêt à réclamer</span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Verrouillé
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-xs font-bold leading-snug truncate ${
                        isLight ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {isEn ? camp.badge.nameEn : camp.badge.name}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {statusBanner && (
        <div className="px-4 py-2.5 rounded-xl border border-emerald-400/50 bg-emerald-950/50 text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      {/* Split Layout: Campaigns List / Shared Live Event Room */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Global Campaigns List */}
        <div className="lg:col-span-5 space-y-3">
          {campaigns.map((camp) => {
            const pct = Math.min(
              100,
              Math.round((camp.currentProgress / Math.max(1, camp.targetGoal)) * 100)
            );
            const selected = activeCampaign?.id === camp.id;
            const goalMet = camp.currentProgress >= camp.targetGoal;

            return (
              <button
                key={camp.id}
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setSelectedId(camp.id);
                }}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  selected
                    ? isLight
                      ? 'bg-emerald-50 border-emerald-500'
                      : 'bg-slate-800/95 border-emerald-400'
                    : isLight
                      ? 'bg-white border-slate-200 hover:border-slate-300'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono mb-1">
                  <span className="text-emerald-400 font-semibold">
                    {isEn ? camp.eventWindowEn : camp.eventWindow}
                  </span>
                  <span className="font-bold tabular-nums text-amber-400">{pct}%</span>
                </div>
                <h4
                  className={`text-sm font-bold font-orbitron mb-2 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {isEn ? camp.titleEn : camp.title}
                </h4>

                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      goalMet
                        ? 'bg-gradient-to-r from-amber-400 to-emerald-400'
                        : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
                  <span>
                    {camp.currentProgress} / {camp.targetGoal}{' '}
                    {isEn ? camp.unitLabelEn : camp.unitLabel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3 h-3" /> {camp.participantCount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Active Global Event Contribution Console */}
        {activeCampaign && (
          <div
            className={`lg:col-span-7 p-5 sm:p-6 rounded-xl border space-y-5 ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'
            }`}
          >
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-emerald-400 font-semibold">
                  {isEn ? activeCampaign.eventWindowEn : activeCampaign.eventWindow}
                </span>
                <span className="tabular-nums text-amber-400 font-bold">
                  {activeCampaign.currentProgress} / {activeCampaign.targetGoal}{' '}
                  {isEn ? activeCampaign.unitLabelEn : activeCampaign.unitLabel}
                </span>
              </div>

              <h4
                className={`text-xl font-bold font-orbitron ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {isEn ? activeCampaign.titleEn : activeCampaign.title}
              </h4>

              <p
                className={`text-xs sm:text-sm leading-relaxed ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                {isEn ? activeCampaign.summaryEn : activeCampaign.summary}
              </p>
            </div>

            {/* Collective Contributions & Badge Unlock Action */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                {isEn
                  ? 'Log Your Observation to the Global Total'
                  : 'Contribuer à l’Objectif Collectif Mondial'}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => contribute(activeCampaign.id, 5)}
                  className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs cursor-pointer whitespace-nowrap"
                >
                  +5 Observation œil nu
                </button>
                <button
                  type="button"
                  onClick={() => contribute(activeCampaign.id, 15)}
                  className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs cursor-pointer whitespace-nowrap"
                >
                  +15 Capture HUD / Jumelles
                </button>
                <button
                  type="button"
                  onClick={() => contribute(activeCampaign.id, 25)}
                  className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer whitespace-nowrap"
                >
                  +25 Session Télescope complète
                </button>
              </div>
            </div>

            {/* Exclusive Badge Claim Box */}
            <div
              className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${
                activeCampaign.currentProgress >= activeCampaign.targetGoal
                  ? 'bg-amber-500/10 border-amber-400/60'
                  : isLight
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-slate-950/75 border-slate-800'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <BadgeEmblemSvg
                  motif={activeCampaign.badge.motif}
                  unlocked={activeCampaign.currentProgress >= activeCampaign.targetGoal}
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-amber-400 uppercase font-semibold">
                    Badge exclusif · {activeCampaign.badge.rarity}
                  </div>
                  <div
                    className={`text-sm font-bold font-orbitron ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {isEn ? activeCampaign.badge.nameEn : activeCampaign.badge.name}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isEn ? activeCampaign.badge.descriptionEn : activeCampaign.badge.description}
                  </p>
                </div>
              </div>

              {unlockedBadges.includes(activeCampaign.badge.id) ||
              activeCampaign.unlockedBy.some(
                (n) => n.toLowerCase() === observerName.trim().toLowerCase()
              ) ? (
                <span className="px-3.5 py-2 rounded-lg bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-xs font-semibold whitespace-nowrap">
                  Débloqué dans votre profil ✓
                </span>
              ) : (
                <button
                  type="button"
                  disabled={activeCampaign.currentProgress < activeCampaign.targetGoal}
                  onClick={() => handleClaimBadge(activeCampaign)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeCampaign.currentProgress >= activeCampaign.targetGoal
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {activeCampaign.currentProgress >= activeCampaign.targetGoal
                    ? 'Débloquer le badge exclusif'
                    : `Encore ${Math.max(0, activeCampaign.targetGoal - activeCampaign.currentProgress)} requis`}
                </button>
              )}
            </div>

            {/* Global Leaderboard */}
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-2">
                <Trophy className="w-3.5 h-3.5" />
                <span>Observateurs Contributeurs</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeCampaign.topContributors.slice(0, 8).map((c, idx) => (
                  <span
                    key={`${c.observerName}-${idx}`}
                    className={`px-3 py-1 rounded-lg border text-xs font-mono tabular-nums ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-800'
                        : 'bg-slate-950 border-slate-800 text-slate-200'
                    }`}
                  >
                    {c.observerName} ({c.location}) · <strong className="text-emerald-400">{c.points}</strong>
                  </span>
                ))}
              </div>
            </div>

            {/* Live Worldwide Field Reports */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Rapports d’Observation Mondiaux en Direct (+15 pts)</span>
              </div>

              <form onSubmit={handleSubmitReport} className="flex items-center gap-2">
                <input
                  type="text"
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  placeholder="Partagez votre observation (ex. 12 perséides vues vers le Nord-Est)..."
                  className={`flex-1 px-3 py-2 rounded-lg border text-xs ${
                    isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-white'
                  }`}
                />
                <button
                  type="submit"
                  disabled={!reportText.trim()}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Publier</span>
                </button>
              </form>

              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {activeCampaign.reports.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Soyez le premier observateur mondial à publier un rapport pour cet événement.
                  </p>
                ) : (
                  activeCampaign.reports.map((rep) => (
                    <div
                      key={rep.id}
                      className={`p-3 rounded-lg border text-xs ${
                        isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-slate-950/75 border-slate-800 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-emerald-400 mb-0.5">
                        <span>
                          <strong>{rep.observerName}</strong> · {rep.location}
                        </span>
                        <span className="text-amber-400">+{rep.contributionPoints} pts</span>
                      </div>
                      <p className="leading-relaxed">{rep.summary}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
