import React, { useState } from 'react';
import { Download, Share, X, PlusSquare } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';

interface PWAInstallButtonProps {
  variant?: 'header' | 'settings';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
}) => {
  const { isInstalled, isIOS, canInstallPrompt, promptInstall } = usePWAInstall();
  const { language, effectiveTheme } = useSettings();
  const isEn = language === 'en';
  const isLight = effectiveTheme === 'light';
  const [showIosGuide, setShowIosGuide] = useState<boolean>(false);

  if (isInstalled) return null;
  if (variant === 'header' && !canInstallPrompt && !isIOS) return null;

  const handleClick = async () => {
    soundEngine.playClickSound();
    if (canInstallPrompt) {
      await promptInstall();
      return;
    }
    setShowIosGuide(true);
  };

  return (
    <>
      {variant === 'header' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            isLight
              ? 'text-cyan-700 hover:text-cyan-900 hover:bg-cyan-100/80'
              : 'text-cyan-300 hover:text-white hover:bg-cyan-950/70'
          }`}
          title={isEn ? 'Install Astro-Ma app' : "Installer l'application Astro-Ma"}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span className="hidden lg:inline">{isEn ? 'Install' : 'Installer'}</span>
        </button>
      ) : (
        <div
          className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/70 border-slate-800'
          }`}
        >
          <div className="min-w-0">
            <div className="font-semibold text-xs font-orbitron flex items-center gap-1.5 text-cyan-400">
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isEn ? 'Install App (Offline PWA)' : 'Installer Astro-Ma (Mode Hors-Ligne)'}
              </span>
            </div>
            <div className={`text-[11px] mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              {isEn
                ? 'Launch Astro-Ma like a native app and browse cached planetary sheets without Internet.'
                : "Ajoutez Astro-Ma à votre appareil pour consulter les fiches planétaires même sans connexion."}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleClick()}
            className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-orbitron font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
          >
            {canInstallPrompt
              ? isEn
                ? 'Install'
                : 'Installer'
              : isEn
              ? 'Guide'
              : 'Comment ?'}
          </button>
        </div>
      )}

      {showIosGuide && (
        <div
          className="fixed inset-0 z-[10000] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowIosGuide(false)}
        >
          <div
            className={`max-w-sm w-full rounded-2xl border p-5 shadow-2xl space-y-4 ${
              isLight
                ? 'bg-white border-slate-300 text-slate-900'
                : 'bg-[#090d1c] border-cyan-500/40 text-slate-100'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h4 className="font-orbitron font-bold text-sm">
                {isEn ? 'Install Astro-Ma on your device' : 'Installer Astro-Ma'}
              </h4>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="p-1 rounded-lg hover:bg-slate-800/50 cursor-pointer"
                aria-label={isEn ? 'Close' : 'Fermer'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className={`text-xs space-y-2.5 leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              <li className="flex items-start gap-2">
                <Share className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? 'In Safari or your browser menu, tap Share.'
                    : "Sur iPhone/iPad (Safari), appuyez sur l'icône Partager."}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <PlusSquare className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  {isEn
                    ? 'Choose "Add to Home Screen" (or "Install App" on desktop Chrome/Edge).'
                    : "Sélectionnez « Sur l'écran d'accueil » (ou « Installer l'application » dans Chrome/Edge)."}
                </span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="w-full py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs uppercase cursor-pointer"
            >
              {isEn ? 'Got it' : 'Compris'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
