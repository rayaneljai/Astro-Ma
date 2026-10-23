import React from 'react';
import { Volume2, VolumeX, Sparkles, Sun, Moon, Globe, Sliders } from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';

interface HeaderBannerProps {
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenQuiz?: () => void;
}

export const HeaderBanner: React.FC<HeaderBannerProps> = ({
  isMuted,
  onToggleMute,
  onOpenQuiz,
}) => {
  const { 
    effectiveTheme, 
    toggleTheme, 
    language, 
    toggleLanguage, 
    openSettings, 
    t 
  } = useSettings();

  const isLight = effectiveTheme === 'light';

  return (
    <header className="w-full flex flex-col items-center pt-5 pb-3 px-4 relative z-30 select-none">
      {/* Top utility bar: Language, Theme, Settings, Quiz & Audio */}
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between mb-3 px-2 sm:px-4">
        
        {/* Left quick status / observatory indicator */}
        <div className="hidden sm:flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className={`text-[11px] font-orbitron uppercase tracking-widest ${
            isLight ? 'text-slate-600 font-semibold' : 'text-slate-400'
          }`}>
            {t('edition')}
          </span>
        </div>

        {/* Right utility buttons cluster */}
        <div className="flex items-center gap-2 sm:gap-2.5 ml-auto">
          {/* Quick Language Toggle Button */}
          <button
            onClick={() => {
              soundEngine.playClickSound();
              toggleLanguage();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-all cursor-pointer shadow-md backdrop-blur-md font-orbitron font-semibold ${
              isLight
                ? 'bg-white/90 border-slate-300 text-slate-700 hover:border-indigo-400 hover:text-indigo-600'
                : 'bg-slate-900/80 border-indigo-500/40 text-indigo-300 hover:border-cyan-400 hover:text-white'
            }`}
            title={language === 'fr' ? "Switch interface to English" : "Passer l'interface en Français"}
          >
            <Globe className="w-3.5 h-3.5 text-indigo-400" />
            <span>{language === 'fr' ? 'EN 🇬🇧' : 'FR 🇫🇷'}</span>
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
