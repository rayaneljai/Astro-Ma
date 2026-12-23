import React, { useEffect, useState } from 'react';
import {
  Image as ImageIcon,
  Maximize2,
  X,
  ExternalLink,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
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
  variant?: 'default' | 'hero';
}

export const MenuApodWidget: React.FC<MenuApodWidgetProps> = ({
  onOpenResearch,
  variant = 'default',
}) => {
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

  const isHero = variant === 'hero';

  return (
    <>
      <div
        className={`rounded-2xl border overflow-hidden backdrop-blur-md transition-colors ${
          isHero
            ? 'flex flex-col h-full'
            : 'mb-4 grid grid-cols-1 lg:grid-cols-12'
        } ${
          isLight
            ? 'bg-white/95 border-slate-200 shadow-sm'
            : 'bg-slate-950/80 border-slate-800/90'
        }`}
      >
        {/* Astronomical Image Frame */}
        <div
          onClick={() => {
            if (displaySrc && !imgBroken) {
              soundEngine.playClickSound();
              setLightboxOpen(true);
            }
          }}
          className={`${
            isHero
              ? 'relative aspect-[16/10] w-full shrink-0'
              : 'lg:col-span-5 relative min-h-[210px] sm:min-h-[240px]'
          } bg-[#040712] overflow-hidden group ${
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
            <div className="w-full h-full min-h-[160px] flex flex-col items-center justify-center bg-gradient-to-br from-indigo-950 via-slate-950 to-slate-900 p-5 text-center">
              <ImageIcon className="w-8 h-8 text-indigo-400 mb-2 opacity-80" />
              <span className="text-xs font-medium text-indigo-200">
                {loading
                  ? isEn
                    ? 'Loading NASA Picture of the Day…'
                    : "Chargement de l'Image du Jour…"
                  : isEn
                    ? 'NASA Astronomy Picture of the Day'
                    : 'Image Astronomique du Jour · NASA'}
              </span>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-white/15 text-[10px] font-orbitron font-semibold uppercase tracking-wider text-indigo-200 flex items-center gap-1.5 backdrop-blur-sm">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>{isEn ? 'Picture of the Day' : 'Image du jour · NASA'}</span>
          </div>

          {displaySrc && !imgBroken && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playClickSound();
                setLightboxOpen(true);
              }}
              className="absolute bottom-3 right-3 px-2 py-1 rounded-lg bg-slate-950/80 border border-white/15 text-[10px] font-mono text-slate-200 hover:text-white hover:bg-slate-900 flex items-center gap-1 cursor-pointer backdrop-blur-sm"
              title={isEn ? 'Inspect full image' : 'Agrandir en HD'}
            >
              <Maximize2 className="w-3 h-3 text-cyan-300" />
              <span>HD</span>
            </button>
          )}
        </div>

        {/* Narrative & Actions */}
        <div
          className={`${
            isHero ? 'p-4 flex-1 flex flex-col justify-between gap-3' : 'lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-3'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span
                className={`text-[11px] font-mono tabular-nums truncate ${
                  isLight ? 'text-indigo-600' : 'text-indigo-300'
                }`}
              >
                {apod?.date || new Date().toISOString().slice(0, 10)}
                {apod?.copyright ? ` · © ${apod.copyright}` : ''}
              </span>
            </div>

            <h3
              className={`font-orbitron font-bold leading-snug ${
                isHero ? 'text-sm sm:text-base line-clamp-1' : 'text-lg sm:text-xl'
              } ${isLight ? 'text-slate-900' : 'text-white'}`}
            >
              {apod?.title ||
                (isEn ? 'Astronomy Picture of the Day' : 'Image Astronomique du Jour')}
            </h3>

            <p
              className={`leading-relaxed mt-1.5 ${
                isHero ? 'text-xs line-clamp-2' : 'text-xs sm:text-sm line-clamp-3'
              } ${isLight ? 'text-slate-600' : 'text-slate-400'}`}
            >
              {apod?.explanation ||
                (isEn
                  ? 'Daily astronomy photograph captured by space telescopes and observatories, selected by NASA.'
                  : 'Chaque jour, la NASA partage une photographie astronomique remarquable capturée par les grands télescopes spatiaux.')}
            </p>
          </div>

          <div
            className={`flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t ${
              isLight ? 'border-slate-200' : 'border-slate-800/80'
            }`}
          >
            <div className="flex items-center gap-2">
              {displaySrc && !imgBroken && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setLightboxOpen(true);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    isLight
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      : 'bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/35 text-indigo-200'
                  }`}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Zoom' : 'Voir en grand'}</span>
                </button>
              )}
              {apod?.hdurl && !isHero && (
                <a
                  href={apod.hdurl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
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
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                onOpenResearch();
              }}
              className={`inline-flex items-center gap-1 text-xs font-medium cursor-pointer transition-colors ${
                isLight
                  ? 'text-indigo-600 hover:text-indigo-800'
                  : 'text-indigo-300 hover:text-indigo-200'
              }`}
            >
              <span>{isEn ? 'NASA Archives' : 'Archives NASA'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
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
            className="max-w-5xl w-full rounded-2xl bg-slate-950 border border-slate-700 overflow-hidden shadow-2xl"
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm sm:text-base font-bold font-orbitron text-white truncate">
                  {apod.title}
                </h4>
                <div className="text-[11px] font-mono text-slate-400">{apod.date}</div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer shrink-0"
                aria-label={isEn ? 'Close' : 'Fermer'}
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
