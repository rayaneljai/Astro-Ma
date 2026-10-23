import React from 'react';
import { 
  Orbit, 
  Info, 
  Compass, 
  UserCheck, 
  Bot, 
  Sparkles, 
  HelpCircle, 
  ShieldCheck, 
  ChevronRight,
  Radio,
  Layers
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import { AstronomyStatsWidgets } from './AstronomyStatsWidgets';

export type ActiveView = 
  | 'menu' 
  | 'simulation' 
  | 'information' 
  | 'exploration' 
  | 'astronaut' 
  | 'solarx-ai'
  | 'structure'
  | 'quiz'
  | 'privacy';

interface MainMenuProps {
  onNavigate: (view: ActiveView) => void;
  onOpenPrivacy: () => void;
  onOpenQuiz: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onNavigate,
  onOpenPrivacy,
  onOpenQuiz
}) => {
  const { effectiveTheme, t } = useSettings();
  const isLight = effectiveTheme === 'light';

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      
      {/* Intro badge */}
      <div className="flex justify-center mb-2">
        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs backdrop-blur-md shadow-lg transition-colors ${
          isLight 
            ? 'bg-white/80 border-slate-300 text-slate-700 font-medium'
            : 'bg-slate-900/70 border-slate-700/60 text-slate-300'
        }`}>
          <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span className="font-medium tracking-wide">{t('menuBadge')}</span>
        </div>
      </div>

      {/* Dynamic Astronomical Real-time Statistics Widgets */}
      <AstronomyStatsWidgets />

      {/* Main Grid: 6 luminous neon vertical cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 xl:gap-5 my-auto">
        
        {/* CARD 1: SCHÉMA DU SYSTÈME SOLAIRE (Cyan) */}
        <div
          onClick={() => {
            soundEngine.playWarpSound();
            onNavigate('simulation');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-cyan glow-cyan-hover transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-cyan-50/90 border-cyan-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#0a1829]/90 to-[#040914]/95 border-cyan-400/60 hover:border-cyan-300'
          }`}
        >
          {/* Neon corner accent */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-bl-full pointer-events-none" />
          
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-cyan-800 bg-cyan-100 border-cyan-300'
                  : 'text-cyan-400 bg-cyan-950/70 border-cyan-500/30'
              }`}>
                01 / 3D SIM
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-cyan-100 border-cyan-300 text-cyan-700 shadow-sm'
                  : 'bg-cyan-950/80 border-cyan-400/40 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              }`}>
                <Orbit className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-cyan-700'
                : 'text-white group-hover:text-cyan-200'
            }`}>
              {t('card1Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed font-['Courier_New',monospace] ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card1Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-cyan-200 text-cyan-700'
              : 'border-cyan-900/60 text-cyan-400'
          }`}>
            <span>{t('card1Btn')}</span>
            <div className="w-7 h-7 rounded-full bg-cyan-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 2: INFORMATION (Rouge) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('information');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-red glow-red-hover transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-rose-50/90 border-red-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#220d11]/90 to-[#0b0305]/95 border-red-500/60 hover:border-red-400'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-bl-full pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-red-800 bg-red-100 border-red-300'
                  : 'text-red-400 bg-red-950/70 border-red-500/30'
              }`}>
                02 / FICHES
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-red-100 border-red-300 text-red-700 shadow-sm'
                  : 'bg-red-950/80 border-red-400/40 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.4)]'
              }`}>
                <Info className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-red-700'
                : 'text-white group-hover:text-red-200'
            }`}>
              {t('card2Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card2Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-red-200 text-red-700'
              : 'border-red-900/60 text-red-400'
          }`}>
            <span>{t('card2Btn')}</span>
            <div className="w-7 h-7 rounded-full bg-red-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 3: EXPLORATION (Bleu) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('exploration');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-blue glow-blue-hover transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-blue-50/90 border-blue-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#0b1736]/90 to-[#040714]/95 border-blue-500/60 hover:border-blue-400'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-bl-full pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-blue-800 bg-blue-100 border-blue-300'
                  : 'text-blue-400 bg-blue-950/70 border-blue-500/30'
              }`}>
                03 / 360° VR
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-blue-100 border-blue-300 text-blue-700 shadow-sm'
                  : 'bg-blue-950/80 border-blue-400/40 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.4)]'
              }`}>
                <Compass className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-blue-700'
                : 'text-white group-hover:text-blue-200'
            }`}>
              {t('card3Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card3Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-blue-200 text-blue-700'
              : 'border-blue-900/60 text-blue-400'
          }`}>
            <span>{t('card3Btn')}</span>
            <div className="w-7 h-7 rounded-full bg-blue-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 4: LE MÉTIER D'ASTRONAUTE (Jaune/Or) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('astronaut');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-yellow glow-yellow-hover transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-amber-50/90 border-amber-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#241c09]/90 to-[#0c0903]/95 border-yellow-400/60 hover:border-yellow-300'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/10 rounded-bl-full pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-amber-800 bg-amber-100 border-amber-300'
                  : 'text-yellow-400 bg-yellow-950/70 border-yellow-500/30'
              }`}>
                04 / GUIDE
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-amber-100 border-amber-300 text-amber-700 shadow-sm'
                  : 'bg-yellow-950/80 border-yellow-400/40 text-yellow-300 shadow-[0_0_15px_rgba(234,179,8,0.4)]'
              }`}>
                <UserCheck className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-amber-700'
                : 'text-white group-hover:text-yellow-200'
            }`}>
              {t('card4Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card4Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-amber-200 text-amber-700'
              : 'border-yellow-900/60 text-yellow-400'
          }`}>
            <span>{t('card4Btn')}</span>
            <div className="w-7 h-7 rounded-full bg-yellow-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 5: SOLARX AI (Vert) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('solarx-ai');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-green glow-green-hover transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-emerald-50/90 border-emerald-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#092215]/90 to-[#030d07]/95 border-emerald-400/60 hover:border-emerald-300'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-bl-full pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-emerald-800 bg-emerald-100 border-emerald-300'
                  : 'text-emerald-400 bg-emerald-950/70 border-emerald-500/30'
              }`}>
                05 / IA
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-700 shadow-sm'
                  : 'bg-emerald-950/80 border-emerald-400/40 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
              }`}>
                <Bot className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-emerald-700'
                : 'text-white group-hover:text-emerald-200'
            }`}>
              {t('card5Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card5Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-emerald-200 text-emerald-700'
              : 'border-emerald-900/60 text-emerald-400'
          }`}>
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" /> {t('card5Btn')}
            </span>
            <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 6: STRUCTURE (Violet/Pourpre) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('structure');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-purple transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-purple-50/90 border-purple-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#210c2c]/90 to-[#0c0412]/95 border-purple-500/60 hover:border-purple-400'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-bl-full pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-purple-800 bg-purple-100 border-purple-300'
                  : 'text-purple-400 bg-purple-950/70 border-purple-500/30'
              }`}>
                06 / STRUCTURE
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-purple-100 border-purple-300 text-purple-700 shadow-sm'
                  : 'bg-purple-950/80 border-purple-400/40 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.4)]'
              }`}>
                <Layers className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-purple-700'
                : 'text-white group-hover:text-purple-200'
            }`}>
              {t('card6Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card6Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-purple-200 text-purple-700'
              : 'border-purple-900/60 text-purple-400'
          }`}>
            <span>{t('card6Btn')}</span>
            <div className="w-7 h-7 rounded-full bg-purple-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

      </div>

      {/* Discreet footer */}
      <footer className={`mt-8 pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs select-none ${
        isLight ? 'border-slate-200 text-slate-500' : 'border-slate-800/80 text-slate-400'
      }`}>
        <div className="flex items-center gap-3">
          <span className={`font-orbitron font-semibold ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>ASTRO-MA</span>
          <span className={isLight ? 'text-slate-300' : 'text-slate-600'}>|</span>
          <span>
            {t('footerCredit')}
            <span className={`font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{t('footerCsaName')}</span>
          </span>
        </div>

        <div className="flex items-center gap-5">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onOpenQuiz();
            }}
            className="flex items-center gap-1.5 text-purple-600 dark:text-purple-300 hover:underline transition-colors cursor-pointer font-medium"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{t('footerQuiz')}</span>
          </button>

          <span className={isLight ? 'text-slate-300' : 'text-slate-600'}>|</span>

          <button
            onClick={() => {
              soundEngine.playClickSound();
              onOpenPrivacy();
            }}
            className={`flex items-center gap-1.5 hover:underline transition-colors cursor-pointer ${
              isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t('footerPrivacy')}</span>
          </button>
        </div>
      </footer>

    </div>
  );
};
