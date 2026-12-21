import React from 'react';
import { 
  Orbit, 
  Info, 
  Compass, 
  UserCheck, 
  Bot, 
  Sparkles, 
  HelpCircle, 
  ShieldCheck, 
  ChevronRight,
  Radio,
  Layers,
  BookOpen,
  Satellite,
  BookMarked,
  History,
  CalendarClock,
  Rocket,
  Camera,
  Scale,
  ScrollText,
  FileDown,
  Check,
  Loader2,
  Edit3,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import {
  exportCompleteEncyclopediaPdf,
  CompletePdfProgress,
} from '../utils/exportCompleteBookPdf';
import { useSettings } from '../context/SettingsContext';
import { AstronomyStatsWidgets } from './AstronomyStatsWidgets';
import { AstronomicalAlertsBanner } from './AstronomicalAlertsBanner';
import { SolarFlareAlertWidget } from './SolarFlareAlertWidget';
import { MenuApodWidget } from './MenuApodWidget';
import { HomeMissionsSection } from './HomeMissionsSection';
import { MissionBriefing } from './MissionBriefing';

export type ActiveView = 
  | 'menu' 
  | 'simulation' 
  | 'information' 
  | 'exploration' 
  | 'astronaut' 
  | 'solarx-ai'
  | 'structure'
  | 'quiz'
  | 'privacy'
  | 'sky-guide'
  | 'logbook'
  | 'research'
  | 'glossary'
  | 'archives'
  | 'time-traveler'
  | 'rocket-tour'
  | 'satellites'
  | 'ar-constellations'
  | 'comparison'
  | 'nasa-news'
  | 'mythology'
  | 'pdf-studio';

interface MainMenuProps {
  onNavigate: (view: ActiveView) => void;
  onOpenPrivacy: () => void;
  onOpenQuiz: () => void;
  onExplorePlanet?: (planetId: string) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onNavigate,
  onOpenPrivacy,
  onOpenQuiz,
  onExplorePlanet
}) => {
  const { effectiveTheme, language, t } = useSettings();
  const isLight = effectiveTheme === 'light';

  const [pdfAllBusy, setPdfAllBusy] = React.useState(false);
  const [pdfAllProgress, setPdfAllProgress] = React.useState<CompletePdfProgress | null>(null);
  const [pdfAllDone, setPdfAllDone] = React.useState(false);
  const [pdfAllError, setPdfAllError] = React.useState<string | null>(null);

  const handleExportCompletePdf = async () => {
    if (pdfAllBusy) return;
    soundEngine.playClickSound();
    setPdfAllBusy(true);
    setPdfAllError(null);
    setPdfAllDone(false);
    setPdfAllProgress({
      done: 0,
      total: 1,
      label: language === 'en' ? 'Preparing...' : 'Préparation...',
    });
    try {
      await exportCompleteEncyclopediaPdf({
        isEn: language === 'en',
        onProgress: (progress) => setPdfAllProgress(progress),
      });
      setPdfAllDone(true);
      setTimeout(() => setPdfAllDone(false), 4500);
    } catch (err) {
      console.error('Complete PDF export failed:', err);
      setPdfAllError(
        language === 'en'
          ? 'PDF export failed. Please retry.'
          : 'Échec de l’export PDF. Veuillez réessayer.'
      );
      setTimeout(() => setPdfAllError(null), 4000);
    } finally {
      setPdfAllBusy(false);
      setPdfAllProgress(null);
    }
  };

  const pdfAllPercent =
    pdfAllProgress && pdfAllProgress.total > 0
      ? Math.min(100, Math.round((pdfAllProgress.done / pdfAllProgress.total) * 100))
      : 0;

  return (
    <div className="w-full flex-1 flex flex-col justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20 hide-in-astrophoto">
      
      {/* Intro badge & Single Complete PDF Export button */}
      <div className="flex flex-wrap items-center justify-center gap-3 mb-2">
        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs backdrop-blur-md shadow-lg transition-colors ${
          isLight 
            ? 'bg-white/80 border-slate-300 text-slate-700 font-medium'
            : 'bg-slate-900/70 border-slate-700/60 text-slate-300'
        }`}>
          <Radio className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-medium tracking-wide">{t('menuBadge')}</span>
        </div>

        <button
          type="button"
          disabled={pdfAllBusy}
          onClick={() => void handleExportCompletePdf()}
          className={`relative overflow-hidden inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-orbitron font-bold tracking-wide transition-all cursor-pointer shadow-lg backdrop-blur-md whitespace-nowrap disabled:cursor-wait ${
            pdfAllDone
              ? 'bg-emerald-600 border-emerald-400 text-white shadow-emerald-500/30'
              : pdfAllError
              ? 'bg-rose-600 border-rose-400 text-white'
              : isLight
              ? 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 border-cyan-500 text-white'
              : 'bg-gradient-to-r from-cyan-950/90 to-indigo-950/90 hover:from-cyan-900/90 hover:to-indigo-900/90 border-cyan-400/70 hover:border-cyan-300 text-cyan-100 hover:text-white'
          }`}
          title={
            language === 'en'
              ? 'Download ONE single unabridged PDF document uniting every sheet in Astro-Ma'
              : 'Télécharger UN SEUL document PDF intégral réunissant toutes les fiches sans rien abréger'
          }
        >
          {pdfAllBusy && (
            <span
              className="absolute inset-y-0 left-0 bg-cyan-500/30 transition-all duration-150 pointer-events-none"
              style={{ width: `${pdfAllPercent}%` }}
            />
          )}
          <span className="relative z-10 inline-flex items-center gap-2">
            {pdfAllBusy ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-300" />
                <span>
                  {language === 'en'
                    ? `Building PDF ${pdfAllProgress?.done ?? 0}/${pdfAllProgress?.total ?? 0}`
                    : `Création du PDF ${pdfAllProgress?.done ?? 0}/${pdfAllProgress?.total ?? 0}`}
                </span>
              </>
            ) : pdfAllDone ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>
                  {language === 'en'
                    ? 'Complete PDF Downloaded!'
                    : 'PDF intégral téléchargé !'}
                </span>
              </>
            ) : pdfAllError ? (
              <span>{pdfAllError}</span>
            ) : (
              <>
                <FileDown className="w-3.5 h-3.5 text-cyan-300" />
                <span>
                  {language === 'en'
                    ? 'Download All Sheets (1 Full PDF)'
                    : 'Tout télécharger (1 PDF intégral)'}
                </span>
              </>
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('pdf-studio');
          }}
          className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-orbitron font-bold tracking-wide transition-all cursor-pointer shadow-lg backdrop-blur-md whitespace-nowrap ${
            isLight
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 border-amber-400 text-white'
              : 'bg-gradient-to-r from-amber-950/90 to-orange-950/90 hover:from-amber-900/90 hover:to-orange-900/90 border-amber-400/70 hover:border-amber-300 text-amber-100 hover:text-white'
          }`}
          title={
            language === 'en'
              ? 'Open the Complete PDF Studio to read, edit, preview, and download'
              : 'Ouvrir l’Atelier PDF Intégral pour lire, modifier, prévisualiser et télécharger'
          }
        >
          <Edit3 className="w-3.5 h-3.5 text-amber-300" />
          <span>
            {language === 'en' ? 'View & Edit PDF' : 'Voir & Modifier le PDF'}
          </span>
        </button>
      </div>

      {/* Real-time Solar Flare & Telecom Impact Notification (NASA DONKI / NOAA) */}
      <SolarFlareAlertWidget />

      {/* Real-time Astronomical Events & Ephemeris Alerts Banner */}
      <AstronomicalAlertsBanner onOpenSkyGuide={() => onNavigate('sky-guide')} />

      {/* Dynamic Astronomical Real-time Statistics Widgets */}
      <AstronomyStatsWidgets />

      {/* NASA Astronomy Picture of the Day (Image du Jour) */}
      <MenuApodWidget onOpenResearch={() => onNavigate('nasa-news')} />

      {/* Interactive Daily Mission Briefing (Auto-logs completed tasks to Logbook) */}
      <MissionBriefing
        onOpenLogbook={() => onNavigate('logbook')}
        onExplorePlanet={(planetId) => {
          if (onExplorePlanet) {
            onExplorePlanet(planetId);
          } else {
            onNavigate('exploration');
          }
        }}
      />

      {/* Section Mission: Objectifs Quotidiens & Défis Transférés */}
      <HomeMissionsSection
        onNavigateView={(view) => onNavigate(view)}
        onExplorePlanet={(planetId) => {
          if (onExplorePlanet) {
            onExplorePlanet(planetId);
          } else {
            onNavigate('exploration');
          }
        }}
      />

      {/* Featured Banners Grid: Guide du Ciel Nocturne, Recherches Spatiales, Journal de Bord & Glossaire Spatial */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 my-3">
        
        {/* Banner 1: Guide du Ciel Nocturne en Temps Réel */}
        <div 
          onClick={() => {
            soundEngine.playWarpSound();
            onNavigate('sky-guide');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md flex flex-col justify-between gap-3 group relative overflow-hidden transform hover:-translate-y-1 ${
            isLight
              ? 'bg-gradient-to-r from-cyan-50 via-white to-blue-50 border-cyan-400/80 hover:border-cyan-500 shadow-cyan-100'
              : 'bg-gradient-to-br from-[#061226]/95 via-[#0b1b38]/90 to-[#071329]/95 border-cyan-500/50 hover:border-cyan-400 glow-blue'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-cyan-950/90 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.5)] group-hover:scale-105 transition-transform shrink-0 mt-0.5">
              <Compass className="w-6 h-6 text-cyan-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1 text-[11px] font-orbitron">
                <span className="font-bold tracking-widest text-cyan-400 uppercase">
                  Observatoire Céleste
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-bold text-emerald-400">Direct</span>
              </div>
              <h3 className={`text-base sm:text-lg font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Guide du Ciel Nocturne & Planisphère
              </h3>
              <p className={`text-xs mt-1 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                Constellations visibles au-dessus de votre horizon, phase lunaire en direct et étoiles filantes.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-cyan-900/30">
            <span className="text-[11px] font-mono text-cyan-400">Éphémérides & Azimut</span>
            <div className="flex items-center gap-1 text-xs font-orbitron font-bold text-cyan-400 group-hover:text-cyan-300">
              <span>Observer</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Banner 2: Recherches Spatiales (Satellites, Rovers, Fusées & Planètes) */}
        <div 
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('research');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md flex flex-col justify-between gap-3 group relative overflow-hidden transform hover:-translate-y-1 ${
            isLight
              ? 'bg-gradient-to-r from-indigo-50 via-white to-purple-50 border-indigo-400/80 hover:border-indigo-500 shadow-indigo-100'
              : 'bg-gradient-to-br from-[#120b29]/95 via-[#1a103b]/90 to-[#0c081f]/95 border-purple-500/50 hover:border-purple-400 glow-purple'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-purple-950/90 border-2 border-purple-400 flex items-center justify-center text-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.45)] group-hover:scale-105 transition-transform shrink-0 mt-0.5">
              <Satellite className="w-6 h-6 text-purple-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1 text-[11px] font-orbitron">
                <span className="font-bold tracking-widest text-purple-400 uppercase">
                  Pôle Recherche
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-semibold text-cyan-400">20 Dossiers</span>
              </div>
              <h3 className={`text-base sm:text-lg font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Satellites, Rovers, Fusées & Planètes
              </h3>
              <p className={`text-xs mt-1 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                Fiches techniques scientifiques, objectifs et découvertes de JWST, Perseverance, Ariane 6 et Mars.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-purple-900/30">
            <span className="text-[11px] font-mono text-purple-400">Télémétrie & Favoris</span>
            <div className="flex items-center gap-1 text-xs font-orbitron font-bold text-purple-400 group-hover:text-purple-300">
              <span>Explorer</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Banner 3: Journal de Bord de l'Astronaute */}
        <div 
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('logbook');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md flex flex-col justify-between gap-3 group relative overflow-hidden transform hover:-translate-y-1 ${
            isLight
              ? 'bg-gradient-to-r from-amber-50 via-white to-yellow-50 border-amber-400/80 hover:border-amber-500 shadow-amber-100'
              : 'bg-gradient-to-br from-[#1c1404]/95 via-[#291e07]/90 to-[#120d03]/95 border-amber-500/50 hover:border-amber-400 glow-yellow'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-950/90 border-2 border-amber-400 flex items-center justify-center text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.5)] group-hover:scale-105 transition-transform shrink-0 mt-0.5">
              <BookOpen className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1 text-[11px] font-orbitron">
                <span className="font-bold tracking-widest text-amber-400 uppercase">
                  Chronique de Mission
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-semibold text-emerald-400">Sauvegarde Locale & Compte</span>
              </div>
              <h3 className={`text-base sm:text-lg font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Journal de Bord de l'Astronaute
              </h3>
              <p className={`text-xs mt-1 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                Consignez et sauvegardez vos notes d'observations célestes, mesures et sensations de vol spatial.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-amber-900/30">
            <span className="text-[11px] font-mono text-amber-400">Export JSON & Modèles inclus</span>
            <div className="flex items-center gap-1 text-xs font-orbitron font-bold text-amber-400 group-hover:text-amber-300">
              <span>Ouvrir mon Journal</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Banner 4: Glossaire Spatial (Base de données locale pour novices) */}
        <div 
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('glossary');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md flex flex-col justify-between gap-3 group relative overflow-hidden transform hover:-translate-y-1 ${
            isLight
              ? 'bg-gradient-to-r from-emerald-50 via-white to-teal-50 border-emerald-400/80 hover:border-emerald-500 shadow-emerald-100'
              : 'bg-gradient-to-br from-[#06201a]/95 via-[#0b2b23]/90 to-[#041411]/95 border-emerald-500/50 hover:border-emerald-400 glow-green'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950/90 border-2 border-emerald-400 flex items-center justify-center text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.45)] group-hover:scale-105 transition-transform shrink-0 mt-0.5">
              <BookMarked className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1 text-[11px] font-orbitron">
                <span className="font-bold tracking-widest text-emerald-400 uppercase">
                  Pédagogie
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-semibold text-cyan-400">Base Locale</span>
              </div>
              <h3 className={`text-base sm:text-lg font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Glossaire Spatial
              </h3>
              <p className={`text-xs mt-1 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                Termes techniques expliqués sans jargon avec analogies, lecture vocale et révision éclair.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-emerald-900/30">
            <span className="text-[11px] font-mono text-emerald-400">36 Termes · Hors-ligne</span>
            <div className="flex items-center gap-1 text-xs font-orbitron font-bold text-emerald-400 group-hover:text-emerald-300">
              <span>Consulter</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

      </div>

      {/* Featured Observatory, Time-Travel, Archives & Comparison Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 mb-4">
        {/* Réalité Augmentée Constellations (Caméra + Géolocalisation + Éphémérides) */}
        <div
          onClick={() => {
            soundEngine.playWarpSound();
            onNavigate('ar-constellations');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md flex flex-col justify-between gap-3 group transform hover:-translate-y-1 ${
            isLight
              ? 'bg-gradient-to-r from-sky-50 via-white to-cyan-50 border-sky-400/80 hover:border-sky-500'
              : 'bg-gradient-to-r from-[#07182b]/95 via-[#0c233c]/90 to-[#061322]/95 border-cyan-500/50 hover:border-cyan-400 glow-cyan'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-cyan-950/90 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.45)] group-hover:scale-105 transition-transform shrink-0 mt-0.5">
              <Camera className="w-6 h-6 text-cyan-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-orbitron">
                <span className="font-bold tracking-widest text-cyan-400 uppercase">
                  Caméra &amp; GPS
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono font-semibold text-emerald-400">Superposition Live</span>
              </div>
              <h3 className={`text-base sm:text-lg font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Réalité Augmentée Constellations
              </h3>
              <p className={`text-xs mt-0.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                Pointez votre caméra vers le ciel pour identifier constellations et planètes calculées selon votre position GPS.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-cyan-900/30">
            <span className="text-[11px] font-mono text-cyan-400">Calcul Alt/Az Temps Réel</span>
            <div className="flex items-center gap-1.5 text-xs font-orbitron font-bold text-cyan-400 group-hover:text-cyan-300 whitespace-nowrap">
              <span>Lancer Mode AR</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Voyageur Temporel (Éphémérides Képlériennes J2000 3D) */}
        <div
          onClick={() => {
            soundEngine.playWarpSound();
            onNavigate('time-traveler');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md flex flex-col justify-between gap-3 group transform hover:-translate-y-1 ${
            isLight
              ? 'bg-gradient-to-r from-violet-50 via-white to-indigo-50 border-violet-400/80 hover:border-violet-500'
              : 'bg-gradient-to-r from-[#130b29]/95 via-[#1a1038]/90 to-[#0b071c]/95 border-violet-500/50 hover:border-violet-400'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-violet-950/90 border-2 border-violet-400 flex items-center justify-center text-violet-300 shadow-[0_0_20px_rgba(139,92,246,0.45)] group-hover:scale-105 transition-transform shrink-0 mt-0.5">
              <CalendarClock className="w-6 h-6 text-violet-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-orbitron">
                <span className="font-bold tracking-widest text-violet-400 uppercase">
                  Éphémérides J2000 3D
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono font-semibold text-cyan-400">1900 – 2060</span>
              </div>
              <h3 className={`text-base sm:text-lg font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Voyageur Temporel
              </h3>
              <p className={`text-xs mt-0.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                Explorez les grands alignements planétaires (1982, 2000, 2020) et éclipses historiques (1919, 1999, 2024) en 3D.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-violet-900/30">
            <span className="text-[11px] font-mono text-violet-400">Alignements & Éclipses</span>
            <div className="flex items-center gap-1.5 text-xs font-orbitron font-bold text-violet-400 group-hover:text-violet-300 whitespace-nowrap">
              <span>Voyager dans le Temps</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Archives des Missions (Frise Chronologique 1957–2026) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('archives');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md flex flex-col justify-between gap-3 group transform hover:-translate-y-1 ${
            isLight
              ? 'bg-gradient-to-r from-amber-50 via-white to-orange-50 border-amber-400/80 hover:border-amber-500'
              : 'bg-gradient-to-r from-[#1a1204]/95 via-[#211706]/90 to-[#110c03]/95 border-amber-500/45 hover:border-amber-400'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-950/90 border-2 border-amber-400 flex items-center justify-center text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.35)] group-hover:scale-105 transition-transform shrink-0 mt-0.5">
              <History className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-orbitron">
                <span className="font-bold tracking-widest text-amber-400 uppercase">
                  Frise Chronologique Interactive
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono font-semibold text-cyan-400">1957 – 2026</span>
              </div>
              <h3 className={`text-base sm:text-lg font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Archives des Missions Historiques
              </h3>
              <p className={`text-xs mt-0.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                Spoutnik, Vostok 1, Apollo 11, Voyager, Hubble, Cassini, Rosetta, James Webb et Artemis avec fiches techniques.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-amber-900/30">
            <span className="text-[11px] font-mono text-amber-400">1957 → 1969 → 1977 → 2026</span>
            <div className="flex items-center gap-1.5 text-xs font-orbitron font-bold text-amber-400 group-hover:text-amber-300 whitespace-nowrap">
              <span>Ouvrir la Frise</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Comparaison Planétaire & Attraction Gravitationnelle (D3.js) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('comparison');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md flex flex-col justify-between gap-3 group transform hover:-translate-y-1 ${
            isLight
              ? 'bg-gradient-to-r from-sky-50 via-white to-orange-50 border-sky-400/80 hover:border-sky-500'
              : 'bg-gradient-to-r from-[#071929]/95 via-[#0f172a]/90 to-[#231208]/95 border-sky-500/50 hover:border-sky-400'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-sky-950/90 border-2 border-sky-400 flex items-center justify-center text-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.4)] group-hover:scale-105 transition-transform shrink-0 mt-0.5">
              <Scale className="w-6 h-6 text-sky-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-orbitron">
                <span className="font-bold tracking-widest text-sky-400 uppercase">
                  Laboratoire D3.js
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono font-semibold text-orange-400">2 Planètes</span>
              </div>
              <h3 className={`text-base sm:text-lg font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {language === 'en' ? 'Planetary Comparison' : 'Comparaison Planétaire'}
              </h3>
              <p className={`text-xs mt-0.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                {language === 'en'
                  ? 'Compare two planets side by side (size, mass, Sun distance) and simulate object weight via D3 gravity charts.'
                  : 'Comparez deux planètes côte à côte (taille, masse, distance) et simulez le poids d’un objet selon la gravité (D3.js).'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-sky-900/30">
            <span className="text-[11px] font-mono text-sky-400">Gravité · Poids · Échelles</span>
            <div className="flex items-center gap-1.5 text-xs font-orbitron font-bold text-sky-400 group-hover:text-sky-300 whitespace-nowrap">
              <span>{language === 'en' ? 'Compare' : 'Comparer'}</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated Sections Row: Actualités & APOD NASA + L'astronomie liée à la mythologie grecque */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 mb-4">
        {/* Actualités & APOD NASA */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('nasa-news');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md flex flex-col justify-between gap-3 group transform hover:-translate-y-1 ${
            isLight
              ? 'bg-gradient-to-r from-indigo-50 via-white to-sky-50 border-indigo-400/80 hover:border-indigo-500'
              : 'bg-gradient-to-r from-[#0b1029]/95 via-[#10183c]/90 to-[#071127]/95 border-indigo-500/55 hover:border-indigo-400'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-950/90 border-2 border-indigo-400 flex items-center justify-center text-indigo-300 shadow-[0_0_20px_rgba(99,102,241,0.45)] group-hover:scale-105 transition-transform shrink-0 mt-0.5">
              <Radio className="w-6 h-6 text-indigo-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-orbitron">
                <span className="font-bold tracking-widest text-indigo-400 uppercase">
                  {language === 'en' ? 'Dedicated Feed' : 'Section Dédiée'}
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono font-semibold text-emerald-400">
                  {language === 'en' ? 'NASA Live' : 'Direct NASA'}
                </span>
              </div>
              <h3 className={`text-base sm:text-lg font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {language === 'en' ? 'NASA News & APOD' : 'Actualités & APOD NASA'}
              </h3>
              <p className={`text-xs mt-0.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                {language === 'en'
                  ? 'Daily Astronomy Picture of the Day, live James Webb / Mars / Artemis news, and official NASA media library.'
                  : 'Image astronomique du jour (APOD), dépêches James Webb, Mars et Artemis et médiathèque officielle de la NASA.'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-indigo-900/30">
            <span className="text-[11px] font-mono text-indigo-400">APOD · News · Médiathèque</span>
            <div className="flex items-center gap-1.5 text-xs font-orbitron font-bold text-indigo-400 group-hover:text-indigo-300 whitespace-nowrap">
              <span>{language === 'en' ? 'Open NASA Feed' : 'Ouvrir les actualités'}</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* L'astronomie liée à la mythologie grecque */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('mythology');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md flex flex-col justify-between gap-3 group transform hover:-translate-y-1 ${
            isLight
              ? 'bg-gradient-to-r from-amber-50 via-white to-orange-50 border-amber-400/80 hover:border-amber-500'
              : 'bg-gradient-to-r from-[#211505]/95 via-[#2b1a07]/90 to-[#140d05]/95 border-amber-500/55 hover:border-amber-400'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-950/90 border-2 border-amber-400 flex items-center justify-center text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.45)] group-hover:scale-105 transition-transform shrink-0 mt-0.5">
              <ScrollText className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-orbitron">
                <span className="font-bold tracking-widest text-amber-400 uppercase">
                  {language === 'en' ? 'Ancient Heritage' : 'Histoire & Légendes'}
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono font-semibold text-orange-400">
                  {language === 'en' ? '6 Folders · 56 Sheets' : '6 Dossiers · 56 Fiches'}
                </span>
              </div>
              <h3 className={`text-base sm:text-lg font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {language === 'en'
                  ? 'Astronomy & Greek Mythology'
                  : 'L’astronomie liée à la mythologie grecque'}
              </h3>
              <p className={`text-xs mt-0.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                {language === 'en'
                  ? 'Planets, dwarf planets, major moons, 12 constellations, all 12 Zodiac signs, Pleiades, eclipses & Greek sky words.'
                  : 'Planètes (Hermès, Zeus…), naines & astéroïdes, grandes lunes, constellations, Zodiaque, Pléiades, éclipses et vocabulaire grec.'}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-amber-900/30">
            <span className="text-[11px] font-mono text-amber-400">Planètes · Constellations · Zodiaque · Lunes</span>
            <div className="flex items-center gap-1.5 text-xs font-orbitron font-bold text-amber-400 group-hover:text-amber-300 whitespace-nowrap">
              <span>{language === 'en' ? 'Explore Myths' : 'Explorer les mythes'}</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated Full-Width Banner: Atelier PDF Intégral (Lire, Modifier & Télécharger) */}
      <div
        onClick={() => {
          soundEngine.playClickSound();
          onNavigate('pdf-studio');
        }}
        onMouseEnter={() => soundEngine.playHoverSound()}
        className={`p-4 sm:p-5 rounded-3xl border-2 transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 group transform hover:-translate-y-0.5 mb-4 ${
          isLight
            ? 'bg-gradient-to-r from-cyan-50 via-white to-indigo-50 border-cyan-400/85 hover:border-cyan-500'
            : 'bg-gradient-to-r from-[#07182b]/95 via-[#0f172a]/92 to-[#171238]/95 border-cyan-500/60 hover:border-cyan-400 glow-cyan'
        }`}
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-cyan-950/90 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.45)] group-hover:scale-105 transition-transform shrink-0">
            <Edit3 className="w-6 h-6 text-cyan-300" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-orbitron">
              <span className="font-bold tracking-widest text-cyan-400 uppercase">
                {language === 'en' ? 'Dedicated Studio' : 'Section Dédiée'}
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span className="font-mono font-semibold text-emerald-400">
                {language === 'en' ? 'Read · Edit · Download' : 'Lire · Modifier · Télécharger'}
              </span>
            </div>
            <h3 className={`text-base sm:text-lg font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {language === 'en'
                ? 'Complete PDF Studio (Unabridged Encyclopedia)'
                : 'Atelier PDF Intégral (Lire, Modifier & Télécharger)'}
            </h3>
            <p className={`text-xs mt-0.5 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              {language === 'en'
                ? 'Browse every sheet in A4 format, edit titles, text, tables, notes or custom pages, inspect the live compiled PDF, and download your version.'
                : 'Consultez l’ensemble du document en format A4, modifiez les titres, textes, tableaux, notes et fiches personnalisées, prévisualisez le PDF réel et téléchargez votre édition.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-orbitron font-bold text-cyan-400 group-hover:text-cyan-300 whitespace-nowrap self-end sm:self-center">
          <span>{language === 'en' ? 'Open PDF Studio' : 'Ouvrir l’Atelier PDF'}</span>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>

      {/* Main Grid: Cards 01–06 in balanced 3x2 grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 xl:gap-5 my-auto">
        
        {/* CARD 1: SCHÉMA DU SYSTÈME SOLAIRE (Cyan) */}
        <div
          onClick={() => {
            soundEngine.playWarpSound();
            onNavigate('simulation');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-cyan glow-cyan-hover transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-cyan-50/90 border-cyan-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#0a1829]/90 to-[#040914]/95 border-cyan-400/60 hover:border-cyan-300'
          }`}
        >
          {/* Neon corner accent */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-bl-full pointer-events-none" />
          
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-cyan-800 bg-cyan-100 border-cyan-300'
                  : 'text-cyan-400 bg-cyan-950/70 border-cyan-500/30'
              }`}>
                01 / 3D SIM
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-cyan-100 border-cyan-300 text-cyan-700 shadow-sm'
                  : 'bg-cyan-950/80 border-cyan-400/40 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
              }`}>
                <Orbit className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-cyan-700'
                : 'text-white group-hover:text-cyan-200'
            }`}>
              {t('card1Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed font-['Inter',sans-serif] ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card1Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-cyan-200 text-cyan-700'
              : 'border-cyan-900/60 text-cyan-400'
          }`}>
            <span>{t('card1Btn')}</span>
            <div className="w-7 h-7 rounded-full bg-cyan-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 2: INFORMATION (Rouge) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('information');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-red glow-red-hover transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-rose-50/90 border-red-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#220d11]/90 to-[#0b0305]/95 border-red-500/60 hover:border-red-400'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-bl-full pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-red-800 bg-red-100 border-red-300'
                  : 'text-red-400 bg-red-950/70 border-red-500/30'
              }`}>
                02 / FICHES
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-red-100 border-red-300 text-red-700 shadow-sm'
                  : 'bg-red-950/80 border-red-400/40 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.4)]'
              }`}>
                <Info className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-red-700'
                : 'text-white group-hover:text-red-200'
            }`}>
              {t('card2Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card2Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-red-200 text-red-700'
              : 'border-red-900/60 text-red-400'
          }`}>
            <span>{t('card2Btn')}</span>
            <div className="w-7 h-7 rounded-full bg-red-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 3: EXPLORATION (Bleu) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('exploration');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-blue glow-blue-hover transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-blue-50/90 border-blue-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#0b1736]/90 to-[#040714]/95 border-blue-500/60 hover:border-blue-400'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-bl-full pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-blue-800 bg-blue-100 border-blue-300'
                  : 'text-blue-400 bg-blue-950/70 border-blue-500/30'
              }`}>
                03 / 360° VR
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-blue-100 border-blue-300 text-blue-700 shadow-sm'
                  : 'bg-blue-950/80 border-blue-400/40 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.4)]'
              }`}>
                <Compass className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-blue-700'
                : 'text-white group-hover:text-blue-200'
            }`}>
              {t('card3Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card3Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-blue-200 text-blue-700'
              : 'border-blue-900/60 text-blue-400'
          }`}>
            <span>{t('card3Btn')}</span>
            <div className="w-7 h-7 rounded-full bg-blue-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 4: LE MÉTIER D'ASTRONAUTE (Jaune/Or) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('astronaut');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-yellow glow-yellow-hover transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-amber-50/90 border-amber-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#241c09]/90 to-[#0c0903]/95 border-yellow-400/60 hover:border-yellow-300'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/10 rounded-bl-full pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-amber-800 bg-amber-100 border-amber-300'
                  : 'text-yellow-400 bg-yellow-950/70 border-yellow-500/30'
              }`}>
                04 / GUIDE
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-amber-100 border-amber-300 text-amber-700 shadow-sm'
                  : 'bg-yellow-950/80 border-yellow-400/40 text-yellow-300 shadow-[0_0_15px_rgba(234,179,8,0.4)]'
              }`}>
                <UserCheck className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-amber-700'
                : 'text-white group-hover:text-yellow-200'
            }`}>
              {t('card4Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card4Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-amber-200 text-amber-700'
              : 'border-yellow-900/60 text-yellow-400'
          }`}>
            <span>{t('card4Btn')}</span>
            <div className="w-7 h-7 rounded-full bg-yellow-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 5: SOLARX AI (Vert) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('solarx-ai');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-green glow-green-hover transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-emerald-50/90 border-emerald-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#092215]/90 to-[#030d07]/95 border-emerald-400/60 hover:border-emerald-300'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-bl-full pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-emerald-800 bg-emerald-100 border-emerald-300'
                  : 'text-emerald-400 bg-emerald-950/70 border-emerald-500/30'
              }`}>
                05 / IA
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-700 shadow-sm'
                  : 'bg-emerald-950/80 border-emerald-400/40 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
              }`}>
                <Bot className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-emerald-700'
                : 'text-white group-hover:text-emerald-200'
            }`}>
              {t('card5Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card5Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-emerald-200 text-emerald-700'
              : 'border-emerald-900/60 text-emerald-400'
          }`}>
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" /> {t('card5Btn')}
            </span>
            <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* CARD 6: STRUCTURE (Violet/Pourpre) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('structure');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col justify-between h-[380px] sm:h-[410px] p-6 rounded-2xl border-2 glow-purple transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-b from-white/95 to-purple-50/90 border-purple-400/80 shadow-lg'
              : 'bg-gradient-to-b from-[#210c2c]/90 to-[#0c0412]/95 border-purple-500/60 hover:border-purple-400'
          }`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-bl-full pointer-events-none" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                isLight
                  ? 'text-purple-800 bg-purple-100 border-purple-300'
                  : 'text-purple-400 bg-purple-950/70 border-purple-500/30'
              }`}>
                06 / STRUCTURE
              </span>
              <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform ${
                isLight
                  ? 'bg-purple-100 border-purple-300 text-purple-700 shadow-sm'
                  : 'bg-purple-950/80 border-purple-400/40 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.4)]'
              }`}>
                <Layers className="w-6 h-6" />
              </div>
            </div>

            <h3 className={`text-xl font-bold font-orbitron leading-snug transition-colors ${
              isLight
                ? 'text-slate-900 group-hover:text-purple-700'
                : 'text-white group-hover:text-purple-200'
            }`}>
              {t('card6Title')}
            </h3>

            <p className={`text-xs mt-3 leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}>
              {t('card6Desc')}
            </p>
          </div>

          <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
            isLight
              ? 'border-purple-200 text-purple-700'
              : 'border-purple-900/60 text-purple-400'
          }`}>
            <span>{t('card6Btn')}</span>
            <div className="w-7 h-7 rounded-full bg-purple-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

      </div>

      {/* Flagship Row: Section 07 (Rocket Space Tour) & Section 08 (Satellites Observatory) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 xl:gap-5 mt-4 xl:mt-5">
        {/* CARD 7: VISITE DE L'ESPACE EN FUSÉE (Flagship Launch-to-Neptune Card) */}
        <div
          onClick={() => {
            soundEngine.playWarpSound();
            onNavigate('rocket-tour');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col md:flex-row justify-between gap-5 h-auto md:h-[400px] p-6 rounded-2xl border-2 transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-br from-white/95 via-orange-50/90 to-amber-50/90 border-orange-400/80 hover:border-orange-500 shadow-lg'
              : 'bg-gradient-to-br from-[#231007]/95 via-[#160a05]/95 to-[#090402]/95 border-orange-500/65 hover:border-orange-400 shadow-[0_0_28px_rgba(249,115,22,0.22)]'
          }`}
        >
          {/* Left Narrative & Telemetry Info */}
          <div className="flex flex-col justify-between flex-1 z-10 min-w-0">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                  isLight
                    ? 'text-orange-800 bg-orange-100 border-orange-300'
                    : 'text-orange-300 bg-orange-950/75 border-orange-500/35'
                }`}>
                  {language === 'en' ? '07 · Space Tour' : '07 · Visite Spatiale'}
                </span>
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform md:hidden ${
                  isLight
                    ? 'bg-orange-100 border-orange-300 text-orange-700 shadow-sm'
                    : 'bg-orange-950/80 border-orange-400/40 text-orange-300'
                }`}>
                  <Rocket className="w-6 h-6" />
                </div>
              </div>

              <h3 className={`text-xl sm:text-2xl font-bold font-orbitron leading-snug transition-colors ${
                isLight
                  ? 'text-slate-900 group-hover:text-orange-700'
                  : 'text-white group-hover:text-orange-200'
              }`}>
                {language === 'en' ? 'Rocket Space Tour 3D' : "Visite de l'Espace en Fusée"}
              </h3>

              <p className={`text-xs sm:text-sm mt-3 leading-relaxed max-w-md ${
                isLight ? 'text-slate-600' : 'text-slate-300'
              }`}>
                {language === 'en'
                  ? 'Ignite from the Earth launchpad, deploy orbital solar wings, and steer or autopilot across 8 cosmic waypoints from the Moon and Asteroid Belt out to Saturn’s rings and Neptune.'
                  : 'Allumez les moteurs depuis le pas de tir terrestre, déployez vos panneaux solaires en orbite et pilotez jusqu’à Neptune : Lune, Mars, Cérès, Jupiter, anneaux de Saturne et Uranus.'}
              </p>

              <div className="grid grid-cols-3 gap-2 mt-4 max-w-md font-mono tabular-nums">
                <div className={`px-2.5 py-2 rounded-lg border ${
                  isLight ? 'bg-white/90 border-orange-200' : 'bg-slate-950/80 border-orange-500/25'
                }`}>
                  <div className="text-[10px] uppercase text-slate-400">
                    {language === 'en' ? 'Stages' : 'Étapes'}
                  </div>
                  <div className={`text-xs font-bold mt-0.5 ${isLight ? 'text-slate-900' : 'text-orange-300'}`}>
                    {language === 'en' ? 'Pad + 8 Stops' : 'Tir + 8 Mondes'}
                  </div>
                </div>
                <div className={`px-2.5 py-2 rounded-lg border ${
                  isLight ? 'bg-white/90 border-orange-200' : 'bg-slate-950/80 border-orange-500/25'
                }`}>
                  <div className="text-[10px] uppercase text-slate-400">
                    {language === 'en' ? 'Cameras' : 'Vues'}
                  </div>
                  <div className={`text-xs font-bold mt-0.5 ${isLight ? 'text-slate-900' : 'text-cyan-300'}`}>
                    {language === 'en' ? '4 Angles' : '4 Caméras'}
                  </div>
                </div>
                <div className={`px-2.5 py-2 rounded-lg border ${
                  isLight ? 'bg-white/90 border-orange-200' : 'bg-slate-950/80 border-orange-500/25'
                }`}>
                  <div className="text-[10px] uppercase text-slate-400">
                    {language === 'en' ? 'Range' : 'Portée'}
                  </div>
                  <div className={`text-xs font-bold mt-0.5 ${isLight ? 'text-slate-900' : 'text-emerald-300'}`}>
                    30.1 UA
                  </div>
                </div>
              </div>
            </div>

            <div className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
              isLight
                ? 'border-orange-200 text-orange-700'
                : 'border-orange-900/60 text-orange-400'
            }`}>
              <span>{language === 'en' ? 'Start Launch Countdown' : 'Accéder au Pas de Tir'}</span>
              <div className="w-7 h-7 rounded-full bg-orange-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Right Vector Flight Trajectory Schematic */}
          <div className={`hidden md:flex flex-col justify-between w-[270px] shrink-0 rounded-xl border p-4 relative overflow-hidden ${
            isLight
              ? 'bg-slate-900 border-orange-300 text-white'
              : 'bg-[#070b14] border-orange-500/30 text-slate-200'
          }`}>
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-orange-300">
              <span>{language === 'en' ? 'Flight Profile' : 'Plan de Vol'}</span>
              <span className="tabular-nums text-cyan-300">Δv 11.2 km/s</span>
            </div>

            <svg
              viewBox="0 0 240 210"
              className="w-full h-44 my-1"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="rocketTrailGrad" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.95" />
                  <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.35" />
                </linearGradient>
              </defs>

              {/* Coordinate Reference Arcs */}
              <circle cx="32" cy="176" r="56" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 4" />
              <circle cx="32" cy="176" r="115" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 4" />
              <circle cx="32" cy="176" r="175" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 4" />

              {/* Hohmann Transfer Trajectory */}
              <path
                d="M 32 172 Q 72 95 130 84 T 212 28"
                fill="none"
                stroke="url(#rocketTrailGrad)"
                strokeWidth="2.5"
                strokeDasharray="5 4"
              />

              {/* Celestial Stops */}
              <circle cx="32" cy="174" r="14" fill="#0ea5e9" opacity="0.22" />
              <circle cx="32" cy="174" r="9.5" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.2" />
              <text x="32" y="198" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">TERRE</text>

              <circle cx="62" cy="128" r="4" fill="#f97316" />
              <circle cx="112" cy="88" r="7.5" fill="#d97706" stroke="#fde68a" strokeWidth="0.8" />
              <ellipse cx="164" cy="58" rx="14" ry="4.5" fill="none" stroke="#fde047" strokeWidth="1.4" transform="rotate(-18 164 58)" />
              <circle cx="164" cy="58" r="6.5" fill="#eab308" />

              <circle cx="212" cy="28" r="6" fill="#3b82f6" stroke="#93c5fd" strokeWidth="1" />
              <text x="208" y="45" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">NEPTUNE</text>

              {/* Stylized Heavy Rocket on Ascent Vector */}
              <g transform="translate(84 106) rotate(-42)">
                <path d="M 0 11 L -3.5 22 L 3.5 22 Z" fill="#f97316" opacity="0.85" />
                <rect x="-4" y="-6" width="8" height="17" rx="1.5" fill="#f8fafc" />
                <path d="M -4 -6 L 0 -14 L 4 -6 Z" fill="#f97316" />
                <rect x="-7" y="1" width="3" height="10" rx="1" fill="#94a3b8" />
                <rect x="4" y="1" width="3" height="10" rx="1" fill="#94a3b8" />
                <circle cx="0" cy="-2" r="1.7" fill="#38bdf8" />
              </g>
            </svg>

            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 border-t border-slate-800 pt-2">
              <span>{language === 'en' ? 'LEO → Saturn → 30 AU' : 'Orbite LEO → Saturne → 30 UA'}</span>
              <Rocket className="w-3.5 h-3.5 text-orange-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </div>

        {/* CARD 8: OBSERVATOIRE DES SATELLITES (Actifs, Désactivés, Cycle de Vie & Records) */}
        <div
          onClick={() => {
            soundEngine.playClickSound();
            onNavigate('satellites');
          }}
          onMouseEnter={() => soundEngine.playHoverSound()}
          className={`group relative flex flex-col md:flex-row justify-between gap-5 h-auto md:h-[400px] p-6 rounded-2xl border-2 transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md transform hover:-translate-y-1.5 ${
            isLight
              ? 'bg-gradient-to-br from-white/95 via-sky-50/90 to-cyan-50/90 border-sky-400/80 hover:border-sky-500 shadow-lg'
              : 'bg-gradient-to-br from-[#071629]/95 via-[#07101f]/95 to-[#030712]/95 border-sky-500/65 hover:border-sky-400 shadow-[0_0_28px_rgba(14,165,233,0.22)]'
          }`}
        >
          {/* Left Narrative & Telemetry Info */}
          <div className="flex flex-col justify-between flex-1 z-10 min-w-0">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span
                  className={`text-xs font-bold tracking-widest uppercase font-orbitron px-2.5 py-1 rounded border ${
                    isLight
                      ? 'text-sky-800 bg-sky-100 border-sky-300'
                      : 'text-sky-300 bg-sky-950/75 border-sky-500/35'
                  }`}
                >
                  08 / SATELLITES
                </span>
                <div
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center group-hover:scale-110 transition-transform md:hidden ${
                    isLight
                      ? 'bg-sky-100 border-sky-300 text-sky-700 shadow-sm'
                      : 'bg-sky-950/80 border-sky-400/40 text-sky-300'
                  }`}
                >
                  <Satellite className="w-6 h-6" />
                </div>
              </div>

              <h3
                className={`text-xl sm:text-2xl font-bold font-orbitron leading-snug transition-colors ${
                  isLight
                    ? 'text-slate-900 group-hover:text-sky-700'
                    : 'text-white group-hover:text-sky-200'
                }`}
              >
                Observatoire des Satellites
              </h3>

              <p
                className={`text-xs sm:text-sm mt-3 leading-relaxed max-w-md ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                Explorez tous les satellites envoyés dans l&apos;espace : encore actifs en orbite, désactivés ou désorbités, leur cycle de vie en 6 étapes et leurs records mondiaux.
              </p>

              <div className="grid grid-cols-3 gap-2 mt-4 max-w-md font-mono tabular-nums">
                <div
                  className={`px-2.5 py-2 rounded-lg border ${
                    isLight ? 'bg-white/90 border-sky-200' : 'bg-slate-950/80 border-sky-500/25'
                  }`}
                >
                  <div className="text-[10px] uppercase text-slate-400">Actifs</div>
                  <div className={`text-xs font-bold mt-0.5 ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                    10 542+
                  </div>
                </div>
                <div
                  className={`px-2.5 py-2 rounded-lg border ${
                    isLight ? 'bg-white/90 border-sky-200' : 'bg-slate-950/80 border-sky-500/25'
                  }`}
                >
                  <div className="text-[10px] uppercase text-slate-400">Désactivés</div>
                  <div className={`text-xs font-bold mt-0.5 ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
                    9 138+
                  </div>
                </div>
                <div
                  className={`px-2.5 py-2 rounded-lg border ${
                    isLight ? 'bg-white/90 border-sky-200' : 'bg-slate-950/80 border-sky-500/25'
                  }`}
                >
                  <div className="text-[10px] uppercase text-slate-400">Records</div>
                  <div className={`text-xs font-bold mt-0.5 ${isLight ? 'text-sky-700' : 'text-sky-300'}`}>
                    1957–2026
                  </div>
                </div>
              </div>
            </div>

            <div
              className={`mt-4 pt-4 border-t flex items-center justify-between font-semibold text-xs tracking-wider uppercase font-orbitron ${
                isLight
                  ? 'border-sky-200 text-sky-700'
                  : 'border-sky-900/60 text-sky-400'
              }`}
            >
              <span>Explorer le Registre Orbital</span>
              <div className="w-7 h-7 rounded-full bg-sky-500/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Right Vector Orbital Rings & Satellite Telemetry Schematic */}
          <div
            className={`hidden md:flex flex-col justify-between w-[250px] shrink-0 rounded-xl border p-4 relative overflow-hidden ${
              isLight
                ? 'bg-slate-900 border-sky-300 text-white'
                : 'bg-[#060a14] border-sky-500/30 text-slate-200'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-sky-300">
              <span>Couches Orbitales</span>
              <span className="tabular-nums text-emerald-300">LEO · GEO</span>
            </div>

            <svg viewBox="0 0 220 200" className="w-full h-44 my-1" aria-hidden="true">
              {/* Concentric Orbital Rings */}
              <circle cx="110" cy="100" r="36" fill="none" stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.8" />
              <circle cx="110" cy="100" r="62" fill="none" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.65" />
              <circle cx="110" cy="100" r="88" fill="none" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="2 4" opacity="0.6" />

              {/* Central Earth */}
              <circle cx="110" cy="100" r="20" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.5" />
              <path d="M 98 96 Q 108 90 116 98 Q 112 108 102 106 Z" fill="#10b981" opacity="0.7" />
              <text x="110" y="103" textAnchor="middle" fill="#ffffff" fontSize="7" fontFamily="monospace" fontWeight="bold">
                TERRE
              </text>

              {/* Active Satellite (ISS / LEO) */}
              <g transform="translate(142 84)">
                <rect x="-8" y="-3" width="4" height="6" fill="#38bdf8" />
                <rect x="4" y="-3" width="4" height="6" fill="#38bdf8" />
                <rect x="-3" y="-2.5" width="6" height="5" rx="1" fill="#10b981" />
              </g>

              {/* MEO Satellite */}
              <circle cx="52" cy="76" r="4" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1" />

              {/* Graveyard / Deactivated Vanguard 1 */}
              <circle cx="176" cy="156" r="4.5" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1" />
              <text x="165" y="172" textAnchor="middle" fill="#fbbf24" fontSize="7" fontFamily="monospace">
                CIMETIÈRE
              </text>
              <text x="110" y="192" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
                LEO · MEO · GEO · L2
              </text>
            </svg>

            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 border-t border-slate-800 pt-2">
              <span>Cycle de Vie &amp; Records</span>
              <Satellite className="w-3.5 h-3.5 text-sky-400" />
            </div>
          </div>
        </div>

      </div>

      {/* Discreet footer */}
      <footer className={`mt-8 pt-5 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs select-none ${
        isLight ? 'border-slate-200 text-slate-500' : 'border-slate-800/80 text-slate-400'
      }`}>
        <div className="flex items-center gap-3">
          <span className={`font-orbitron font-semibold ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>ASTRO-MA</span>
          <span className={isLight ? 'text-slate-300' : 'text-slate-600'}>|</span>
          <span>
            {t('footerCredit')}
            <span className={`font-medium ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>{t('footerCsaName')}</span>
          </span>
        </div>

        <div className="flex items-center gap-5">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onOpenQuiz();
            }}
            className="flex items-center gap-1.5 text-purple-600 dark:text-purple-300 hover:underline transition-colors cursor-pointer font-medium"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{t('footerQuiz')}</span>
          </button>

          <span className={isLight ? 'text-slate-300' : 'text-slate-600'}>|</span>

          <button
            onClick={() => {
              soundEngine.playClickSound();
              onOpenPrivacy();
            }}
            className={`flex items-center gap-1.5 hover:underline transition-colors cursor-pointer ${
              isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t('footerPrivacy')}</span>
          </button>
        </div>
      </footer>

    </div>
  );
};
