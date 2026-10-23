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
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { soundEngine } from './utils/audio';

function AppContent() {
  const [activeView, setActiveView] = useState<ActiveView>('menu');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [explorationTargetPlanet, setExplorationTargetPlanet] = useState<string | undefined>(undefined);

  const { effectiveTheme, isSettingsOpen, closeSettings } = useSettings();
  const isLight = effectiveTheme === 'light';

  // Auto-play soothing menu sound upon first interaction
  useEffect(() => {
    if (activeView === 'menu') {
      soundEngine.playMenuMusic();
    }
  }, [activeView]);

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
  };

  const handleNavigate = (view: ActiveView) => {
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
        </div>
      )}

      {/* Background Cosmic Starfield for UI screens other than menu & simulation */}
      {activeView !== 'simulation' && activeView !== 'menu' && (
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

      {/* VIEW: MAIN 3D SIMULATION (Full bleed, viewport-first) */}
      {activeView === 'simulation' && (
        <SolarSystem3D
          onBackToMenu={() => handleNavigate('menu')}
          onExplorePlanetSurface={(planetId) => {
            setExplorationTargetPlanet(planetId);
            handleNavigate('exploration');
          }}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* ALL OTHER VIEWS (Header + Content) */}
      {activeView !== 'simulation' && (
        <div className="relative z-10 flex-1 flex flex-col">
          
          {/* Main header banner only on menu */}
          {activeView === 'menu' && (
            <HeaderBanner
              isMuted={isMuted}
              onToggleMute={handleToggleMute}
              onOpenQuiz={() => handleNavigate('quiz')}
            />
          )}

          {/* VIEW: MAIN MENU (6 Luminous cards + SolarX AI + Footer) */}
          {activeView === 'menu' && (
            <MainMenu
              onNavigate={handleNavigate}
              onOpenPrivacy={() => handleNavigate('privacy')}
              onOpenQuiz={() => handleNavigate('quiz')}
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

        </div>
      )}

      {/* Global Settings Modal - accessible across the app */}
      <GlobalSettingsModal
        isOpen={isSettingsOpen}
        onClose={closeSettings}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}
