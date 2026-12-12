import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Maximize2, X, ExternalLink, Sparkles, ChevronRight } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';

interface ApodFeatured {
  date: string;
  title: string;
  explanation: string;
  url: string;
  hdurl?: string;
  thumbnailUrl?: string;
  mediaType: 'image' | 'video' | 'other';
  copyright?: string;
}

interface MenuApodWidgetProps {
  onOpenResearch: () => void;
}

export const MenuApodWidget: React.FC<MenuApodWidgetProps> = ({ onOpenResearch }) => {
  const { language, effectiveTheme } = useSettings();
  const isEn = language === 'en';
  const isLight = effectiveTheme === 'light';

  const [apod, setApod] = useState<ApodFeatured | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [imgBroken, setImgBroken] = useState<boolean>(false);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    fetch('/api/nasa/apod?days=1')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('APOD error'))))
      .then((json: { featured?: ApodFeatured }) => {
        if (active && json.featured) {
          setApod(json.featured);
        }
      })
      .catch(() => {
        // Silent graceful fallback card if offline
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const displaySrc = apod
    ? apod.mediaType === 'video'
      ? apod.thumbnailUrl || ''
      : apod.url
    : '';

  return (
    <>
      <div
        className={`mb-4 rounded-3xl border-2 overflow-hidden shadow-xl backdrop-blur-md grid grid-cols-1 lg:grid-cols-12 ${
          isLight
            ? 'bg-white/95 border-indigo-300'
            : 'bg-gradient-to-r from-[#090d1f]/95 via-[#0f1633]/92 to-[#070b1a]/95 border-indigo-500/45'
        }`}
      >
        {/* Left: Astronomical Image Frame */}
        <div
          onClick={() => {
            if (displaySrc && !imgBroken) {
              soundEngine.playClickSound();
              setLightboxOpen(true);
            }
          }}
          className={`lg:col-span-5 relative min-h-[210px] sm:min-h-[240px] bg-[#03050d] overflow-hidden group ${
            displaySrc && !imgBroken ? 'cursor-zoom-in' : ''
          }`}
        >
          {displaySrc && !imgBroken ? (
            <img
              src={displaySrc}
              alt={apod?.title || 'NASA Image of the Day'}
              referrerPolicy="no-referrer"
              onError={() => setImgBroken(true)}
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full min-h-[210px] flex flex-col items-center justify-center bg-gradient-to-br from-indigo-950 via-slate-950 to-cyan-950 p-6 text-center">
              <ImageIcon className="w-10 h-10 text-indigo-400 mb-2" />
              <span className="text-xs font-orbitron text-indigo-200">
                {loading
                  ? isEn
                    ? 'Loading NASA Picture of the Day...'
                    : "Chargement de l'Image du Jour NASA..."
                  : isEn
                    ? 'NASA Astronomy Picture of the Day'
                    : 'Image Astronomique du Jour · NASA'}
              </span>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-indigo-400/50 text-[10px] font-orbitron font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>{isEn ? 'Picture of the Day' : 'Image du Jour · NASA APOD'}</span>
          </div>

          {displaySrc && !imgBroken && (
            <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-slate-700 text-[11px] font-orbitron text-slate-200 flex items-center gap-1">
              <Maximize2 className="w-3 h-3 text-cyan-300" />
              <span>HD</span>
            </div>
          )}
        </div>

        {/* Right: Narrative & Action */}
        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-mono tabular-nums text-indigo-400 font-semibold">
                {apod?.date || new Date().toISOString().slice(0, 10)}
                {apod?.copyright ? ` · © ${apod.copyright}` : ''}
              </span>
            </div>

            <h3 className={`text-lg sm:text-xl font-black font-orbitron leading-snug ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {apod?.title || (isEn ? 'Astronomy Picture of the Day' : 'Image Astronomique du Jour')}
            </h3>

            <p className={`text-xs sm:text-sm mt-2 leading-relaxed line-clamp-3 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              {apod?.explanation ||
                (isEn
                  ? 'Every day NASA & Michigan Tech showcase a different cosmic photograph captured by observatories or deep-space telescopes along with astronomer commentary.'
                  : 'Chaque jour, la NASA présente une photographie astronomique remarquable capturée par les grands télescopes spatiaux et observatoires.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-indigo-900/30">
            <div className="flex items-center gap-2">
              {displaySrc && !imgBroken && (
                <button
                  onClick={() => {
                    soundEngine.playClickSound();
                    setLightboxOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-orbitron font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Inspect Full Image' : 'Voir en Grand'}</span>
                </button>
              )}
              {apod?.hdurl && (
                <a
                  href={apod.hdurl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-3 py-1.5 rounded-xl border text-xs font-orbitron font-semibold flex items-center gap-1.5 transition-all ${
                    isLight
                      ? 'bg-slate-100 border-slate-300 text-slate-700 hover:border-indigo-400'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-indigo-400 hover:text-white'
                  }`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>NASA HD</span>
                </a>
              )}
            </div>

            <button
              onClick={() => {
                soundEngine.playClickSound();
                onOpenResearch();
              }}
              className="flex items-center gap-1 text-xs font-orbitron font-bold text-indigo-400 hover:text-indigo-300 cursor-pointer"
            >
              <span>{isEn ? 'Open NASA Archives' : 'Archives NASA & Flux'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && apod && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full rounded-2xl bg-slate-950 border border-indigo-500/40 overflow-hidden shadow-2xl"
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm sm:text-base font-bold font-orbitron text-white">{apod.title}</h4>
                <div className="text-[11px] font-mono text-slate-400">{apod.date}</div>
              </div>
              <button
                onClick={() => setLightboxOpen(false)}
                className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto bg-black flex items-center justify-center">
              <img
                src={apod.hdurl || apod.url}
                alt={apod.title}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-auto object-contain"
              />
            </div>
            <div className="p-4 text-xs text-slate-300 leading-relaxed max-h-36 overflow-y-auto">
              {apod.explanation}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
