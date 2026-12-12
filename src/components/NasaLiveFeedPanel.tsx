import React, { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  Calendar,
  ExternalLink,
  Copy,
  Check,
  Volume2,
  Play,
  Pause,
  Square,
  Maximize2,
  X,
  Newspaper,
  Image as ImageIcon,
  Search,
  AlertCircle,
  Telescope,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSpeechSynthesis } from '../utils/useSpeechSynthesis';

export interface ApodItem {
  date: string;
  title: string;
  explanation: string;
  url: string;
  hdurl?: string;
  thumbnailUrl?: string;
  mediaType: 'image' | 'video' | 'other';
  copyright?: string;
}

export interface NasaNewsArticle {
  id: string;
  title: string;
  summary: string;
  url: string;
  imageUrl?: string;
  publishedAt: string;
  source: string;
}

export interface NasaImageAsset {
  nasaId: string;
  title: string;
  description: string;
  dateCreated: string;
  center: string;
  imageUrl: string;
  keywords: string[];
}

interface NasaLiveFeedPanelProps {
  isLight: boolean;
  onFeaturedApodLoaded?: (apod: ApodItem) => void;
}

const NEWS_TOPICS = [
  { id: 'all', label: 'Toutes' },
  { id: 'jwst', label: 'James Webb' },
  { id: 'mars', label: 'Mars' },
  { id: 'artemis', label: 'Artemis' },
  { id: 'exoplanets', label: 'Exoplanètes' },
];

const MEDIA_PRESETS = [
  'James Webb Nebula',
  'Perseverance Mars',
  'Artemis Orion',
  'Saturn Rings',
  'Supermassive Black Hole',
];

function formatDateFr(iso: string): string {
  if (!iso) return '';
  const dt = new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatTimeFr(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const NasaLiveFeedPanel: React.FC<NasaLiveFeedPanelProps> = ({
  isLight,
  onFeaturedApodLoaded,
}) => {
  // APOD State
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [featuredApod, setFeaturedApod] = useState<ApodItem | null>(null);
  const [recentApods, setRecentApods] = useState<ApodItem[]>([]);
  const [apodLoading, setApodLoading] = useState<boolean>(true);
  const [apodError, setApodError] = useState<string | null>(null);
  const [apodFetchedAt, setApodFetchedAt] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [copiedApod, setCopiedApod] = useState<boolean>(false);

  // News & Media Feed Switcher
  const [streamTab, setStreamTab] = useState<'news' | 'media'>('news');

  // News State
  const [newsTopic, setNewsTopic] = useState<string>('all');
  const [articles, setArticles] = useState<NasaNewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState<boolean>(true);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [newsSources, setNewsSources] = useState<string[]>([]);

  // NASA Image Library State
  const [mediaQuery, setMediaQuery] = useState<string>('James Webb Nebula');
  const [mediaSearchInput, setMediaSearchInput] = useState<string>('James Webb Nebula');
  const [mediaItems, setMediaItems] = useState<NasaImageAsset[]>([]);
  const [mediaLoading, setMediaLoading] = useState<boolean>(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  // Lightbox Modal
  const [lightboxImage, setLightboxImage] = useState<{
    title: string;
    subtitle: string;
    url: string;
    description?: string;
    externalUrl?: string;
  } | null>(null);

  const {
    isSupported: isSpeechSupported,
    isPlaying: isVoicePlaying,
    isPaused: isVoicePaused,
    currentId: voiceId,
    speak: speakVoice,
    togglePauseResume,
    stop: stopVoice,
    speechRate,
  } = useSpeechSynthesis();

  useEffect(() => {
    return () => {
      stopVoice();
    };
  }, [stopVoice]);

  const loadApod = useCallback(
    async (dateStr?: string, forceRefresh = false) => {
      setApodLoading(true);
      setApodError(null);
      try {
        const params = new URLSearchParams({ days: '6' });
        if (dateStr) params.set('date', dateStr);
        if (forceRefresh) params.set('refresh', '1');
        const resp = await fetch(`/api/nasa/apod?${params.toString()}`);
        const json = await resp.json();
        if (!resp.ok) {
          throw new Error(json.error || 'Erreur lors du chargement APOD.');
        }
        setFeaturedApod(json.featured || null);
        setRecentApods(Array.isArray(json.recent) ? json.recent : []);
        setApodFetchedAt(json.fetchedAt || new Date().toISOString());
        if (json.featured && onFeaturedApodLoaded) {
          onFeaturedApodLoaded(json.featured);
        }
      } catch (err) {
        setApodError((err as Error).message);
      } finally {
        setApodLoading(false);
      }
    },
    [onFeaturedApodLoaded]
  );

  const loadNews = useCallback(async (topic: string, forceRefresh = false) => {
    setNewsLoading(true);
    setNewsError(null);
    try {
      const params = new URLSearchParams({ topic });
      if (forceRefresh) params.set('refresh', '1');
      const resp = await fetch(`/api/nasa/news?${params.toString()}`);
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json.error || 'Flux actualités NASA indisponible.');
      }
      setArticles(Array.isArray(json.articles) ? json.articles : []);
      setNewsSources(Array.isArray(json.sources) ? json.sources : []);
    } catch (err) {
      setNewsError((err as Error).message);
    } finally {
      setNewsLoading(false);
    }
  }, []);

  const loadMedia = useCallback(async (query: string, forceRefresh = false) => {
    setMediaLoading(true);
    setMediaError(null);
    try {
      const params = new URLSearchParams({ q: query });
      if (forceRefresh) params.set('refresh', '1');
      const resp = await fetch(`/api/nasa/media?${params.toString()}`);
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json.error || 'Médiathèque NASA indisponible.');
      }
      setMediaItems(Array.isArray(json.items) ? json.items : []);
    } catch (err) {
      setMediaError((err as Error).message);
    } finally {
      setMediaLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApod(selectedDate || undefined, false);
  }, [selectedDate, loadApod]);

  useEffect(() => {
    void loadNews(newsTopic, false);
  }, [newsTopic, loadNews]);

  useEffect(() => {
    if (streamTab === 'media') {
      void loadMedia(mediaQuery, false);
    }
  }, [streamTab, mediaQuery, loadMedia]);

  const markBrokenImage = (key: string) => {
    setBrokenImages((prev) => ({ ...prev, [key]: true }));
  };

  const handleCopyApod = async () => {
    if (!featuredApod) return;
    soundEngine.playClickSound();
    const content = `NASA APOD (${featuredApod.date}) — ${featuredApod.title}\n\n${featuredApod.explanation}\n\nSource : ${featuredApod.hdurl || featuredApod.url}`;
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = content;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedApod(true);
    setTimeout(() => setCopiedApod(false), 2000);
  };

  const handleSpeakApod = () => {
    if (!featuredApod) return;
    soundEngine.playClickSound();
    const audioId = `apod-${featuredApod.date}`;
    if (voiceId === audioId && isVoicePlaying) {
      togglePauseResume();
      return;
    }
    speakVoice({
      id: audioId,
      text: `NASA Astronomy Picture of the Day, ${featuredApod.date}. ${featuredApod.title}. ${featuredApod.explanation}`,
      lang: 'en',
      rate: speechRate,
    });
  };

  const handleRefreshAll = () => {
    soundEngine.playClickSound();
    void loadApod(selectedDate || undefined, true);
    void loadNews(newsTopic, true);
    if (streamTab === 'media') {
      void loadMedia(mediaQuery, true);
    }
  };

  const featuredImageSrc = featuredApod
    ? featuredApod.mediaType === 'image'
      ? featuredApod.url
      : featuredApod.thumbnailUrl || ''
    : '';

  const isApodSpeaking = Boolean(
    featuredApod && isVoicePlaying && voiceId === `apod-${featuredApod.date}`
  );

  const todayMaxIso = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-8">
      {/* Top Telemetry & Date Calibration Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 px-4 py-3 rounded-xl border ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-mono font-semibold text-emerald-400">
            ● Flux NASA en direct
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className={isLight ? 'text-slate-600' : 'text-slate-400'}>
            API NASA APOD &amp; NASA News
          </span>
          {apodFetchedAt && (
            <>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-400">
                Synchronisé à {formatTimeFr(apodFetchedAt)}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-2 text-xs">
            <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className={`whitespace-nowrap ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Date APOD :
            </span>
            <input
              type="date"
              min="1995-06-16"
              max={todayMaxIso}
              value={selectedDate}
              onChange={(e) => {
                soundEngine.playClickSound();
                setSelectedDate(e.target.value);
              }}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono tabular-nums outline-none ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-800'
                  : 'bg-slate-900 border-slate-700 text-slate-200'
              }`}
            />
          </label>

          {selectedDate && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setSelectedDate('');
              }}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-700 hover:border-cyan-500'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
              }`}
            >
              Aujourd’hui
            </button>
          )}

          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={apodLoading || newsLoading}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${apodLoading || newsLoading ? 'animate-spin' : ''}`} />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {/* SECTION 01: ASTRONOMY PICTURE OF THE DAY (APOD) HERO */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-lg sm:text-xl font-bold font-orbitron">
              01. Image Astronomique du Jour (NASA APOD)
            </h3>
            <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Observation quotidienne commentée par les astrophysiciens de la NASA et du Goddard Space Flight Center.
            </p>
          </div>
          {featuredApod && (
            <span className="text-xs font-mono tabular-nums text-cyan-400">
              {formatDateFr(featuredApod.date)}
            </span>
          )}
        </div>

        {apodLoading && !featuredApod ? (
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 rounded-2xl border overflow-hidden ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
            }`}
          >
            <div className="lg:col-span-7 min-h-[340px] bg-slate-900/60 flex items-center justify-center">
              <div className="flex flex-col items-center gap-2 text-xs text-slate-400 font-mono">
                <RefreshCw className="w-5 h-5 animate-spin text-cyan-400" />
                <span>Récupération du flux NASA APOD...</span>
              </div>
            </div>
            <div className="lg:col-span-5 p-6 space-y-4">
              <div className="h-4 w-32 bg-slate-800/70 rounded" />
              <div className="h-7 w-3/4 bg-slate-800/70 rounded" />
              <div className="h-28 w-full bg-slate-800/50 rounded" />
            </div>
          </div>
        ) : apodError && !featuredApod ? (
          <div
            className={`p-6 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
              isLight ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-rose-950/20 border-rose-900/50 text-rose-200'
            }`}
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold">Flux NASA APOD momentanément indisponible</div>
                <p className="text-xs opacity-85 mt-1">{apodError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadApod(selectedDate || undefined, true)}
              className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              Réessayer
            </button>
          </div>
        ) : featuredApod ? (
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-2xl border overflow-hidden ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
            }`}
          >
            {/* Left Media Stage */}
            <div className="lg:col-span-7 relative min-h-[340px] lg:min-h-[440px] bg-[#060911] flex items-center justify-center overflow-hidden">
              {featuredImageSrc && !brokenImages[`apod-${featuredApod.date}`] ? (
                <>
                  <img
                    src={featuredImageSrc}
                    alt={featuredApod.title}
                    referrerPolicy="no-referrer"
                    onError={() => markBrokenImage(`apod-${featuredApod.date}`)}
                    className="w-full h-full object-cover lg:h-full cursor-zoom-in"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setLightboxImage({
                        title: featuredApod.title,
                        subtitle: `NASA APOD · ${formatDateFr(featuredApod.date)}${
                          featuredApod.copyright ? ` · © ${featuredApod.copyright}` : ''
                        }`,
                        url: featuredApod.hdurl || featuredImageSrc,
                        description: featuredApod.explanation,
                        externalUrl: featuredApod.url,
                      });
                    }}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs text-slate-200">
                    <span className="truncate font-mono">
                      {featuredApod.mediaType === 'video'
                        ? 'Vidéo APOD NASA'
                        : featuredApod.copyright
                        ? `Crédit : ${featuredApod.copyright}`
                        : 'Crédit : NASA / APOD Public Domain'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        setLightboxImage({
                          title: featuredApod.title,
                          subtitle: `NASA APOD · ${formatDateFr(featuredApod.date)}`,
                          url: featuredApod.hdurl || featuredImageSrc,
                          description: featuredApod.explanation,
                          externalUrl: featuredApod.url,
                        });
                      }}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/70 hover:bg-cyan-600 border border-white/15 text-white text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Vue HD</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="p-8 text-center flex flex-col items-center justify-center gap-3 text-slate-300">
                  <Telescope className="w-10 h-10 text-cyan-400" />
                  <div className="text-sm font-orbitron font-semibold max-w-md">
                    {featuredApod.title}
                  </div>
                  <p className="text-xs text-slate-400 max-w-sm">
                    Ce contenu du jour est une ressource multimédia externe hébergée par la NASA.
                  </p>
                  <a
                    href={featuredApod.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
                  >
                    <span>Ouvrir le média NASA</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Right Commentary & Telemetry Column */}
            <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="font-mono tabular-nums text-cyan-400">
                    {featuredApod.date}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Astronomy Picture of the Day</span>
                  {featuredApod.copyright && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="truncate max-w-[180px]">{featuredApod.copyright}</span>
                    </>
                  )}
                </div>

                <h4
                  className={`text-xl font-black font-orbitron leading-snug text-balance ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {featuredApod.title}
                </h4>

                <p
                  className={`text-xs sm:text-sm leading-relaxed max-h-64 overflow-y-auto pr-1 ${
                    isLight ? 'text-slate-700' : 'text-slate-300'
                  }`}
                >
                  {featuredApod.explanation}
                </p>
              </div>

              <div
                className={`pt-4 border-t flex flex-wrap items-center justify-between gap-2 ${
                  isLight ? 'border-slate-200' : 'border-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isSpeechSupported && (
                    <button
                      type="button"
                      onClick={handleSpeakApod}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                        isApodSpeaking
                          ? 'bg-cyan-600 border-cyan-500 text-white'
                          : isLight
                          ? 'bg-slate-50 border-slate-300 text-slate-700 hover:border-cyan-500'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
                      }`}
                      title="Écouter l'explication APOD (EN)"
                    >
                      {isApodSpeaking ? (
                        isVoicePaused ? (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Reprendre</span>
                          </>
                        ) : (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pause</span>
                          </>
                        )
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Écouter</span>
                        </>
                      )}
                    </button>
                  )}

                  {isApodSpeaking && (
                    <button
                      type="button"
                      onClick={() => stopVoice()}
                      className="p-1.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
                      title="Arrêter la lecture"
                    >
                      <Square className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyApod}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap shrink-0 ${
                      copiedApod
                        ? 'bg-emerald-600/15 border-emerald-500 text-emerald-400'
                        : isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-700 hover:border-cyan-500'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
                    }`}
                  >
                    {copiedApod ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copié</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copier</span>
                      </>
                    )}
                  </button>
                </div>

                <a
                  href={featuredApod.hdurl || featuredApod.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => soundEngine.playClickSound()}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-orbitron font-semibold whitespace-nowrap shrink-0"
                >
                  <span>Image Originale</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        ) : null}

        {/* Recent 6-Day APOD Archive Strip */}
        {recentApods.length > 1 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {recentApods.map((item, idx) => {
              const isSelected = featuredApod?.date === item.date;
              const thumb =
                item.mediaType === 'image' ? item.url : item.thumbnailUrl || '';
              return (
                <button
                  key={`${item.date}-${idx}`}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setFeaturedApod(item);
                  }}
                  className={`group text-left rounded-xl border overflow-hidden transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-cyan-500 ring-1 ring-cyan-500/40'
                      : isLight
                      ? 'bg-white border-slate-200 hover:border-cyan-400'
                      : 'bg-[#0b101d] border-slate-800 hover:border-cyan-500/60'
                  }`}
                >
                  <div className="aspect-[4/3] bg-slate-900 overflow-hidden relative">
                    {thumb && !brokenImages[`thumb-${item.date}`] ? (
                      <img
                        src={thumb}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onError={() => markBrokenImage(`thumb-${item.date}`)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500">
                        <Telescope className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <div className="text-[11px] font-mono tabular-nums text-cyan-400">
                      {item.date}
                    </div>
                    <div
                      className={`text-xs font-semibold truncate mt-0.5 ${
                        isLight ? 'text-slate-900' : 'text-slate-100'
                      }`}
                    >
                      {item.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 02: LIVE NASA NEWS & NASA IMAGE LIBRARY STREAM */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg sm:text-xl font-bold font-orbitron">
              02. Actualités &amp; Médiathèque NASA en Temps Réel
            </h3>
            <p className={`text-xs mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Dépêches scientifiques NASA Science, communiqués officiels et archives photographiques haute résolution.
            </p>
          </div>

          <div
            className={`inline-flex items-center gap-1 p-1 rounded-xl border self-start ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setStreamTab('news');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                streamTab === 'news'
                  ? 'bg-cyan-600 text-white'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5" />
              <span>Actualités NASA ({articles.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setStreamTab('media');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                streamTab === 'media'
                  ? 'bg-cyan-600 text-white'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Flux d’Images NASA</span>
            </button>
          </div>
        </div>

        {streamTab === 'news' ? (
          <div className="space-y-4">
            {/* Topic Filter Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border ${
                  isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800'
                }`}
              >
                {NEWS_TOPICS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setNewsTopic(t.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      newsTopic === t.id
                        ? 'bg-cyan-600 text-white'
                        : isLight
                        ? 'text-slate-600 hover:text-slate-900'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {newsSources.length > 0 && (
                <div className="text-xs text-slate-400">
                  Sources : {newsSources.join(' · ')}
                </div>
              )}
            </div>

            {newsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl border p-4 h-72 ${
                      isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
                    }`}
                  >
                    <div className="h-36 bg-slate-800/60 rounded-xl mb-3" />
                    <div className="h-4 w-3/4 bg-slate-800/60 rounded mb-2" />
                    <div className="h-3 w-full bg-slate-800/40 rounded" />
                  </div>
                ))}
              </div>
            ) : newsError ? (
              <div
                className={`p-5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                  isLight
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-amber-950/20 border-amber-900/50 text-amber-200'
                }`}
              >
                <span>{newsError}</span>
                <button
                  type="button"
                  onClick={() => void loadNews(newsTopic, true)}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Recharger
                </button>
              </div>
            ) : articles.length === 0 ? (
              <div
                className={`p-8 rounded-2xl border text-center text-xs ${
                  isLight ? 'bg-white border-slate-200 text-slate-600' : 'bg-[#0b101d] border-slate-800 text-slate-400'
                }`}
              >
                Aucune dépêche NASA trouvée pour ce sujet actuellement.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {articles.map((article, idx) => (
                  <article
                    key={`${article.id}-${idx}`}
                    className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors ${
                      isLight
                        ? 'bg-white border-slate-200 hover:border-cyan-500'
                        : 'bg-[#0b101d] border-slate-800 hover:border-cyan-500/60'
                    }`}
                  >
                    <div>
                      <div className="aspect-[16/9] bg-[#060911] overflow-hidden relative">
                        {article.imageUrl && !brokenImages[article.id] ? (
                          <img
                            src={article.imageUrl}
                            alt={article.title}
                            referrerPolicy="no-referrer"
                            onError={() => markBrokenImage(article.id)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-500 p-4 text-center">
                            <Newspaper className="w-7 h-7 text-cyan-500/70" />
                            <span className="text-[11px] font-mono">{article.source}</span>
                          </div>
                        )}
                      </div>

                      <div className="p-4 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="font-semibold text-cyan-400">{article.source}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatDateFr(article.publishedAt)}
                          </span>
                        </div>

                        <h4
                          className={`text-sm font-bold leading-snug line-clamp-2 ${
                            isLight ? 'text-slate-900' : 'text-white'
                          }`}
                        >
                          {article.title}
                        </h4>

                        {article.summary && (
                          <p
                            className={`text-xs leading-relaxed line-clamp-3 ${
                              isLight ? 'text-slate-600' : 'text-slate-300'
                            }`}
                          >
                            {article.summary}
                          </p>
                        )}
                      </div>
                    </div>

                    <div
                      className={`px-4 py-3 border-t flex items-center justify-end ${
                        isLight ? 'border-slate-100' : 'border-slate-800/80'
                      }`}
                    >
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => soundEngine.playClickSound()}
                        className="inline-flex items-center gap-1.5 text-xs font-orbitron font-semibold text-cyan-400 hover:text-cyan-300 whitespace-nowrap"
                      >
                        <span>Lire l’article</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Search & Presets for NASA Image Library */}
            <div
              className={`p-4 rounded-xl border flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
              }`}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  soundEngine.playClickSound();
                  const next = mediaSearchInput.trim() || 'James Webb Nebula';
                  setMediaQuery(next);
                }}
                className="flex items-center gap-2 flex-1 max-w-xl"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={mediaSearchInput}
                    onChange={(e) => setMediaSearchInput(e.target.value)}
                    placeholder="Rechercher dans NASA Images (ex: Europa, Webb, Apollo)..."
                    className={`w-full pl-9 pr-3 py-2 rounded-lg border text-xs outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                        : 'bg-slate-900 border-slate-700 text-white focus:border-cyan-400'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Rechercher
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-1.5">
                {MEDIA_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setMediaSearchInput(preset);
                      setMediaQuery(preset);
                    }}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer whitespace-nowrap shrink-0 ${
                      mediaQuery === preset
                        ? 'bg-cyan-600 border-cyan-500 text-white'
                        : isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-700 hover:border-cyan-500'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {mediaLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border p-3 h-56 ${
                      isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
                    }`}
                  >
                    <div className="h-36 bg-slate-800/60 rounded-lg mb-2" />
                    <div className="h-4 w-3/4 bg-slate-800/60 rounded" />
                  </div>
                ))}
              </div>
            ) : mediaError ? (
              <div className="p-5 rounded-xl border border-rose-900/50 bg-rose-950/20 text-xs text-rose-200">
                {mediaError}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {mediaItems.map((asset, idx) => (
                  <button
                    key={`${asset.nasaId}-${idx}`}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setLightboxImage({
                        title: asset.title,
                        subtitle: `${asset.center} · ${formatDateFr(asset.dateCreated)} · ID ${asset.nasaId}`,
                        url: asset.imageUrl,
                        description: asset.description,
                        externalUrl: `https://images.nasa.gov/details/${encodeURIComponent(asset.nasaId)}`,
                      });
                    }}
                    className={`group text-left rounded-xl border overflow-hidden transition-colors cursor-pointer ${
                      isLight
                        ? 'bg-white border-slate-200 hover:border-cyan-500'
                        : 'bg-[#0b101d] border-slate-800 hover:border-cyan-500/60'
                    }`}
                  >
                    <div className="aspect-[4/3] bg-[#060911] overflow-hidden">
                      {!brokenImages[asset.nasaId] ? (
                        <img
                          src={asset.imageUrl}
                          alt={asset.title}
                          referrerPolicy="no-referrer"
                          onError={() => markBrokenImage(asset.nasaId)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-500">
                          <ImageIcon className="w-7 h-7" />
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <div className="text-[11px] font-mono text-cyan-400 truncate">
                        {asset.center} · {formatDateFr(asset.dateCreated)}
                      </div>
                      <div
                        className={`text-xs font-semibold line-clamp-2 mt-1 ${
                          isLight ? 'text-slate-900' : 'text-slate-100'
                        }`}
                      >
                        {asset.title}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Fullscreen Image Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative w-full max-w-4xl rounded-2xl border border-slate-700 bg-[#080d1b] text-slate-100 overflow-hidden shadow-2xl my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-4 border-b border-slate-800">
              <div>
                <div className="text-xs font-mono text-cyan-400">{lightboxImage.subtitle}</div>
                <h4 className="text-base sm:text-lg font-bold font-orbitron mt-0.5">
                  {lightboxImage.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-red-600 text-white cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-black flex items-center justify-center max-h-[62vh] overflow-hidden">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.title}
                referrerPolicy="no-referrer"
                className="max-h-[62vh] w-auto object-contain"
              />
            </div>

            {(lightboxImage.description || lightboxImage.externalUrl) && (
              <div className="p-4 space-y-3 border-t border-slate-800">
                {lightboxImage.description && (
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-h-36 overflow-y-auto">
                    {lightboxImage.description}
                  </p>
                )}
                {lightboxImage.externalUrl && (
                  <div className="flex justify-end">
                    <a
                      href={lightboxImage.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-orbitron font-semibold"
                    >
                      <span>Ouvrir sur NASA</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
