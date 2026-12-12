import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  Search,
  Bookmark,
  BookmarkCheck,
  Satellite,
  Compass,
  Rocket,
  Globe,
  ExternalLink,
  Copy,
  Check,
  Volume2,
  Play,
  Pause,
  Square,
  X,
  Maximize2,
  FlaskConical,
  Radio,
  Calendar,
  Gauge,
  CalendarClock,
  Orbit,
  FileDown,
} from 'lucide-react';
import { NasaLiveFeedPanel, ApodItem } from './NasaLiveFeedPanel';
import { AstronomicalCalendarPanel } from './AstronomicalCalendarPanel';
import { SpaceJumpCalculatorPanel } from './SpaceJumpCalculatorPanel';
import { SolarWeatherForecastWidget } from './SolarWeatherForecastWidget';
import { ExoplanetHubPanel } from './ExoplanetHubPanel';
import { HistoricalOrbitCalculatorPanel } from './HistoricalOrbitCalculatorPanel';
import {
  SPACE_RESEARCH_DATA,
  RESEARCH_CATEGORIES,
  ResearchCategory,
  ResearchStatus,
  SpaceResearchEntry,
} from '../data/spaceResearchData';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { useSpeechSynthesis } from '../utils/useSpeechSynthesis';
import {
  exportObservatoryResearchReportPdf,
  exportSingleResearchDossierPdf,
} from '../utils/pdfExporter';

interface SpaceResearchModalProps {
  onBack: () => void;
  onOpenLogbook?: () => void;
  onOpenSimulationAtDate?: (dateMs: number) => void;
}

const CategorySchematicSvg: React.FC<{
  category: ResearchCategory;
  accentColor: string;
}> = ({ category, accentColor }) => {
  if (category === 'satellites') {
    return (
      <svg viewBox="0 0 120 72" className="w-full h-16" fill="none">
        <rect x="6" y="24" width="32" height="24" rx="2" stroke={accentColor} strokeWidth="1.5" fill="rgba(15,23,42,0.7)" />
        <line x1="16" y1="24" x2="16" y2="48" stroke={accentColor} strokeOpacity="0.4" />
        <line x1="27" y1="24" x2="27" y2="48" stroke={accentColor} strokeOpacity="0.4" />
        <rect x="82" y="24" width="32" height="24" rx="2" stroke={accentColor} strokeWidth="1.5" fill="rgba(15,23,42,0.7)" />
        <line x1="92" y1="24" x2="92" y2="48" stroke={accentColor} strokeOpacity="0.4" />
        <line x1="103" y1="24" x2="103" y2="48" stroke={accentColor} strokeOpacity="0.4" />
        <rect x="46" y="20" width="28" height="32" rx="4" stroke="#e2e8f0" strokeWidth="1.8" fill="rgba(30,41,59,0.9)" />
        <line x1="38" y1="36" x2="46" y2="36" stroke="#94a3b8" strokeWidth="2" />
        <line x1="74" y1="36" x2="82" y2="36" stroke="#94a3b8" strokeWidth="2" />
        <circle cx="60" cy="36" r="7" stroke={accentColor} strokeWidth="1.5" />
        <path d="M52 14 Q60 6 68 14" stroke={accentColor} strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (category === 'rovers') {
    return (
      <svg viewBox="0 0 120 72" className="w-full h-16" fill="none">
        <line x1="12" y1="58" x2="108" y2="58" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 3" />
        <rect x="32" y="28" width="52" height="16" rx="3" stroke="#e2e8f0" strokeWidth="1.7" fill="rgba(30,41,59,0.9)" />
        <line x1="46" y1="28" x2="46" y2="14" stroke="#cbd5e1" strokeWidth="2" />
        <rect x="40" y="10" width="14" height="7" rx="1.5" stroke={accentColor} strokeWidth="1.5" fill="rgba(15,23,42,0.9)" />
        <circle cx="47" cy="13.5" r="1.8" fill={accentColor} />
        <path d="M84 35 L98 31 L104 42" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="36" cy="52" r="6" stroke={accentColor} strokeWidth="1.8" fill="#0f172a" />
        <circle cx="58" cy="52" r="6" stroke={accentColor} strokeWidth="1.8" fill="#0f172a" />
        <circle cx="80" cy="52" r="6" stroke={accentColor} strokeWidth="1.8" fill="#0f172a" />
      </svg>
    );
  }
  if (category === 'rockets') {
    return (
      <svg viewBox="0 0 120 72" className="w-full h-16" fill="none">
        <path d="M22 36 L86 36" stroke="#334155" strokeDasharray="2 3" />
        <path d="M40 28 H82 L98 36 L82 44 H40 Z" stroke="#e2e8f0" strokeWidth="1.7" fill="rgba(30,41,59,0.9)" />
        <path d="M40 28 L30 20 L46 28" stroke={accentColor} strokeWidth="1.5" />
        <path d="M40 44 L30 52 L46 44" stroke={accentColor} strokeWidth="1.5" />
        <circle cx="72" cy="36" r="3.5" stroke={accentColor} strokeWidth="1.5" />
        <path d="M20 36 L38 32 L38 40 Z" fill={accentColor} fillOpacity="0.65" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 72" className="w-full h-16" fill="none">
      <ellipse cx="60" cy="36" rx="46" ry="15" stroke={accentColor} strokeOpacity="0.55" strokeWidth="1.4" transform="rotate(-14 60 36)" />
      <circle cx="60" cy="36" r="18" stroke="#e2e8f0" strokeWidth="1.6" fill="rgba(30,41,59,0.9)" />
      <path d="M46 31 Q60 25 74 31" stroke={accentColor} strokeWidth="1.4" strokeOpacity="0.8" />
      <path d="M44 41 Q60 47 76 41" stroke={accentColor} strokeWidth="1.2" strokeOpacity="0.6" />
      <circle cx="96" cy="25" r="3" fill={accentColor} />
    </svg>
  );
};

export const SpaceResearchModal: React.FC<SpaceResearchModalProps> = ({
  onBack,
  onOpenLogbook,
  onOpenSimulationAtDate,
}) => {
  const { effectiveTheme, language } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';
  const { user, researchBookmarks, toggleResearchBookmark, openAuthModal } = useAuth();

  const [activeSection, setActiveSection] = useState<
    'dossiers' | 'nasa-live' | 'events-calendar' | 'exoplanets' | 'historical-orbits' | 'space-jump'
  >('dossiers');
  const [latestApodPreview, setLatestApodPreview] = useState<ApodItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<'all' | 'saved' | ResearchCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ResearchStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<SpaceResearchEntry | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [exportedId, setExportedId] = useState<string | null>(null);
  const [isPdfReportOpen, setIsPdfReportOpen] = useState<boolean>(false);
  const [pdfReportScope, setPdfReportScope] = useState<'filtered' | 'saved' | 'all'>('filtered');
  const [pdfReportTitle, setPdfReportTitle] = useState<string>(
    'Rapport de Synthèse — Observatoire Astro-Ma'
  );
  const [pdfObserverName, setPdfObserverName] = useState<string>('');
  const [pdfReportNotes, setPdfReportNotes] = useState<string>('');
  const [pdfIncludeExoplanets, setPdfIncludeExoplanets] = useState<boolean>(true);
  const [pdfReportSuccess, setPdfReportSuccess] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/nasa/apod?days=1')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!cancelled && json?.featured) {
          setLatestApodPreview(json.featured);
        }
      })
      .catch(() => {
        // non-blocking preview
      });
    return () => {
      cancelled = true;
    };
  }, []);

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

  const filteredEntries = useMemo(() => {
    return SPACE_RESEARCH_DATA.filter((entry) => {
      if (activeCategory === 'saved') {
        if (!researchBookmarks.includes(entry.id)) return false;
      } else if (activeCategory !== 'all' && entry.category !== activeCategory) {
        return false;
      }
      if (statusFilter !== 'all' && entry.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${entry.name} ${entry.agency} ${entry.targetOrOrbit} ${entry.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeCategory, statusFilter, searchQuery, researchBookmarks]);

  const handleCopyDossier = async (entry: SpaceResearchEntry) => {
    soundEngine.playClickSound();
    const specsLine = entry.specs.map((s) => `${s.label}: ${s.value} ${s.unit || ''}`).join(' | ');
    const text = `${entry.name} (${entry.agency}, ${entry.year})\nCible / Orbite : ${entry.targetOrOrbit}\nStatut : ${entry.status}\n\n${entry.summary}\n\nParamètres : ${specsLine}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeakEntry = (entry: SpaceResearchEntry) => {
    soundEngine.playClickSound();
    const audioId = `research-${entry.id}`;
    if (voiceId === audioId && isVoicePlaying) {
      togglePauseResume();
      return;
    }
    const text = `Dossier de recherche spatiale : ${entry.name}. Agence : ${entry.agency}. Lancement : ${entry.year}. Localisation : ${entry.targetOrOrbit}. ${entry.summary} Objectifs scientifiques : ${entry.scientificObjectives.join('. ')}`;
    speakVoice({
      id: audioId,
      text,
      lang: 'fr',
      rate: speechRate,
    });
  };

  const getCategoryIcon = (cat: ResearchCategory) => {
    switch (cat) {
      case 'satellites':
        return Satellite;
      case 'rovers':
        return Compass;
      case 'rockets':
        return Rocket;
      case 'planets':
        return Globe;
    }
  };

  const getStatusTextClass = (status: ResearchStatus) => {
    if (status === 'Actif') return 'text-emerald-400';
    if (status === 'En développement') return 'text-amber-400';
    return 'text-slate-400';
  };

  const getStatusGlyph = (status: ResearchStatus) => {
    if (status === 'Actif') return '●';
    if (status === 'En développement') return '▲';
    return '■';
  };

  return (
    <div className="w-full flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      {/* Header Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b ${
          isLight ? 'border-slate-300' : 'border-slate-800'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              stopVoice();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
              isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:border-cyan-500'
                : 'bg-slate-900 border-slate-700 hover:border-cyan-400 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span className="font-orbitron text-xs font-semibold uppercase tracking-wider">
              Menu Principal
            </span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <div className="text-xs font-orbitron font-bold uppercase tracking-widest text-cyan-400">
              Pôle Recherche & Ingénierie
            </div>
            <h2
              className={`text-lg sm:text-2xl font-black font-orbitron ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              Recherches Spatiales
            </h2>
          </div>
        </div>

        {/* Account Bookmark Sync & Observatory PDF Report Export */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className={`text-xs font-mono tabular-nums ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            {researchBookmarks.length} dossier(s) sauvegardé(s)
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setIsPdfReportOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-orbitron font-bold whitespace-nowrap cursor-pointer transition-colors"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>{isEn ? 'Export PDF Report' : 'Rapport PDF'}</span>
          </button>
          {!user && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                openAuthModal();
              }}
              className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-orbitron font-semibold whitespace-nowrap cursor-pointer"
            >
              Synchroniser mon compte
            </button>
          )}
        </div>
      </div>

      {/* Primary Section Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div
          className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border ${
            isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveSection('dossiers');
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              activeSection === 'dossiers'
                ? 'bg-cyan-600 text-white'
                : isLight
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Dossiers Techniques ({SPACE_RESEARCH_DATA.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveSection('exoplanets');
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              activeSection === 'exoplanets'
                ? 'bg-emerald-600 text-white'
                : isLight
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Orbit className="w-3.5 h-3.5" />
            <span>{isEn ? 'Exoplanet Hub' : 'Exoplanètes'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveSection('historical-orbits');
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              activeSection === 'historical-orbits'
                ? 'bg-cyan-600 text-white'
                : isLight
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>{isEn ? 'Historical Orbits' : 'Calculateur Orbital Historique'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveSection('nasa-live');
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              activeSection === 'nasa-live'
                ? 'bg-cyan-600 text-white'
                : isLight
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Actualités &amp; APOD NASA</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveSection('events-calendar');
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              activeSection === 'events-calendar'
                ? 'bg-cyan-600 text-white'
                : isLight
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Calendrier Astronomique</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveSection('space-jump');
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
              activeSection === 'space-jump'
                ? 'bg-cyan-600 text-white'
                : isLight
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>Calculateur de Saut Spatial</span>
          </button>
        </div>

        {activeSection === 'dossiers' && latestApodPreview && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setActiveSection('nasa-live');
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs transition-colors cursor-pointer max-w-full ${
              isLight
                ? 'bg-white border-slate-200 text-slate-700 hover:border-cyan-500'
                : 'bg-[#0b101d] border-slate-800 text-slate-300 hover:border-cyan-500/70'
            }`}
          >
            <span className="font-mono text-emerald-400 whitespace-nowrap shrink-0">
              ● APOD {latestApodPreview.date}
            </span>
            <span className="truncate max-w-[240px] sm:max-w-xs font-medium">
              {latestApodPreview.title}
            </span>
            <span className="text-cyan-400 font-semibold whitespace-nowrap shrink-0">
              Ouvrir le flux →
            </span>
          </button>
        )}
      </div>

      {/* Live Solar Weather Forecast Widget */}
      <SolarWeatherForecastWidget isLight={isLight} isEn={isEn} />

      {activeSection === 'nasa-live' ? (
        <NasaLiveFeedPanel
          isLight={isLight}
          onFeaturedApodLoaded={(apod) => setLatestApodPreview(apod)}
        />
      ) : activeSection === 'exoplanets' ? (
        <ExoplanetHubPanel isLight={isLight} isEn={isEn} />
      ) : activeSection === 'historical-orbits' ? (
        <HistoricalOrbitCalculatorPanel
          isLight={isLight}
          isEn={isEn}
          onOpenSimulationAtDate={onOpenSimulationAtDate}
        />
      ) : activeSection === 'events-calendar' ? (
        <AstronomicalCalendarPanel
          isLight={isLight}
          onOpenLogbook={onOpenLogbook}
        />
      ) : activeSection === 'space-jump' ? (
        <SpaceJumpCalculatorPanel isLight={isLight} />
      ) : (
        <>
      {/* Category & Filter Console */}
      <div
        className={`p-4 rounded-2xl border mb-6 space-y-4 ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Interactive Category Filter Segmented Control */}
          <div
            className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setActiveCategory('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-orbitron font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeCategory === 'all'
                  ? 'bg-cyan-600 text-white'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Tout ({SPACE_RESEARCH_DATA.length})
            </button>

            {RESEARCH_CATEGORIES.map((cat) => {
              const Icon = getCategoryIcon(cat.id);
              const count = SPACE_RESEARCH_DATA.filter((d) => d.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setActiveCategory(cat.id);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-orbitron font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    activeCategory === cat.id
                      ? 'bg-cyan-600 text-white'
                      : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                  <span className="font-mono tabular-nums opacity-75">({count})</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setActiveCategory('saved');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-orbitron font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeCategory === 'saved'
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Favoris ({researchBookmarks.length})</span>
            </button>
          </div>

          {/* Search & Status Filter */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher JWST, Perseverance, Ariane..."
                className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ${
                  isLight
                    ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                    : 'bg-slate-900 border-slate-700 text-white focus:border-cyan-400'
                }`}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ResearchStatus)}
              className={`px-3 py-2 rounded-xl border text-xs font-orbitron outline-none cursor-pointer ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-800'
                  : 'bg-slate-900 border-slate-700 text-slate-200'
              }`}
            >
              <option value="all">Tous statuts</option>
              <option value="Actif">Actifs</option>
              <option value="Historique">Historiques</option>
              <option value="En développement">En développement</option>
            </select>
          </div>
        </div>
      </div>

      {/* Research Cards Grid */}
      {filteredEntries.length === 0 ? (
        <div
          className={`p-12 rounded-2xl border text-center my-6 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
          }`}
        >
          <FlaskConical className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <h3 className="text-base font-orbitron font-bold">
            Aucun dossier scientifique trouvé
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Modifiez vos critères de recherche ou explorez une autre catégorie.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEntries.map((entry) => {
            const isBookmarked = researchBookmarks.includes(entry.id);
            const catMeta = RESEARCH_CATEGORIES.find((c) => c.id === entry.category);
            const isSpeakingThis = isVoicePlaying && voiceId === `research-${entry.id}`;

            return (
              <div
                key={entry.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition-colors ${
                  isLight
                    ? 'bg-white border-slate-200 hover:border-cyan-500'
                    : 'bg-[#0b101d] border-slate-800 hover:border-cyan-500/60'
                }`}
              >
                <div>
                  {/* Unboxed Typographic Metadata Kicker */}
                  <div className="flex items-center justify-between gap-2 mb-2 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-400 truncate">
                      <span className="font-orbitron font-semibold text-cyan-400">
                        {catMeta?.label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{entry.year}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium ${getStatusTextClass(entry.status)}`}>
                        {getStatusGlyph(entry.status)} {entry.status}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        toggleResearchBookmark(entry.id);
                      }}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                        isBookmarked
                          ? 'bg-amber-500/15 border-amber-500/50 text-amber-400'
                          : isLight
                          ? 'border-slate-200 text-slate-400 hover:text-amber-600'
                          : 'border-slate-800 text-slate-400 hover:text-amber-400'
                      }`}
                      title={isBookmarked ? 'Retirer des favoris' : 'Sauvegarder ce dossier'}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="w-4 h-4" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Title & Agency */}
                  <h3
                    className={`text-base font-bold font-orbitron leading-snug ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {entry.name}
                  </h3>
                  <div className="text-xs text-slate-400 mt-1">
                    {entry.agency} · <span className="text-slate-300">{entry.targetOrOrbit}</span>
                  </div>

                  {/* Technical Inline SVG Schematic Preview */}
                  <div
                    className={`my-3 p-2.5 rounded-xl border ${
                      isLight
                        ? 'bg-slate-900 border-slate-300'
                        : 'bg-[#060911] border-slate-800/90'
                    }`}
                  >
                    <CategorySchematicSvg
                      category={entry.category}
                      accentColor={entry.accentColor}
                    />
                  </div>

                  <p
                    className={`text-xs leading-relaxed line-clamp-3 mb-4 ${
                      isLight ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    {entry.summary}
                  </p>

                  {/* 2x2 Tabular Telemetry Specs */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {entry.specs.map((spec, idx) => (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-xl border ${
                          isLight
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-slate-900/60 border-slate-800'
                        }`}
                      >
                        <div className="text-[10px] uppercase tracking-wider text-slate-400 truncate">
                          {spec.label}
                        </div>
                        <div className="text-sm font-mono font-bold tabular-nums mt-0.5 truncate">
                          {spec.value}{' '}
                          {spec.unit && (
                            <span className="text-[10px] font-normal text-slate-400">
                              {spec.unit}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Actions */}
                <div
                  className={`pt-3 border-t flex items-center justify-between gap-2 ${
                    isLight ? 'border-slate-200' : 'border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {isSpeechSupported && (
                      <button
                        type="button"
                        onClick={() => handleSpeakEntry(entry)}
                        className={`p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                          isSpeakingThis
                            ? 'bg-cyan-600 text-white border-cyan-400'
                            : isLight
                            ? 'bg-slate-100 border-slate-300 text-slate-700 hover:border-cyan-500'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
                        }`}
                        title="Écouter la fiche"
                      >
                        {isSpeakingThis ? (
                          isVoicePaused ? (
                            <Play className="w-3.5 h-3.5" />
                          ) : (
                            <Pause className="w-3.5 h-3.5" />
                          )
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopyDossier(entry)}
                      className={`p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                        copiedId === entry.id
                          ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400'
                          : isLight
                          ? 'bg-slate-100 border-slate-300 text-slate-700 hover:border-cyan-500'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
                      }`}
                      title="Copier les caractéristiques"
                    >
                      {copiedId === entry.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        exportSingleResearchDossierPdf({ entry, isEn });
                        setExportedId(entry.id);
                        setTimeout(() => setExportedId(null), 2200);
                      }}
                      className={`inline-flex items-center gap-1 px-2 py-2 rounded-lg border text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                        exportedId === entry.id
                          ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400'
                          : isLight
                          ? 'bg-slate-100 border-slate-300 text-slate-700 hover:border-cyan-500'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-400'
                      }`}
                      title={isEn ? 'Export dossier as PDF' : 'Exporter ce dossier au format PDF'}
                    >
                      {exportedId === entry.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <FileDown className="w-3.5 h-3.5" />
                      )}
                      <span>PDF</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setSelectedEntry(entry);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-orbitron font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Dossier complet</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Dossier Modal */}
      {selectedEntry && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedEntry(null)}
        >
          <div
            className={`relative w-full max-w-3xl rounded-2xl border p-6 shadow-2xl my-auto ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900'
                : 'bg-[#080d1b] border-slate-700 text-slate-100'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-start justify-between gap-4 pb-4 mb-5 border-b ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}
            >
              <div>
                <div className="text-xs font-mono text-cyan-400 flex items-center gap-2 flex-wrap">
                  <span>{selectedEntry.agency}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{selectedEntry.year}</span>
                  <span aria-hidden="true">·</span>
                  <span className={getStatusTextClass(selectedEntry.status)}>
                    {getStatusGlyph(selectedEntry.status)} {selectedEntry.status}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black font-orbitron mt-1">
                  {selectedEntry.name}
                </h3>
                <div className="text-xs text-slate-400 mt-0.5">
                  {selectedEntry.targetOrOrbit}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isSpeechSupported && isVoicePlaying && voiceId === `research-${selectedEntry.id}` && (
                  <button
                    type="button"
                    onClick={() => stopVoice()}
                    className="p-2 rounded-lg bg-slate-800 text-slate-200 cursor-pointer"
                    title="Arrêter la lecture"
                  >
                    <Square className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedEntry(null)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-red-600 text-white cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-5 max-h-[75vh] overflow-y-auto pr-1">
              <p className={`text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                {selectedEntry.summary}
              </p>

              {/* Telemetry Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {selectedEntry.specs.map((spec, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border ${
                      isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/70 border-slate-800'
                    }`}
                  >
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      {spec.label}
                    </div>
                    <div className="text-base font-mono font-bold tabular-nums mt-1">
                      {spec.value}
                    </div>
                    {spec.unit && (
                      <div className="text-[11px] text-slate-400 font-mono">{spec.unit}</div>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  className={`p-4 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <h4 className="text-xs font-orbitron font-bold uppercase tracking-wider text-cyan-400 mb-2.5">
                    Objectifs Scientifiques
                  </h4>
                  <ul className="space-y-2 text-xs leading-relaxed">
                    {selectedEntry.scientificObjectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono text-cyan-400">0{idx + 1}.</span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`p-4 rounded-xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <h4 className="text-xs font-orbitron font-bold uppercase tracking-wider text-emerald-400 mb-2.5">
                    Découvertes & Avancées Clés
                  </h4>
                  <ul className="space-y-2 text-xs leading-relaxed">
                    {selectedEntry.keyDiscoveries.map((disc, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono text-emerald-400">0{idx + 1}.</span>
                        <span>{disc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyDossier(selectedEntry)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 hover:border-cyan-400 text-xs font-orbitron font-semibold cursor-pointer"
                  >
                    {copiedId === selectedEntry.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copié !</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copier la fiche</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      exportSingleResearchDossierPdf({ entry: selectedEntry, isEn });
                      setExportedId(selectedEntry.id);
                      setTimeout(() => setExportedId(null), 2400);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-orbitron font-bold cursor-pointer"
                  >
                    {exportedId === selectedEntry.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{isEn ? 'PDF Exported' : 'PDF exporté !'}</span>
                      </>
                    ) : (
                      <>
                        <FileDown className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Export PDF' : 'Exporter en PDF'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      toggleResearchBookmark(selectedEntry.id);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-700 hover:border-amber-400 text-xs font-orbitron font-semibold cursor-pointer"
                  >
                    {researchBookmarks.includes(selectedEntry.id) ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" />
                        <span>Sauvegardé</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Sauvegarder</span>
                      </>
                    )}
                  </button>
                </div>

                <a
                  href={selectedEntry.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => soundEngine.playClickSound()}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-orbitron font-bold uppercase tracking-wider"
                >
                  <span>Source Officielle</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
        </>
      )}

      {/* Observatory PDF Research Report Builder Modal */}
      {isPdfReportOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setIsPdfReportOpen(false)}
        >
          <div
            className={`relative w-full max-w-xl rounded-2xl border p-6 shadow-2xl my-auto ${
              isLight
                ? 'bg-white border-slate-200 text-slate-900'
                : 'bg-[#080d1b] border-slate-700 text-slate-100'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs font-mono uppercase tracking-widest text-emerald-400">
                  {isEn ? 'Observatory PDF Studio' : 'Exportateur PDF de l’Observatoire'}
                </div>
                <h3 className="text-lg font-black font-orbitron mt-0.5">
                  {isEn ? 'Generate Space Research Report' : 'Générer un Rapport de Recherche Spatiale'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPdfReportOpen(false)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-red-600 text-white cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-orbitron font-semibold mb-1.5">
                  {isEn ? 'Report Title' : 'Titre du rapport'}
                </label>
                <input
                  type="text"
                  value={pdfReportTitle}
                  onChange={(e) => setPdfReportTitle(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-cyan-500'
                      : 'bg-slate-950 border-slate-700 text-white focus:border-cyan-400'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-orbitron font-semibold mb-1.5">
                  {isEn ? 'Dossiers Scope' : 'Périmètre des dossiers inclus'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    {
                      id: 'filtered' as const,
                      label: isEn ? `Filtered (${filteredEntries.length})` : `Affichés (${filteredEntries.length})`,
                    },
                    {
                      id: 'saved' as const,
                      label: isEn
                        ? `Bookmarked (${researchBookmarks.length})`
                        : `Favoris (${researchBookmarks.length})`,
                    },
                    {
                      id: 'all' as const,
                      label: isEn
                        ? `Full Catalog (${SPACE_RESEARCH_DATA.length})`
                        : `Tous (${SPACE_RESEARCH_DATA.length})`,
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        setPdfReportScope(opt.id);
                      }}
                      className={`px-3 py-2 rounded-xl border text-xs font-orbitron font-semibold cursor-pointer transition-colors ${
                        pdfReportScope === opt.id
                          ? 'bg-cyan-600 border-cyan-400 text-white'
                          : isLight
                          ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-cyan-400'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-500'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-orbitron font-semibold mb-1.5">
                    {isEn ? 'Observer / Author (optional)' : 'Observateur / Auteur (optionnel)'}
                  </label>
                  <input
                    type="text"
                    value={pdfObserverName}
                    onChange={(e) => setPdfObserverName(e.target.value)}
                    placeholder={user?.name || (isEn ? 'Dr. / Astronaut...' : 'Nom de l’observateur...')}
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-900'
                        : 'bg-slate-950 border-slate-700 text-white'
                    }`}
                  />
                </div>

                <label
                  className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-xs cursor-pointer self-end ${
                    isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-700'
                      : 'bg-slate-900/70 border-slate-800 text-slate-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={pdfIncludeExoplanets}
                    onChange={(e) => setPdfIncludeExoplanets(e.target.checked)}
                    className="accent-emerald-500 cursor-pointer"
                  />
                  <span>
                    {isEn ? 'Include Exoplanet Catalog' : 'Inclure annexe Exoplanètes'}
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-orbitron font-semibold mb-1.5">
                  {isEn ? 'Observatory Synthesis Notes (optional)' : 'Notes de synthèse (optionnel)'}
                </label>
                <textarea
                  rows={2}
                  value={pdfReportNotes}
                  onChange={(e) => setPdfReportNotes(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Add observation context or research conclusions...'
                      : 'Ajouter un commentaire d’observation ou une conclusion scientifique...'
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none resize-none ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900'
                      : 'bg-slate-950 border-slate-700 text-white'
                  }`}
                />
              </div>

              {pdfReportSuccess && (
                <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 text-xs font-mono flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span className="truncate">{pdfReportSuccess}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsPdfReportOpen(false)}
                  className={`px-4 py-2 rounded-xl border text-xs font-orbitron font-semibold cursor-pointer ${
                    isLight
                      ? 'border-slate-300 text-slate-700 hover:bg-slate-100'
                      : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {isEn ? 'Cancel' : 'Annuler'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    const chosenEntries =
                      pdfReportScope === 'all'
                        ? SPACE_RESEARCH_DATA
                        : pdfReportScope === 'saved'
                        ? SPACE_RESEARCH_DATA.filter((e) => researchBookmarks.includes(e.id))
                        : filteredEntries;

                    const finalEntries =
                      chosenEntries.length > 0 ? chosenEntries : SPACE_RESEARCH_DATA;
                    const scopeLabel =
                      pdfReportScope === 'all'
                        ? isEn
                          ? `Complete Observatory Catalog (${finalEntries.length} dossiers)`
                          : `Catalogue complet de l'Observatoire (${finalEntries.length} dossiers)`
                        : pdfReportScope === 'saved'
                        ? isEn
                          ? `Saved Bookmarks (${finalEntries.length} dossiers)`
                          : `Dossiers favoris sélectionnés (${finalEntries.length} dossiers)`
                        : isEn
                        ? `Active Filtered View (${finalEntries.length} dossiers)`
                        : `Sélection filtrée de l'Observatoire (${finalEntries.length} dossiers)`;

                    const fname = exportObservatoryResearchReportPdf({
                      entries: finalEntries,
                      reportTitle:
                        pdfReportTitle.trim() ||
                        (isEn
                          ? 'Astro-Ma Observatory Research Report'
                          : 'Rapport de Recherche — Observatoire Astro-Ma'),
                      scopeLabel,
                      observerName: pdfObserverName,
                      notes: pdfReportNotes,
                      includeExoplanets: pdfIncludeExoplanets,
                      isEn,
                    });
                    setPdfReportSuccess(
                      isEn ? `PDF generated: ${fname}` : `PDF généré : ${fname}`
                    );
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-orbitron font-bold cursor-pointer shadow-md"
                >
                  <FileDown className="w-4 h-4" />
                  <span>{isEn ? 'Download PDF Report' : 'Télécharger le Rapport PDF'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
