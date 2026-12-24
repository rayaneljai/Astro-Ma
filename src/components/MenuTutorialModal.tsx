import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Play,
  Compass,
  Orbit,
  Camera,
  Globe2,
  Newspaper,
  UserCheck,
  Download,
  ArrowRight,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';
import type { ActiveView } from './MainMenu';

const TUTORIAL_SEEN_KEY = 'astroma_tutorial_seen_v1';

interface VideoChapter {
  id: string;
  startSec: number;
  endSec: number;
  timeLabel: string;
  titleFr: string;
  titleEn: string;
  descFr: string;
  descEn: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  ctaLabelFr?: string;
  ctaLabelEn?: string;
  ctaAction?: 'live-panel' | 'quiz' | 'auth' | ActiveView;
}

const VIDEO_CHAPTERS: VideoChapter[] = [
  {
    id: 'menu',
    startSec: 0,
    endSec: 7,
    timeLabel: '0:00',
    titleFr: 'Menu & navigation',
    titleEn: 'Menu & navigation',
    descFr: 'Modules essentiels en couleur, recherche rapide et panneau gauche en direct.',
    descEn: 'Color-coded essential modules, quick search, and live left drawer.',
    icon: Compass,
    accentClass: 'text-cyan-400',
    ctaLabelFr: 'Ouvrir les données en direct',
    ctaLabelEn: 'Open live data drawer',
    ctaAction: 'live-panel',
  },
  {
    id: 'solar3d',
    startSec: 7,
    endSec: 14,
    timeLabel: '0:07',
    titleFr: 'Système solaire 3D',
    titleEn: '3D Solar System',
    descFr: 'Orbite libre, ondes radio planétaires, photo PNG et export GLTF complet.',
    descEn: 'Free orbit, planetary radio waves, PNG snapshot, and full GLTF export.',
    icon: Orbit,
    accentClass: 'text-sky-400',
    ctaLabelFr: 'Lancer la 3D',
    ctaLabelEn: 'Launch 3D view',
    ctaAction: 'simulation',
  },
  {
    id: 'ar-orbits',
    startSec: 14,
    endSec: 21,
    timeLabel: '0:14',
    titleFr: 'Orbites en RA',
    titleEn: 'AR Orbits',
    descFr: 'Superposez les 8 orbites sur votre caméra avec échelle, hauteur et gyroscope.',
    descEn: 'Overlay all 8 orbits over your camera with scale, height, and gyroscope.',
    icon: Camera,
    accentClass: 'text-emerald-400',
    ctaLabelFr: 'Ouvrir la RA',
    ctaLabelEn: 'Open AR mode',
    ctaAction: 'ar-orbits',
  },
  {
    id: 'explore',
    startSec: 21,
    endSec: 28,
    timeLabel: '0:21',
    titleFr: 'Surfaces 360° & fiches',
    titleEn: '360° Surfaces & sheets',
    descFr: 'Rovers sur Mars et la Lune, 36 fiches NASA/ASC, export PDF et modèles 3D.',
    descEn: 'Rovers on Mars and the Moon, 36 NASA/CSA sheets, PDF and 3D exports.',
    icon: Globe2,
    accentClass: 'text-orange-400',
    ctaLabelFr: 'Explorer les surfaces',
    ctaLabelEn: 'Explore surfaces',
    ctaAction: 'exploration',
  },
  {
    id: 'articles',
    startSec: 28,
    endSec: 35,
    timeLabel: '0:28',
    titleFr: 'Articles & Quiz',
    titleEn: 'Articles & Quiz',
    descFr: 'Articles NASA / ASC, publication avec sources obligatoires et quiz amélioré.',
    descEn: 'NASA / CSA articles, publish with mandatory sources, and upgraded quiz.',
    icon: Newspaper,
    accentClass: 'text-amber-400',
    ctaLabelFr: 'Lire les articles',
    ctaLabelEn: 'Read articles',
    ctaAction: 'articles',
  },
  {
    id: 'profile',
    startSec: 35,
    endSec: 42,
    timeLabel: '0:35',
    titleFr: 'Profil & commande vocale',
    titleEn: 'Profile & voice control',
    descFr: 'Photo de profil importée ou avatar cosmique, fond personnalisé et micro central.',
    descEn: 'Uploaded or cosmic preset avatar, custom background, and center mic.',
    icon: UserCheck,
    accentClass: 'text-violet-400',
    ctaLabelFr: 'Gérer mon profil',
    ctaLabelEn: 'Manage profile',
    ctaAction: 'auth',
  },
];

export function hasSeenTutorial(): boolean {
  try {
    return localStorage.getItem(TUTORIAL_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markTutorialSeen(): void {
  try {
    localStorage.setItem(TUTORIAL_SEEN_KEY, '1');
  } catch {
    // ignore
  }
}

interface MenuTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: ActiveView) => void;
  onOpenQuiz: () => void;
  onOpenLivePanel: () => void;
  onOpenAuth?: () => void;
}

const SPEED_RATES = [0.75, 1, 1.25, 1.5] as const;

export const MenuTutorialModal: React.FC<MenuTutorialModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenQuiz,
  onOpenLivePanel,
  onOpenAuth,
}) => {
  const { language, effectiveTheme } = useSettings();
  const isEn = language === 'en';
  const isLight = effectiveTheme === 'light';
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<(typeof SPEED_RATES)[number]>(1);

  useEffect(() => {
    if (!isOpen) return;
    markTutorialSeen();
    setActiveChapterIdx(0);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  if (!isOpen) return null;

  const activeChapter = VIDEO_CHAPTERS[activeChapterIdx] ?? VIDEO_CHAPTERS[0];

  const handleSeekToChapter = (idx: number) => {
    const ch = VIDEO_CHAPTERS[idx];
    if (!ch) return;
    soundEngine.playClickSound();
    setActiveChapterIdx(idx);
    const video = videoRef.current;
    if (video) {
      video.currentTime = ch.startSec + 0.05;
      void video.play().catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const t = video.currentTime;
    const found = VIDEO_CHAPTERS.findIndex((c) => t >= c.startSec && t < c.endSec);
    if (found !== -1 && found !== activeChapterIdx) {
      setActiveChapterIdx(found);
    }
  };

  const handleRunCta = (chapter: VideoChapter) => {
    if (!chapter.ctaAction) return;
    soundEngine.playClickSound();
    onClose();
    if (chapter.ctaAction === 'live-panel') {
      onOpenLivePanel();
      return;
    }
    if (chapter.ctaAction === 'quiz') {
      onOpenQuiz();
      return;
    }
    if (chapter.ctaAction === 'auth') {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    onNavigate(chapter.ctaAction);
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Astro-Ma Video Tutorial' : 'Tutoriel vidéo Astro-Ma'}
    >
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md"
        onClick={() => {
          soundEngine.playClickSound();
          onClose();
        }}
      />

      <div
        className={`relative z-10 w-full max-w-4xl rounded-3xl border shadow-2xl overflow-hidden my-auto ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-[#070b18] border-slate-700/80 text-slate-100'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between gap-3 px-5 py-4 border-b ${
            isLight ? 'border-slate-200' : 'border-slate-800'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/milky-way-logo.png"
              alt="Astro-Ma"
              className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-cyan-400/40"
            />
            <div className="min-w-0">
              <h2 className="font-orbitron font-bold text-sm sm:text-base truncate">
                {isEn ? 'Astro-Ma Video Tutorial' : 'Tutoriel vidéo Astro-Ma'}
              </h2>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {isEn
                  ? '42-second guided tour · 6 chapters with subtitles'
                  : 'Visite guidée de 42 secondes · 6 chapitres avec sous-titres'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/assets/astroma-tutorial.mp4"
              download="astroma-tutoriel.mp4"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                isLight
                  ? 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400'
              }`}
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>MP4</span>
            </a>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                onClose();
              }}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isLight
                  ? 'hover:bg-slate-100 text-slate-600'
                  : 'hover:bg-slate-800 text-slate-300 hover:text-white'
              }`}
              aria-label={isEn ? 'Close tutorial' : 'Fermer le tutoriel'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Real HD HTML5 Video Player */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-inner aspect-video">
            <video
              ref={videoRef}
              src="/assets/astroma-tutorial.mp4"
              poster="/assets/astroma-tutorial-poster.jpg"
              controls
              playsInline
              preload="metadata"
              onTimeUpdate={handleTimeUpdate}
              className="w-full h-full object-cover"
            >
              <track
                kind="subtitles"
                src="/assets/astroma-tutorial-fr.vtt"
                srcLang="fr"
                label="Français"
                default={!isEn}
              />
              <track
                kind="subtitles"
                src="/assets/astroma-tutorial-en.vtt"
                srcLang="en"
                label="English"
                default={isEn}
              />
              {isEn
                ? 'Your browser does not support video playback.'
                : 'Votre navigateur ne prend pas en charge la lecture vidéo.'}
            </video>
          </div>

          {/* Speed & Active Chapter CTA Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {isEn ? 'Speed:' : 'Vitesse :'}
              </span>
              <div
                className={`inline-flex rounded-lg border p-0.5 ${
                  isLight
                    ? 'bg-slate-100 border-slate-200'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                {SPEED_RATES.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setPlaybackRate(rate);
                    }}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-mono cursor-pointer transition-colors ${
                      playbackRate === rate
                        ? 'bg-cyan-500 text-slate-950 font-bold'
                        : isLight
                          ? 'text-slate-600 hover:text-slate-900'
                          : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {rate}×
                  </button>
                ))}
              </div>
            </div>

            {activeChapter.ctaAction && (
              <button
                type="button"
                onClick={() => handleRunCta(activeChapter)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-orbitron font-bold transition-colors cursor-pointer"
              >
                <span>{isEn ? activeChapter.ctaLabelEn : activeChapter.ctaLabelFr}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Interactive Clickable Chapters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[210px] overflow-y-auto pr-0.5">
            {VIDEO_CHAPTERS.map((chapter, idx) => {
              const Icon = chapter.icon;
              const isActive = idx === activeChapterIdx;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => handleSeekToChapter(idx)}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                    isActive
                      ? isLight
                        ? 'bg-cyan-50 border-cyan-400 shadow-sm'
                        : 'bg-cyan-950/50 border-cyan-400/70'
                      : isLight
                        ? 'bg-slate-50 border-slate-200 hover:border-slate-300'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isActive ? (
                      <Play className={`w-4 h-4 fill-current ${chapter.accentClass}`} />
                    ) : (
                      <Icon className={`w-4 h-4 ${chapter.accentClass}`} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-cyan-400">
                        {chapter.timeLabel}
                      </span>
                      <span className="text-xs font-semibold truncate">
                        {isEn ? chapter.titleEn : chapter.titleFr}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] leading-snug mt-0.5 line-clamp-2 ${
                        isLight ? 'text-slate-600' : 'text-slate-400'
                      }`}
                    >
                      {isEn ? chapter.descEn : chapter.descFr}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
