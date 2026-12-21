import React, { useState, useEffect } from 'react';
import { HeaderBanner } from './components/HeaderBanner';
import { MainMenu, ActiveView } from './components/MainMenu';
import { SolarSystem3D } from './components/SolarSystem3D';
import { PlanetaryInfoModal } from './components/PlanetaryInfoModal';
import { SurfaceExploration3D } from './components/SurfaceExploration3D';
import { AstronautCareerModal } from './components/AstronautCareerModal';
import { SolarXAiModal } from './components/SolarXAiModal';
import { PlanetaryStructure3D } from './components/PlanetaryStructure3D';
import { QuizModal } from './components/QuizModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { GlobalSettingsModal } from './components/GlobalSettingsModal';
import { NightSkyGuideModal } from './components/NightSkyGuideModal';
import { AstrophotographyHud } from './components/AstrophotographyHud';
import { AstronautLogbookModal } from './components/AstronautLogbookModal';
import { SpaceResearchModal } from './components/SpaceResearchModal';
import { AuthModal } from './components/AuthModal';
import { SpaceGlossaryModal } from './components/SpaceGlossaryModal';
import { MissionArchivesModal } from './components/MissionArchivesModal';
import { VoiceNavigationController } from './components/VoiceNavigationController';
import { RocketSpaceTour3D } from './components/RocketSpaceTour3D';
import { SatellitesExplorerModal } from './components/SatellitesExplorerModal';
import { ArConstellationsModal } from './components/ArConstellationsModal';
import { PlanetaryComparisonModal } from './components/PlanetaryComparisonModal';
import { NasaNewsModal } from './components/NasaNewsModal';
import { GreekMythologyModal } from './components/GreekMythologyModal';
import { PdfStudioModal } from './components/PdfStudioModal';
import { MenuNebulaParticles } from './components/MenuNebulaParticles';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { AuthProvider } from './context/AuthContext';
import {
  soundEngine,
  initializeBackgroundMusic,
  transitionBackgroundMusic,
} from './utils/audio';
import { Trophy } from 'lucide-react';
import type { NavigationAchievement } from './data/spaceAchievementsData';

interface SectionErrorBoundaryProps {
  onResetToMenu: () => void;
  children: React.ReactNode;
}

interface SectionErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class SectionErrorBoundary extends React.Component<
  SectionErrorBoundaryProps,
  SectionErrorBoundaryState
> {
  constructor(props: SectionErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): SectionErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'Erreur inattendue' };
  }

  componentDidCatch(error: Error) {
    console.error('Astro-Ma section render error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="relative z-30 flex-1 flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-3xl bg-slate-950/95 border-2 border-amber-500/50 p-6 text-center shadow-2xl space-y-4">
            <h3 className="text-lg font-orbitron font-bold text-amber-300">
              Interruption d&apos;affichage du module
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ce module a rencontré un incident technique ({this.state.errorMessage}). Vous pouvez réessayer ou revenir au menu principal.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-xs uppercase cursor-pointer"
              >
                Réessayer
              </button>
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: '' });
                  this.props.onResetToMenu();
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-orbitron font-semibold text-xs uppercase cursor-pointer"
              >
                Retour au Menu
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const [activeView, setActiveView] = useState<ActiveView>('menu');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [explorationTargetPlanet, setExplorationTargetPlanet] = useState<string | undefined>(undefined);
  const [customEphemerisDateMs, setCustomEphemerisDateMs] = useState<number | undefined>(undefined);
  const [missionStartTimeMs] = useState<number>(() => {
    const storageKey = 'astroma_mission_init_ts_v1';
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved) {
        const parsed = Number(saved);
        if (Number.isFinite(parsed) && parsed > 0 && parsed <= Date.now()) {
          return parsed;
        }
      }
      const now = Date.now();
      sessionStorage.setItem(storageKey, String(now));
      return now;
    } catch {
      return Date.now();
    }
  });

  const { effectiveTheme, isSettingsOpen, closeSettings, language } = useSettings();
  const isLight = effectiveTheme === 'light';
  const [unlockedBadgeToast, setUnlockedBadgeToast] = useState<NavigationAchievement | null>(null);

  useEffect(() => {
    let hideTimer: number | undefined;
    const handleAchievementsUpdate = (evt: Event) => {
      const detail = (evt as CustomEvent<{ newlyUnlocked?: NavigationAchievement[] }>).detail;
      const newest = detail?.newlyUnlocked?.[0];
      if (!newest) return;
      soundEngine.playVoiceSuccess();
      setUnlockedBadgeToast(newest);
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        setUnlockedBadgeToast(null);
      }, 5200);
    };
    window.addEventListener('astroma:achievements-updated', handleAchievementsUpdate);
    return () => {
      window.removeEventListener('astroma:achievements-updated', handleAchievementsUpdate);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, []);

  // Initialize background music engine on mount (unlocks cleanly on first user interaction)
  useEffect(() => {
    initializeBackgroundMusic('menu');
  }, []);

  // Reset scroll to top whenever switching views so lower-page cards never open scrolled past shorter views
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [activeView]);

  // Smoothly crossfade between minimal synth (menu/2D views) and deep atmospheric space-ambient (3D scenes)
  useEffect(() => {
    const is3DScene =
      activeView === 'simulation' ||
      activeView === 'time-traveler' ||
      activeView === 'rocket-tour' ||
      activeView === 'exploration' ||
      activeView === 'structure';
    transitionBackgroundMusic(is3DScene ? 'space' : 'menu', 2.0);
  }, [activeView]);

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
  };

  const handleNavigate = (view: ActiveView) => {
    if (view === 'menu') {
      setExplorationTargetPlanet(undefined);
    }
    if (view !== 'time-traveler') {
      setCustomEphemerisDateMs(undefined);
    }
    setActiveView(view);
  };

  const handleExplorePlanetSurfaceFromInfo = (planetId: string) => {
    setExplorationTargetPlanet(planetId);
    setActiveView('exploration');
  };

  return (
    <div className={`relative min-h-screen w-full flex flex-col transition-colors duration-250 overflow-x-hidden ${
      isLight ? 'bg-[#f1f5f9] text-slate-900' : 'bg-[#04050d] text-slate-100'
    }`}>
      
      {/* Background for Menu: User requested planetary alignment image (image_50e10cbb.png) */}
      {activeView === 'menu' && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <img
            src="/assets/aistudio/image_50e10cbb.png"
            alt="Cosmic Planetary Horizon"
            className={`w-full h-full object-cover object-center scale-105 transition-opacity duration-300 ${
              isLight ? 'opacity-25' : 'opacity-40'
            }`}
          />
          {/* Subtle gradient overlay to keep text & cards perfectly legible */}
          <div className={`absolute inset-0 transition-colors duration-300 ${
            isLight
              ? 'bg-gradient-to-b from-white/90 via-slate-100/75 to-white/95'
              : 'bg-gradient-to-b from-[#04050d]/85 via-[#04050d]/65 to-[#04050d]/90'
          }`} />
          <div className={`absolute inset-0 ${
            isLight
              ? 'bg-radial from-transparent via-slate-200/20 to-white/90'
              : 'bg-radial from-transparent via-[#04050d]/30 to-[#04050d]/90'
          }`} />
          {/* Three.js subtle mouse-reactive interstellar gas cloud */}
          <MenuNebulaParticles isLight={isLight} />
        </div>
      )}

      {/* Background Cosmic Starfield for UI screens other than menu & full-bleed 3D/AR */}
      {activeView !== 'simulation' && activeView !== 'time-traveler' && activeView !== 'rocket-tour' && activeView !== 'ar-constellations' && activeView !== 'menu' && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          {/* Subtle cosmic nebulae gradients */}
          <div className={`absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full blur-[140px] ${
            isLight ? 'bg-purple-300/30' : 'bg-purple-950/20'
          }`} />
          <div className={`absolute top-1/2 -right-40 w-[500px] h-[500px] rounded-full blur-[140px] ${
            isLight ? 'bg-cyan-300/30' : 'bg-cyan-950/20'
          }`} />
          <div className={`absolute -bottom-40 left-1/3 w-[600px] h-[600px] rounded-full blur-[140px] ${
            isLight ? 'bg-blue-300/30' : 'bg-blue-950/25'
          }`} />
          
          {/* Procedural CSS micro-star dust */}
          <div 
            className={`absolute inset-0 transition-opacity duration-300 ${isLight ? 'opacity-20' : 'opacity-40'}`}
            style={{
              backgroundImage: 'radial-gradient(1px 1px at 20px 30px, #ffffff, rgba(0,0,0,0)), radial-gradient(1.5px 1.5px at 100px 150px, #93c5fd, rgba(0,0,0,0)), radial-gradient(1px 1px at 200px 80px, #fde047, rgba(0,0,0,0)), radial-gradient(1.5px 1.5px at 300px 320px, #ffffff, rgba(0,0,0,0)), radial-gradient(1px 1px at 450px 220px, #c084fc, rgba(0,0,0,0))',
              backgroundSize: '550px 550px',
            }}
          />
        </div>
      )}

      <SectionErrorBoundary key={activeView} onResetToMenu={() => handleNavigate('menu')}>
        {/* VIEW: MAIN 3D SIMULATION OR TIME TRAVELER EPHEMERIS (Full bleed, viewport-first) */}
        {(activeView === 'simulation' || activeView === 'time-traveler') && (
          <SolarSystem3D
            key={`${activeView === 'time-traveler' ? 'solar-time-traveler' : 'solar-live'}-${customEphemerisDateMs ?? 'default'}`}
            initialTimeTravelMode={activeView === 'time-traveler'}
            initialEphemerisDateMs={activeView === 'time-traveler' ? customEphemerisDateMs : undefined}
            onBackToMenu={() => handleNavigate('menu')}
            onExplorePlanetSurface={(planetId) => {
              setExplorationTargetPlanet(planetId);
              handleNavigate('exploration');
            }}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
          />
        )}

        {/* VIEW: ROCKET SPACE TOUR (Full bleed 3D) */}
        {activeView === 'rocket-tour' && (
          <RocketSpaceTour3D
            onBack={() => handleNavigate('menu')}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
          />
        )}

        {/* VIEW: RÉALITÉ AUGMENTÉE CONSTELLATIONS (Full bleed Camera + Canvas) */}
        {activeView === 'ar-constellations' && (
          <ArConstellationsModal onBack={() => handleNavigate('menu')} />
        )}

        {/* ALL OTHER VIEWS (Header + Content) */}
        {activeView !== 'simulation' && activeView !== 'time-traveler' && activeView !== 'rocket-tour' && activeView !== 'ar-constellations' && (
          <div className="relative z-10 flex-1 flex flex-col">
            
            {/* Main header banner only on menu */}
            {activeView === 'menu' && (
              <HeaderBanner
                missionStartMs={missionStartTimeMs}
                isMuted={isMuted}
                onToggleMute={handleToggleMute}
                onOpenQuiz={() => handleNavigate('quiz')}
                onOpenSkyGuide={() => handleNavigate('sky-guide')}
                onOpenLogbook={() => handleNavigate('logbook')}
              />
            )}

            {/* VIEW: MAIN MENU (6 Luminous cards + SolarX AI + Footer) */}
            {activeView === 'menu' && (
              <MainMenu
                onNavigate={handleNavigate}
                onOpenPrivacy={() => handleNavigate('privacy')}
                onOpenQuiz={() => handleNavigate('quiz')}
                onExplorePlanet={(planetId) => {
                  setExplorationTargetPlanet(planetId);
                  handleNavigate('exploration');
                }}
              />
            )}

            {/* VIEW: GUIDE DU CIEL NOCTURNE & ÉPHÉMÉRIDES */}
            {activeView === 'sky-guide' && (
              <NightSkyGuideModal
                onBack={() => handleNavigate('menu')}
                onOpenArMode={() => handleNavigate('ar-constellations')}
              />
            )}

            {/* VIEW: INFORMATION (Fiches ASC + 9 Infographies + Redirection ASC) */}
            {activeView === 'information' && (
              <PlanetaryInfoModal
                onBack={() => handleNavigate('menu')}
                onExploreSurface={handleExplorePlanetSurfaceFromInfo}
              />
            )}

            {/* VIEW: EXPLORATION (Rovers + 360° Planetary Surface Walk) */}
            {activeView === 'exploration' && (
              <SurfaceExploration3D
                onBack={() => handleNavigate('menu')}
                initialPlanetId={explorationTargetPlanet}
              />
            )}

            {/* VIEW: LE MÉTIER D'ASTRONAUTE */}
            {activeView === 'astronaut' && (
              <AstronautCareerModal
                onBack={() => handleNavigate('menu')}
                onOpenLogbook={() => handleNavigate('logbook')}
              />
            )}

            {/* VIEW: SOLARX AI */}
            {activeView === 'solarx-ai' && (
              <SolarXAiModal
                onBack={() => handleNavigate('menu')}
              />
            )}

            {/* VIEW: STRUCTURE 3D DES PLANÈTES & PLANÈTES NAINES */}
            {activeView === 'structure' && (
              <PlanetaryStructure3D
                onBack={() => handleNavigate('menu')}
              />
            )}

            {/* VIEW: QUIZ DU SYSTÈME SOLAIRE */}
            {activeView === 'quiz' && (
              <QuizModal
                onBack={() => handleNavigate('menu')}
              />
            )}

            {/* VIEW: POLITIQUE DE CONFIDENTIALITÉ & ASC */}
            {activeView === 'privacy' && (
              <PrivacyPolicyModal
                onBack={() => handleNavigate('menu')}
              />
            )}

            {/* VIEW: JOURNAL DE BORD DE L'ASTRONAUTE (Sauvegarde locale & compte) */}
            {activeView === 'logbook' && (
              <AstronautLogbookModal
                onBack={() => handleNavigate('menu')}
                onOpenSimulation={() => handleNavigate('simulation')}
              />
            )}

            {/* VIEW: RECHERCHES SPATIALES (Satellites, Rovers, Fusées & Planètes) */}
            {activeView === 'research' && (
              <SpaceResearchModal
                onBack={() => handleNavigate('menu')}
                onOpenLogbook={() => handleNavigate('logbook')}
                onOpenSimulationAtDate={(dateMs) => {
                  setCustomEphemerisDateMs(dateMs);
                  setActiveView('time-traveler');
                }}
              />
            )}

            {/* VIEW: GLOSSAIRE SPATIAL (Base de données locale IndexedDB) */}
            {activeView === 'glossary' && (
              <SpaceGlossaryModal
                onBack={() => handleNavigate('menu')}
              />
            )}

            {/* VIEW: ARCHIVES DES MISSIONS HISTORIQUES */}
            {activeView === 'archives' && (
              <MissionArchivesModal
                onBack={() => handleNavigate('menu')}
                onOpenSimulation={() => handleNavigate('simulation')}
              />
            )}

            {/* VIEW: 8ÈME SECTION — OBSERVATOIRE DES SATELLITES */}
            {activeView === 'satellites' && (
              <SatellitesExplorerModal
                onBack={() => handleNavigate('menu')}
              />
            )}

            {/* VIEW: COMPARAISON PLANÉTAIRE & GRAVITÉ D3.JS */}
            {activeView === 'comparison' && (
              <PlanetaryComparisonModal
                onBack={() => handleNavigate('menu')}
                onExplorePlanet={handleExplorePlanetSurfaceFromInfo}
              />
            )}

            {/* VIEW: ACTUALITÉS & APOD NASA (Section dédiée) */}
            {activeView === 'nasa-news' && (
              <NasaNewsModal onBack={() => handleNavigate('menu')} />
            )}

            {/* VIEW: L'ASTRONOMIE LIÉE À LA MYTHOLOGIE GRECQUE */}
            {activeView === 'mythology' && (
              <GreekMythologyModal onBack={() => handleNavigate('menu')} />
            )}

            {/* VIEW: ATELIER PDF INTÉGRAL (Lire, Modifier & Télécharger) */}
            {activeView === 'pdf-studio' && (
              <PdfStudioModal onBack={() => handleNavigate('menu')} />
            )}

          </div>
        )}
      </SectionErrorBoundary>

      {/* Global Settings Modal - accessible across the app */}
      <GlobalSettingsModal
        isOpen={isSettingsOpen}
        onClose={closeSettings}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      {/* Account Sign-In / Sync Modal */}
      <AuthModal />

      {/* Floating Astrophotography HUD & Screenshot Controller */}
      <AstrophotographyHud />

      {/* Web Speech API Voice Navigation Controller */}
      <VoiceNavigationController
        activeView={activeView}
        onNavigate={handleNavigate}
        isMuted={isMuted}
      />

      {/* Global Space Navigation Achievement Unlock Toast */}
      {unlockedBadgeToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-amber-400/50 p-3.5 shadow-[0_16px_48px_rgba(0,0,0,0.65)] text-slate-100 flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-300 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold">
              {language === 'en' ? 'Navigation Badge Unlocked' : 'Succès Spatial Débloqué'} · +{unlockedBadgeToast.xpBonus} XP
            </div>
            <div className="text-xs font-orbitron font-bold text-white truncate">
              {language === 'en' ? unlockedBadgeToast.titleEn : unlockedBadgeToast.titleFr}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setUnlockedBadgeToast(null);
              handleNavigate('logbook');
            }}
            className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-[10px] uppercase cursor-pointer shrink-0"
          >
            {language === 'en' ? 'Logbook' : 'Journal'}
          </button>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SettingsProvider>
  );
}
