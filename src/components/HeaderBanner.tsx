import React, { useCallback, useEffect, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Sliders,
  UserCheck,
  LogIn,
  AlertTriangle,
  ChevronRight,
  PlayCircle,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';

interface HeaderBannerProps {
  missionStartMs?: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenQuiz?: () => void;
  onOpenSkyGuide?: () => void;
  onOpenLogbook?: () => void;
  onReplayIntro?: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

interface HeaderSolarActivityState {
  isHigh: boolean;
  isSevere: boolean;
  kpIndex: number;
  xrayClass: string;
  sourceLabel: string;
}

function fluxToXrayClass(flux: number): string {
  if (!Number.isFinite(flux) || flux <= 0) return 'B1.0';
  if (flux >= 1e-4) return `X${(flux / 1e-4).toFixed(1)}`;
  if (flux >= 1e-5) return `M${(flux / 1e-5).toFixed(1)}`;
  if (flux >= 1e-6) return `C${(flux / 1e-6).toFixed(1)}`;
  if (flux >= 1e-7) return `B${(flux / 1e-7).toFixed(1)}`;
  return `A${Math.max(1, flux / 1e-8).toFixed(1)}`;
}

function formatMissionElapsed(elapsedSec: number): string {
  const safe = Math.max(0, Math.floor(elapsedSec));
  const days = Math.floor(safe / 86400);
  const hrs = Math.floor((safe % 86400) / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const hms = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return days > 0 ? `T+${days}j ${hms}` : `T+${hms}`;
}

export const HeaderBanner: React.FC<HeaderBannerProps> = ({
  missionStartMs,
  isMuted,
  onToggleMute,
  onReplayIntro,
  isFullscreen = false,
  onToggleFullscreen,
}) => {
  const { language, effectiveTheme, toggleTheme, openSettings, t } = useSettings();
  const { user, openAuthModal } = useAuth();

  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [fallbackStartMs] = useState<number>(() => Date.now());
  const effectiveStartMs = missionStartMs ?? fallbackStartMs;
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() =>
    Math.max(0, Math.floor((Date.now() - effectiveStartMs) / 1000))
  );

  useEffect(() => {
    setElapsedSeconds(Math.max(0, Math.floor((Date.now() - effectiveStartMs) / 1000)));
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - effectiveStartMs) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [effectiveStartMs]);

  const [solarActivity, setSolarActivity] = useState<HeaderSolarActivityState | null>(null);

  const checkSpaceWeather = useCallback(async () => {
    try {
      const [kpRes, xrayRes] = await Promise.allSettled([
        fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json'),
        fetch('https://services.swpc.noaa.gov/json/goes/primary/xrays-6-hour.json'),
      ]);

      let kpIndex: number | null = null;
      let peakFlux: number | null = null;

      if (kpRes.status === 'fulfilled' && kpRes.value.ok) {
        const rows = (await kpRes.value.json()) as Array<string[]>;
        if (Array.isArray(rows) && rows.length > 1) {
          const lastRow = rows[rows.length - 1];
          const parsed = parseFloat(lastRow?.[1] ?? '');
          if (Number.isFinite(parsed)) {
            kpIndex = parsed;
          }
        }
      }

      if (xrayRes.status === 'fulfilled' && xrayRes.value.ok) {
        const xrays = (await xrayRes.value.json()) as Array<{ flux?: number; energy?: string }>;
        if (Array.isArray(xrays)) {
          const longBand = xrays.filter(
            (r) => r.energy === '0.1-0.8nm' && typeof r.flux === 'number'
          );
          if (longBand.length > 0) {
            peakFlux = longBand.reduce((max, item) => Math.max(max, item.flux ?? 0), 0);
          }
        }
      }

      if (kpIndex !== null || peakFlux !== null) {
        const safeKp = kpIndex ?? 2.0;
        const safeFlux = peakFlux ?? 5e-7;
        setSolarActivity({
          isHigh: safeKp >= 4 || safeFlux >= 1e-5,
          isSevere: safeKp >= 7 || safeFlux >= 1e-4,
          kpIndex: safeKp,
          xrayClass: fluxToXrayClass(safeFlux),
          sourceLabel: 'NOAA SWPC',
        });
        return;
      }
    } catch {
      // Fall through to local space weather proxy
    }

    try {
      const fallbackResp = await fetch('/api/nasa/solar-alerts');
      if (fallbackResp.ok) {
        const data = (await fallbackResp.json()) as {
          statusLevel?: string;
          kpIndex?: number;
          xrayClassNow?: string;
          xrayFluxWm2?: number;
        };
        const safeKp = typeof data.kpIndex === 'number' ? data.kpIndex : 2.0;
        const safeFlux = typeof data.xrayFluxWm2 === 'number' ? data.xrayFluxWm2 : 5e-7;
        const isSevere = data.statusLevel === 'severe' || safeKp >= 7 || safeFlux >= 1e-4;
        const isHigh =
          isSevere || data.statusLevel === 'strong' || safeKp >= 4 || safeFlux >= 1e-5;
        setSolarActivity({
          isHigh,
          isSevere,
          kpIndex: safeKp,
          xrayClass: data.xrayClassNow || fluxToXrayClass(safeFlux),
          sourceLabel: 'NASA DONKI / NOAA',
        });
      }
    } catch {
      // Silent resilience when offline
    }
  }, []);

  useEffect(() => {
    void checkSpaceWeather();
    const intervalId = window.setInterval(() => {
      void checkSpaceWeather();
    }, 5 * 60 * 1000);
    return () => window.clearInterval(intervalId);
  }, [checkSpaceWeather]);

  const handleScrollToSolarWidget = () => {
    soundEngine.playClickSound();
    window.dispatchEvent(new CustomEvent('astroma:open-live-panel'));
    window.setTimeout(() => {
      const el = document.getElementById('solar-flare-alerts');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
  };

  return (
    <header className="w-full px-4 sm:px-6 lg:px-8 pt-4 pb-2 relative z-30 select-none">
      <div
        className={`w-full max-w-6xl mx-auto flex items-center justify-between gap-3 pb-3.5 border-b ${
          isLight ? 'border-slate-200' : 'border-slate-800/80'
        }`}
      >
        {/* Brand mark */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center justify-center w-9 h-9 shrink-0">
            <svg
              className="w-9 h-9"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="50" cy="50" r="9" fill="#f59e0b" />
              <ellipse
                cx="50"
                cy="50"
                rx="39"
                ry="13"
                stroke={isLight ? '#334155' : '#e2e8f0'}
                strokeWidth="3.5"
                transform="rotate(30 50 50)"
              />
              <ellipse
                cx="50"
                cy="50"
                rx="39"
                ry="13"
                stroke="#f59e0b"
                strokeWidth="3"
                transform="rotate(-30 50 50)"
              />
              <ellipse
                cx="50"
                cy="50"
                rx="39"
                ry="13"
                stroke={isLight ? '#64748b' : '#94a3b8'}
                strokeWidth="2.5"
                transform="rotate(90 50 50)"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <div
              className={`text-base sm:text-lg font-bold tracking-wide font-orbitron leading-none truncate ${
                isLight ? 'text-slate-900' : 'text-slate-50'
              }`}
            >
              {t('appName')}
            </div>
            <div
              className={`hidden sm:flex items-center gap-2 text-[11px] mt-1 font-mono tabular-nums ${
                isLight ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              <span>{t('appSubtitle')}</span>
              <span aria-hidden="true">·</span>
              <span>{formatMissionElapsed(elapsedSeconds)}</span>
            </div>
          </div>
        </div>

        {/* Minimal utility controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {onReplayIntro && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                onReplayIntro();
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
              title={
                isEn ? 'Replay the 3D loading animation' : 'Rejouer l’animation 3D de chargement'
              }
            >
              <PlayCircle className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">{isEn ? 'Intro' : 'Intro 3D'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              toggleTheme();
            }}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer ${
              isLight
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
            title={isLight ? 'Activer le mode sombre' : 'Activer le mode clair'}
            aria-label={isLight ? 'Activer le mode sombre' : 'Activer le mode clair'}
          >
            {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onToggleMute();
            }}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer ${
              isLight
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
            title={isMuted ? 'Activer le son' : 'Couper le son'}
            aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {onToggleFullscreen && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                onToggleFullscreen();
              }}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer ${
                isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
              title={
                isFullscreen
                  ? isEn
                    ? 'Exit fullscreen'
                    : 'Quitter le plein écran'
                  : isEn
                    ? 'Fullscreen'
                    : 'Plein écran'
              }
              aria-label={
                isFullscreen
                  ? isEn
                    ? 'Exit fullscreen'
                    : 'Quitter le plein écran'
                  : isEn
                    ? 'Fullscreen'
                    : 'Plein écran'
              }
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              openSettings();
            }}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition-colors cursor-pointer ${
              isLight
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
            title={t('settings')}
            aria-label={t('settings')}
          >
            <Sliders className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              openAuthModal();
            }}
            className={`ml-1 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              user
                ? isLight
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300 hover:border-emerald-400'
                : isLight
                  ? 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  : 'border-slate-700 bg-slate-900/70 text-slate-200 hover:border-slate-500 hover:text-white'
            }`}
            title={user ? `Compte connecté : ${user.name}` : 'Se connecter'}
          >
            {user ? (
              <>
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="max-w-[96px] truncate hidden sm:inline">{user.name}</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{isEn ? 'Sign in' : 'Connexion'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Show solar weather banner ONLY when activity is elevated */}
      {solarActivity?.isHigh && (
        <div className="w-full max-w-6xl mx-auto mt-3">
          <button
            type="button"
            onClick={handleScrollToSolarWidget}
            className={`w-full flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-xl border text-xs transition-colors cursor-pointer ${
              solarActivity.isSevere
                ? 'border-red-500/50 bg-red-950/40 text-red-200 hover:bg-red-950/60'
                : isLight
                  ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                  : 'border-amber-500/40 bg-amber-950/30 text-amber-200 hover:bg-amber-950/50'
            }`}
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>
                {solarActivity.isSevere
                  ? isEn
                    ? 'Strong solar storm active'
                    : 'Forte activité solaire détectée'
                  : isEn
                    ? 'Elevated solar activity'
                    : 'Activité solaire élevée'}
              </span>
            </span>
            <span className="inline-flex items-center gap-2 font-mono tabular-nums text-[11px] opacity-85">
              <span>X-Ray {solarActivity.xrayClass}</span>
              <span aria-hidden="true">·</span>
              <span>Kp {solarActivity.kpIndex.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span>{solarActivity.sourceLabel}</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            </span>
          </button>
        </div>
      )}
    </header>
  );
};
