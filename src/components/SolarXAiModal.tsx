import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Send,
  Bot,
  User,
  RotateCcw,
  Radio,
  Lightbulb,
  Sparkles,
  CalendarPlus,
  Camera,
  Mic,
  MicOff,
  Volume2,
  Square,
  Copy,
  Check,
  Compass,
  Rocket,
  Brain,
  Upload,
  AlertTriangle,
  Database,
  History,
  Trash2,
  ChevronDown,
  ChevronUp,
  Search,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import { useSpeechSynthesis } from '../utils/useSpeechSynthesis';
import { PLANETS_DATA, DWARF_PLANETS } from '../data/solarSystemData';
import {
  EXPLORABLE_WORLDS_CATALOG,
  addPlannedMission,
  getAstronautRank,
  getTodayUtcKey,
  loadCareerProgress,
  loadPlannedMissions,
} from '../data/careerChallengesData';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
  engine?: string;
  model?: string;
}

interface SolarXAiModalProps {
  onBack: () => void;
}

type SolarXTab = 'chat' | 'planner' | 'vision';
type SolarXRole =
  | 'astrophysicist'
  | 'mission-engineer'
  | 'sky-guide'
  | 'mission-planner'
  | 'exobiologist';
type SolarXModel = 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';
type ThinkingDepth = 'fast' | 'balanced' | 'deep';

interface GeneratedMissionBrief {
  title: string;
  targetPlanetId: string;
  objective: string;
  durationDays: number;
  deltaVKmS: number;
  recommendedWindow: string;
  riskFactors: string[];
  scientificPayloads: string[];
  phases: string[];
}

const CHAT_STORAGE_KEY = 'astroma_solarx_chat_v2';
const SESSION_MEMORY_KEY = 'astroma_solarx_session_memory_v1';
const FAVORITES_STORAGE_KEY = 'astroma_planetary_favorites_v1';

interface SessionMemoryState {
  memoryEnabled: boolean;
  recentQuestions: string[];
  sessionTopics: string[];
  updatedAt: string;
}

interface PlanetaryFaqItem {
  id: string;
  planetId: string;
  planetLabel: string;
  question: string;
  dataPreview: string;
  promptWithFacts: string;
}

function extractTopicsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const candidates: Array<{ match: RegExp; label: string }> = [
    { match: /mercure|mercury/, label: 'Mercure' },
    { match: /v[eé]nus/, label: 'Vénus' },
    { match: /\bterre\b|earth/, label: 'Terre' },
    { match: /\bmars\b|olympus|phobos|perseverance|curiosity/, label: 'Mars' },
    { match: /jupiter|ganym|europe|io|tache rouge/, label: 'Jupiter' },
    { match: /saturne|saturn|titan|encelade|anneau/, label: 'Saturne' },
    { match: /uranus|miranda|titania/, label: 'Uranus' },
    { match: /neptune|triton/, label: 'Neptune' },
    { match: /pluton|pluto|c[eé]r[eè]s|[eé]ris|haum[eé]a|mak[eé]mak[eé]|naine/, label: 'Planètes naines' },
    { match: /satellite|jwst|hubble|vanguard|spoutnik|starlink|iss/, label: 'Satellites' },
    { match: /apollo|voyager|artemis|fus[eé]e|trajectoire/, label: 'Missions & Fusées' },
  ];
  const found: string[] = [];
  for (const c of candidates) {
    if (c.match.test(lower) && !found.includes(c.label)) {
      found.push(c.label);
    }
  }
  return found;
}

function buildPlanetaryFaqCatalog(isEn: boolean): PlanetaryFaqItem[] {
  const items: PlanetaryFaqItem[] = [
    {
      id: 'compare-moons',
      planetId: 'all',
      planetLabel: isEn ? 'Comparison' : 'Comparatif',
      question: isEn
        ? 'Which planet has the most moons and why do gas giants capture so many?'
        : 'Quelle planète possède le plus de lunes et pourquoi les géantes en capturent-elles autant ?',
      dataPreview: isEn
        ? 'Saturn: 274 moons · Jupiter: 95 · Uranus: 28 · Neptune: 16'
        : 'Saturne : 274 lunes · Jupiter : 95 · Uranus : 28 · Neptune : 16',
      promptWithFacts: isEn
        ? 'Which planet has the most moons (Saturn 274 vs Jupiter 95) and why do giant planets hold so many?'
        : 'Quelle planète possède le plus de lunes (Saturne 274, Jupiter 95, Uranus 28, Neptune 16) et comment expliquer cette différence gravitationnelle ?',
    },
    {
      id: 'compare-hot',
      planetId: 'all',
      planetLabel: isEn ? 'Comparison' : 'Comparatif',
      question: isEn
        ? 'Why is Venus hotter (465 °C) than Mercury (178 °C avg), even though Mercury is closer to the Sun?'
        : 'Pourquoi Vénus (465 °C) est-elle plus chaude que Mercure (178 °C moy.) alors que Mercure est plus proche du Soleil ?',
      dataPreview: isEn
        ? 'Mercury: 58M km, -180 to 430 °C · Venus: 108M km, constant 465 °C'
        : 'Mercure : 58 M km (-180 à 430 °C) · Vénus : 108 M km (465 °C constant)',
      promptWithFacts: isEn
        ? 'Explain why Venus stays at 465 °C (108M km) while Mercury swings from -180 °C to 430 °C (58M km).'
        : 'Explique pourquoi Vénus reste à 465 °C (à 108 millions de km du Soleil) alors que Mercure (58 millions de km) oscille de -180 °C à 430 °C.',
    },
  ];

  for (const p of PLANETS_DATA) {
    const label = isEn ? p.name : p.frenchName;
    const yearTxt = isEn ? p.yearDurationEn || p.yearDuration : p.yearDuration;
    const dayTxt = isEn ? p.dayDurationEn || p.dayDuration : p.dayDuration;
    const highlights = isEn ? p.highlightsEn || p.highlights : p.highlights;
    const surfaceTxt = isEn ? p.surfaceFeaturesEn || p.surfaceFeatures : p.surfaceFeatures;

    items.push({
      id: `${p.id}-temp-orbit`,
      planetId: p.id,
      planetLabel: label,
      question: isEn
        ? `What are the temperature, day length, and orbital period on ${label}?`
        : `Quelles sont les températures, la durée du jour et de l'année sur ${label} ?`,
      dataPreview: `${p.avgTemp}${p.tempRange ? ` (${p.tempRange})` : ''} · ${dayTxt} · ${yearTxt}`,
      promptWithFacts: isEn
        ? `Based on Astro-Ma data for ${label} (avg temp ${p.avgTemp}, range ${p.tempRange || p.avgTemp}, day ${dayTxt}, year ${yearTxt}, distance ${p.distanceFromSunMillionKm}M km), explain what causes its thermal and orbital rhythm.`
        : `À partir des données de ${label} (température moyenne ${p.avgTemp}, amplitude ${p.tempRange || p.avgTemp}, jour ${dayTxt}, révolution ${yearTxt}, distance ${p.distanceFromSunMillionKm} millions km), explique son climat et son cycle orbital.`,
    });

    items.push({
      id: `${p.id}-science-moons`,
      planetId: p.id,
      planetLabel: label,
      question: isEn
        ? `What makes ${label}'s surface, axial tilt (${p.axialTilt}), or moons (${p.moonsCount}) remarkable?`
        : `Qu'est-ce qui rend la surface, l'inclinaison (${p.axialTilt}) ou les lunes (${p.moonsCount}) de ${label} remarquables ?`,
      dataPreview: `${p.moonsCount} ${isEn ? 'moons' : 'lunes'}${p.featuredMoons.length ? ` (${p.featuredMoons.slice(0, 3).join(', ')})` : ''} · ${p.rotationType}`,
      promptWithFacts: isEn
        ? `Explain the key scientific highlights of ${label}: ${highlights[0] || ''} Surface: ${surfaceTxt}. Moons (${p.moonsCount}): ${p.featuredMoons.join(', ') || 'none'}.`
        : `Détaille les particularités scientifiques de ${label} : ${highlights[0] || ''} Surface : ${surfaceTxt}. Lunes (${p.moonsCount}) : ${p.featuredMoons.join(', ') || 'aucune'}.`,
    });
  }

  const featuredDwarfs = DWARF_PLANETS.slice(0, 4);
  for (const d of featuredDwarfs) {
    items.push({
      id: `dwarf-${d.id}`,
      planetId: 'dwarf',
      planetLabel: d.name,
      question: isEn
        ? `Why is dwarf planet ${d.name} (${d.diameterKm} km, ${d.distanceAU} AU) scientifically unique?`
        : `Pourquoi la planète naine ${d.name} (${d.diameterKm} km, ${d.distanceAU} UA) est-elle unique ?`,
      dataPreview: `${d.location} · ${d.moonsCount} ${isEn ? 'moon(s)' : 'lune(s)'} · ${d.orbitalPeriodYears} ${isEn ? 'yrs' : 'ans'}`,
      promptWithFacts: isEn
        ? `Tell me about dwarf planet ${d.name}: diameter ${d.diameterKm} km, ${d.distanceAU} AU, moons (${d.featuredMoons.join(', ') || '0'}).`
        : `Explique les caractéristiques de la planète naine ${d.name} : diamètre ${d.diameterKm} km, orbite à ${d.distanceAU} UA (${d.orbitalPeriodYears} ans), située dans ${d.location}.`,
    });
  }

  return items;
}

const SUGGESTIONS_FR = [
  "Explique-moi la trajectoire 3D d'Apollo 11 et de Voyager 1.",
  'Combien de lunes ont officiellement Jupiter et Saturne ?',
  'Quels satellites historiques désactivés tournent encore autour de la Terre ?',
  'Quelles biosignatures chercher sur Europe et Encelade ?',
  'Prépare-moi un plan d’exploration hebdomadaire pour Mars et la Lune.',
];

const SUGGESTIONS_EN = [
  'Explain the 3D trajectories of Apollo 11 and Voyager 1.',
  'How many moons do Jupiter and Saturn officially have?',
  'Which deactivated historic satellites are still orbiting Earth?',
  'What biosignatures could exist on Europa and Enceladus?',
  'Build me a weekly exploration plan for Mars and the Moon.',
];

function getDefaultWelcome(isEn: boolean): Message {
  return {
    id: 'welcome',
    sender: 'bot',
    text: isEn
      ? 'Hello and welcome to SolarX Studio at the Astro-Ma Universal Observatory! Powered by Gemini with active session memory and a Planetary FAQ powered by live planet telemetry, I can stream astrophysics answers, build structured mission briefs, and analyze your sky photos.'
      : "Bonjour et bienvenue dans le Studio SolarX de l'Observatoire Universel Astro-Ma ! Doté d'une mémoire contextuelle de session et d'une FAQ reliée aux données des planètes, je réponds en streaming, je génère des plans de mission structurés et j'analyse vos photos célestes.",
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export const SolarXAiModal: React.FC<SolarXAiModalProps> = ({ onBack }) => {
  const { language, t, effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [activeTab, setActiveTab] = useState<SolarXTab>('chat');
  const [selectedRole, setSelectedRole] = useState<SolarXRole>('astrophysicist');
  const [selectedModel, setSelectedModel] = useState<SolarXModel>('gemini-4-hydrogen');
  const [thinkingDepth, setThinkingDepth] = useState<ThinkingDepth>('balanced');

  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage read errors
    }
    return [getDefaultWelcome(isEn)];
  });

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListeningVoice, setIsListeningVoice] = useState(false);

  // Contextual Session Memory & Planetary FAQ Explorer State
  const [sessionMemory, setSessionMemory] = useState<SessionMemoryState>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_MEMORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            memoryEnabled: parsed.memoryEnabled !== false,
            recentQuestions: Array.isArray(parsed.recentQuestions) ? parsed.recentQuestions : [],
            sessionTopics: Array.isArray(parsed.sessionTopics) ? parsed.sessionTopics : [],
            updatedAt: parsed.updatedAt || new Date().toISOString(),
          };
        }
      }
    } catch {
      // ignore sessionStorage read errors
    }
    return {
      memoryEnabled: true,
      recentQuestions: [],
      sessionTopics: [],
      updatedAt: new Date().toISOString(),
    };
  });
  const [isMemoryDrawerOpen, setIsMemoryDrawerOpen] = useState(false);
  const [isFaqOpen, setIsFaqOpen] = useState(true);
  const [faqPlanetFilter, setFaqPlanetFilter] = useState<string>('all');
  const [faqSearch, setFaqSearch] = useState<string>('');

  // Mission Planner Tab state
  const [planTargetId, setPlanTargetId] = useState<string>('mars');
  const [planFocus, setPlanFocus] = useState<string>(
    isEn ? 'Orbital reconnaissance & crater mapping' : 'Reconnaissance orbitale et cartographie des cratères'
  );
  const [planDate, setPlanDate] = useState<string>(getTodayUtcKey());
  const [isGeneratingBrief, setIsGeneratingBrief] = useState(false);
  const [briefError, setBriefError] = useState<string | null>(null);
  const [generatedBrief, setGeneratedBrief] = useState<GeneratedMissionBrief | null>(null);
  const [addedToCalendarToast, setAddedToCalendarToast] = useState<string | null>(null);

  // Vision Analyzer Tab state
  const [visionImageDataUrl, setVisionImageDataUrl] = useState<string | null>(null);
  const [visionMimeType, setVisionMimeType] = useState<string>('image/jpeg');
  const [visionPrompt, setVisionPrompt] = useState<string>('');
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [visionAnalysis, setVisionAnalysis] = useState<string | null>(null);
  const [visionError, setVisionError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const {
    isSupported: isSpeechSupported,
    isPlaying: isVoicePlaying,
    currentId: voiceId,
    speak: speakVoice,
    stop: stopVoice,
  } = useSpeechSynthesis();

  const planetaryFaqCatalog = useMemo(() => buildPlanetaryFaqCatalog(isEn), [isEn]);

  const filteredFaqs = useMemo(() => {
    const q = faqSearch.trim().toLowerCase();
    return planetaryFaqCatalog.filter((item) => {
      const matchesPlanet =
        faqPlanetFilter === 'all' || item.planetId === faqPlanetFilter;
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.planetLabel.toLowerCase().includes(q) ||
        item.dataPreview.toLowerCase().includes(q);
      return matchesPlanet && matchesSearch;
    });
  }, [planetaryFaqCatalog, faqPlanetFilter, faqSearch]);

  // Observatory context + session memory snapshot sent to SolarX backend
  const observatoryContext = useMemo(() => {
    const career = loadCareerProgress();
    const rank = getAstronautRank(career.xp);
    const planned = loadPlannedMissions();
    let favorites: string[] = [];
    try {
      const rawFavs = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (rawFavs) {
        const parsed = JSON.parse(rawFavs);
        if (Array.isArray(parsed)) {
          favorites = parsed
            .slice(0, 6)
            .map((f: any) => (isEn ? f.labelEn || f.id : f.labelFr || f.id))
            .filter(Boolean);
        }
      }
    } catch {
      // ignore
    }
    return {
      rankLabel: isEn ? rank.titleEn : rank.titleFr,
      xp: career.xp,
      exploredCount: career.exploredPlanets.length,
      favorites,
      plannedCount: planned.length,
      memoryEnabled: sessionMemory.memoryEnabled,
      sessionTopics: sessionMemory.sessionTopics,
      recentQuestions: sessionMemory.recentQuestions,
    };
  }, [isEn, messages.length, activeTab, sessionMemory]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // ignore quota errors
    }
  }, [messages]);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_MEMORY_KEY, JSON.stringify(sessionMemory));
    } catch {
      // ignore storage errors
    }
  }, [sessionMemory]);

  useEffect(() => {
    return () => {
      stopVoice();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, [stopVoice]);

  useEffect(() => {
    if (messages.length === 1 && messages[0].id === 'welcome') {
      setMessages([getDefaultWelcome(isEn)]);
    }
  }, [language, isEn]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const suggestions = isEn ? SUGGESTIONS_EN : SUGGESTIONS_FR;

  const handleCopyText = (id: string, text: string) => {
    soundEngine.playClickSound();
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2200);
  };

  const handleToggleSpeech = (id: string, text: string) => {
    soundEngine.playClickSound();
    if (isVoicePlaying && voiceId === id) {
      stopVoice();
      return;
    }
    speakVoice({ id, text, lang: isEn ? 'en' : 'fr', rate: 1.0 });
  };

  const handleToggleVoiceMic = () => {
    soundEngine.playClickSound();
    if (isListeningVoice && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListeningVoice(false);
      return;
    }

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      return;
    }

    const rec = new SpeechRec();
    rec.lang = isEn ? 'en-US' : 'fr-FR';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (evt: any) => {
      const transcript = evt.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInputValue((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setIsListeningVoice(false);
    rec.onend = () => setIsListeningVoice(false);
    recognitionRef.current = rec;
    setIsListeningVoice(true);
    rec.start();
  };

  const handleSendMessage = async (textToSend?: string, displayLabel?: string) => {
    const backendPrompt = (textToSend || inputValue).trim();
    const visibleText = (displayLabel || textToSend || inputValue).trim();
    if (!backendPrompt || isLoading) return;

    soundEngine.playClickSound();

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: visibleText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const botId = (Date.now() + 1).toString();
    const botPlaceholder: Message = {
      id: botId,
      sender: 'bot',
      text: '',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      model: selectedModel,
    };

    const historySnapshot = sessionMemory.memoryEnabled ? [...messages] : [];

    // Update session memory with user's question & extracted astrophysics topics
    const detectedTopics = extractTopicsFromText(`${visibleText} ${backendPrompt}`);
    let updatedContext = observatoryContext;
    if (sessionMemory.memoryEnabled) {
      const nextQuestions = [...sessionMemory.recentQuestions, visibleText].slice(-12);
      const nextTopics = Array.from(
        new Set([...sessionMemory.sessionTopics, ...detectedTopics])
      ).slice(-12);
      setSessionMemory((prev) => ({
        ...prev,
        recentQuestions: nextQuestions,
        sessionTopics: nextTopics,
        updatedAt: new Date().toISOString(),
      }));
      updatedContext = {
        ...observatoryContext,
        recentQuestions: nextQuestions,
        sessionTopics: nextTopics,
      };
    }

    setMessages((prev) => [...prev, userMsg, botPlaceholder]);
    if (!textToSend) setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/solarx-chat-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: backendPrompt,
          language,
          model: selectedModel,
          role: selectedRole,
          depth: thinkingDepth,
          observatoryContext: updatedContext,
          history: historySnapshot,
        }),
      });

      if (!response.ok || !response.body) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Erreur de liaison SolarX');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const block of lines) {
          const dataLine = block
            .split('\n')
            .find((l) => l.startsWith('data:'));
          if (!dataLine) continue;
          try {
            const payload = JSON.parse(dataLine.slice(5).trim());
            if (payload.error) {
              throw new Error(payload.error);
            }
            if (payload.delta) {
              accumulated += payload.delta;
              setMessages((prev) =>
                prev.map((m) => (m.id === botId ? { ...m, text: accumulated } : m))
              );
            }
            if (payload.done) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === botId
                    ? { ...m, engine: payload.engine, model: payload.model }
                    : m
                )
              );
            }
          } catch (innerErr) {
            if (innerErr instanceof Error && !innerErr.message.includes('JSON')) {
              throw innerErr;
            }
          }
        }
      }

      if (!accumulated.trim()) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botId
              ? {
                  ...m,
                  text: isEn
                    ? 'Transmission received, but response was empty.'
                    : 'Transmission reçue mais réponse vide.',
                }
              : m
          )
        );
      }
    } catch (err) {
      const errText = err instanceof Error ? err.message : String(err);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botId
            ? {
                ...m,
                text: isEn
                  ? `SolarX telemetry notice: ${errText}`
                  : `Incident de liaison SolarX : ${errText}`,
              }
            : m
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isGeneratingBrief) return;
    soundEngine.playClickSound();
    setIsGeneratingBrief(true);
    setBriefError(null);
    setAddedToCalendarToast(null);

    const targetWorld = EXPLORABLE_WORLDS_CATALOG.find((w) => w.id === planTargetId);

    try {
      const res = await fetch('/api/solarx-mission-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetPlanetId: planTargetId,
          targetName: isEn ? targetWorld?.nameEn : targetWorld?.nameFr,
          missionFocus: planFocus,
          launchDate: planDate,
          language,
          model: selectedModel,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Mission brief generation error');
      }
      setGeneratedBrief(data.brief);
    } catch (err) {
      setBriefError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsGeneratingBrief(false);
    }
  };

  const handleAddBriefToCalendar = () => {
    if (!generatedBrief) return;
    soundEngine.playVoiceSuccess();
    addPlannedMission({
      dateKey: planDate || getTodayUtcKey(),
      title: generatedBrief.title,
      targetPlanetId: generatedBrief.targetPlanetId || planTargetId,
      targetView: 'exploration',
      slot: 'evening',
      priority: 'high',
    });
    setAddedToCalendarToast(
      isEn
        ? `Mission added to Weekly Calendar for ${planDate}!`
        : `Mission ajoutée à votre Calendrier Hebdomadaire pour le ${planDate} !`
    );
  };

  const handleVisionFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVisionMimeType(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setVisionImageDataUrl(reader.result);
        setVisionAnalysis(null);
        setVisionError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeVisionImage = async () => {
    if (!visionImageDataUrl || isAnalyzingImage) return;
    soundEngine.playClickSound();
    setIsAnalyzingImage(true);
    setVisionError(null);

    try {
      const res = await fetch('/api/solarx-vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: visionImageDataUrl,
          mimeType: visionMimeType,
          prompt: visionPrompt,
          language,
          model: selectedModel,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Vision analysis failed');
      }
      setVisionAnalysis(data.analysis || '');
    } catch (err) {
      setVisionError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsAnalyzingImage(false);
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20 h-full">
      {/* Top Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b ${
          isLight ? 'border-slate-300' : 'border-emerald-900/40'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md ${
              isLight
                ? 'bg-white/90 border-slate-300 text-slate-800 hover:border-emerald-500 hover:text-emerald-600'
                : 'bg-slate-900/80 border-slate-700/80 hover:border-emerald-400 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-emerald-400 group-hover:-translate-x-1 transition-transform" />
            <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">
              {t('backToMenu')}
            </span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <span className="text-xs font-bold tracking-widest text-emerald-500 uppercase font-orbitron">
              {t('solarxSectionTag')}
            </span>
            <h2
              className={`text-lg sm:text-xl font-black font-orbitron ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              SolarX Studio IA
            </h2>
          </div>
        </div>

        {/* Engine, Role & Thinking Depth Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as SolarXRole)}
            aria-label="Rôle de SolarX"
            className={`px-3 py-1.5 rounded-xl border text-xs font-orbitron cursor-pointer ${
              isLight
                ? 'bg-white border-emerald-300 text-slate-800'
                : 'bg-slate-900 border-emerald-500/40 text-emerald-200'
            }`}
          >
            <option value="astrophysicist">
              {isEn ? 'Astrophysicist' : 'Astrophysicien'}
            </option>
            <option value="mission-engineer">
              {isEn ? 'Orbital Engineer' : 'Ingénieur Missions 3D'}
            </option>
            <option value="sky-guide">
              {isEn ? 'AR Sky Guide' : 'Guide Ciel AR & Aurores'}
            </option>
            <option value="mission-planner">
              {isEn ? 'Mission Planner' : 'Directeur de Vol'}
            </option>
            <option value="exobiologist">
              {isEn ? 'Exobiologist' : 'Exobiologiste'}
            </option>
          </select>

          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value as SolarXModel)}
            aria-label="Moteur Gemini de SolarX"
            className={`px-3 py-1.5 rounded-xl border text-xs font-mono cursor-pointer ${
              isLight
                ? 'bg-white border-emerald-300 text-slate-800'
                : 'bg-slate-900 border-emerald-500/40 text-cyan-200'
            }`}
          >
            <option value="gemini-4-hydrogen">Gemini Hydrogen</option>
            <option value="gemini-3.1-flash-lite">Gemini Flash-Lite</option>
          </select>

          <select
            value={thinkingDepth}
            onChange={(e) => setThinkingDepth(e.target.value as ThinkingDepth)}
            aria-label={isEn ? 'Reasoning Depth' : 'Profondeur de raisonnement'}
            className={`px-3 py-1.5 rounded-xl border text-xs font-orbitron cursor-pointer ${
              isLight
                ? 'bg-white border-emerald-300 text-slate-800'
                : 'bg-slate-900 border-emerald-500/40 text-amber-200'
            }`}
          >
            <option value="fast">{isEn ? 'Fast' : 'Rapide'}</option>
            <option value="balanced">{isEn ? 'Balanced' : 'Équilibré'}</option>
            <option value="deep">{isEn ? 'Deep Analysis' : 'Approfondi'}</option>
          </select>
        </div>
      </div>

      {/* Mode Tabs + Telemetry Awareness Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveTab('chat');
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-orbitron font-bold uppercase tracking-wider cursor-pointer transition-all ${
              activeTab === 'chat'
                ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-md'
                : isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-emerald-400'
                : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-emerald-400'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>{isEn ? 'Streaming Copilot' : 'Copilote Streaming'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveTab('planner');
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-orbitron font-bold uppercase tracking-wider cursor-pointer transition-all ${
              activeTab === 'planner'
                ? 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-md'
                : isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-cyan-400'
                : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-cyan-400'
            }`}
          >
            <Rocket className="w-4 h-4" />
            <span>{isEn ? 'AI Mission Briefs' : 'Planificateur IA'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveTab('vision');
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-orbitron font-bold uppercase tracking-wider cursor-pointer transition-all ${
              activeTab === 'vision'
                ? 'bg-violet-500 text-white border-violet-300 shadow-md'
                : isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-violet-400'
                : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-violet-400'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>{isEn ? 'Visual Sky Analyzer' : 'Analyseur Visuel'}</span>
          </button>
        </div>

        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-mono tabular-nums ${
            isLight
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-emerald-950/50 border-emerald-500/30 text-emerald-200'
          }`}
        >
          <Brain className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            {observatoryContext.rankLabel} · {observatoryContext.xp} XP ·{' '}
            {observatoryContext.exploredCount} {isEn ? 'worlds' : 'mondes'}
          </span>
        </div>
      </div>

      {/* TAB 1: STREAMING CONVERSATIONAL COPILOT */}
      {activeTab === 'chat' && (
        <div
          className={`relative flex-1 flex flex-col rounded-2xl border-2 shadow-2xl backdrop-blur-xl overflow-hidden min-h-[500px] ${
            isLight
              ? 'bg-white/95 border-emerald-300 shadow-emerald-500/10'
              : 'bg-[#06120b]/90 border-emerald-500/50 glow-green'
          }`}
        >
          <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            <img
              src="/assets/aistudio/image_05662edd.jpg"
              alt="SolarX Matrix"
              className={`w-full h-full object-cover object-center ${
                isLight ? 'opacity-15' : 'opacity-35'
              }`}
            />
            <div
              className={`absolute inset-0 ${
                isLight
                  ? 'bg-gradient-to-b from-white/90 via-emerald-50/70 to-white/95'
                  : 'bg-gradient-to-b from-[#030d07]/85 via-[#020904]/75 to-[#030d07]/92'
              }`}
            />
          </div>

          {/* Chat Header + Session Memory & FAQ Controls */}
          <div
            className={`relative z-10 px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 backdrop-blur-sm ${
              isLight
                ? 'bg-emerald-50/90 border-emerald-200 text-slate-800'
                : 'bg-emerald-950/40 border-emerald-900/50 text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-500">
                <Radio className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-orbitron font-bold tracking-wide flex items-center gap-1.5">
                  <span>SOLARX STREAMING</span>
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[10px] font-mono text-emerald-400">
                    {selectedModel}
                  </span>
                </div>
                <div className={`text-[10px] ${isLight ? 'text-emerald-700' : 'text-emerald-300'}`}>
                  {sessionMemory.memoryEnabled
                    ? isEn
                      ? `Session memory active · ${sessionMemory.recentQuestions.length} remembered question(s)`
                      : `Mémoire de session active · ${sessionMemory.recentQuestions.length} question(s) retenue(s)`
                    : isEn
                    ? 'Session memory paused (isolated mode)'
                    : 'Mémoire de session en pause (mode isolé)'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setIsMemoryDrawerOpen((prev) => !prev);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer ${
                  isMemoryDrawerOpen
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                    : isLight
                    ? 'bg-white border-slate-300 text-slate-700 hover:border-cyan-500'
                    : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400'
                }`}
              >
                <History className="w-3 h-3 text-cyan-400" />
                <span>
                  {isEn ? 'Memory' : 'Mémoire'} ({sessionMemory.recentQuestions.length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setIsFaqOpen((prev) => !prev);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer ${
                  isFaqOpen
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : isLight
                    ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-500'
                    : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
                }`}
              >
                <Database className="w-3 h-3 text-amber-400" />
                <span>{isEn ? 'Planet FAQ' : 'FAQ Planètes'}</span>
                {isFaqOpen ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setMessages([
                    {
                      id: 'welcome-reset',
                      sender: 'bot',
                      text: isEn
                        ? 'SolarX session reset. Which celestial body or mission would you like to explore?'
                        : 'Discussion SolarX réinitialisée. Quel sujet spatial souhaitez-vous explorer ?',
                      time: new Date().toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      }),
                    },
                  ]);
                  setSessionMemory((prev) => ({
                    ...prev,
                    recentQuestions: [],
                    sessionTopics: [],
                    updatedAt: new Date().toISOString(),
                  }));
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer ${
                  isLight
                    ? 'bg-white border-slate-300 hover:border-emerald-500 text-slate-700 hover:text-emerald-700'
                    : 'bg-slate-900 border-slate-700 hover:border-emerald-400 text-slate-300 hover:text-white'
                }`}
              >
                <RotateCcw className="w-3 h-3 text-emerald-400" />
                <span>{t('solarxResetChat')}</span>
              </button>
            </div>
          </div>

          {/* Contextual Session Memory Drawer */}
          {isMemoryDrawerOpen && (
            <div
              className={`relative z-10 px-4 sm:px-6 py-3 border-b space-y-2.5 backdrop-blur-md ${
                isLight
                  ? 'bg-cyan-50/90 border-cyan-200 text-slate-800'
                  : 'bg-slate-950/90 border-cyan-500/30 text-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-orbitron font-bold text-cyan-400 flex items-center gap-2">
                  <Brain className="w-4 h-4" />
                  <span>
                    {isEn
                      ? 'Contextual Session Memory'
                      : 'Mémoire Contextuelle de la Session'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setSessionMemory((prev) => ({
                        ...prev,
                        memoryEnabled: !prev.memoryEnabled,
                      }));
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-orbitron font-semibold cursor-pointer transition-colors ${
                      sessionMemory.memoryEnabled
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-800 text-slate-300 border-slate-600'
                    }`}
                  >
                    {sessionMemory.memoryEnabled
                      ? isEn
                        ? 'Memory ON'
                        : 'Mémoire Active'
                      : isEn
                      ? 'Memory OFF'
                      : 'Mémoire Désactivée'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setSessionMemory((prev) => ({
                        ...prev,
                        recentQuestions: [],
                        sessionTopics: [],
                        updatedAt: new Date().toISOString(),
                      }));
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-500/40 bg-rose-950/50 text-rose-300 hover:bg-rose-900/60 text-[11px] font-orbitron cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{isEn ? 'Clear' : 'Purger'}</span>
                  </button>
                </div>
              </div>

              {sessionMemory.sessionTopics.length > 0 && (
                <div className="text-[11px] font-mono text-slate-400">
                  <span className="text-cyan-400 font-semibold">
                    {isEn ? 'Retained topics: ' : 'Sujets mémorisés : '}
                  </span>
                  {sessionMemory.sessionTopics.join(' · ')}
                </div>
              )}

              {sessionMemory.recentQuestions.length === 0 ? (
                <p className="text-[11px] text-slate-400">
                  {isEn
                    ? 'Your previous questions from this session will appear here so SolarX can maintain conversation continuity.'
                    : 'Vos questions précédentes de cette session apparaîtront ici afin que SolarX garde le fil de vos recherches.'}
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                  {sessionMemory.recentQuestions.map((qText, qIdx) => (
                    <button
                      key={`${qIdx}-${qText.slice(0, 12)}`}
                      type="button"
                      onClick={() =>
                        handleSendMessage(
                          isEn
                            ? `Following up on my earlier question ("${qText}"), give me one deeper scientific detail.`
                            : `Pour faire suite à ma question précédente (« ${qText} »), approfondis un point scientifique clé.`,
                          isEn ? `Follow-up: ${qText}` : `Suite : ${qText}`
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg border text-[11px] text-left truncate max-w-[280px] cursor-pointer transition-colors ${
                        isLight
                          ? 'bg-white border-cyan-300 hover:border-cyan-500 text-slate-800'
                          : 'bg-slate-900 border-slate-700 hover:border-cyan-400 text-slate-200'
                      }`}
                      title={qText}
                    >
                      {qIdx + 1}. {qText}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Planetary Data-Driven FAQ Explorer */}
          {isFaqOpen && (
            <div
              className={`relative z-10 px-4 sm:px-6 py-3 border-b space-y-2.5 backdrop-blur-md ${
                isLight
                  ? 'bg-amber-50/75 border-amber-200 text-slate-800'
                  : 'bg-[#081512]/90 border-emerald-800/60 text-slate-100'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-orbitron font-bold text-amber-400">
                  <Database className="w-3.5 h-3.5" />
                  <span>
                    {isEn
                      ? 'Planetary FAQ (Generated from Live Planet Data)'
                      : 'FAQ Planétaire (Basée sur les données des planètes)'}
                  </span>
                </div>

                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={faqSearch}
                    onChange={(e) => setFaqSearch(e.target.value)}
                    placeholder={isEn ? 'Filter FAQ...' : 'Filtrer la FAQ...'}
                    className={`w-full pl-8 pr-2.5 py-1 rounded-lg border text-[11px] outline-none ${
                      isLight
                        ? 'bg-white border-slate-300 text-slate-900'
                        : 'bg-slate-950 border-slate-700 text-slate-100'
                    }`}
                  />
                </div>
              </div>

              {/* Planet Filter Selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {[
                  { id: 'all', label: isEn ? 'All' : 'Toutes' },
                  ...PLANETS_DATA.map((p) => ({
                    id: p.id,
                    label: isEn ? p.name : p.frenchName,
                  })),
                  { id: 'dwarf', label: isEn ? 'Dwarfs' : 'Naines' },
                ].map((pf) => (
                  <button
                    key={pf.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setFaqPlanetFilter(pf.id);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-orbitron whitespace-nowrap shrink-0 border cursor-pointer transition-colors ${
                      faqPlanetFilter === pf.id
                        ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                        : isLight
                        ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'
                        : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-amber-400'
                    }`}
                  >
                    {pf.label}
                  </button>
                ))}
              </div>

              {/* FAQ Question Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                {filteredFaqs.slice(0, 8).map((faq) => (
                  <button
                    key={faq.id}
                    type="button"
                    onClick={() => handleSendMessage(faq.promptWithFacts, faq.question)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                      isLight
                        ? 'bg-white hover:bg-amber-50 border-slate-200 hover:border-amber-400 text-slate-900'
                        : 'bg-slate-900/85 hover:bg-slate-900 border-slate-700/80 hover:border-amber-400/70 text-slate-100'
                    }`}
                  >
                    <div className="text-[10px] font-mono text-amber-400 flex items-center gap-1.5">
                      <span className="font-bold uppercase">{faq.planetLabel}</span>
                      <span aria-hidden="true" className="text-slate-500">·</span>
                      <span className="text-slate-400 truncate">{faq.dataPreview}</span>
                    </div>
                    <div className="text-xs font-medium leading-snug line-clamp-2">
                      {faq.question}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages Feed */}
          <div className="relative z-10 flex-1 p-6 overflow-y-auto space-y-4 no-scrollbar max-h-[430px]">
            {messages.map((msg) => {
              const isBot = msg.sender === 'bot';
              const isSpeakingThis = isVoicePlaying && voiceId === msg.id;
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${isBot ? 'justify-start' : 'justify-end'}`}
                >
                  {isBot && (
                    <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/50 flex items-center justify-center text-emerald-300 shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-lg whitespace-pre-line ${
                      isBot
                        ? isLight
                          ? 'bg-white/95 border border-slate-200 text-slate-800'
                          : 'bg-slate-900/90 border border-emerald-500/30 text-slate-200'
                        : 'bg-emerald-600 border border-emerald-400 text-white font-medium'
                    }`}
                  >
                    {msg.text || (isBot && isLoading ? '...' : '')}

                    <div
                      className={`mt-2 pt-1.5 border-t flex items-center justify-between gap-3 text-[10px] ${
                        isBot
                          ? isLight
                            ? 'border-slate-200 text-slate-400'
                            : 'border-slate-800 text-slate-400'
                          : 'border-emerald-500/40 text-emerald-100'
                      }`}
                    >
                      <span>
                        {msg.time}
                        {isBot && msg.model ? ` · ${msg.model}` : ''}
                      </span>

                      {isBot && msg.text && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyText(msg.id, msg.text)}
                            className="p-1 rounded hover:bg-slate-700/40 transition-colors cursor-pointer"
                            title={isEn ? 'Copy response' : 'Copier'}
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                          {isSpeechSupported && (
                            <button
                              type="button"
                              onClick={() => handleToggleSpeech(msg.id, msg.text)}
                              className={`p-1 rounded hover:bg-slate-700/40 transition-colors cursor-pointer ${
                                isSpeakingThis ? 'text-cyan-400' : ''
                              }`}
                              title={isSpeakingThis ? (isEn ? 'Stop audio' : 'Arrêter') : (isEn ? 'Read aloud' : 'Écouter')}
                            >
                              {isSpeakingThis ? (
                                <Square className="w-3 h-3 fill-current" />
                              ) : (
                                <Volume2 className="w-3 h-3" />
                              )}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {!isBot && (
                    <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-600 flex items-center justify-center text-white shrink-0 mt-0.5">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestion Chips */}
          <div
            className={`relative z-10 px-6 py-2.5 border-t flex items-center gap-2 overflow-x-auto no-scrollbar backdrop-blur-sm ${
              isLight
                ? 'bg-emerald-50/50 border-emerald-200'
                : 'bg-slate-950/70 border-emerald-950/80'
            }`}
          >
            <span className="text-[10px] font-orbitron font-bold text-emerald-500 shrink-0 flex items-center gap-1">
              <Lightbulb className="w-3 h-3" /> {isEn ? 'Questions:' : 'Questions :'}
            </span>
            {suggestions.map((sug, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(sug)}
                className={`px-3 py-1 rounded-full border text-[11px] whitespace-nowrap transition-all cursor-pointer ${
                  isLight
                    ? 'bg-white hover:bg-emerald-100 border-emerald-300 text-emerald-900'
                    : 'bg-emerald-950/60 hover:bg-emerald-900/80 border-emerald-500/30 hover:border-emerald-400 text-emerald-200'
                }`}
              >
                {sug}
              </button>
            ))}
          </div>

          {/* Input bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className={`relative z-10 p-4 border-t flex items-center gap-2.5 backdrop-blur-sm ${
              isLight
                ? 'bg-white/95 border-emerald-200'
                : 'bg-slate-950/90 border-emerald-900/60'
            }`}
          >
            <button
              type="button"
              onClick={handleToggleVoiceMic}
              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                isListeningVoice
                  ? 'bg-rose-600 border-rose-400 text-white'
                  : isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-700 hover:border-emerald-500'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400'
              }`}
              title={isEn ? 'Voice dictation' : 'Dictée vocale'}
            >
              {isListeningVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={t('solarxInputPlaceholder')}
              className={`flex-1 border rounded-xl px-4 py-3 text-xs sm:text-sm focus:outline-none focus:ring-1 transition-all font-inter ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:ring-emerald-500'
                  : 'bg-slate-900 border-emerald-500/40 text-white placeholder-slate-500 focus:border-emerald-400 focus:ring-emerald-400'
              }`}
            />

            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 text-black font-orbitron font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg glow-green whitespace-nowrap"
            >
              <span>{t('solarxSend')}</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: AI STRUCTURED MISSION PLANNER */}
      {activeTab === 'planner' && (
        <div
          className={`flex-1 rounded-2xl border-2 p-6 shadow-2xl backdrop-blur-xl space-y-5 ${
            isLight
              ? 'bg-white/95 border-cyan-300 text-slate-900'
              : 'bg-[#06121d]/90 border-cyan-500/45 text-slate-100'
          }`}
        >
          <div>
            <h3 className="text-lg font-black font-orbitron flex items-center gap-2">
              <Compass className="w-5 h-5 text-cyan-400" />
              <span>
                {isEn
                  ? 'SolarX Orbital Mission Architect'
                  : 'Architecte de Mission Spatiale SolarX'}
              </span>
            </h3>
            <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              {isEn
                ? 'Generate a structured engineering flight plan (Delta-V, instruments, risks, phases) and add it directly to your Weekly Mission Calendar.'
                : 'Générez un dossier d’ingénierie complet (Delta-V, instruments, risques, phases) et ajoutez-le directement à votre Calendrier Hebdomadaire.'}
            </p>
          </div>

          <form onSubmit={handleGenerateBrief} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-[10px] font-orbitron uppercase text-slate-400 mb-1">
                {isEn ? 'Destination' : 'Astre Cible'}
              </label>
              <select
                value={planTargetId}
                onChange={(e) => setPlanTargetId(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl border text-xs font-orbitron ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900'
                    : 'bg-slate-950 border-slate-700 text-white'
                }`}
              >
                {EXPLORABLE_WORLDS_CATALOG.map((w) => (
                  <option key={w.id} value={w.id}>
                    {isEn ? w.nameEn : w.nameFr}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[10px] font-orbitron uppercase text-slate-400 mb-1">
                {isEn ? 'Scientific Focus' : 'Objectif Scientifique'}
              </label>
              <input
                type="text"
                value={planFocus}
                onChange={(e) => setPlanFocus(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl border text-xs ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900'
                    : 'bg-slate-950 border-slate-700 text-white'
                }`}
              />
            </div>

            <div>
              <label className="block text-[10px] font-orbitron uppercase text-slate-400 mb-1">
                {isEn ? 'Scheduled Date' : 'Date Prévue'}
              </label>
              <input
                type="date"
                value={planDate}
                onChange={(e) => setPlanDate(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl border text-xs font-mono ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900'
                    : 'bg-slate-950 border-slate-700 text-white'
                }`}
              />
            </div>

            <div className="md:col-span-4">
              <button
                type="submit"
                disabled={isGeneratingBrief}
                className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-orbitron font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors"
              >
                {isGeneratingBrief
                  ? isEn
                    ? 'Computing orbital brief...'
                    : 'Calcul du dossier orbital...'
                  : isEn
                  ? 'Generate Structured Mission Brief'
                  : 'Générer le Dossier de Mission IA'}
              </button>
            </div>
          </form>

          {briefError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{briefError}</span>
            </div>
          )}

          {addedToCalendarToast && (
            <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-400/50 text-emerald-200 text-xs font-orbitron flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{addedToCalendarToast}</span>
            </div>
          )}

          {generatedBrief && (
            <div
              className={`p-5 rounded-2xl border space-y-4 ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/85 border-cyan-500/35'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-700/30">
                <div>
                  <h4 className="text-base sm:text-lg font-black font-orbitron text-cyan-400">
                    {generatedBrief.title}
                  </h4>
                  <p className="text-xs mt-1">{generatedBrief.objective}</p>
                </div>

                <button
                  type="button"
                  onClick={handleAddBriefToCalendar}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-orbitron font-bold text-xs uppercase cursor-pointer"
                >
                  <CalendarPlus className="w-4 h-4" />
                  <span>
                    {isEn ? 'Add to Weekly Calendar' : 'Ajouter au Calendrier Hebdo'}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs tabular-nums">
                <div className={`p-3 rounded-xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                  <div className="text-[10px] uppercase text-slate-400">
                    {isEn ? 'Duration' : 'Durée Estimée'}
                  </div>
                  <div className="text-sm font-bold text-amber-400 mt-0.5">
                    {generatedBrief.durationDays} {isEn ? 'days' : 'jours'}
                  </div>
                </div>
                <div className={`p-3 rounded-xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                  <div className="text-[10px] uppercase text-slate-400">Delta-V</div>
                  <div className="text-sm font-bold text-cyan-400 mt-0.5">
                    {generatedBrief.deltaVKmS} km/s
                  </div>
                </div>
                <div className={`p-3 rounded-xl border ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
                  <div className="text-[10px] uppercase text-slate-400">
                    {isEn ? 'Launch Window' : 'Fenêtre'}
                  </div>
                  <div className="text-xs font-bold text-emerald-400 mt-0.5 truncate">
                    {generatedBrief.recommendedWindow}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="font-orbitron font-bold text-[11px] uppercase text-cyan-400 mb-1.5">
                    {isEn ? 'Mission Phases' : 'Phases de Vol'}
                  </div>
                  <ul className="space-y-1 list-disc list-inside">
                    {generatedBrief.phases.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="font-orbitron font-bold text-[11px] uppercase text-emerald-400 mb-1.5">
                    {isEn ? 'Scientific Payloads' : 'Instruments Embarqués'}
                  </div>
                  <ul className="space-y-1 list-disc list-inside">
                    {generatedBrief.scientificPayloads.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="font-orbitron font-bold text-[11px] uppercase text-amber-400 mb-1.5">
                    {isEn ? 'Risk Assessment' : 'Facteurs de Risque'}
                  </div>
                  <ul className="space-y-1 list-disc list-inside">
                    {generatedBrief.riskFactors.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MULTIMODAL SKY & PLANETARY IMAGE ANALYZER */}
      {activeTab === 'vision' && (
        <div
          className={`flex-1 rounded-2xl border-2 p-6 shadow-2xl backdrop-blur-xl space-y-5 ${
            isLight
              ? 'bg-white/95 border-violet-300 text-slate-900'
              : 'bg-[#0f091d]/90 border-violet-500/45 text-slate-100'
          }`}
        >
          <div>
            <h3 className="text-lg font-black font-orbitron flex items-center gap-2">
              <Camera className="w-5 h-5 text-violet-400" />
              <span>
                {isEn
                  ? 'SolarX Multimodal Sky & Astrophotography Analyzer'
                  : 'Analyseur Visuel Astronomique SolarX'}
              </span>
            </h3>
            <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              {isEn
                ? 'Upload a night sky snapshot, lunar surface photo, or captured 3D viewport to identify constellations, craters, and camera tuning tips.'
                : 'Importez une photo du ciel nocturne, de la Lune ou une capture d’astrophotographie pour identifier les astres et obtenir un diagnostic optique.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <label
                className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed cursor-pointer transition-colors ${
                  isLight
                    ? 'border-violet-300 bg-violet-50/40 hover:border-violet-500'
                    : 'border-violet-500/40 bg-slate-950/60 hover:border-violet-400'
                }`}
              >
                <Upload className="w-7 h-7 text-violet-400 mb-2" />
                <span className="text-xs font-orbitron font-semibold">
                  {isEn ? 'Choose an astronomy image (PNG/JPG)' : 'Choisir une image astronomique (PNG/JPG)'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleVisionFileChange}
                  className="hidden"
                />
              </label>

              {visionImageDataUrl && (
                <div className="rounded-xl overflow-hidden border border-violet-500/40 bg-black aspect-video flex items-center justify-center">
                  <img
                    src={visionImageDataUrl}
                    alt="Uploaded astronomy preview"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              )}

              <input
                type="text"
                value={visionPrompt}
                onChange={(e) => setVisionPrompt(e.target.value)}
                placeholder={
                  isEn
                    ? 'Optional question (e.g. Which constellation or lunar mare is shown?)'
                    : 'Question optionnelle (ex : Quelle constellation ou mer lunaire apparaît ?)'
                }
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900'
                    : 'bg-slate-950 border-slate-700 text-white'
                }`}
              />

              <button
                type="button"
                disabled={!visionImageDataUrl || isAnalyzingImage}
                onClick={handleAnalyzeVisionImage}
                className="w-full py-2.5 px-4 rounded-xl bg-violet-500 hover:bg-violet-400 disabled:opacity-40 text-white font-orbitron font-bold text-xs uppercase tracking-wider cursor-pointer transition-colors"
              >
                {isAnalyzingImage
                  ? isEn
                    ? 'Analyzing with Gemini Vision...'
                    : 'Analyse Gemini Vision en cours...'
                  : isEn
                  ? 'Analyze Image with SolarX'
                  : 'Analyser l’image avec SolarX'}
              </button>
            </div>

            <div
              className={`p-4 rounded-2xl border min-h-[260px] flex flex-col justify-between ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800'
              }`}
            >
              <div>
                <div className="text-[11px] font-orbitron font-bold uppercase text-violet-400 mb-2">
                  {isEn ? 'Astrophysical Diagnosis' : 'Diagnostic Astrophysique'}
                </div>
                {visionError ? (
                  <div className="text-xs text-rose-400 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{visionError}</span>
                  </div>
                ) : visionAnalysis ? (
                  <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                    {visionAnalysis}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    {isEn
                      ? 'Upload a photo on the left and launch SolarX Vision analysis to see celestial identifications and exposure guidance here.'
                      : 'Importez une image à gauche et lancez l’analyse pour afficher ici l’identification des astres et les réglages optiques recommandés.'}
                  </p>
                )}
              </div>

              {visionAnalysis && isSpeechSupported && (
                <div className="pt-3 border-t border-slate-700/30 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleToggleSpeech('vision-analysis', visionAnalysis)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/20 border border-violet-400/50 text-violet-300 text-xs font-orbitron cursor-pointer"
                  >
                    {isVoicePlaying && voiceId === 'vision-analysis' ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>{isEn ? 'Stop Audio' : 'Arrêter'}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Read Analysis' : 'Écouter'}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
