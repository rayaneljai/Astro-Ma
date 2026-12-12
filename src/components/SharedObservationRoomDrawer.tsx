import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Radio,
  Users,
  Send,
  X,
  HelpCircle,
  CheckCircle2,
  Heart,
  MessageSquare,
  Camera,
  Video,
  VideoOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { soundEngine } from '../utils/audio';

export interface ObservationHelpComment {
  id: string;
  author: string;
  tag: 'Identification' | 'Réglage Optique' | 'Conseil Ciel';
  text: string;
  createdAt: number;
}

export interface SharedObservationCapture {
  id: string;
  broadcasterName: string;
  location: string;
  imageDataUrl: string;
  targetName: string;
  arFilter: string;
  azimuth: number;
  altitude: number;
  caption: string;
  helpRequested: boolean;
  helpResolved: boolean;
  applauseCount: number;
  comments: ObservationHelpComment[];
  createdAt: number;
}

export interface RoomObserverPresence {
  clientId: string;
  observerName: string;
  location: string;
  targetLabel: string;
  isStreaming: boolean;
  joinedAt: number;
}

interface SharedObservationRoomDrawerProps {
  isOpen: boolean;
  isEn: boolean;
  onClose: () => void;
  observerLocation: string;
  currentTargetName: string;
  currentArFilter: string;
  currentAzimuth: number;
  currentAltitude: number;
  onCaptureLiveFrame: () => string | null;
  onNotifyToast: (msg: string) => void;
}

function formatFilterLabel(filter: string, isEn: boolean): string {
  if (filter === 'stellar-age') return isEn ? 'Stellar Age' : 'Âge Stellaire';
  if (filter === 'cosmic-distance') return isEn ? 'Distance (ly)' : 'Distance (al)';
  if (filter === '3d-scene') return isEn ? '3D Observatory' : 'Observatoire 3D';
  return isEn ? 'Natural Spectrum' : 'Spectre Naturel';
}

function formatTimeAgo(ts: number, isEn: boolean): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return isEn ? 'Just now' : 'À l’instant';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return isEn ? `${min}m ago` : `il y a ${min} min`;
  const hrs = Math.floor(min / 60);
  return isEn ? `${hrs}h ago` : `il y a ${hrs} h`;
}

export const SharedObservationRoomDrawer: React.FC<SharedObservationRoomDrawerProps> = ({
  isOpen,
  isEn,
  onClose,
  observerLocation,
  currentTargetName,
  currentArFilter,
  currentAzimuth,
  currentAltitude,
  onCaptureLiveFrame,
  onNotifyToast,
}) => {
  const { user } = useAuth();

  const [captures, setCaptures] = useState<SharedObservationCapture[]>([]);
  const [onlineObservers, setOnlineObservers] = useState<RoomObserverPresence[]>([]);
  const [onlineCount, setOnlineCount] = useState<number>(1);
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [observerName, setObserverName] = useState<string>(
    () => user?.name || 'Astronome-AM'
  );
  const [locationInput, setLocationInput] = useState<string>(observerLocation);
  const [caption, setCaption] = useState<string>('');
  const [helpRequested, setHelpRequested] = useState<boolean>(false);
  const [autoStreamActive, setAutoStreamActive] = useState<boolean>(false);
  const [feedFilter, setFeedFilter] = useState<'all' | 'help'>('all');

  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyTag, setReplyTag] =
    useState<ObservationHelpComment['tag']>('Identification');
  const [replyText, setReplyText] = useState<string>('');
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (user?.name) {
      setObserverName(user.name);
    }
  }, [user?.name]);

  useEffect(() => {
    if (observerLocation) {
      setLocationInput(observerLocation);
    }
  }, [observerLocation]);

  const loadRestRoom = useCallback(async () => {
    try {
      const res = await fetch('/api/observation-room');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.captures)) setCaptures(data.captures);
      if (Array.isArray(data.onlineObservers)) setOnlineObservers(data.onlineObservers);
      if (typeof data.onlineCount === 'number') setOnlineCount(data.onlineCount);
    } catch {
      // non-blocking
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Connect real WebSocket when Shared View drawer is open
  useEffect(() => {
    if (!isOpen) return;

    let unmounted = false;
    loadRestRoom();

    const connectWs = () => {
      if (unmounted) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/shared-observation`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (unmounted) return;
        setWsConnected(true);
        ws.send(
          JSON.stringify({
            type: 'room:presence',
            observerName,
            location: locationInput,
            targetLabel: currentTargetName,
            isStreaming: autoStreamActive,
          })
        );
      };

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(String(evt.data));
          if (msg.type === 'room:state') {
            if (Array.isArray(msg.captures)) setCaptures(msg.captures);
            if (Array.isArray(msg.onlineObservers)) setOnlineObservers(msg.onlineObservers);
            if (typeof msg.onlineCount === 'number') setOnlineCount(msg.onlineCount);
            setIsLoading(false);
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (unmounted) return;
        setWsConnected(false);
        reconnectTimerRef.current = setTimeout(connectWs, 3000);
      };

      ws.onerror = () => {
        setWsConnected(false);
      };
    };

    connectWs();

    return () => {
      unmounted = true;
      setAutoStreamActive(false);
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [isOpen, loadRestRoom]);

  // Sync presence metadata on changes
  useEffect(() => {
    if (!isOpen || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(
      JSON.stringify({
        type: 'room:presence',
        observerName,
        location: locationInput,
        targetLabel: currentTargetName,
        isStreaming: autoStreamActive,
      })
    );
  }, [
    isOpen,
    observerName,
    locationInput,
    currentTargetName,
    autoStreamActive,
  ]);

  const sendBroadcastCapture = useCallback(
    async (customCaption?: string) => {
      const dataUrl = onCaptureLiveFrame();
      if (!dataUrl) {
        onNotifyToast(
          isEn
            ? 'Unable to capture optical view right now.'
            : 'Impossible de capturer la vue optique pour le moment.'
        );
        return;
      }

      setIsBroadcasting(true);
      const captureId = `cap-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const payload = {
        id: captureId,
        broadcasterName: observerName.trim() || 'Observateur',
        location: locationInput.trim() || 'Terre',
        imageDataUrl: dataUrl,
        targetName: currentTargetName,
        arFilter: currentArFilter,
        azimuth: currentAzimuth,
        altitude: currentAltitude,
        caption: (customCaption ?? caption).trim(),
        helpRequested,
      };

      try {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(
            JSON.stringify({
              type: 'capture:broadcast',
              ...payload,
            })
          );
        } else {
          const res = await fetch('/api/observation-room/broadcast', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            await loadRestRoom();
          }
        }
        soundEngine.playVoiceSuccess();
        if (customCaption === undefined) {
          setCaption('');
          onNotifyToast(
            isEn
              ? 'Live view broadcasted to the virtual observation room!'
              : 'Vue diffusée en direct dans la salle d’observation virtuelle !'
          );
        }
      } catch {
        onNotifyToast(
          isEn
            ? 'Broadcast failed — please retry.'
            : 'Échec de la diffusion — veuillez réessayer.'
        );
      } finally {
        setIsBroadcasting(false);
      }
    },
    [
      onCaptureLiveFrame,
      observerName,
      locationInput,
      currentTargetName,
      currentArFilter,
      currentAzimuth,
      currentAltitude,
      caption,
      helpRequested,
      isEn,
      loadRestRoom,
      onNotifyToast,
    ]
  );

  // Live auto-stream interval ONLY when user explicitly activates Live Stream mode
  useEffect(() => {
    if (!isOpen || !autoStreamActive) return;
    sendBroadcastCapture(
      isEn ? 'Live optical stream frame' : 'Flux d’observation en direct'
    );
    const timer = setInterval(() => {
      sendBroadcastCapture(
        isEn ? 'Live optical stream frame' : 'Flux d’observation en direct'
      );
    }, 15000);
    return () => clearInterval(timer);
  }, [isOpen, autoStreamActive, isEn, sendBroadcastCapture]);

  const handleSendHelpReply = async (captureId: string) => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    soundEngine.playClickSound();
    const commentId = `hlp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const payload = {
      captureId,
      commentId,
      author: observerName.trim() || 'Astronome',
      tag: replyTag,
      text: trimmed,
    };

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'capture:help',
          ...payload,
        })
      );
    } else {
      await fetch(`/api/observation-room/captures/${captureId}/help`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      await loadRestRoom();
    }

    setReplyText('');
    setReplyOpenId(null);
  };

  const handleApplaud = async (captureId: string) => {
    soundEngine.playClickSound();
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'capture:applaud', captureId }));
    } else {
      await fetch(`/api/observation-room/captures/${captureId}/applaud`, {
        method: 'POST',
      });
      await loadRestRoom();
    }
  };

  const handleResolveHelp = async (captureId: string) => {
    soundEngine.playClickSound();
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'capture:resolve', captureId }));
    } else {
      await fetch(`/api/observation-room/captures/${captureId}/resolve`, {
        method: 'POST',
      });
      await loadRestRoom();
    }
  };

  if (!isOpen) return null;

  const displayedCaptures =
    feedFilter === 'help'
      ? captures.filter((c) => c.helpRequested && !c.helpResolved)
      : captures;

  return (
    <div className="fixed inset-y-4 right-4 z-[99996] w-[calc(100%-2rem)] sm:w-[440px] max-h-[calc(100vh-7.5rem)] flex flex-col rounded-2xl bg-slate-950/95 border border-cyan-500/45 backdrop-blur-xl text-white shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-900/75">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-400 shrink-0" />
            <h3 className="font-orbitron font-bold text-sm text-white truncate">
              {isEn ? 'Shared Observation Room' : 'Salle d’Observation Virtuelle'}
            </h3>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 mt-0.5">
            <span className={wsConnected ? 'text-emerald-400' : 'text-amber-300'}>
              {wsConnected
                ? isEn
                  ? '● Live Sync'
                  : '● Direct WebSocket'
                : isEn
                ? '▲ Reconnecting'
                : '▲ Reconnexion'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums flex items-center gap-1">
              <Users className="w-3 h-3 text-cyan-400" />
              {onlineCount} {isEn ? 'online' : 'en ligne'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClickSound();
            onClose();
          }}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          aria-label={isEn ? 'Close Shared View' : 'Fermer Vue Partagée'}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Live Broadcaster Composer */}
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-orbitron font-bold text-cyan-300">
              {isEn ? 'Broadcast Live View' : 'Diffuser votre vue optique'}
            </span>
            <span className="text-[11px] font-mono text-slate-400 truncate">
              {currentTargetName}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={observerName}
              onChange={(e) => setObserverName(e.target.value)}
              placeholder={isEn ? 'Your name' : 'Votre pseudo'}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white outline-none focus:border-cyan-400"
            />
            <input
              type="text"
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              placeholder={isEn ? 'Observatory / City' : 'Ville / Site'}
              className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white outline-none focus:border-cyan-400"
            />
          </div>

          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={
              isEn
                ? 'Add observation notes or ask for star ID help...'
                : 'Note d’observation ou question d’identification...'
            }
            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white outline-none focus:border-cyan-400"
          />

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={helpRequested}
              onChange={(e) => setHelpRequested(e.target.checked)}
              className="accent-amber-400 cursor-pointer"
            />
            <span>
              {isEn
                ? 'Request real-time community help / identification'
                : 'Demander de l’aide d’identification / réglage en direct'}
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              disabled={isBroadcasting}
              onClick={() => sendBroadcastCapture()}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-orbitron font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>
                {isBroadcasting
                  ? isEn
                    ? 'Sending...'
                    : 'Diffusion...'
                  : isEn
                  ? 'Broadcast Frame'
                  : 'Diffuser la Capture'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setAutoStreamActive((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-bold cursor-pointer transition-colors whitespace-nowrap ${
                autoStreamActive
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                  : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-emerald-400'
              }`}
              title={
                isEn
                  ? 'Stream a live frame every 15s to the room'
                  : 'Diffuser un flux continu toutes les 15s'
              }
            >
              {autoStreamActive ? (
                <Video className="w-3.5 h-3.5" />
              ) : (
                <VideoOff className="w-3.5 h-3.5" />
              )}
              <span>{autoStreamActive ? 'Live 15s' : isEn ? 'Auto Stream' : 'Flux Live'}</span>
            </button>
          </div>
        </div>

        {/* Connected Observers Strip */}
        {onlineObservers.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[11px] font-orbitron text-slate-400 uppercase tracking-wider">
              {isEn ? 'Observers in Room' : 'Observateurs connectés'}
            </div>
            <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-300">
              {onlineObservers.map((obs) => (
                <span
                  key={obs.clientId}
                  className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 font-mono"
                >
                  {obs.observerName}
                  {obs.isStreaming ? ' · LIVE' : ''}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Feed Filter Switch */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => setFeedFilter('all')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                feedFilter === 'all'
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {isEn ? `All (${captures.length})` : `Toutes (${captures.length})`}
            </button>
            <button
              type="button"
              onClick={() => setFeedFilter('help')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                feedFilter === 'help'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {isEn ? 'Help Requests' : 'Entraide active'}
            </button>
          </div>
        </div>

        {/* Shared Captures Feed */}
        {isLoading ? (
          <div className="py-8 text-center text-xs text-slate-400">
            {isEn ? 'Connecting to observation room...' : 'Connexion à la salle d’observation...'}
          </div>
        ) : displayedCaptures.length === 0 ? (
          <div className="py-8 px-4 text-center rounded-xl border border-slate-800 bg-slate-900/40 text-xs text-slate-400 space-y-1">
            <p className="font-medium text-slate-300">
              {feedFilter === 'help'
                ? isEn
                  ? 'No open help requests at the moment.'
                  : 'Aucune demande d’aide ouverte pour le moment.'
                : isEn
                ? 'No live views shared yet.'
                : 'Aucune capture diffusée pour le moment.'}
            </p>
            <p>
              {isEn
                ? 'Click "Broadcast Frame" above to share your live sky or 3D observatory view.'
                : 'Cliquez sur « Diffuser la Capture » pour partager votre ciel ou vue 3D en direct.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedCaptures.map((cap) => (
              <div
                key={cap.id}
                className="rounded-xl border border-slate-800 bg-slate-900/75 overflow-hidden"
              >
                <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-slate-800/80">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {cap.broadcasterName} ·{' '}
                      <span className="font-normal text-slate-400">{cap.location}</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 tabular-nums truncate">
                      {cap.targetName} · {formatFilterLabel(cap.arFilter, isEn)} ·{' '}
                      {formatTimeAgo(cap.createdAt, isEn)}
                    </div>
                  </div>
                  {cap.helpRequested && (
                    <span
                      className={`text-[11px] font-mono shrink-0 ${
                        cap.helpResolved ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {cap.helpResolved
                        ? isEn
                          ? '● Resolved'
                          : '● Résolu'
                        : isEn
                        ? '▲ Help Needed'
                        : '▲ Aide demandée'}
                    </span>
                  )}
                </div>

                {/* Live Snapshot Image */}
                <div className="relative bg-slate-950 aspect-video overflow-hidden">
                  <img
                    src={cap.imageDataUrl}
                    alt={`${cap.targetName} — ${cap.broadcasterName}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[10px] font-mono tabular-nums text-cyan-300">
                    Az {cap.azimuth}° · Alt {cap.altitude}°
                  </div>
                </div>

                <div className="p-3 space-y-2.5">
                  {cap.caption && (
                    <p className="text-xs text-slate-200 leading-relaxed">{cap.caption}</p>
                  )}

                  {/* Actions Row */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleApplaud(cap.id)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-300 cursor-pointer transition-colors tabular-nums"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span>{cap.applauseCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        setReplyOpenId((prev) => (prev === cap.id ? null : cap.id));
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 cursor-pointer transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>
                        {isEn
                          ? `Help / Comment (${cap.comments.length})`
                          : `Aider / Répondre (${cap.comments.length})`}
                      </span>
                    </button>

                    {cap.helpRequested && !cap.helpResolved && (
                      <button
                        type="button"
                        onClick={() => handleResolveHelp(cap.id)}
                        className="ml-auto flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 cursor-pointer transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Mark Solved' : 'Résolu'}</span>
                      </button>
                    )}
                  </div>

                  {/* Mutual-Aid Comments Thread */}
                  {cap.comments.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-800">
                      {cap.comments.map((cm) => (
                        <div
                          key={cm.id}
                          className="p-2 rounded-lg bg-slate-950/90 border border-slate-800/80 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                            <span className="text-cyan-300 font-semibold">{cm.author}</span>
                            <span>{cm.tag}</span>
                          </div>
                          <p className="text-slate-200 mt-0.5 leading-snug">{cm.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Inline Help Reply Form */}
                  {replyOpenId === cap.id && (
                    <div className="pt-2 border-t border-slate-800 space-y-2">
                      <div className="flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <select
                          value={replyTag}
                          onChange={(e) =>
                            setReplyTag(e.target.value as ObservationHelpComment['tag'])
                          }
                          className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200 cursor-pointer"
                        >
                          <option value="Identification">Identification</option>
                          <option value="Réglage Optique">Réglage Optique</option>
                          <option value="Conseil Ciel">Conseil Ciel</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSendHelpReply(cap.id);
                            }
                          }}
                          placeholder={
                            isEn
                              ? 'Share identification or telescope tip...'
                              : 'Proposer une identification ou un réglage...'
                          }
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white outline-none focus:border-cyan-400"
                        />
                        <button
                          type="button"
                          onClick={() => handleSendHelpReply(cap.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
                          aria-label={isEn ? 'Send reply' : 'Envoyer'}
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
