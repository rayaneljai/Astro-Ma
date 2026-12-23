import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  Orbit,
  Info,
  Globe2,
  PanelLeft,
  Edit3,
  Mic,
  UserCheck,
  Trophy,
  Compass,
  Check,
  Box,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';
import type { ActiveView } from './MainMenu';

const TUTORIAL_SEEN_KEY = 'astroma_tutorial_seen_v1';

interface TutorialStep {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  titleFr: string;
  titleEn: string;
  subtitleFr: string;
  subtitleEn: string;
  bodyFr: string;
  bodyEn: string;
  tipsFr: string[];
  tipsEn: string[];
  ctaLabelFr?: string;
  ctaLabelEn?: string;
  ctaAction?: 'live-panel' | 'quiz' | 'settings' | ActiveView;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    icon: Compass,
    accentText: 'text-cyan-400',
    accentBg: 'bg-cyan-500/15',
    accentBorder: 'border-cyan-500/40',
    titleFr: 'Bienvenue dans Astro-Ma',
    titleEn: 'Welcome to Astro-Ma',
    subtitleFr: 'Votre observatoire spatial interactif',
    subtitleEn: 'Your interactive space observatory',
    bodyFr:
      'Le menu regroupe tous les modules par catégorie (Tout, Essentiels, Observer, Apprendre, Outils). Les 8 modules essentiels sont mis en avant en couleur pour un accès immédiat.',
    bodyEn:
      'The menu organizes every module by category (All, Essentials, Observe, Learn, Tools). The 8 essential modules are highlighted in color for immediate access.',
    tipsFr: [
      'Utilisez la barre de recherche pour retrouver un module en un instant.',
      'Cliquez sur le bouton Plein écran en haut à droite pour une immersion totale.',
      'Chaque fiche planétaire et la simulation disposent de contrôles simples à la souris ou au tactile.',
    ],
    tipsEn: [
      'Use the search bar to jump to any module instantly.',
      'Click the Fullscreen button at top right for total immersion.',
      'Every planetary sheet and 3D scene works with mouse or touch controls.',
    ],
  },
  {
    id: 'solar3d',
    icon: Orbit,
    accentText: 'text-sky-400',
    accentBg: 'bg-sky-500/15',
    accentBorder: 'border-sky-500/40',
    titleFr: 'Système solaire 3D & Export GLTF',
    titleEn: '3D Solar System & GLTF Export',
    subtitleFr: 'Orbits, ondes radio, photo et modèle 3D',
    subtitleEn: 'Orbits, radio waves, photo & 3D model',
    bodyFr:
      'Déplacez-vous librement autour du Soleil et des planètes, modifiez le temps (Voyageur Temporel), écoutez les ondes radio et fréquences orbitales propres à chaque astre, et téléchargez le système complet en 3D (.gltf).',
    bodyEn:
      'Orbit freely around the Sun and planets, travel through time, listen to each planet’s radio waves and orbital frequencies, and download the full Solar System in 3D (.gltf).',
    tipsFr: [
      'Activez « Ondes Radio » dans la barre du haut pour le générateur sonore planétaire.',
      'Cliquez sur « Photo » pour capturer un PNG ou sur « Export 3D » pour obtenir un fichier .gltf ouvrable dans Blender.',
      'Utilisez « Masquer » pour libérer tout l’écran 3D.',
    ],
    tipsEn: [
      'Toggle "Radio Audio" in the top bar for the planetary sound generator.',
      'Click "Photo" to save a PNG or "Export 3D" for a Blender-ready .gltf file.',
      'Use "Hide" to clear the entire 3D viewport.',
    ],
    ctaLabelFr: 'Ouvrir le Système solaire 3D',
    ctaLabelEn: 'Open 3D Solar System',
    ctaAction: 'simulation',
  },
  {
    id: 'info',
    icon: Info,
    accentText: 'text-rose-400',
    accentBg: 'bg-rose-500/15',
    accentBorder: 'border-rose-500/40',
    titleFr: 'Fiches & Astres (NASA / ASC)',
    titleEn: 'Celestial Sheets (NASA / CSA)',
    subtitleFr: '36 fiches complètes, PDF et modèles 3D individuels',
    subtitleEn: '36 rich sheets, PDFs & individual 3D models',
    bodyFr:
      'Explorez les planètes, planètes naines, lunes, étoiles, comètes et galaxies. Chaque fiche inclut narration audio, sauvegarde hors-ligne, export PDF et export de modèle 3D simplifié (.gltf).',
    bodyEn:
      'Explore planets, dwarf planets, moons, stars, comets, and galaxies. Each sheet includes audio narration, offline caching, PDF export, and a simplified 3D model export (.gltf).',
    tipsFr: [
      'Utilisez le bouton « Modèle 3D (.gltf) » sur n’importe quelle fiche pour exporter l’astre avec ses textures.',
      'Enregistrez des fiches en cache hors-ligne pour les consulter sans connexion.',
    ],
    tipsEn: [
      'Use the "3D Model (.gltf)" button on any sheet to export that body with embedded textures.',
      'Cache sheets offline to read them anytime without internet access.',
    ],
    ctaLabelFr: 'Explorer les fiches',
    ctaLabelEn: 'Explore sheets',
    ctaAction: 'information',
  },
  {
    id: 'explore',
    icon: Globe2,
    accentText: 'text-violet-400',
    accentBg: 'bg-violet-500/15',
    accentBorder: 'border-violet-500/40',
    titleFr: 'Exploration 360°, Structures & Fusée 3D',
    titleEn: '360° Surfaces, Cutaways & Rocket Tour',
    subtitleFr: 'Voyagez sous la surface et en orbite',
    subtitleEn: 'Go beneath the surface and into orbit',
    bodyFr:
      'Marchez sur 14 mondes en 360° avec des rovers, découpez 10 planètes en 3D pour observer leur noyau interne, ou embarquez pour une visite spatiale guidée en fusée.',
    bodyEn:
      'Walk across 14 worlds in 360° with rovers, slice 10 planets open in 3D to inspect their cores, or take a guided rocket tour across the Solar System.',
    tipsFr: [
      'Depuis une fiche planétaire, cliquez directement sur « Voir en 360° » pour atterrir sur le monde.',
      'Consultez le module « Satellites » pour découvrir les engins actifs, désactivés et les records orbitaux.',
    ],
    tipsEn: [
      'From any planetary sheet, click "View in 360°" to land directly on that world.',
      'Check the "Satellites" module for active, retired craft, and orbital records.',
    ],
    ctaLabelFr: 'Lancer l’Exploration 360°',
    ctaLabelEn: 'Launch 360° Exploration',
    ctaAction: 'exploration',
  },
  {
    id: 'drawer',
    icon: PanelLeft,
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-500/15',
    accentBorder: 'border-amber-500/40',
    titleFr: 'Panneau latéral en direct',
    titleEn: 'Live Side Drawer',
    subtitleFr: 'Alertes solaires, NASA APOD, télémétrie & missions',
    subtitleEn: 'Solar alerts, NASA APOD, telemetry & missions',
    bodyFr:
      'L’onglet vertical collé sur le bord gauche de l’écran ouvre un panneau plein écran semi-transparent réunissant la météo spatiale en direct, les aurores, la télémétrie orbitale et vos objectifs quotidiens.',
    bodyEn:
      'The vertical handle on the left edge opens a full-screen translucent drawer containing live space weather, aurora alerts, orbital telemetry, and your daily missions.',
    tipsFr: [
      'L’Image du Jour de la NASA est aussi affichée directement en haut du menu.',
      'Appuyez sur Échap ou cliquez sur la croix pour refermer le panneau instantanément.',
    ],
    tipsEn: [
      'NASA’s Picture of the Day is also displayed right inside the menu hero.',
      'Press Escape or click the close icon to collapse the drawer anytime.',
    ],
    ctaLabelFr: 'Ouvrir le panneau gauche',
    ctaLabelEn: 'Open left drawer',
    ctaAction: 'live-panel',
  },
  {
    id: 'pdf',
    icon: Edit3,
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500/15',
    accentBorder: 'border-emerald-500/40',
    titleFr: 'Atelier PDF & Encyclopédie complète',
    titleEn: 'PDF Studio & Complete Encyclopedia',
    subtitleFr: 'Lire, modifier et télécharger sans rien abréger',
    subtitleEn: 'Read, edit, and download unabridged',
    bodyFr:
      'L’Atelier PDF réunit toutes les fiches du site (planètes, mythologie grecque par dossiers, astronautes, structures, recherches) dans un seul livre que vous pouvez éditer avant de le télécharger en PDF.',
    bodyEn:
      'The PDF Studio brings together every sheet across the site (planets, Greek mythology folders, astronauts, cutaways, research) into one editable book you can export as a PDF.',
    tipsFr: [
      'Utilisez le bouton « PDF intégral » du menu pour télécharger directement le document complet.',
      'Passez par « Atelier PDF » pour personnaliser la couverture, le texte ou l’ordre des chapitres.',
    ],
    tipsEn: [
      'Use "Full PDF" in the hero to download the entire encyclopedia in one click.',
      'Open "PDF Studio" to customize the cover, text, or chapter order first.',
    ],
    ctaLabelFr: 'Ouvrir l’Atelier PDF',
    ctaLabelEn: 'Open PDF Studio',
    ctaAction: 'pdf-studio',
  },
  {
    id: 'voice',
    icon: Mic,
    accentText: 'text-fuchsia-400',
    accentBg: 'bg-fuchsia-500/15',
    accentBorder: 'border-fuchsia-500/40',
    titleFr: 'Commande vocale & raccourcis',
    titleEn: 'Voice Navigation & Shortcuts',
    subtitleFr: 'Pilotez l’observatoire sans les mains',
    subtitleEn: 'Pilot the observatory hands-free',
    bodyFr:
      'Le bouton rétractable tout en bas au centre ouvre le micro de reconnaissance vocale pour naviguer par la voix (« va au quiz », « ouvre Saturne », « système solaire »).',
    bodyEn:
      'The retractable tab at the bottom center opens voice navigation so you can move around hands-free ("open quiz", "show Saturn", "solar system").',
    tipsFr: [
      'Touche [H] : mode Astrophotographie pour masquer l’interface et capturer une vue pure.',
      'Dans le Quiz : touches [1]–[4] ou [A]–[D] pour répondre, [Entrée] pour passer à la suite.',
    ],
    tipsEn: [
      'Key [H]: Astrophotography mode to hide the interface for clean screenshots.',
      'In the Quiz: keys [1]–[4] or [A]–[D] to answer, [Enter] for next question.',
    ],
  },
  {
    id: 'account',
    icon: UserCheck,
    accentText: 'text-indigo-400',
    accentBg: 'bg-indigo-500/15',
    accentBorder: 'border-indigo-500/40',
    titleFr: 'AstroCompte, Fond perso & Quiz',
    titleEn: 'AstroAccount, Background & Quiz',
    subtitleFr: 'Personnalisez votre espace et testez vos connaissances',
    subtitleEn: 'Customize your space and test your knowledge',
    bodyFr:
      'Importez votre propre image ou vidéo de fond (sauvegardée par AstroCompte) dans les Paramètres ou votre compte, puis relevez le défi du Quiz enrichi avec séries, mode Zen, 50/50 et indices.',
    bodyEn:
      'Import your own background image or video (saved per AstroAccount) inside Settings or your account, then try the upgraded Quiz featuring streaks, Zen mode, 50/50, and hints.',
    tipsFr: [
      'Votre fond personnel est privé par compte et réinitialisable à tout moment vers la vidéo par défaut.',
      'Toutes les données de progression du Quiz et du Journal sont conservées localement.',
    ],
    tipsEn: [
      'Your custom background stays private per account and can be reset to the default video anytime.',
      'Your Quiz stats and Logbook progress stay safely saved.',
    ],
    ctaLabelFr: 'Essayer le Quiz amélioré',
    ctaLabelEn: 'Try the upgraded Quiz',
    ctaAction: 'quiz',
  },
];

interface MenuTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: ActiveView) => void;
  onOpenLivePanel: () => void;
  onOpenQuiz: () => void;
}

export function hasSeenTutorial(): boolean {
  try {
    return window.localStorage.getItem(TUTORIAL_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markTutorialSeen(seen = true): void {
  try {
    if (seen) window.localStorage.setItem(TUTORIAL_SEEN_KEY, 'true');
    else window.localStorage.removeItem(TUTORIAL_SEEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export const MenuTutorialModal: React.FC<MenuTutorialModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenLivePanel,
  onOpenQuiz,
}) => {
  const { language, effectiveTheme } = useSettings();
  const isEn = language === 'en';
  const isLight = effectiveTheme === 'light';
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setStepIdx(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        markTutorialSeen(true);
        onClose();
      } else if (e.key === 'ArrowRight') {
        setStepIdx((prev) => Math.min(TUTORIAL_STEPS.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIdx((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const step = TUTORIAL_STEPS[stepIdx];
  const Icon = step.icon;
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === TUTORIAL_STEPS.length - 1;
  const progressPct = ((stepIdx + 1) / TUTORIAL_STEPS.length) * 100;

  const handleClose = () => {
    soundEngine.playClickSound();
    markTutorialSeen(true);
    onClose();
  };

  const handleCta = () => {
    if (!step.ctaAction) return;
    soundEngine.playClickSound();
    markTutorialSeen(true);
    onClose();
    if (step.ctaAction === 'live-panel') {
      onOpenLivePanel();
    } else if (step.ctaAction === 'quiz') {
      onOpenQuiz();
    } else if (step.ctaAction !== 'settings') {
      onNavigate(step.ctaAction);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Astro-Ma Tutorial' : 'Tutoriel Astro-Ma'}
    >
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-md"
      />

      <div
        className={`relative z-10 w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden my-auto ${
          isLight
            ? 'bg-white border-slate-200 text-slate-900'
            : 'bg-[#080d1d] border-slate-700/80 text-slate-100'
        }`}
      >
        {/* Top progress bar */}
        <div className={`h-1 w-full ${isLight ? 'bg-slate-200' : 'bg-slate-800'}`}>
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Header */}
        <div
          className={`flex items-center justify-between px-5 sm:px-7 py-4 border-b ${
            isLight ? 'border-slate-200' : 'border-slate-800/90'
          }`}
        >
          <div className="flex items-center gap-2.5 text-xs font-orbitron uppercase tracking-wider">
            <Box className="w-4 h-4 text-cyan-400" />
            <span className={isLight ? 'text-slate-700 font-bold' : 'text-slate-200 font-bold'}>
              {isEn ? 'Quick Guide' : 'Guide rapide'}
            </span>
            <span className="text-slate-400 font-mono">
              {stepIdx + 1} / {TUTORIAL_STEPS.length}
            </span>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isLight
                ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
            aria-label={isEn ? 'Close tutorial' : 'Fermer le tutoriel'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border flex items-center justify-center shrink-0 ${step.accentBg} ${step.accentBorder} ${step.accentText}`}
            >
              <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div className="min-w-0">
              <p className={`text-xs font-semibold ${step.accentText}`}>
                {isEn ? step.subtitleEn : step.subtitleFr}
              </p>
              <h2 className="text-xl sm:text-2xl font-orbitron font-bold mt-0.5 leading-tight">
                {isEn ? step.titleEn : step.titleFr}
              </h2>
            </div>
          </div>

          <p
            className={`text-sm leading-relaxed ${
              isLight ? 'text-slate-700' : 'text-slate-300'
            }`}
          >
            {isEn ? step.bodyEn : step.bodyFr}
          </p>

          <ul
            className={`rounded-2xl border p-4 space-y-2.5 ${
              isLight
                ? 'bg-slate-50 border-slate-200'
                : 'bg-slate-900/60 border-slate-800'
            }`}
          >
            {(isEn ? step.tipsEn : step.tipsFr).map((tip, i) => (
              <li
                key={i}
                className={`flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed ${
                  isLight ? 'text-slate-700' : 'text-slate-200'
                }`}
              >
                <Check className={`w-4 h-4 shrink-0 mt-0.5 ${step.accentText}`} />
                <span>{tip}</span>
              </li>
            ))}
          </ul>

          {step.ctaAction && (
            <button
              type="button"
              onClick={handleCta}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-900 hover:bg-slate-200'
                  : 'bg-slate-800/90 border-slate-700 text-cyan-200 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <Trophy className="w-4 h-4 text-cyan-400" />
              <span>{isEn ? step.ctaLabelEn : step.ctaLabelFr}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Footer controls */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 border-t ${
            isLight ? 'border-slate-200 bg-slate-50/70' : 'border-slate-800/90 bg-slate-950/50'
          }`}
        >
          {/* Step dots */}
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Étapes">
            {TUTORIAL_STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={idx === stepIdx}
                aria-label={`${isEn ? 'Step' : 'Étape'} ${idx + 1}`}
                onClick={() => {
                  soundEngine.playClickSound();
                  setStepIdx(idx);
                }}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === stepIdx
                    ? 'w-6 bg-cyan-400'
                    : isLight
                      ? 'w-2 bg-slate-300 hover:bg-slate-400'
                      : 'w-2 bg-slate-700 hover:bg-slate-500'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setStepIdx((prev) => Math.max(0, prev - 1));
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  isLight
                    ? 'border-slate-300 text-slate-700 hover:bg-slate-100'
                    : 'border-slate-700 text-slate-200 hover:bg-slate-800'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Previous' : 'Précédent'}</span>
              </button>
            )}

            {isLast ? (
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{isEn ? 'Get started' : 'Commencer'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setStepIdx((prev) => Math.min(TUTORIAL_STEPS.length - 1, prev + 1));
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                <span>{isEn ? 'Next' : 'Suivant'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
