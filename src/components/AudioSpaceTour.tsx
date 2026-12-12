import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Headphones,
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  X,
  Volume2,
} from 'lucide-react';
import { useSpeechSynthesis } from '../utils/useSpeechSynthesis';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';

export interface AudioTourStop {
  bodyId: string;
  titleFr: string;
  titleEn: string;
  subtitleFr: string;
  subtitleEn: string;
  color: string;
  narrationFr: string;
  narrationEn: string;
}

const TOUR_STOPS: AudioTourStop[] = [
  {
    bodyId: 'sun',
    titleFr: 'Le Soleil',
    titleEn: 'The Sun',
    subtitleFr: 'Étoile G2V · Cœur du Système Solaire',
    subtitleEn: 'G2V Star · Heart of the Solar System',
    color: '#fbbf24',
    narrationFr:
      'Bienvenue dans la visite audio du Système solaire. Nous débutons face au Soleil, une étoile naine jaune concentrant plus de 99,8 pour cent de la masse totale du système, où 600 millions de tonnes d’hydrogène fusionnent chaque seconde.',
    narrationEn:
      'Welcome to the Solar System audio tour. We begin at the Sun, a yellow dwarf star holding over 99.8 percent of the entire system mass, fusing 600 million tons of hydrogen every second.',
  },
  {
    bodyId: 'mercury',
    titleFr: 'Mercure',
    titleEn: 'Mercury',
    subtitleFr: '0,39 UA · Planète la plus rapide',
    subtitleEn: '0.39 AU · Fastest Planet',
    color: '#94a3b8',
    narrationFr:
      'Voici Mercure, la plus petite et la plus rapide des planètes. Dépourvue d’atmosphère épaisse, sa surface rocheuse passe de moins 180 degrés la nuit à plus de 430 degrés sous le Soleil zénithal.',
    narrationEn:
      'Approaching Mercury, the smallest and fastest planet. Without a protective atmosphere, its cratered crust swings from minus 180 degrees at night to over 430 degrees Celsius at noon.',
  },
  {
    bodyId: 'venus',
    titleFr: 'Vénus',
    titleEn: 'Venus',
    subtitleFr: '0,72 UA · Effet de serre extrême',
    subtitleEn: '0.72 AU · Runaway Greenhouse',
    color: '#eab308',
    narrationFr:
      'Nous survolons Vénus, presque jumelle de la Terre par la taille mais enveloppée d’un épais manteau de dioxyde de carbone à 465 degrés Celsius. Elle tourne en sens rétrograde : le Soleil s’y lève à l’ouest.',
    narrationEn:
      'Now passing Venus, Earth’s twin in size yet trapped beneath a 92-bar carbon dioxide greenhouse at 465 degrees Celsius. Because it spins backward, the Sun rises in the west.',
  },
  {
    bodyId: 'earth',
    titleFr: 'La Terre',
    titleEn: 'Earth',
    subtitleFr: '1,00 UA · Notre berceau océanique',
    subtitleEn: '1.00 AU · Our Ocean World',
    color: '#38bdf8',
    narrationFr:
      'Cap sur la Terre, notre planète bleue. Protégée par une magnétosphère active et une atmosphère d’azote et d’oxygène, elle est le seul monde connu abritant des océans liquides permanents et la vie.',
    narrationEn:
      'Arriving at Earth, our pale blue dot. Shielded by an active magnetosphere and nitrogen-oxygen air, it remains the only known world sustaining permanent liquid oceans and a living biosphere.',
  },
  {
    bodyId: 'mars',
    titleFr: 'Mars',
    titleEn: 'Mars',
    subtitleFr: '1,52 UA · La Planète Rouge',
    subtitleEn: '1.52 AU · The Red Planet',
    color: '#ef4444',
    narrationFr:
      'Voici Mars, teintée par l’oxyde de fer. Elle abrite Olympus Mons, le plus haut volcan du Système solaire culminant à 21 kilomètres, ainsi que l’immense canyon de Valles Marineris long de 4 000 kilomètres.',
    narrationEn:
      'Zooming into Mars, colored by iron oxide dust. It hosts Olympus Mons, the tallest volcano in the Solar System at 21 kilometers high, alongside the 4,000-kilometer Valles Marineris canyon.',
  },
  {
    bodyId: 'jupiter',
    titleFr: 'Jupiter',
    titleEn: 'Jupiter',
    subtitleFr: '5,20 UA · Colosse gazeux',
    subtitleEn: '5.20 AU · Gas Giant',
    color: '#f97316',
    narrationFr:
      'Bienvenue dans le domaine de Jupiter, la géante gazeuse plus volumineuse que toutes les autres planètes réunies. Sa Grande Tache Rouge est un anticyclone géant actif depuis plus de trois siècles.',
    narrationEn:
      'Entering the domain of Jupiter, larger in volume than every other planet combined. Its Great Red Spot is a colossal anticyclonic storm raging for more than three centuries.',
  },
  {
    bodyId: 'saturn',
    titleFr: 'Saturne',
    titleEn: 'Saturn',
    subtitleFr: '9,58 UA · Reine des Anneaux',
    subtitleEn: '9.58 AU · Lord of the Rings',
    color: '#f59e0b',
    narrationFr:
      'Nous approchons Saturne et son système d’anneaux spectaculaires faits à 99 pour cent de glace d’eau pure. Détentrice de 274 lunes connues, sa densité est si faible qu’elle flotterait sur un océan assez vaste.',
    narrationEn:
      'Now viewing Saturn and its dazzling ring system composed of 99 percent pure water ice. With 274 confirmed moons, its bulk density is lower than liquid water.',
  },
  {
    bodyId: 'uranus',
    titleFr: 'Uranus',
    titleEn: 'Uranus',
    subtitleFr: '19,20 UA · Géante inclinée à 98°',
    subtitleEn: '19.20 AU · 98° Tilted Ice Giant',
    color: '#06b6d4',
    narrationFr:
      'Voici Uranus, géante de glaces d’un cyan translucide dû au méthane atmosphérique. Son axe incliné à 98 degrés la fait littéralement rouler sur son orbite, créant des saisons polaires de 21 années terrestres.',
    narrationEn:
      'Approaching Uranus, an ice giant glowing pale cyan from atmospheric methane. Tilted 98 degrees onto its side, it rolls along its orbit with 21-year-long polar seasons.',
  },
  {
    bodyId: 'neptune',
    titleFr: 'Neptune',
    titleEn: 'Neptune',
    subtitleFr: '30,05 UA · Vents supersoniques',
    subtitleEn: '30.05 AU · Supersonic Gales',
    color: '#3b82f6',
    narrationFr:
      'Dernière étape de notre traversée : Neptune, découverte par le calcul mathématique en 1846. Des rafales supersoniques atteignant 2 000 kilomètres par heure balaient ses nuages de méthane bleu cobalt.',
    narrationEn:
      'Our final stop is Neptune, first predicted by mathematical calculation in 1846. Supersonic gusts up to 2,000 kilometers per hour sweep across its cobalt-blue methane cloud bands.',
  },
];

interface AudioSpaceTourProps {
  isOpen: boolean;
  onClose: () => void;
  onFocusPlanet: (bodyId: string) => void;
  onFinishTour?: () => void;
}

export const AudioSpaceTour: React.FC<AudioSpaceTourProps> = ({
  isOpen,
  onClose,
  onFocusPlanet,
  onFinishTour,
}) => {
  const { language } = useSettings();
  const isEn = language === 'en';

  const {
    isSupported,
    isPlaying,
    isPaused,
    currentId,
    currentChunk,
    totalChunks,
    speechRate,
    speak,
    togglePauseResume,
    stop,
    setRate,
  } = useSpeechSynthesis();

  const [currentStopIdx, setCurrentStopIdx] = useState<number>(0);
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  const isOpenRef = useRef<boolean>(isOpen);
  isOpenRef.current = isOpen;

  const stopIdxRef = useRef<number>(currentStopIdx);
  stopIdxRef.current = currentStopIdx;

  const autoAdvanceTimerRef = useRef<number | null>(null);
  const tourRunCounterRef = useRef<number>(0);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const playStopAtIndex = useCallback(
    (index: number) => {
      clearAutoAdvance();
      const clampedIdx = Math.max(0, Math.min(TOUR_STOPS.length - 1, index));
      const targetStop = TOUR_STOPS[clampedIdx];

      setCurrentStopIdx(clampedIdx);
      stopIdxRef.current = clampedIdx;
      setHasStarted(true);

      // Focus 3D camera onto the planet smoothly
      onFocusPlanet(targetStop.bodyId);

      tourRunCounterRef.current += 1;
      const runId = `audio-space-tour-${targetStop.bodyId}-${tourRunCounterRef.current}`;

      speak({
        id: runId,
        text: isEn ? targetStop.narrationEn : targetStop.narrationFr,
        lang: isEn ? 'en' : 'fr',
        rate: speechRate,
        onEnd: () => {
          if (!isOpenRef.current) return;
          const nextIdx = stopIdxRef.current + 1;
          if (nextIdx < TOUR_STOPS.length) {
            autoAdvanceTimerRef.current = window.setTimeout(() => {
              if (isOpenRef.current) {
                playStopAtIndex(nextIdx);
              }
            }, 900);
          } else {
            setHasStarted(false);
            onFinishTour?.();
          }
        },
      });
    },
    [clearAutoAdvance, onFocusPlanet, speak, isEn, speechRate, onFinishTour]
  );

  // Stop speech cleanly whenever AudioSpaceTour closes or unmounts
  useEffect(() => {
    if (!isOpen) {
      clearAutoAdvance();
      if (currentId?.startsWith('audio-space-tour-')) {
        stop();
      }
      setHasStarted(false);
    }
  }, [isOpen, clearAutoAdvance, currentId, stop]);

  useEffect(() => {
    return () => {
      clearAutoAdvance();
      stop();
    };
  }, [clearAutoAdvance, stop]);

  if (!isOpen) return null;

  const activeStop = TOUR_STOPS[currentStopIdx];
  const isTourSpeaking = Boolean(currentId?.startsWith('audio-space-tour-') && isPlaying);
  const progressPct =
    totalChunks > 0 && isTourSpeaking
      ? Math.min(100, Math.round(((currentChunk + 1) / totalChunks) * 100))
      : 0;

  return (
    <aside
      aria-label={isEn ? 'Audio Space Tour' : 'Visite Audio du Système Solaire'}
      className="fixed top-20 left-4 sm:left-6 z-40 w-[min(22.5rem,calc(100vw-2rem))] rounded-2xl bg-slate-950/75 backdrop-blur-2xl border border-cyan-400/40 ring-1 ring-white/10 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] text-slate-100"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
            <Headphones className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
              {isEn ? 'Audio Space Tour' : 'Visite Audio 3D'} · {currentStopIdx + 1}/{TOUR_STOPS.length}
            </div>
            <div className="text-xs font-orbitron font-bold text-white flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: activeStop.color }}
              />
              <span>{isEn ? activeStop.titleEn : activeStop.titleFr}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClickSound();
            clearAutoAdvance();
            stop();
            onClose();
          }}
          aria-label={isEn ? 'Close Audio Space Tour' : 'Fermer la visite audio'}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Stepper Dots for Quick Planet Jump */}
      <div className="flex items-center justify-between gap-1 py-2.5">
        {TOUR_STOPS.map((step, idx) => {
          const active = idx === currentStopIdx;
          return (
            <button
              key={step.bodyId}
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                playStopAtIndex(idx);
              }}
              title={isEn ? step.titleEn : step.titleFr}
              className={`h-2 flex-1 rounded-full transition-all cursor-pointer ${
                active ? 'scale-y-125' : 'opacity-45 hover:opacity-80'
              }`}
              style={{
                backgroundColor: active ? step.color : '#64748b',
              }}
            />
          );
        })}
      </div>

      {/* Narration Script Preview */}
      <div className="rounded-xl bg-white/[0.05] border border-white/10 p-3 text-xs leading-relaxed text-slate-200 mb-3">
        <div className="text-[10px] font-mono text-cyan-300 mb-1 flex items-center justify-between">
          <span>{isEn ? activeStop.subtitleEn : activeStop.subtitleFr}</span>
          {isTourSpeaking && (
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <Volume2 className="w-3 h-3" />
              <span>{isPaused ? (isEn ? 'Paused' : 'En pause') : isEn ? 'Live' : 'En cours'}</span>
            </span>
          )}
        </div>
        <p>{isEn ? activeStop.narrationEn : activeStop.narrationFr}</p>

        {isTourSpeaking && (
          <div className="w-full h-1 rounded-full bg-slate-800 overflow-hidden mt-2">
            <div
              className="h-full bg-cyan-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      {!isSupported && (
        <div className="text-[11px] text-amber-300 bg-amber-950/50 border border-amber-500/40 rounded-lg px-2.5 py-1.5 mb-2.5">
          {isEn
            ? 'Web Speech API is unavailable in this browser. Visual planet camera tour remains active.'
            : 'Synthèse vocale indisponible sur ce navigateur. Le guidage visuel 3D reste actif.'}
        </div>
      )}

      {/* Playback Controls: Previous, Dynamic Play/Pause/Resume, Stop, Next */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              const prevIdx =
                currentStopIdx > 0 ? currentStopIdx - 1 : TOUR_STOPS.length - 1;
              playStopAtIndex(prevIdx);
            }}
            title={isEn ? 'Previous planet' : 'Planète précédente'}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          {/* Dynamic Start / Pause / Resume Button */}
          {!hasStarted || !isTourSpeaking ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playWarpSound();
                playStopAtIndex(currentStopIdx);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-orbitron font-bold cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isEn ? 'Start Tour' : 'Démarrer'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                togglePauseResume();
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-orbitron font-bold cursor-pointer transition-colors ${
                isPaused
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{isEn ? 'Resume' : 'Reprendre'}</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  <span>{isEn ? 'Pause' : 'Pause'}</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              const nextIdx = (currentStopIdx + 1) % TOUR_STOPS.length;
              playStopAtIndex(nextIdx);
            }}
            title={isEn ? 'Next planet' : 'Planète suivante'}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          {isTourSpeaking && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                clearAutoAdvance();
                stop();
                setHasStarted(false);
              }}
              title={isEn ? 'Stop narration' : 'Arrêter la narration'}
              className="p-2 rounded-xl bg-slate-900 hover:bg-red-950/80 border border-slate-700 hover:border-red-500/60 text-slate-300 hover:text-red-300 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          )}
        </div>

        {/* Speech Speed Selector */}
        <div className="flex items-center gap-1 text-[10px] font-mono">
          {[0.9, 1.0, 1.2].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setRate(rate);
              }}
              className={`px-1.5 py-1 rounded-md border cursor-pointer ${
                Math.abs(speechRate - rate) < 0.05
                  ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-bold'
                  : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
              }`}
            >
              {rate}x
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};
