import React, { useCallback, useEffect, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Sparkles,
  Sun,
  Moon,
  Sliders,
  Compass,
  BookOpen,
  UserCheck,
  LogIn,
  Clock,
  AlertTriangle,
  ChevronRight,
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
  return days > 0 ? `T+${days}j ${hms}` : `T+ ${hms}`;
}

export const HeaderBanner: React.FC<HeaderBannerProps> = ({
  missionStartMs,
  isMuted,
  onToggleMute,
  onOpenQuiz,
  onOpenSkyGuide,
  onOpenLogbook,
}) => {
  const { 
    language,
    effectiveTheme, 
    toggleTheme, 
    openSettings, 
    t 
  } = useSettings();
  const { user, openAuthModal } = useAuth();

  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  // Persistent Mission Clock elapsed since app initialization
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

  // Real-time Solar Activity check via public NOAA SWPC space weather API (with /api/nasa/solar-alerts fallback)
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
          const longBand = xrays.filter((r) => r.energy === '0.1-0.8nm' && typeof r.flux === 'number');
          if (longBand.length > 0) {
            peakFlux = longBand.reduce((max, item) => Math.max(max, item.flux ?? 0), 0);
          }
        }
      }

      if (kpIndex !== null || peakFlux !== null) {
        const safeKp = kpIndex ?? 2.0;
        const safeFlux = peakFlux ?? 5e-7;
        const xrayClass = fluxToXrayClass(safeFlux);
        const isSevere = safeKp >= 7 || safeFlux >= 1e-4;
        const isHigh = safeKp >= 4 || safeFlux >= 1e-5;
        setSolarActivity({
          isHigh,
          isSevere,
          kpIndex: safeKp,
          xrayClass,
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
          isSevere ||
          data.statusLevel === 'strong' ||
          safeKp >= 4 ||
          safeFlux >= 1e-5;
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
    const el = document.getElementById('solar-flare-alerts');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <header className="w-full flex flex-col items-center pt-5 pb-3 px-4 relative z-30 select-none">
      {/* Top utility bar: Persistent Mission Clock, Theme, Settings, Quiz & Audio */}
      <div className="w-full max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5 mb-3 px-2 sm:px-4">
        
        {/* Left status: Edition + Persistent Mission Clock */}
        <div className="flex items-center gap-2.5 text-xs">
          <span className={`hidden sm:inline text-[11px] font-orbitron uppercase tracking-widest ${
            isLight ? 'text-slate-600 font-semibold' : 'text-slate-400'
          }`}>
            {t('edition')}
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-slate-500">·</span>
          <div
            aria-label={isEn ? 'Mission Clock elapsed time' : 'Horloge de mission écoulée'}
            className={`inline-flex items-center gap-1.5 font-mono tabular-nums text-xs ${
              isLight ? 'text-slate-800' : 'text-cyan-300'
            }`}
            title={
              isEn
                ? 'Elapsed mission duration since Astro-Ma initialization'
                : 'Durée écoulée depuis l’initialisation de la mission Astro-Ma'
            }
          >
            <Clock className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-indigo-600' : 'text-cyan-400'}`} />
            <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>
              {isEn ? 'Mission Clock' : 'Horloge Mission'}
            </span>
            <span className="font-bold tracking-tight">
              {formatMissionElapsed(elapsedSeconds)}
            </span>
          </div>
        </div>

        {/* Right utility buttons cluster */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 ml-auto">

          {/* Account / Sign-in & Save Data Button */}
          <button
            onClick={() => {
              soundEngine.playClickSound();
              openAuthModal();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-all cursor-pointer shadow-md backdrop-blur-md font-orbitron font-semibold whitespace-nowrap ${
              user
                ? isLight
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300 hover:border-emerald-400'
                : isLight
                  ? 'bg-white/90 border-cyan-400 text-cyan-700 hover:bg-cyan-50'
                  : 'bg-cyan-950/70 border-cyan-500/50 text-cyan-300 hover:border-cyan-400 hover:text-white'
            }`}
            title={user ? `Compte connecté : ${user.name}` : 'Se connecter ou créer un compte pour sauvegarder vos données'}
          >
            {user ? (
              <>
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5 text-cyan-400" />
                <span>Connexion</span>
              </>
            )}
          </button>

          {/* Quick Theme Toggle Button (Light/Dark) */}
          <button
            onClick={() => {
              soundEngine.playClickSound();
              toggleTheme();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-all cursor-pointer shadow-md backdrop-blur-md font-orbitron font-semibold ${
              isLight
                ? 'bg-white/90 border-slate-300 text-slate-700 hover:border-amber-400 hover:text-amber-600'
                : 'bg-slate-900/80 border-amber-500/40 text-amber-300 hover:border-amber-300 hover:text-white'
            }`}
            title={isLight ? "Activer le mode sombre cosmique" : "Activer le mode clair haute lisibilité"}
          >
            {isLight ? (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-500" />
                <span className="hidden md:inline">{t('themeDark')}</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden md:inline">{t('themeLight')}</span>
              </>
            )}
          </button>

          {/* Global Settings Button */}
          <button
            onClick={() => {
              soundEngine.playClickSound();
              openSettings();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-all cursor-pointer shadow-md backdrop-blur-md font-orbitron font-semibold ${
              isLight
                ? 'bg-white/90 border-slate-300 text-slate-700 hover:border-purple-400 hover:text-purple-600'
                : 'bg-slate-900/80 border-purple-500/40 text-purple-300 hover:border-purple-400 hover:text-white'
            }`}
            title={t('settings')}
          >
            <Sliders className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">{t('settings')}</span>
          </button>

          {/* Ciel Nocturne Button */}
          {onOpenSkyGuide && (
            <button
              onClick={() => {
                soundEngine.playWarpSound();
                onOpenSkyGuide();
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-all cursor-pointer shadow-md backdrop-blur-md font-orbitron font-semibold ${
                isLight
                  ? 'bg-white/90 border-cyan-300 text-cyan-700 hover:border-cyan-500 hover:text-cyan-800'
                  : 'bg-slate-900/80 border-cyan-500/40 text-cyan-300 hover:border-cyan-300 hover:text-white'
              }`}
              title="Guide du Ciel Nocturne & Planisphère en direct"
            >
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Ciel Nocturne</span>
            </button>
          )}

          {/* Journal de Bord de l'Astronaute Button */}
          {onOpenLogbook && (
            <button
              onClick={() => {
                soundEngine.playClickSound();
                onOpenLogbook();
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-all cursor-pointer shadow-md backdrop-blur-md font-orbitron font-semibold ${
                isLight
                  ? 'bg-white/90 border-amber-300 text-amber-700 hover:border-amber-500 hover:text-amber-800'
                  : 'bg-slate-900/80 border-amber-500/40 text-amber-300 hover:border-amber-300 hover:text-white'
              }`}
              title="Journal de bord de l'astronaute (Notes d'observations et chroniques locales)"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Journal de Bord</span>
            </button>
          )}

          {/* Quiz Button */}
          {onOpenQuiz && (
            <button
              onClick={() => {
                soundEngine.playClickSound();
                onOpenQuiz();
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-all cursor-pointer shadow-md backdrop-blur-md font-orbitron font-semibold ${
                isLight
                  ? 'bg-white/90 border-slate-300 text-indigo-600 hover:border-indigo-500'
                  : 'bg-slate-900/80 border-indigo-500/40 text-indigo-300 hover:border-cyan-400 hover:text-white'
              }`}
              title={t('spaceQuiz')}
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">{t('spaceQuiz')}</span>
            </button>
          )}

          {/* Sound Toggle Button */}
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onToggleMute();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-all cursor-pointer shadow-md backdrop-blur-md ${
              isLight
                ? 'bg-white/90 border-slate-300 text-slate-700 hover:border-purple-400'
                : 'bg-slate-900/80 border-purple-500/30 text-purple-200 hover:border-purple-400 hover:bg-purple-950/40'
            }`}
            title={isMuted ? t('soundActive') : t('soundMuted')}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-purple-400" />
                <span className="hidden lg:inline text-xs">{t('soundMuted')}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-purple-400" />
                <span className="hidden lg:inline text-xs">{t('soundActive')}</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* Subtle Real-Time Solar Activity Warning (only displayed when solar activity is high) */}
      {solarActivity?.isHigh && (
        <div className="w-full max-w-2xl mx-auto mb-2.5">
          <button
            type="button"
            onClick={handleScrollToSolarWidget}
            className={`w-full flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl border text-xs transition-colors cursor-pointer backdrop-blur-md ${
              solarActivity.isSevere
                ? isLight
                  ? 'bg-rose-50/90 border-rose-300 text-rose-800 hover:bg-rose-100/90'
                  : 'bg-rose-950/35 border-rose-500/40 text-rose-200 hover:border-rose-400/60'
                : isLight
                  ? 'bg-amber-50/90 border-amber-300 text-amber-800 hover:bg-amber-100/90'
                  : 'bg-amber-950/30 border-amber-500/35 text-amber-200 hover:border-amber-400/60'
            }`}
          >
            <span className="inline-flex items-center gap-2 font-orbitron font-semibold">
              <AlertTriangle
                className={`w-3.5 h-3.5 shrink-0 ${
                  solarActivity.isSevere ? 'text-rose-400' : 'text-amber-400'
                }`}
              />
              <span>
                {solarActivity.isSevere
                  ? isEn
                    ? 'High Solar Storm Alert'
                    : 'Alerte Tempête Solaire Élevée'
                  : isEn
                    ? 'Elevated Solar Activity'
                    : 'Activité Solaire Élevée'}
              </span>
            </span>

            <span className="inline-flex items-center gap-2 font-mono tabular-nums text-[11px] opacity-90">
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

      {/* Main purple/violet curved header banner */}
      <div className="relative group max-w-2xl w-full mx-auto">
        {/* Ambient violet/purple glow behind banner */}
        <div className={`absolute -inset-1.5 rounded-3xl blur-xl transition-opacity ${
          isLight 
            ? 'bg-gradient-to-r from-purple-400 via-indigo-300 to-cyan-300 opacity-60 group-hover:opacity-80'
            : 'bg-gradient-to-r from-purple-700 via-fuchsia-600 to-indigo-700 opacity-75 group-hover:opacity-95'
        }`} />

        <div className={`relative flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 px-8 py-5 rounded-3xl border shadow-2xl text-center transition-all ${
          isLight
            ? 'bg-gradient-to-r from-white via-purple-50 to-white border-purple-200 shadow-xl text-slate-900'
            : 'bg-gradient-to-r from-[#210936] via-[#3b1259] to-[#210936] border-purple-400/50 glow-purple text-white'
        }`}>
          
          {/* Logo atome blanc pur et doré */}
          <div className="relative flex items-center justify-center w-16 h-16 shrink-0">
            {/* Outer soft halo */}
            <div className="absolute inset-0 rounded-full bg-amber-400/20 blur-md" />
            
            <svg
              className="w-16 h-16 drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Central golden nucleus */}
              <circle cx="50" cy="50" r="8" fill="#fbbf24" stroke={isLight ? "#475569" : "#ffffff"} strokeWidth="2" />
              <circle cx="50" cy="50" r="3" fill="#ffffff" />

              {/* Orbital ring 1 - inclined 30° */}
              <ellipse
                cx="50"
                cy="50"
                rx="38"
                ry="13"
                stroke={isLight ? "#6366f1" : "#ffffff"}
                strokeWidth="2.2"
                transform="rotate(30 50 50)"
                opacity="0.95"
              />
              <circle cx="78" cy="66" r="3" fill="#fbbf24" stroke={isLight ? "#6366f1" : "#ffffff"} strokeWidth="1" />

              {/* Orbital ring 2 - inclined -30° */}
              <ellipse
                cx="50"
                cy="50"
                rx="38"
                ry="13"
                stroke="#fbbf24"
                strokeWidth="2"
                transform="rotate(-30 50 50)"
                opacity="0.9"
              />
              <circle cx="22" cy="34" r="3" fill="#ffffff" stroke="#fbbf24" strokeWidth="1" />

              {/* Orbital ring 3 - vertical 90° */}
              <ellipse
                cx="50"
                cy="50"
                rx="38"
                ry="13"
                stroke={isLight ? "#8b5cf6" : "#ffffff"}
                strokeWidth="1.8"
                transform="rotate(90 50 50)"
                opacity="0.85"
              />
              <circle cx="50" cy="14" r="2.8" fill="#fbbf24" stroke={isLight ? "#8b5cf6" : "#ffffff"} strokeWidth="1" />
            </svg>
          </div>

          {/* Titles */}
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <h1 className={`text-3xl sm:text-4xl md:text-5xl font-black tracking-wider font-orbitron ${
              isLight
                ? 'text-transparent bg-clip-text bg-gradient-to-r from-purple-900 via-indigo-800 to-purple-950 drop-shadow-sm'
                : 'text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-100 to-amber-200 drop-shadow-[0_2px_15px_rgba(255,255,255,0.4)]'
            }`}>
              {t('appName')}
            </h1>
            <p className={`text-xs sm:text-sm md:text-base font-semibold tracking-[0.35em] uppercase mt-1 font-orbitron ${
              isLight ? 'text-purple-800' : 'text-purple-200/90'
            }`}>
              {t('appSubtitle')}
            </p>
          </div>

          <div className={`hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] border ${
            isLight
              ? 'bg-purple-100/90 border-purple-300 text-purple-900 font-semibold'
              : 'bg-purple-900/60 border-purple-400/30 text-purple-200'
          }`}>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{t('edition')}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
