import React from 'react';
import { ArrowLeft, ShieldCheck, ExternalLink, Globe, Sparkles, Cpu } from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';

interface PrivacyPolicyModalProps {
  onBack: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ onBack }) => {
  const { t, effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';

  return (
    <div className="w-full flex-1 flex flex-col max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      
      {/* Top Bar with back */}
      <div className={`flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b ${
        isLight ? 'border-slate-300' : 'border-slate-800'
      }`}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md ${
              isLight 
                ? 'bg-white/90 border-slate-300 text-slate-800 hover:border-cyan-600 hover:text-cyan-700' 
                : 'bg-slate-900/80 border-slate-700/80 hover:border-slate-500 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-cyan-500 group-hover:-translate-x-1 transition-transform" />
            <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">{t('privacyMainMenu')}</span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <span className={`text-xs font-bold tracking-widest uppercase font-orbitron ${
              isLight ? 'text-slate-500' : 'text-slate-400'
            }`}>
              {t('privacyLegalTag')}
            </span>
            <h2 className={`text-lg sm:text-xl font-black font-orbitron ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}>
              {t('privacyTitle')}
            </h2>
          </div>
        </div>

        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs ${
          isLight ? 'bg-white/90 border-slate-300 text-slate-700 shadow-sm' : 'bg-slate-900/80 border-slate-700 text-slate-300'
        }`}>
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          <span>{t('privacyLegalBadge')}</span>
        </div>
      </div>

      <div className={`p-6 sm:p-8 rounded-2xl border shadow-2xl backdrop-blur-xl space-y-6 text-xs sm:text-sm leading-relaxed ${
        isLight
          ? 'bg-white/95 border-slate-300 text-slate-700'
          : 'bg-slate-900/85 border-slate-800 text-slate-300'
      }`}>
        
        <div>
          <h3 className={`text-base font-bold font-orbitron mb-2 flex items-center gap-2 ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}>
            <Globe className="w-4 h-4 text-cyan-500" />
            <span>{t('privacySec1Title')}</span>
          </h3>
          <p className="leading-relaxed">
            {t('privacySec1Body')}
          </p>
          <div className={`mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs ${
            isLight ? 'text-slate-700' : 'text-slate-300'
          }`}>
            <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'}`}>
              <div className="font-orbitron font-bold text-cyan-400 mb-1">Méthodes de connexion</div>
              <div>E-mail & mot de passe, numéro de téléphone (OTP), compte Google ou compte Microsoft.</div>
            </div>
            <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'}`}>
              <div className="font-orbitron font-bold text-emerald-400 mb-1">Données sauvegardées</div>
              <div>Notes du Journal de bord, dossiers sauvegardés en Recherches Spatiales et préférences.</div>
            </div>
          </div>
        </div>

        <div>
          <h3 className={`text-base font-bold font-orbitron mb-2 flex items-center gap-2 ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}>
            <Sparkles className="w-4 h-4 text-purple-500" />
            <span>{t('privacySec2Title')}</span>
          </h3>
          <p className="leading-relaxed">
            {t('privacySec2Body')}
          </p>
          <div className="mt-3">
            <a
              href="https://www.asc-csa.gc.ca/"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-orbitron text-xs font-semibold tracking-wider transition-all shadow-md ${
                isLight 
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300' 
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
            >
              <span>{t('privacyCsaBtn')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div>
          <h3 className={`text-base font-bold font-orbitron mb-2 flex items-center gap-2 ${
            isLight ? 'text-slate-900' : 'text-white'
          }`}>
            <Cpu className="w-4 h-4 text-amber-500" />
            <span>{t('privacySec3Title')}</span>
          </h3>
          <p className="leading-relaxed">
            {t('privacySec3Body')}
          </p>
        </div>

        <div className={`pt-4 border-t flex justify-end ${
          isLight ? 'border-slate-200' : 'border-slate-800'
        }`}>
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-orbitron text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg hover:shadow-cyan-500/25"
          >
            {t('privacyCloseBtn')}
          </button>
        </div>

      </div>

    </div>
  );
};
