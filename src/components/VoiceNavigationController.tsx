import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Mic,
  MicOff,
  HelpCircle,
  X,
  CornerDownLeft,
  CheckCircle2,
  AlertCircle,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { ActiveView } from './MainMenu';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';
import {
  parseSolarVoiceCommand,
  dispatchSolarVoiceCommand,
  SOLAR_VOICE_EXAMPLES,
} from '../utils/solarVoiceCommands';

interface VoiceNavigationControllerProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  isMuted?: boolean;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface VoiceRouteRule {
  view: ActiveView;
  label: string;
  example: string;
  keywords: string[];
}

const VOICE_ROUTE_RULES: VoiceRouteRule[] = [
  {
    view: 'simulation',
    label: 'Système Solaire 3D',
    example: 'Aller au système solaire',
    keywords: ['systeme solaire', 'simulation', 'schema', 'orbites', 'trajectoires', '3d'],
  },
  {
    view: 'time-traveler',
    label: 'Voyageur Temporel (Éphémérides)',
    example: 'Ouvrir le voyageur temporel',
    keywords: [
      'voyageur temporel',
      'voyage temporel',
      'ephemerides',
      'alignement planetaire',
      'eclipse passee',
      'dates historiques',
    ],
  },
  {
    view: 'rocket-tour',
    label: "Visite de l'Espace en Fusée",
    example: 'Visiter l’espace en fusée',
    keywords: [
      'fusee',
      'visite en fusee',
      'vol spatial',
      'decoller',
      'espace en fusee',
      'rocket',
    ],
  },
  {
    view: 'archives',
    label: 'Archives des Missions',
    example: 'Ouvrir les archives des missions',
    keywords: ['archives', 'frise', 'historique', 'missions historiques', 'histoire'],
  },
  {
    view: 'glossary',
    label: 'Glossaire Spatial',
    example: 'Ouvrir le glossaire spatial',
    keywords: ['glossaire', 'dictionnaire', 'definitions', 'termes', 'lexique'],
  },
  {
    view: 'articles',
    label: 'Articles d’astronomie NASA & ASC',
    example: 'Ouvrir les articles d’astronomie',
    keywords: ['articles', 'article astronomie', 'rediger article', 'articles nasa', 'articles asc'],
  },
  {
    view: 'ar-orbits',
    label: 'Réalité Augmentée Orbites Planétaires',
    example: 'Superposer les orbites en réalité augmentée',
    keywords: [
      'orbites en ra',
      'orbites ra',
      'ar orbites',
      'orbites camera',
      'mode ra',
      'planetes en realite augmentee',
    ],
  },
  {
    view: 'ar-constellations',
    label: 'Réalité Augmentée Constellations',
    example: 'Activer la réalité augmentée des constellations',
    keywords: ['realite augmentee', 'ar constellations', 'camera constellations', 'camera ciel', 'constellations camera'],
  },
  {
    view: 'sky-guide',
    label: 'Guide du Ciel Nocturne',
    example: 'Voir le ciel nocturne',
    keywords: ['ciel nocturne', 'ciel', 'constellations', 'planisphere', 'etoiles filantes', 'alertes'],
  },
  {
    view: 'exploration',
    label: 'Exploration 360°',
    example: 'Lancer l’exploration 360',
    keywords: ['exploration', 'surface', 'marcher', '360'],
  },
  {
    view: 'structure',
    label: 'Structure Interne 3D',
    example: 'Voir la structure interne',
    keywords: ['structure', 'noyau', 'manteau', 'couche', 'interne'],
  },
  {
    view: 'satellites',
    label: 'Observatoire des Satellites',
    example: 'Ouvrir les satellites dans l’espace',
    keywords: [
      'observatoire des satellites',
      'satellites dans l espace',
      'satellites desactives',
      'cycle de vie satellite',
      'records satellites',
      'satellites',
    ],
  },
  {
    view: 'nasa-news',
    label: 'Actualités & APOD NASA',
    example: 'Ouvrir les actualités NASA',
    keywords: ['actualites nasa', 'apod', 'image du jour', 'nasa news', 'nasa'],
  },
  {
    view: 'mythology',
    label: 'Astronomie & Mythologie Grecque',
    example: 'Ouvrir la mythologie grecque',
    keywords: ['mythologie', 'grecque', 'dieux', 'hermes', 'zeus', 'legende'],
  },
  {
    view: 'pdf-studio',
    label: 'Atelier PDF Intégral',
    example: 'Ouvrir l’atelier PDF',
    keywords: ['atelier pdf', 'modifier pdf', 'pdf integral', 'voir pdf', 'editeur pdf', 'pdf'],
  },
  {
    view: 'research',
    label: 'Recherches Spatiales',
    example: 'Ouvrir les recherches spatiales',
    keywords: ['recherches', 'recherche', 'fusees', 'rovers', 'exoplanetes'],
  },
  {
    view: 'astronaut',
    label: 'Métier d’Astronaute & Défis',
    example: 'Aller au métier d’astronaute',
    keywords: ['astronaute', 'metier', 'carriere', 'defis', 'equipe'],
  },
  {
    view: 'solarx-ai',
    label: 'SolarX (IA Gemini)',
    example: 'Parler à SolarX',
    keywords: ['solarx', 'solar x', 'assistant', 'intelligence artificielle', 'gemini', 'ia'],
  },
  {
    view: 'logbook',
    label: 'Journal de Bord',
    example: 'Ouvrir le journal de bord',
    keywords: ['journal', 'bord', 'carnet', 'notes'],
  },
  {
    view: 'comparison',
    label: 'Comparaison Planétaire & Gravité',
    example: 'Ouvrir la comparaison planétaire',
    keywords: [
      'comparaison planetaire',
      'comparer deux planetes',
      'comparer les planetes',
      'comparateur',
      'comparaison',
      'attraction gravitationnelle',
      'gravite',
      'poids sur mars',
    ],
  },
  {
    view: 'information',
    label: 'Fiches & Infographies',
    example: 'Voir les informations planétaires',
    keywords: ['information', 'informations', 'fiches', 'infographies', 'planetes'],
  },
  {
    view: 'quiz',
    label: 'Quiz Spatial',
    example: 'Lancer le quiz spatial',
    keywords: ['quiz', 'quizz', 'test', 'jeu'],
  },
  {
    view: 'privacy',
    label: 'Politique de Confidentialité',
    example: 'Voir la confidentialité',
    keywords: ['confidentialite', 'vie privee', 'rgpd'],
  },
  {
    view: 'menu',
    label: 'Menu Principal',
    example: 'Retour au menu principal',
    keywords: ['menu', 'accueil', 'retour', 'maison'],
  },
];

function normalizeSpeechText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function matchVoiceCommand(transcript: string): VoiceRouteRule | null {
  const norm = normalizeSpeechText(transcript);
  if (!norm) return null;

  for (const rule of VOICE_ROUTE_RULES) {
    for (const kw of rule.keywords) {
      if (norm.includes(kw)) {
        return rule;
      }
    }
  }
  return null;
}

export const VoiceNavigationController: React.FC<VoiceNavigationControllerProps> = ({
  activeView,
  onNavigate,
  isMuted = false,
}) => {
  const { effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';

  const [isExpanded, setIsExpanded] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [helpTab, setHelpTab] = useState<'nav' | '3d'>(
    activeView === 'simulation' || activeView === 'time-traveler' ? '3d' : 'nav'
  );
  const [interimTranscript, setInterimTranscript] = useState('');
  const [manualCommand, setManualCommand] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (activeView === 'simulation' || activeView === 'time-traveler') {
      setHelpTab('3d');
    }
  }, [activeView]);

  const getRecognitionCtor = (): SpeechRecognitionConstructor | null => {
    if (typeof window === 'undefined') return null;
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    return win.SpeechRecognition || win.webkitSpeechRecognition || null;
  };

  const isWebSpeechSupported = Boolean(getRecognitionCtor());

  const showTempFeedback = useCallback(
    (type: 'success' | 'error' | 'info', text: string) => {
      setFeedback({ type, text });
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => {
        setFeedback(null);
      }, 4000);
    },
    []
  );

  const speakConfirmation = useCallback(
    (spokenText: string) => {
      if (isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(spokenText);
        utter.lang = 'fr-FR';
        utter.rate = 1.08;
        window.speechSynthesis.speak(utter);
      } catch {
        // non-blocking
      }
    },
    [isMuted]
  );

  const executeSpokenText = useCallback(
    (rawText: string) => {
      const solarMatch = parseSolarVoiceCommand(rawText);
      if (solarMatch) {
        soundEngine.playWarpSound();
        if (activeView !== 'simulation' && activeView !== 'time-traveler') {
          onNavigate('simulation');
        }
        dispatchSolarVoiceCommand(solarMatch.action);
        speakConfirmation(solarMatch.spokenFeedback);
        showTempFeedback('success', `« ${rawText} » → ${solarMatch.displayLabel}`);
        return;
      }

      const matched = matchVoiceCommand(rawText);
      if (matched) {
        soundEngine.playWarpSound();
        onNavigate(matched.view);
        speakConfirmation(`Navigation vers ${matched.label}`);
        showTempFeedback('success', `« ${rawText} » → ${matched.label}`);
      } else {
        soundEngine.playClickSound();
        showTempFeedback(
          'error',
          `Commande non reconnue : « ${rawText} ». Essayez « Zoom sur Mars » ou « Accélérer le temps ».`
        );
      }
    },
    [activeView, onNavigate, speakConfirmation, showTempFeedback]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
    }
    setIsListening(false);
  }, []);

  const startListening = () => {
    soundEngine.playClickSound();
    if (isListening) {
      stopListening();
      return;
    }

    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setIsHelpOpen(true);
      showTempFeedback(
        'info',
        'Reconnaissance vocale non disponible sur ce navigateur : utilisez la saisie rapide ci-dessus.'
      );
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = 'fr-FR';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let full = '';
        let finalDone = false;
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          if (res[0]) full += res[0].transcript;
          if (res.isFinal) finalDone = true;
        }
        setInterimTranscript(full.trim());
        if (finalDone && full.trim()) {
          setIsListening(false);
          setInterimTranscript('');
          executeSpokenText(full.trim());
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setIsListening(false);
        setInterimTranscript('');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setIsHelpOpen(true);
          showTempFeedback(
            'error',
            'Accès microphone refusé. Vous pouvez taper ou cliquer une commande ci-dessus.'
          );
        } else if (event.error === 'no-speech') {
          showTempFeedback('info', 'Aucune voix détectée. Réessayez près du micro.');
        } else {
          showTempFeedback('error', `Erreur reconnaissance vocale (${event.error}).`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setInterimTranscript('');
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setIsHelpOpen(true);
      showTempFeedback('info', 'Saisissez ou cliquez une commande vocale ci-dessus.');
    }
  };

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup
        }
      }
    };
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCommand.trim()) return;
    const cmd = manualCommand.trim();
    setManualCommand('');
    executeSpokenText(cmd);
  };

  const showFullBar = isExpanded || isListening || isHelpOpen;

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 z-[9990] flex flex-col items-center gap-2 hide-in-astrophoto">
      {/* Live Transcript or Navigation Feedback Toast */}
      {(isListening || feedback) && (
        <div
          className={`max-w-xs sm:max-w-sm px-4 py-2.5 rounded-xl border text-xs shadow-xl backdrop-blur-md ${
            isListening
              ? 'bg-slate-950/95 border-cyan-400 text-cyan-200'
              : feedback?.type === 'success'
                ? 'bg-emerald-950/95 border-emerald-400 text-emerald-200'
                : feedback?.type === 'error'
                  ? 'bg-rose-950/95 border-rose-400 text-rose-200'
                  : 'bg-slate-950/95 border-slate-700 text-slate-200'
          }`}
        >
          {isListening ? (
            <div className="flex items-center gap-2">
              <Mic className="w-3.5 h-3.5 text-cyan-400 shrink-0 animate-pulse" />
              <span>
                {interimTranscript
                  ? `« ${interimTranscript} »`
                  : 'Parlez maintenant (ex. « Aller au système solaire »)...'}
              </span>
            </div>
          ) : feedback ? (
            <div className="flex items-center gap-2">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          ) : null}
        </div>
      )}

      {/* Expandable Voice Command Guide & Keyboard Fallback Popover */}
      {isHelpOpen && (
        <div
          className={`w-80 sm:w-96 p-4 rounded-2xl border shadow-2xl backdrop-blur-xl space-y-3 ${
            isLight
              ? 'bg-white/95 border-slate-300 text-slate-900'
              : 'bg-slate-950/95 border-cyan-500/40 text-slate-100'
          }`}
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-xs font-bold font-orbitron uppercase tracking-wider text-cyan-400">
                Contrôle Vocal (Web Speech)
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {isWebSpeechSupported
                  ? 'Dictez une commande ou cliquez un raccourci.'
                  : 'Saisie rapide ou clic direct sur une commande.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsHelpOpen(false)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Fermer l’aide vocale"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            className={`grid grid-cols-2 gap-1 p-1 rounded-xl border ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setHelpTab('3d');
              }}
              className={`py-1.5 rounded-lg text-[11px] font-orbitron font-semibold cursor-pointer ${
                helpTab === '3d'
                  ? 'bg-cyan-600 text-white'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Simulation 3D
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setHelpTab('nav');
              }}
              className={`py-1.5 rounded-lg text-[11px] font-orbitron font-semibold cursor-pointer ${
                helpTab === 'nav'
                  ? 'bg-cyan-600 text-white'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Navigation
            </button>
          </div>

          <form onSubmit={handleManualSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={manualCommand}
              onChange={(e) => setManualCommand(e.target.value)}
              placeholder="Ex : Zoom sur Mars, Accélérer le temps..."
              className={`flex-1 px-3 py-1.5 rounded-lg border text-xs outline-none ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                  : 'bg-slate-900 border-slate-700 text-white focus:border-cyan-400'
              }`}
            />
            <button
              type="submit"
              className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold cursor-pointer"
              aria-label="Exécuter la commande"
            >
              <CornerDownLeft className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="grid grid-cols-1 gap-1.5 max-h-56 overflow-y-auto pr-1">
            {helpTab === '3d'
              ? SOLAR_VOICE_EXAMPLES.map((item) => (
                  <button
                    key={item.phrase}
                    type="button"
                    onClick={() => {
                      executeSpokenText(item.phrase);
                      setIsHelpOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 hover:border-cyan-500 text-slate-800'
                        : 'bg-slate-900/80 border-slate-800 hover:border-cyan-400 text-slate-200'
                    }`}
                  >
                    <span className="font-medium truncate">« {item.phrase} »</span>
                    <span className="text-[10px] font-mono text-cyan-400 shrink-0">
                      {item.label}
                    </span>
                  </button>
                ))
              : VOICE_ROUTE_RULES.slice(0, 12).map((rule) => (
                  <button
                    key={rule.view}
                    type="button"
                    onClick={() => {
                      executeSpokenText(rule.example);
                      setIsHelpOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      isLight
                        ? 'bg-slate-50 border-slate-200 hover:border-cyan-500 text-slate-800'
                        : 'bg-slate-900/80 border-slate-800 hover:border-cyan-400 text-slate-200'
                    }`}
                  >
                    <span className="font-medium truncate">« {rule.example} »</span>
                    <span className="text-[10px] font-mono text-cyan-400 shrink-0">
                      {rule.label}
                    </span>
                  </button>
                ))}
          </div>
        </div>
      )}

      {/* Main Retractable Bottom-Center Voice Control */}
      {showFullBar ? (
        <div
          className={`mb-2.5 flex items-center gap-1.5 p-1.5 rounded-full border shadow-xl backdrop-blur-md ${
            isLight
              ? 'bg-white/95 border-slate-300 text-slate-800'
              : 'bg-slate-950/90 border-cyan-500/40 text-slate-100'
          }`}
        >
          <button
            type="button"
            onClick={startListening}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-orbitron font-semibold transition-all cursor-pointer whitespace-nowrap ${
              isListening
                ? 'bg-rose-500 text-white shadow-md'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
            }`}
            title="Activer la navigation vocale en français"
          >
            {isListening ? (
              <MicOff className="w-3.5 h-3.5" />
            ) : (
              <Mic className="w-3.5 h-3.5" />
            )}
            <span>{isListening ? 'Écoute...' : 'Voix'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setIsHelpOpen((v) => !v);
            }}
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              isHelpOpen
                ? 'bg-cyan-500/20 text-cyan-400'
                : isLight
                  ? 'text-slate-600 hover:bg-slate-100'
                  : 'text-slate-300 hover:bg-slate-800'
            }`}
            title="Commandes vocales disponibles"
            aria-label="Commandes vocales disponibles"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setIsHelpOpen(false);
              setIsExpanded(false);
            }}
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              isLight
                ? 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Réduire la reconnaissance vocale"
            aria-label="Réduire la reconnaissance vocale"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            soundEngine.playClickSound();
            setIsExpanded(true);
          }}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-xl border border-b-0 shadow-lg backdrop-blur-md text-[11px] font-orbitron font-semibold tracking-wide transition-all cursor-pointer ${
            isLight
              ? 'bg-white/95 border-slate-300 text-slate-700 hover:bg-white hover:pb-2'
              : 'bg-slate-950/90 border-cyan-500/35 text-cyan-200 hover:bg-slate-900 hover:border-cyan-400/70 hover:pb-2'
          }`}
          title="Afficher la reconnaissance vocale"
          aria-label="Afficher la reconnaissance vocale"
        >
          <ChevronUp className="w-3.5 h-3.5 opacity-80" />
          <Mic className="w-3.5 h-3.5 text-cyan-400" />
          <span>Voix</span>
        </button>
      )}
    </div>
  );
};
