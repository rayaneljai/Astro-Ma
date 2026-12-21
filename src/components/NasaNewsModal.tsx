import React, { useState } from 'react';
import { ArrowLeft, Radio, Sparkles, Newspaper, Image as ImageIcon } from 'lucide-react';
import { NasaLiveFeedPanel, ApodItem } from './NasaLiveFeedPanel';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';

interface NasaNewsModalProps {
  onBack: () => void;
}

export const NasaNewsModal: React.FC<NasaNewsModalProps> = ({ onBack }) => {
  const { effectiveTheme, language } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';
  const [featuredApod, setFeaturedApod] = useState<ApodItem | null>(null);

  return (
    <div className="w-full flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      {/* Header Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b ${
          isLight ? 'border-slate-300' : 'border-indigo-900/50'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-colors cursor-pointer whitespace-nowrap shadow-md ${
              isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:border-indigo-500 hover:text-indigo-700'
                : 'bg-slate-900/90 border-slate-700 hover:border-indigo-400 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-indigo-400" />
            <span className="font-orbitron text-xs font-semibold uppercase tracking-wider">
              {isEn ? 'Main Menu' : 'Menu Principal'}
            </span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <div className="text-xs font-orbitron font-bold uppercase tracking-widest text-indigo-400 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5" />
              <span>{isEn ? 'Live Space Feed · NASA Open APIs' : 'Flux Spatial en Direct · NASA Open APIs'}</span>
            </div>
            <h2
              className={`text-lg sm:text-2xl font-black font-orbitron ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isEn ? 'NASA News & APOD' : 'Actualités & APOD NASA'}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${
              isLight
                ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
                : 'bg-indigo-950/60 border-indigo-500/30 text-indigo-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{featuredApod ? `APOD ${featuredApod.date}` : isEn ? 'Daily APOD' : 'APOD du Jour'}</span>
          </span>
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${
              isLight
                ? 'bg-white border-slate-200 text-slate-700'
                : 'bg-slate-900/80 border-slate-800 text-slate-300'
            }`}
          >
            <Newspaper className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isEn ? 'News' : 'Actualités'}</span>
          </span>
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border ${
              isLight
                ? 'bg-white border-slate-200 text-slate-700'
                : 'bg-slate-900/80 border-slate-800 text-slate-300'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isEn ? 'Media Library' : 'Médiathèque'}</span>
          </span>
        </div>
      </div>

      {/* Intro Banner */}
      <div
        className={`mb-6 p-4 sm:p-5 rounded-2xl border backdrop-blur-md ${
          isLight
            ? 'bg-gradient-to-r from-indigo-50 via-white to-sky-50 border-indigo-200 text-slate-700'
            : 'bg-gradient-to-r from-indigo-950/60 via-slate-900/85 to-sky-950/50 border-indigo-500/35 text-slate-300'
        }`}
      >
        <p className="text-xs sm:text-sm leading-relaxed">
          {isEn
            ? 'Explore NASA’s official Astronomy Picture of the Day (APOD), browse live mission dispatches across James Webb, Mars, Artemis, and exoplanets, and search the NASA Image & Video Library — now in its own dedicated observatory section.'
            : 'Retrouvez ici l’Image Astronomique du Jour officielle (NASA APOD), les dernières actualités des missions James Webb, Mars, Artemis et exoplanètes, ainsi que le moteur de recherche de la médiathèque officielle NASA — désormais dans une section entièrement dédiée.'}
        </p>
      </div>

      {/* Existing Live NASA APOD + News + Media Library Feed */}
      <NasaLiveFeedPanel
        isLight={isLight}
        onFeaturedApodLoaded={(apod) => setFeaturedApod(apod)}
      />
    </div>
  );
};
