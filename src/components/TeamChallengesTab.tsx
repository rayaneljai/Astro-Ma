import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Users,
  CheckSquare,
  Square,
  Plus,
  Send,
  Trophy,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useAuth } from '../context/AuthContext';

interface TeamTask {
  id: string;
  label: string;
  labelEn: string;
  points: number;
  completed: boolean;
  completedBy?: string;
  completedAt?: number;
}

interface TeamNote {
  id: string;
  author: string;
  text: string;
  createdAt: number;
}

interface TeamContribution {
  memberName: string;
  points: number;
}

export interface TeamChallengeMission {
  id: string;
  title: string;
  titleEn: string;
  domain: 'Lunaires' | 'Exoplanètes' | 'Mars' | 'Héliophysique' | 'Système Solaire';
  difficulty: 'Stratégique' | 'Avancé' | 'Critique';
  summary: string;
  summaryEn: string;
  targetPoints: number;
  currentPoints: number;
  tasks: TeamTask[];
  notes: TeamNote[];
  contributors: TeamContribution[];
  createdBy: string;
}

interface OnlineSquadMember {
  clientId: string;
  name: string;
  role: string;
  joinedAt: number;
}

interface TeamChallengesTabProps {
  isEn: boolean;
  isLight: boolean;
}

const SQUAD_ROLES = [
  'Commandant de Mission',
  'Astrophysicien(ne)',
  'Ingénieur Orbital',
  'Spécialiste Charge Utile',
  'Analyste Exobiologie',
];

export const TeamChallengesTab: React.FC<TeamChallengesTabProps> = ({
  isEn,
  isLight,
}) => {
  const { user } = useAuth();
  const [missions, setMissions] = useState<TeamChallengeMission[]>([]);
  const [onlineMembers, setOnlineMembers] = useState<OnlineSquadMember[]>([]);
  const [selectedMissionId, setSelectedMissionId] = useState<string>('artemis-lunar-base');
  const [callsign, setCallsign] = useState<string>(
    () => user?.name || localStorage.getItem('astroma_squad_callsign') || 'Cmdt. Explorer'
  );
  const [squadRole, setSquadRole] = useState<string>(SQUAD_ROLES[0]);
  const [wsConnected, setWsConnected] = useState(false);

  const [noteInput, setNoteInput] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newDomain, setNewDomain] = useState<TeamChallengeMission['domain']>('Exoplanètes');
  const [newTargetPoints, setNewTargetPoints] = useState(400);
  const [newTasksText, setNewTasksText] = useState('');

  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (user?.name) {
      setCallsign(user.name);
    }
  }, [user?.name]);

  const fetchInitialTeams = useCallback(async () => {
    try {
      const resp = await fetch('/api/teams');
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data.missions)) {
          setMissions(data.missions);
          if (
            data.missions.length > 0 &&
            !data.missions.some((m: TeamChallengeMission) => m.id === selectedMissionId)
          ) {
            setSelectedMissionId(data.missions[0].id);
          }
        }
        if (Array.isArray(data.onlineMembers)) {
          setOnlineMembers(data.onlineMembers);
        }
      }
    } catch {
      // non-blocking
    }
  }, [selectedMissionId]);

  useEffect(() => {
    fetchInitialTeams();
  }, [fetchInitialTeams]);

  // Connect live WebSocket for cooperative team synchronization
  useEffect(() => {
    let closedByUnmount = false;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    const connect = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/team-challenges`);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
        ws.send(
          JSON.stringify({
            type: 'team:join',
            name: callsign,
            role: squadRole,
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'team:state') {
            if (Array.isArray(msg.missions)) {
              setMissions(msg.missions);
            }
            if (Array.isArray(msg.onlineMembers)) {
              setOnlineMembers(msg.onlineMembers);
            }
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        if (!closedByUnmount) {
          reconnectTimer = setTimeout(connect, 2500);
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    connect();
    return () => {
      closedByUnmount = true;
      clearTimeout(reconnectTimer);
      wsRef.current?.close();
    };
  }, []);

  const sendWsOrRest = async (
    wsPayload: Record<string, unknown>,
    restPath: string,
    restBody: Record<string, unknown>
  ) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(wsPayload));
      return;
    }
    const resp = await fetch(restPath, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(restBody),
    });
    if (resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data.missions)) {
        setMissions(data.missions);
      }
    }
  };

  const handleUpdateIdentity = () => {
    soundEngine.playClickSound();
    const clean = callsign.trim() || 'Astronaute';
    localStorage.setItem('astroma_squad_callsign', clean);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'team:join',
          name: clean,
          role: squadRole,
        })
      );
    }
  };

  const activeMission =
    missions.find((m) => m.id === selectedMissionId) || missions[0] || null;

  const handleToggleTask = async (missionId: string, taskId: string) => {
    soundEngine.playClickSound();
    await sendWsOrRest(
      {
        type: 'team:toggle_task',
        missionId,
        taskId,
        memberName: callsign,
      },
      `/api/teams/missions/${missionId}/tasks/${taskId}/toggle`,
      { memberName: callsign }
    );
  };

  const handleContributePoints = async (missionId: string, points: number) => {
    soundEngine.playVoiceSuccess();
    await sendWsOrRest(
      {
        type: 'team:contribute',
        missionId,
        memberName: callsign,
        points,
      },
      `/api/teams/missions/${missionId}/contribute`,
      { memberName: callsign, points }
    );
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMission || !noteInput.trim()) return;
    soundEngine.playClickSound();
    const text = noteInput.trim();
    setNoteInput('');
    await sendWsOrRest(
      {
        type: 'team:note',
        missionId: activeMission.id,
        author: callsign,
        text,
      },
      `/api/teams/missions/${activeMission.id}/notes`,
      { author: callsign, text }
    );
  };

  const handleCreateMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;
    soundEngine.playVoiceSuccess();
    const tasks = newTasksText
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);

    await sendWsOrRest(
      {
        type: 'team:create_mission',
        title: newTitle.trim(),
        summary: newSummary.trim(),
        domain: newDomain,
        difficulty: 'Avancé',
        targetPoints: newTargetPoints,
        createdBy: callsign,
        tasks,
      },
      '/api/teams/missions',
      {
        title: newTitle.trim(),
        summary: newSummary.trim(),
        domain: newDomain,
        difficulty: 'Avancé',
        targetPoints: newTargetPoints,
        createdBy: callsign,
        tasks,
      }
    );

    setNewTitle('');
    setNewSummary('');
    setNewTasksText('');
    setShowCreateForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Cooperative Squad Header & Identity Bar */}
      <div
        className={`p-5 rounded-2xl border-2 shadow-xl ${
          isLight
            ? 'bg-gradient-to-r from-indigo-50 via-white to-cyan-50 border-indigo-300'
            : 'bg-gradient-to-r from-[#0e1530]/95 via-slate-900/95 to-[#091c26]/95 border-cyan-500/40'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-700/50">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-orbitron font-bold uppercase tracking-wider text-cyan-400">
              <Users className="w-4 h-4" />
              <span>
                {isEn
                  ? 'Shared Cooperative Research Dashboard'
                  : 'Tableau de Bord Coopératif Partagé'}
              </span>
              <span className="text-slate-500">·</span>
              <span className={wsConnected ? 'text-emerald-400' : 'text-amber-400'}>
                {wsConnected
                  ? isEn
                    ? 'Live Sync'
                    : 'Synchro Temps Réel'
                  : isEn
                    ? 'REST Sync'
                    : 'Synchro Serveur'}
              </span>
            </div>
            <h3
              className={`text-lg sm:text-xl font-black font-orbitron mt-1 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isEn
                ? 'Team Space Research Challenges'
                : 'Défis d’Équipe & Recherche Spatiale Collective'}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setShowCreateForm((prev) => !prev);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{isEn ? 'New Team Mission' : 'Nouvelle Mission d’Équipe'}</span>
          </button>
        </div>

        {/* Squad Callsign & Online Members */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={callsign}
              onChange={(e) => setCallsign(e.target.value)}
              placeholder={isEn ? 'Your callsign...' : 'Votre indicatif...'}
              className={`px-3 py-1.5 rounded-xl border text-xs font-orbitron w-40 ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-900'
                  : 'bg-slate-950/90 border-slate-700 text-white'
              }`}
            />
            <select
              value={squadRole}
              onChange={(e) => setSquadRole(e.target.value)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-inter ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-800'
                  : 'bg-slate-950/90 border-slate-700 text-slate-200'
              }`}
            >
              {SQUAD_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleUpdateIdentity}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap"
            >
              {isEn ? 'Set Callsign' : 'Valider Profil'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] font-orbitron text-slate-400 mr-1">
              {isEn ? `Online Crew (${onlineMembers.length}):` : `Équipage Connecté (${onlineMembers.length}) :`}
            </span>
            {onlineMembers.slice(0, 6).map((m) => (
              <span
                key={m.clientId}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[11px] font-mono"
                title={m.role}
              >
                {m.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Expandable Create Team Mission Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateMission}
          className={`p-5 rounded-2xl border-2 space-y-3 ${
            isLight
              ? 'bg-white border-cyan-400'
              : 'bg-slate-900/95 border-cyan-500/50'
          }`}
        >
          <div className="text-sm font-orbitron font-bold text-cyan-400 uppercase">
            {isEn ? 'Launch Cooperative Mission' : 'Lancer une Mission de Recherche Collective'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={isEn ? 'Mission title...' : 'Titre de la mission...'}
              className={`sm:col-span-2 px-3 py-2 rounded-xl border text-xs ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900'
                  : 'bg-slate-950 border-slate-700 text-white'
              }`}
            />
            <select
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value as TeamChallengeMission['domain'])}
              className={`px-3 py-2 rounded-xl border text-xs ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900'
                  : 'bg-slate-950 border-slate-700 text-white'
              }`}
            >
              <option value="Exoplanètes">Exoplanètes</option>
              <option value="Lunaires">Lunaires</option>
              <option value="Mars">Mars</option>
              <option value="Héliophysique">Héliophysique</option>
              <option value="Système Solaire">Système Solaire</option>
            </select>
          </div>
          <textarea
            required
            rows={2}
            value={newSummary}
            onChange={(e) => setNewSummary(e.target.value)}
            placeholder={
              isEn
                ? 'Scientific objective and mission brief...'
                : 'Objectif scientifique et protocole d’équipe...'
            }
            className={`w-full px-3 py-2 rounded-xl border text-xs ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-900'
                : 'bg-slate-950 border-slate-700 text-white'
            }`}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
            <textarea
              rows={3}
              value={newTasksText}
              onChange={(e) => setNewTasksText(e.target.value)}
              placeholder={
                isEn
                  ? 'Optional sub-objectives (one per line)...'
                  : 'Sous-objectifs (un par ligne, optionnel)...'
              }
              className={`sm:col-span-2 px-3 py-2 rounded-xl border text-xs ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900'
                  : 'bg-slate-950 border-slate-700 text-white'
              }`}
            />
            <div className="space-y-2">
              <label className="block text-[11px] font-orbitron text-slate-400">
                {isEn ? 'Target Points' : 'Objectif Points'} : {newTargetPoints}
                <input
                  type="range"
                  min={250}
                  max={1000}
                  step={50}
                  value={newTargetPoints}
                  onChange={(e) => setNewTargetPoints(Number(e.target.value))}
                  className="w-full accent-cyan-400 mt-1"
                />
              </label>
              <button
                type="submit"
                className="w-full py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-orbitron font-bold text-xs uppercase cursor-pointer"
              >
                {isEn ? 'Deploy Mission' : 'Déployer la Mission'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Main Split Dashboard: Left Missions List / Right Shared Control Room */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Cooperative Missions Roster */}
        <div className="lg:col-span-5 space-y-3">
          {missions.map((mission) => {
            const pct = Math.min(
              100,
              Math.round((mission.currentPoints / Math.max(1, mission.targetPoints)) * 100)
            );
            const isSelected = activeMission?.id === mission.id;
            const doneTasks = mission.tasks.filter((t) => t.completed).length;

            return (
              <button
                key={mission.id}
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setSelectedMissionId(mission.id);
                }}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                  isSelected
                    ? isLight
                      ? 'bg-cyan-50 border-cyan-500 shadow-lg'
                      : 'bg-cyan-950/35 border-cyan-400 shadow-lg'
                    : isLight
                      ? 'bg-white border-slate-200 hover:border-cyan-300'
                      : 'bg-slate-900/80 border-slate-800 hover:border-cyan-500/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-orbitron mb-1">
                  <span className="text-cyan-400 font-bold uppercase">
                    {mission.domain} · {mission.difficulty}
                  </span>
                  <span className="font-mono text-emerald-400 font-bold">{pct}%</span>
                </div>
                <h4
                  className={`text-sm font-black font-orbitron mb-1.5 ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {isEn ? mission.titleEn : mission.title}
                </h4>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>
                    {mission.currentPoints} / {mission.targetPoints} pts
                  </span>
                  <span>
                    {doneTasks}/{mission.tasks.length} {isEn ? 'objectives' : 'objectifs'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Active Cooperative Mission Shared Workspace */}
        {activeMission && (
          <div
            className={`lg:col-span-7 p-5 rounded-2xl border-2 space-y-5 ${
              isLight
                ? 'bg-white border-slate-200'
                : 'bg-slate-900/85 border-slate-800'
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <span className="text-xs font-orbitron font-bold text-cyan-400 uppercase">
                  {activeMission.domain} · {activeMission.currentPoints} / {activeMission.targetPoints} pts
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleContributePoints(activeMission.id, 25)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-orbitron font-bold text-[11px] cursor-pointer whitespace-nowrap"
                  >
                    +25 pts {isEn ? 'Analysis' : 'Analyse'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleContributePoints(activeMission.id, 50)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-[11px] cursor-pointer whitespace-nowrap"
                  >
                    +50 pts {isEn ? 'Telemetry' : 'Télémétrie'}
                  </button>
                </div>
              </div>
              <h4
                className={`text-xl font-black font-orbitron ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {isEn ? activeMission.titleEn : activeMission.title}
              </h4>
              <p
                className={`text-xs mt-1.5 leading-relaxed ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                {isEn ? activeMission.summaryEn : activeMission.summary}
              </p>
            </div>

            {/* Shared Objectives Checklist */}
            <div>
              <div className="flex items-center gap-2 text-xs font-orbitron font-bold uppercase text-amber-400 mb-2.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {isEn ? 'Cooperative Research Objectives' : 'Objectifs de Recherche Partagés'}
                </span>
              </div>
              <div className="space-y-2">
                {activeMission.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => handleToggleTask(activeMission.id, task.id)}
                    className={`w-full flex items-start justify-between gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      task.completed
                        ? 'bg-emerald-500/12 border-emerald-400/45 text-emerald-200'
                        : isLight
                          ? 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                          : 'bg-slate-950/75 hover:bg-slate-800/80 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-xs font-semibold">
                          {isEn ? task.labelEn : task.label}
                        </div>
                        {task.completedBy && (
                          <div className="text-[10px] font-mono text-emerald-400 mt-0.5">
                            {isEn ? 'Completed by' : 'Validé par'} {task.completedBy}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-orbitron font-bold text-amber-400 shrink-0">
                      +{task.points}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Contributors Leaderboard */}
            <div>
              <div className="flex items-center gap-2 text-xs font-orbitron font-bold uppercase text-cyan-400 mb-2">
                <Trophy className="w-3.5 h-3.5" />
                <span>{isEn ? 'Top Contributors' : 'Contributeurs de l’Équipe'}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeMission.contributors.length === 0 ? (
                  <span className="text-xs text-slate-400">
                    {isEn
                      ? 'Be the first scientist to contribute!'
                      : 'Soyez le premier chercheur à contribuer !'}
                  </span>
                ) : (
                  activeMission.contributors.map((c, idx) => (
                    <span
                      key={`${c.memberName}-${idx}`}
                      className={`px-3 py-1 rounded-xl border text-xs font-mono ${
                        isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-800'
                          : 'bg-slate-950/80 border-slate-800 text-slate-200'
                      }`}
                    >
                      {c.memberName} · <strong className="text-amber-400">{c.points} pts</strong>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Shared Tactical Feed */}
            <div className="pt-3 border-t border-slate-800/60">
              <div className="flex items-center gap-2 text-xs font-orbitron font-bold uppercase text-purple-400 mb-2">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{isEn ? 'Shared Lab Notes' : 'Notes de Laboratoire Partagées'}</span>
              </div>

              <form onSubmit={handleAddNote} className="flex items-center gap-2 mb-3">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Post spectral reading, observation or coordination note...'
                      : 'Publier une mesure spectrale ou note de coordination...'
                  }
                  className={`flex-1 px-3 py-2 rounded-xl border text-xs ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900'
                      : 'bg-slate-950 border-slate-700 text-white'
                  }`}
                />
                <button
                  type="submit"
                  disabled={!noteInput.trim()}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white text-xs font-orbitron font-bold cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Post' : 'Envoyer'}</span>
                </button>
              </form>

              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {activeMission.notes.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    {isEn ? 'No tactical notes yet.' : 'Aucune note partagée pour cette mission.'}
                  </p>
                ) : (
                  activeMission.notes.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded-xl border text-xs ${
                        isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-800'
                          : 'bg-slate-950/75 border-slate-800 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400 mb-0.5">
                        <strong>{n.author}</strong>
                        <span>{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="leading-relaxed">{n.text}</p>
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
