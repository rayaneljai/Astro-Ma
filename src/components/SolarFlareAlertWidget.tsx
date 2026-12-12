import React, { useEffect, useState, useCallback } from 'react';
import {
  Sun,
  Radio,
  Satellite,
  Navigation,
  Sparkles,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Bell,
  BellRing,
  ExternalLink,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';

interface SolarFlareEvent {
  id: string;
  classType: string;
  severity: 'extreme' | 'strong' | 'moderate' | 'minor';
  beginTime: string;
  peakTime: string;
  sourceLocation?: string;
  activeRegionNum?: number;
  note?: string;
  link?: string;
  origin: 'NASA DONKI' | 'NOAA GOES';
}

interface SolarAlertNotice {
  id: string;
  issueTime: string;
  message: string;
  category: string;
}

interface SolarCommsImpact {
  summary: string;
  hfRadio: string;
  gpsGnss: string;
  satellites: string;
  aurora: string;
}

interface SolarAlertsPayload {
  statusLevel: 'calm' | 'moderate' | 'strong' | 'severe';
  scaleRadio: string;
  scaleGeo: string;
  kpIndex: number;
  xrayFluxWm2: number;
  xrayClassNow: string;
  latestFlare: SolarFlareEvent | null;
  flares: SolarFlareEvent[];
  alerts: SolarAlertNotice[];
  commsImpactFr: SolarCommsImpact;
  commsImpactEn: SolarCommsImpact;
  sources: string[];
  fetchedAt: string;
}

export const SolarFlareAlertWidget: React.FC = () => {
  const { language, effectiveTheme } = useSettings();
  const isEn = language === 'en';
  const isLight = effectiveTheme === 'light';

  const [data, setData] = useState<SolarAlertsPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [notifEnabled, setNotifEnabled] = useState<boolean>(
    typeof Notification !== 'undefined' && Notification.permission === 'granted'
  );
  const [notifiedIds, setNotifiedIds] = useState<Set<string>>(() => new Set());

  const fetchSolarAlerts = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`/api/nasa/solar-alerts${forceRefresh ? '?refresh=1' : ''}`);
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const json = (await resp.json()) as SolarAlertsPayload;
      setData(json);

      // Push live browser notification if user opted in and an active strong/severe flare is detected
      if (
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted' &&
        json.latestFlare &&
        (json.statusLevel === 'strong' || json.statusLevel === 'severe') &&
        !notifiedIds.has(json.latestFlare.id)
      ) {
        setNotifiedIds((prev) => new Set(prev).add(json.latestFlare!.id));
        new Notification(
          isEn
            ? `Solar Alert · Class ${json.latestFlare.classType}`
            : `Alerte Solaire · Classe ${json.latestFlare.classType}`,
          {
            body: isEn ? json.commsImpactEn.summary : json.commsImpactFr.summary,
          }
        );
      }
    } catch {
      setError(
        isEn
          ? 'Unable to reach NASA DONKI / NOAA telemetry.'
          : 'Impossible de joindre les flux NASA DONKI / NOAA.'
      );
    } finally {
      setLoading(false);
    }
  }, [isEn, notifiedIds]);

  useEffect(() => {
    void fetchSolarAlerts(false);
    const timer = window.setInterval(() => {
      void fetchSolarAlerts(false);
    }, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [fetchSolarAlerts]);

  const handleToggleBrowserAlerts = async () => {
    soundEngine.playClickSound();
    if (typeof Notification === 'undefined') return;
    if (Notification.permission === 'granted') {
      setNotifEnabled((prev) => !prev);
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifEnabled(perm === 'granted');
    if (perm === 'granted' && data) {
      new Notification(
        isEn ? 'Astro-Ma Solar Alerts Active' : 'Alertes Solaires Astro-Ma activées',
        {
          body: isEn ? data.commsImpactEn.summary : data.commsImpactFr.summary,
        }
      );
    }
  };

  const level = data?.statusLevel ?? 'calm';
  const impact = isEn ? data?.commsImpactEn : data?.commsImpactFr;

  const badgeColors =
    level === 'severe'
      ? isLight
        ? 'bg-red-100 text-red-800 border-red-300'
        : 'bg-red-950/80 text-red-300 border-red-500/50'
      : level === 'strong'
        ? isLight
          ? 'bg-orange-100 text-orange-800 border-orange-300'
          : 'bg-orange-950/80 text-orange-300 border-orange-500/50'
        : level === 'moderate'
          ? isLight
            ? 'bg-amber-100 text-amber-800 border-amber-300'
            : 'bg-amber-950/80 text-amber-300 border-amber-500/50'
          : isLight
            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
            : 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40';

  const cardBorder =
    level === 'severe'
      ? isLight
        ? 'bg-red-50/90 border-red-300'
        : 'bg-[#1c090b]/95 border-red-500/55'
      : level === 'strong'
        ? isLight
          ? 'bg-orange-50/90 border-orange-300'
          : 'bg-[#1f1006]/95 border-orange-500/50'
        : level === 'moderate'
          ? isLight
            ? 'bg-amber-50/90 border-amber-300'
            : 'bg-[#1b1405]/95 border-amber-500/45'
          : isLight
            ? 'bg-white/95 border-amber-300/80'
            : 'bg-[#111322]/90 border-amber-500/35';

  const statusText =
    level === 'severe'
      ? isEn
        ? 'SEVERE STORM'
        : 'ALERTE SÉVÈRE'
      : level === 'strong'
        ? isEn
          ? 'ACTIVE FLARE'
          : 'ÉRUPTION ACTIVE'
        : level === 'moderate'
          ? isEn
            ? 'ELEVATED WATCH'
            : 'VIGILANCE MODÉRÉE'
          : isEn
            ? 'SOLAR CALM'
            : 'ACTIVITÉ CALME';

  return (
    <div
      id="solar-flare-alerts"
      className={`mb-3 rounded-2xl border transition-all backdrop-blur-md shadow-lg overflow-hidden ${cardBorder}`}
    >
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
              level === 'severe' || level === 'strong'
                ? 'bg-orange-950/80 border-orange-400/50 text-orange-300'
                : isLight
                  ? 'bg-amber-100 border-amber-300 text-amber-700'
                  : 'bg-amber-950/70 border-amber-500/40 text-amber-300'
            }`}
          >
            {level === 'severe' || level === 'strong' ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-orbitron">
              <span className="font-bold uppercase tracking-wider text-amber-400">
                {isEn ? 'Solar Alert · NASA DONKI' : 'Alerte Solaire · NASA DONKI'}
              </span>
              <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${badgeColors}`}>
                {statusText}
              </span>
              {data && (
                <span className={`font-mono tabular-nums ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  X-Ray {data.xrayClassNow} · Kp {data.kpIndex.toFixed(1)} · {data.scaleRadio}/{data.scaleGeo}
                </span>
              )}
            </div>

            <p className={`text-xs mt-1 leading-snug ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              {loading && !data
                ? isEn
                  ? 'Syncing live solar flare & communications telemetry from NASA...'
                  : 'Synchronisation des éruptions solaires et de l’impact télécoms NASA...'
                : error && !data
                  ? error
                  : impact?.summary}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {typeof Notification !== 'undefined' && (
            <button
              onClick={handleToggleBrowserAlerts}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-orbitron font-semibold transition-all cursor-pointer ${
                notifEnabled
                  ? 'bg-emerald-600/20 border-emerald-400/60 text-emerald-400'
                  : isLight
                    ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'
                    : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-amber-400'
              }`}
              title={
                isEn
                  ? 'Enable browser alerts for strong solar flares'
                  : 'Activer les notifications bureau lors d’éruptions solaires'
              }
            >
              {notifEnabled ? <BellRing className="w-3.5 h-3.5" /> : <Bell className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {notifEnabled ? (isEn ? 'Alerts On' : 'Notifs Actives') : isEn ? 'Notify Me' : 'Alerter'}
              </span>
            </button>
          )}

          <button
            onClick={() => {
              soundEngine.playClickSound();
              void fetchSolarAlerts(true);
            }}
            disabled={loading}
            className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'
                : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-amber-400'
            }`}
            title={isEn ? 'Refresh NASA solar telemetry' : 'Actualiser télémétrie NASA'}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              soundEngine.playClickSound();
              setExpanded((prev) => !prev);
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-[11px] font-orbitron font-bold transition-all cursor-pointer ${
              isLight
                ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                : 'bg-amber-950/60 border-amber-500/40 text-amber-300 hover:border-amber-400'
            }`}
          >
            <span>{isEn ? 'Comms & Flares' : 'Impact Télécoms'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {expanded && data && (
        <div
          className={`px-4 py-3.5 border-t grid grid-cols-1 lg:grid-cols-12 gap-4 ${
            isLight ? 'border-slate-200 bg-white/80' : 'border-slate-800/80 bg-slate-950/75'
          }`}
        >
          {/* Left: Communications Impact Breakdown */}
          <div className="lg:col-span-6 space-y-2">
            <div className="text-[11px] font-orbitron font-bold uppercase tracking-wider text-amber-400">
              {isEn ? 'Potential Impact on Communications' : 'Impact Potentiel sur les Communications'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div
                className={`p-2.5 rounded-xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/80 border-slate-800'
                }`}
              >
                <div className="font-orbitron text-[10px] font-bold text-cyan-400 uppercase flex items-center gap-1.5 mb-1">
                  <Radio className="w-3 h-3" /> {isEn ? 'HF / Shortwave Radio' : 'Radio HF / Ondes courtes'}
                </div>
                <p className={isLight ? 'text-slate-700' : 'text-slate-300'}>{impact?.hfRadio}</p>
              </div>

              <div
                className={`p-2.5 rounded-xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/80 border-slate-800'
                }`}
              >
                <div className="font-orbitron text-[10px] font-bold text-amber-400 uppercase flex items-center gap-1.5 mb-1">
                  <Navigation className="w-3 h-3" /> {isEn ? 'GPS / GNSS Signal' : 'Signaux GPS / Galileo'}
                </div>
                <p className={isLight ? 'text-slate-700' : 'text-slate-300'}>{impact?.gpsGnss}</p>
              </div>

              <div
                className={`p-2.5 rounded-xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/80 border-slate-800'
                }`}
              >
                <div className="font-orbitron text-[10px] font-bold text-purple-400 uppercase flex items-center gap-1.5 mb-1">
                  <Satellite className="w-3 h-3" /> {isEn ? 'Satellites & Orbits' : 'Satellites & Orbites'}
                </div>
                <p className={isLight ? 'text-slate-700' : 'text-slate-300'}>{impact?.satellites}</p>
              </div>

              <div
                className={`p-2.5 rounded-xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/80 border-slate-800'
                }`}
              >
                <div className="font-orbitron text-[10px] font-bold text-emerald-400 uppercase flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3 h-3" /> {isEn ? 'Auroral Activity' : 'Aurores Boréales'}
                </div>
                <p className={isLight ? 'text-slate-700' : 'text-slate-300'}>{impact?.aurora}</p>
              </div>
            </div>
          </div>

          {/* Right: Recent Solar Flares & SWPC Notices */}
          <div className="lg:col-span-6 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-orbitron font-bold uppercase tracking-wider text-orange-400">
                {isEn ? 'Recent Solar Flares (7d · NASA / GOES)' : 'Éruptions Récentes (7j · NASA / GOES)'}
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                {data.sources.join(' · ')}
              </span>
            </div>

            {data.flares.length === 0 ? (
              <div
                className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                  isLight ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {isEn
                    ? 'No major solar flares recorded in the current telemetry window.'
                    : 'Aucune éruption solaire majeure détectée sur la fenêtre actuelle.'}
                </span>
              </div>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {data.flares.slice(0, 5).map((fl) => (
                  <div
                    key={fl.id}
                    className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                      isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/80 border-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 font-mono">
                        <span
                          className={`font-bold px-1.5 py-0.5 rounded text-[11px] ${
                            fl.classType.startsWith('X')
                              ? 'bg-red-500/20 text-red-400'
                              : fl.classType.startsWith('M')
                                ? 'bg-orange-500/20 text-orange-400'
                                : 'bg-cyan-500/20 text-cyan-400'
                          }`}
                        >
                          {fl.classType}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(fl.peakTime).toLocaleString(isEn ? 'en-US' : 'fr-FR', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            timeZone: 'UTC',
                          })}{' '}
                          UTC
                        </span>
                        {fl.sourceLocation && (
                          <span className="text-[10px] text-slate-400">· {fl.sourceLocation}</span>
                        )}
                      </div>
                      {fl.note && (
                        <p className={`text-[11px] mt-1 line-clamp-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                          {fl.note}
                        </p>
                      )}
                    </div>
                    {fl.link && (
                      <a
                        href={fl.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg border border-slate-700/60 text-amber-400 hover:text-amber-300 shrink-0"
                        title="DONKI Report"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
