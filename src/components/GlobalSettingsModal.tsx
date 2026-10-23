import React from 'react';
import { 
  X, 
  Sun, 
  Moon, 
  Laptop, 
  Globe, 
  Eye, 
  Type, 
  Sliders, 
  Volume2, 
  VolumeX, 
  Check, 
  Sparkles 
} from 'lucide-react';
import { useSettings, ThemeMode, TextSize } from '../context/SettingsContext';
import { Language } from '../utils/i18n';
import { soundEngine } from '../utils/audio';

interface GlobalSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isMuted?: boolean;
  onToggleMute?: () => void;
}

export const GlobalSettingsModal: React.FC<GlobalSettingsModalProps> = ({
  isOpen,
  onClose,
  isMuted = false,
  onToggleMute,
}) => {
  const {
    theme,
    setTheme,
    effectiveTheme,
    language,
    setLanguage,
    highContrast,
    setHighContrast,
    textSize,
    setTextSize,
    reducedMotion,
    setReducedMotion,
    t,
  } = useSettings();

  if (!isOpen) return null;

  const handleSelectTheme = (mode: ThemeMode) => {
    soundEngine.playClickSound();
    setTheme(mode);
  };

  const handleSelectLanguage = (lang: Language) => {
    soundEngine.playClickSound();
    setLanguage(lang);
  };

  const isLight = effectiveTheme === 'light';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      {/* Backdrop */}
      <div 
        onClick={() => {
          soundEngine.playClickSound();
          onClose();
        }}
        className="fixed inset-0 bg-black/75 backdrop-blur-md transition-opacity"
      />

      {/* Modal Dialog */}
      <div 
        className={`relative w-full max-w-xl rounded-3xl border-2 p-6 sm:p-7 shadow-2xl transition-all duration-200 z-10 my-auto ${
          isLight
            ? 'bg-white/95 border-slate-300 text-slate-900 shadow-[0_20px_50px_rgba(0,0,0,0.15)] glow-blue'
            : 'bg-[#090d1c]/95 border-purple-500/50 text-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.8)] glow-purple backdrop-blur-xl'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-200 dark:border-slate-800/80 mb-5">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-md ${
              isLight ? 'bg-purple-100 text-purple-700' : 'bg-purple-950/80 border border-purple-400/40 text-purple-300'
            }`}>
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold font-orbitron tracking-wide">
                {t('settingsTitle')}
              </h3>
              <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                {t('settingsSubtitle')}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundEngine.playClickSound();
              onClose();
            }}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              isLight ? 'hover:bg-slate-100 text-slate-500' : 'hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
            title="Fermer / Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
          
          {/* 1. SECTION APPARENCE & THÈME */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className={`text-xs font-bold uppercase tracking-wider font-orbitron flex items-center gap-1.5 ${
                isLight ? 'text-purple-700' : 'text-purple-300'
              }`}>
                <Sun className="w-4 h-4" />
                <span>{t('appearanceSection')}</span>
              </span>
              <span className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {theme === 'system' ? t('systemAuto') : theme === 'dark' ? t('themeDark') : t('themeLight')}
              </span>
            </div>
            <p className={`text-xs mb-3 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              {t('themeDesc')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Dark Cosmic Button */}
              <button
                type="button"
                onClick={() => handleSelectTheme('dark')}
                className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 transition-all cursor-pointer text-center relative ${
                  theme === 'dark'
                    ? 'bg-purple-950/70 border-purple-400 text-white shadow-lg glow-purple'
                    : isLight 
                      ? 'bg-slate-100/80 border-slate-200 text-slate-700 hover:border-slate-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {theme === 'dark' && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-purple-500 text-white flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}
                <Moon className="w-6 h-6 text-indigo-400 mb-1.5" />
                <span className="font-orbitron text-xs font-bold">{t('darkCosmic')}</span>
                <span className="text-[10px] text-slate-400 mt-1 line-clamp-1">{t('themeDark')}</span>
              </button>

              {/* Light Starlight Button */}
              <button
                type="button"
                onClick={() => handleSelectTheme('light')}
                className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 transition-all cursor-pointer text-center relative ${
                  theme === 'light'
                    ? 'bg-amber-500/15 border-amber-500 text-amber-900 dark:text-amber-200 shadow-lg glow-yellow'
                    : isLight
                      ? 'bg-slate-100/80 border-slate-200 text-slate-700 hover:border-slate-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {theme === 'light' && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}
                <Sun className="w-6 h-6 text-amber-500 mb-1.5" />
                <span className="font-orbitron text-xs font-bold">{t('lightStarlight')}</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{t('themeLight')}</span>
              </button>

              {/* System Auto Button */}
              <button
                type="button"
                onClick={() => handleSelectTheme('system')}
                className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 transition-all cursor-pointer text-center relative ${
                  theme === 'system'
                    ? 'bg-cyan-950/70 border-cyan-400 text-white shadow-lg glow-cyan'
                    : isLight
                      ? 'bg-slate-100/80 border-slate-200 text-slate-700 hover:border-slate-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {theme === 'system' && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-cyan-500 text-white flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}
                <Laptop className="w-6 h-6 text-cyan-400 mb-1.5" />
                <span className="font-orbitron text-xs font-bold">{t('systemAuto')}</span>
                <span className="text-[10px] text-slate-400 mt-1 line-clamp-1">{effectiveTheme === 'dark' ? 'Auto (Sombre)' : 'Auto (Clair)'}</span>
              </button>
            </div>
          </div>

          {/* 2. SECTION LANGUE / LANGUAGE */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80">
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-bold uppercase tracking-wider font-orbitron flex items-center gap-1.5 ${
                isLight ? 'text-indigo-700' : 'text-indigo-300'
              }`}>
                <Globe className="w-4 h-4" />
                <span>{t('languageSection')}</span>
              </span>
              <span className={`text-[11px] font-mono uppercase ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {language.toUpperCase()}
              </span>
            </div>
            <p className={`text-xs mb-3 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              {t('languageDesc')}
            </p>

            <div className="grid grid-cols-2 gap-3">
              {/* Français */}
              <button
                type="button"
                onClick={() => handleSelectLanguage('fr')}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  language === 'fr'
                    ? 'bg-indigo-950/70 border-indigo-400 text-white shadow-lg glow-blue'
                    : isLight
                      ? 'bg-slate-100/80 border-slate-200 text-slate-700 hover:border-slate-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🇫🇷</span>
                  <div className="text-left">
                    <div className="font-orbitron text-xs font-bold">Français</div>
                    <div className="text-[10px] text-slate-400">Langue par défaut</div>
                  </div>
                </div>
                {language === 'fr' && <Check className="w-4 h-4 text-indigo-400 stroke-[3]" />}
              </button>

              {/* English */}
              <button
                type="button"
                onClick={() => handleSelectLanguage('en')}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  language === 'en'
                    ? 'bg-indigo-950/70 border-indigo-400 text-white shadow-lg glow-blue'
                    : isLight
                      ? 'bg-slate-100/80 border-slate-200 text-slate-700 hover:border-slate-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🇬🇧</span>
                  <div className="text-left">
                    <div className="font-orbitron text-xs font-bold">English</div>
                    <div className="text-[10px] text-slate-400">Full translation</div>
                  </div>
                </div>
                {language === 'en' && <Check className="w-4 h-4 text-indigo-400 stroke-[3]" />}
              </button>
            </div>
          </div>

          {/* 3. SECTION LISIBILITÉ & ACCESSIBILITÉ */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80">
            <span className={`text-xs font-bold uppercase tracking-wider font-orbitron flex items-center gap-1.5 mb-3 ${
              isLight ? 'text-cyan-700' : 'text-cyan-300'
            }`}>
              <Eye className="w-4 h-4" />
              <span>{t('readabilitySection')}</span>
            </span>

            <div className="space-y-3">
              {/* High Contrast Toggle */}
              <div className={`flex items-center justify-between p-3.5 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}>
                <div>
                  <div className="font-semibold text-xs font-orbitron">{t('highContrast')}</div>
                  <div className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    {t('highContrastDesc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setHighContrast(!highContrast);
                  }}
                  className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                    highContrast ? 'bg-cyan-500 justify-end' : 'bg-slate-400/50 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow-md transform transition-transform" />
                </button>
              </div>

              {/* Text Size Control */}
              <div className={`p-3.5 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="font-semibold text-xs font-orbitron flex items-center gap-1.5">
                    <Type className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{t('textSize')}</span>
                  </div>
                  <span className="text-[11px] font-mono text-cyan-400 font-semibold">
                    {textSize === 'normal' ? '100%' : textSize === 'large' ? '110%' : '120%'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(['normal', 'large', 'xlarge'] as TextSize[]).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        setTextSize(size);
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-orbitron font-semibold transition-all cursor-pointer border ${
                        textSize === size
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow'
                          : isLight
                            ? 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                            : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-white'
                      }`}
                    >
                      {size === 'normal' ? 'Normal' : size === 'large' ? 'Grand' : 'Très Grand'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reduced Motion Toggle */}
              <div className={`flex items-center justify-between p-3.5 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}>
                <div>
                  <div className="font-semibold text-xs font-orbitron">{t('reducedMotion')}</div>
                  <div className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    {t('reducedMotionDesc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setReducedMotion(!reducedMotion);
                  }}
                  className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                    reducedMotion ? 'bg-cyan-500 justify-end' : 'bg-slate-400/50 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow-md transform transition-transform" />
                </button>
              </div>
            </div>
          </div>

          {/* 4. SECTION AUDIO */}
          {onToggleMute && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800/80">
              <div className={`flex items-center justify-between p-3.5 rounded-2xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/70 border-slate-800'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                    isMuted 
                      ? 'bg-red-500/20 text-red-400' 
                      : 'bg-purple-500/20 text-purple-400'
                  }`}>
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="font-semibold text-xs font-orbitron">
                      {isMuted ? t('soundMuted') : t('soundActive')}
                    </div>
                    <div className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      {t('soundAmbianceDesc')}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    onToggleMute();
                  }}
                  className={`px-3 py-1.5 rounded-xl border font-orbitron text-xs font-bold transition-all cursor-pointer ${
                    isMuted
                      ? 'bg-red-950/60 border-red-500/40 text-red-300 hover:border-red-400'
                      : 'bg-purple-950/60 border-purple-500/40 text-purple-300 hover:border-purple-400'
                  }`}
                >
                  {isMuted ? 'Activer' : 'Couper'}
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onClose();
            }}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-orbitron text-xs font-bold tracking-wider uppercase shadow-lg glow-purple transition-all cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{t('saveAndClose')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
