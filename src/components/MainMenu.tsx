import React, { useEffect, useMemo, useState } from 'react';
import {
  Orbit,
  Info,
  Globe2,
  UserCheck,
  Bot,
  HelpCircle,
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
  Search,
  ArrowRight,
  X,
  Compass,
  Telescope,
  Activity,
  PanelLeftClose,
  GraduationCap,
  Newspaper,
  Star,
} from 'lucide-react';
import {
  FAVORITES_STORAGE_KEY,
  FAVORITES_UPDATED_EVENT,
  FavoriteTarget,
  readFavoriteKeys,
  resolveFavoriteEntries,
  writeFavoriteKeys,
} from '../utils/planetaryFavorites';
import { soundEngine } from '../utils/audio';
import {
  exportCompleteEncyclopediaPdf,
  CompletePdfProgress,
} from '../utils/exportCompleteBookPdf';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { AstronomyStatsWidgets } from './AstronomyStatsWidgets';
import { AstronomicalAlertsBanner } from './AstronomicalAlertsBanner';
import { SolarFlareAlertWidget } from './SolarFlareAlertWidget';
import { MenuApodWidget } from './MenuApodWidget';
import { HomeMissionsSection } from './HomeMissionsSection';
import { MissionBriefing } from './MissionBriefing';
import { MenuTutorialModal } from './MenuTutorialModal';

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
  | 'ar-orbits'
  | 'comparison'
  | 'nasa-news'
  | 'articles'
  | 'mythology'
  | 'pdf-studio';

interface MainMenuProps {
  onNavigate: (view: ActiveView) => void;
  onOpenPrivacy: () => void;
  onOpenQuiz: () => void;
  onOpenInfoTarget?: (target: FavoriteTarget) => void;
  onExplorePlanet?: (planetId: string) => void;
}

type MenuCategory = 'all' | 'essentials' | 'observe' | 'learn' | 'tools';
type SectionCategory = Exclude<MenuCategory, 'all'>;

type EssentialThemeKey =
  | 'cyan'
  | 'rose'
  | 'sky'
  | 'violet'
  | 'amber'
  | 'emerald'
  | 'orange'
  | 'indigo';

interface MenuItem {
  id: string;
  view?: ActiveView;
  action?: 'download-pdf' | 'quiz';
  category: SectionCategory;
  titleFr: string;
  titleEn: string;
  descFr: string;
  descEn: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  accentIconBgDark: string;
  accentIconBgLight: string;
  essentialTheme?: EssentialThemeKey;
  warp?: boolean;
}

const ESSENTIAL_THEME_STYLES: Record<
  EssentialThemeKey,
  {
    cardDark: string;
    cardLight: string;
    iconDark: string;
    iconLight: string;
    ctaDark: string;
    ctaLight: string;
  }
> = {
  cyan: {
    cardDark:
      'bg-gradient-to-br from-cyan-500/20 via-cyan-950/45 to-slate-950/90 border-cyan-500/40 hover:border-cyan-400/80 hover:from-cyan-500/25',
    cardLight:
      'bg-gradient-to-br from-cyan-50 via-white to-sky-50/70 border-cyan-200 hover:border-cyan-400',
    iconDark: 'bg-cyan-500/20 border-cyan-400/40 text-cyan-300',
    iconLight: 'bg-cyan-100 border-cyan-200 text-cyan-700',
    ctaDark: 'text-cyan-300 group-hover:text-cyan-200',
    ctaLight: 'text-cyan-700 group-hover:text-cyan-900',
  },
  rose: {
    cardDark:
      'bg-gradient-to-br from-rose-500/20 via-rose-950/45 to-slate-950/90 border-rose-500/40 hover:border-rose-400/80 hover:from-rose-500/25',
    cardLight:
      'bg-gradient-to-br from-rose-50 via-white to-pink-50/60 border-rose-200 hover:border-rose-400',
    iconDark: 'bg-rose-500/20 border-rose-400/40 text-rose-300',
    iconLight: 'bg-rose-100 border-rose-200 text-rose-700',
    ctaDark: 'text-rose-300 group-hover:text-rose-200',
    ctaLight: 'text-rose-700 group-hover:text-rose-900',
  },
  sky: {
    cardDark:
      'bg-gradient-to-br from-sky-500/20 via-sky-950/45 to-slate-950/90 border-sky-500/40 hover:border-sky-400/80 hover:from-sky-500/25',
    cardLight:
      'bg-gradient-to-br from-sky-50 via-white to-blue-50/70 border-sky-200 hover:border-sky-400',
    iconDark: 'bg-sky-500/20 border-sky-400/40 text-sky-300',
    iconLight: 'bg-sky-100 border-sky-200 text-sky-700',
    ctaDark: 'text-sky-300 group-hover:text-sky-200',
    ctaLight: 'text-sky-700 group-hover:text-sky-900',
  },
  violet: {
    cardDark:
      'bg-gradient-to-br from-violet-500/20 via-violet-950/45 to-slate-950/90 border-violet-500/40 hover:border-violet-400/80 hover:from-violet-500/25',
    cardLight:
      'bg-gradient-to-br from-violet-50 via-white to-purple-50/60 border-violet-200 hover:border-violet-400',
    iconDark: 'bg-violet-500/20 border-violet-400/40 text-violet-300',
    iconLight: 'bg-violet-100 border-violet-200 text-violet-700',
    ctaDark: 'text-violet-300 group-hover:text-violet-200',
    ctaLight: 'text-violet-700 group-hover:text-violet-900',
  },
  amber: {
    cardDark:
      'bg-gradient-to-br from-amber-500/20 via-amber-950/40 to-slate-950/90 border-amber-500/40 hover:border-amber-400/80 hover:from-amber-500/25',
    cardLight:
      'bg-gradient-to-br from-amber-50 via-white to-yellow-50/60 border-amber-200 hover:border-amber-400',
    iconDark: 'bg-amber-500/20 border-amber-400/40 text-amber-300',
    iconLight: 'bg-amber-100 border-amber-200 text-amber-700',
    ctaDark: 'text-amber-300 group-hover:text-amber-200',
    ctaLight: 'text-amber-700 group-hover:text-amber-900',
  },
  emerald: {
    cardDark:
      'bg-gradient-to-br from-emerald-500/20 via-emerald-950/40 to-slate-950/90 border-emerald-500/40 hover:border-emerald-400/80 hover:from-emerald-500/25',
    cardLight:
      'bg-gradient-to-br from-emerald-50 via-white to-teal-50/60 border-emerald-200 hover:border-emerald-400',
    iconDark: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300',
    iconLight: 'bg-emerald-100 border-emerald-200 text-emerald-700',
    ctaDark: 'text-emerald-300 group-hover:text-emerald-200',
    ctaLight: 'text-emerald-700 group-hover:text-emerald-900',
  },
  orange: {
    cardDark:
      'bg-gradient-to-br from-orange-500/20 via-orange-950/40 to-slate-950/90 border-orange-500/40 hover:border-orange-400/80 hover:from-orange-500/25',
    cardLight:
      'bg-gradient-to-br from-orange-50 via-white to-amber-50/60 border-orange-200 hover:border-orange-400',
    iconDark: 'bg-orange-500/20 border-orange-400/40 text-orange-300',
    iconLight: 'bg-orange-100 border-orange-200 text-orange-700',
    ctaDark: 'text-orange-300 group-hover:text-orange-200',
    ctaLight: 'text-orange-700 group-hover:text-orange-900',
  },
  indigo: {
    cardDark:
      'bg-gradient-to-br from-indigo-500/20 via-indigo-950/45 to-slate-950/90 border-indigo-500/40 hover:border-indigo-400/80 hover:from-indigo-500/25',
    cardLight:
      'bg-gradient-to-br from-indigo-50 via-white to-blue-50/60 border-indigo-200 hover:border-indigo-400',
    iconDark: 'bg-indigo-500/20 border-indigo-400/40 text-indigo-300',
    iconLight: 'bg-indigo-100 border-indigo-200 text-indigo-700',
    ctaDark: 'text-indigo-300 group-hover:text-indigo-200',
    ctaLight: 'text-indigo-700 group-hover:text-indigo-900',
  },
};

const MENU_ITEMS: MenuItem[] = [
  // ESSENTIELS (8 larger, colored featured modules)
  {
    id: 'simulation',
    view: 'simulation',
    category: 'essentials',
    essentialTheme: 'cyan',
    titleFr: 'Système solaire 3D',
    titleEn: '3D Solar System',
    descFr: 'Simulation orbitale interactive avec planètes, lunes, comètes et trajectoires.',
    descEn: 'Interactive orbital simulation with planets, moons, comets, and trajectories.',
    icon: Orbit,
    accentClass: 'text-cyan-400',
    accentIconBgDark: 'bg-cyan-500/15',
    accentIconBgLight: 'bg-cyan-100',
    warp: true,
  },
  {
    id: 'information',
    view: 'information',
    category: 'essentials',
    essentialTheme: 'rose',
    titleFr: 'Fiches & Astres',
    titleEn: 'Celestial Sheets',
    descFr: '36 fiches documentées (NASA & ASC) avec photos et export PDF individuel.',
    descEn: '36 documented sheets (NASA & CSA) with photos and individual PDF export.',
    icon: Info,
    accentClass: 'text-rose-400',
    accentIconBgDark: 'bg-rose-500/15',
    accentIconBgLight: 'bg-rose-100',
  },
  {
    id: 'exploration',
    view: 'exploration',
    category: 'essentials',
    essentialTheme: 'sky',
    titleFr: 'Exploration 360°',
    titleEn: '360° Exploration',
    descFr: 'Marchez à la surface des mondes avec rovers et panoramas immersifs.',
    descEn: 'Explore planetary surfaces with rovers and immersive panoramas.',
    icon: Globe2,
    accentClass: 'text-sky-400',
    accentIconBgDark: 'bg-sky-500/15',
    accentIconBgLight: 'bg-sky-100',
  },
  {
    id: 'structure',
    view: 'structure',
    category: 'essentials',
    essentialTheme: 'violet',
    titleFr: 'Structures internes',
    titleEn: 'Internal Structures',
    descFr: 'Coupes 3D et couches internes de 10 astres, du noyau jusqu’à la croûte.',
    descEn: '3D cutaways and internal layers of 10 worlds, from core to crust.',
    icon: Layers,
    accentClass: 'text-violet-400',
    accentIconBgDark: 'bg-violet-500/15',
    accentIconBgLight: 'bg-violet-100',
  },
  {
    id: 'astronaut',
    view: 'astronaut',
    category: 'essentials',
    essentialTheme: 'amber',
    titleFr: 'Métier d’astronaute',
    titleEn: 'Astronaut Career',
    descFr: 'Parcours de sélection, entraînement, vie en orbite et portraits de pionniers.',
    descEn: 'Selection, training, life in orbit, and pioneer biographies.',
    icon: UserCheck,
    accentClass: 'text-amber-400',
    accentIconBgDark: 'bg-amber-500/15',
    accentIconBgLight: 'bg-amber-100',
  },
  {
    id: 'solarx-ai',
    view: 'solarx-ai',
    category: 'essentials',
    essentialTheme: 'emerald',
    titleFr: 'SolarX IA',
    titleEn: 'SolarX AI',
    descFr: 'Posez vos questions sur l’astronomie, les planètes et les missions spatiales.',
    descEn: 'Ask questions about astronomy, planets, and space missions.',
    icon: Bot,
    accentClass: 'text-emerald-400',
    accentIconBgDark: 'bg-emerald-500/15',
    accentIconBgLight: 'bg-emerald-100',
  },
  {
    id: 'rocket-tour',
    view: 'rocket-tour',
    category: 'essentials',
    essentialTheme: 'orange',
    titleFr: 'Visite en fusée 3D',
    titleEn: 'Rocket Space Tour',
    descFr: 'Décollez de la Terre et traversez 8 étapes spatiales jusqu’à Neptune.',
    descEn: 'Launch from Earth and fly through 8 stops out to Neptune.',
    icon: Rocket,
    accentClass: 'text-orange-400',
    accentIconBgDark: 'bg-orange-500/15',
    accentIconBgLight: 'bg-orange-100',
    warp: true,
  },
  {
    id: 'satellites',
    view: 'satellites',
    category: 'essentials',
    essentialTheme: 'indigo',
    titleFr: 'Satellites',
    titleEn: 'Satellites Observatory',
    descFr: 'Satellites actifs et désactivés, cycle de vie et grands records orbitaux.',
    descEn: 'Active and retired satellites, lifecycle, and orbital records.',
    icon: Satellite,
    accentClass: 'text-indigo-400',
    accentIconBgDark: 'bg-indigo-500/15',
    accentIconBgLight: 'bg-indigo-100',
  },

  // OBSERVER (4 compact modules — even 1x4 row)
  {
    id: 'sky-guide',
    view: 'sky-guide',
    category: 'observe',
    titleFr: 'Ciel nocturne',
    titleEn: 'Night Sky Guide',
    descFr: 'Constellations visibles, phase lunaire et éphémérides.',
    descEn: 'Visible constellations, Moon phase, and ephemeris.',
    icon: Compass,
    accentClass: 'text-cyan-400',
    accentIconBgDark: 'bg-cyan-500/12',
    accentIconBgLight: 'bg-cyan-50',
    warp: true,
  },
  {
    id: 'ar-constellations',
    view: 'ar-constellations',
    category: 'observe',
    titleFr: 'Constellations AR',
    titleEn: 'AR Constellations',
    descFr: 'Superposition des étoiles via caméra et GPS.',
    descEn: 'Live star overlay via camera and GPS.',
    icon: Camera,
    accentClass: 'text-sky-400',
    accentIconBgDark: 'bg-sky-500/12',
    accentIconBgLight: 'bg-sky-50',
    warp: true,
  },
  {
    id: 'ar-orbits',
    view: 'ar-orbits',
    category: 'observe',
    titleFr: 'Orbites en RA',
    titleEn: 'AR Orbits',
    descFr: 'Superposez les orbites des 8 planètes sur la caméra.',
    descEn: 'Overlay the 8 planetary orbits on live camera video.',
    icon: Orbit,
    accentClass: 'text-emerald-400',
    accentIconBgDark: 'bg-emerald-500/12',
    accentIconBgLight: 'bg-emerald-50',
    warp: true,
  },
  {
    id: 'time-traveler',
    view: 'time-traveler',
    category: 'observe',
    titleFr: 'Voyageur temporel',
    titleEn: 'Time Traveler',
    descFr: 'Alignements et éclipses de 1900 à 2060 en 3D.',
    descEn: 'Alignments and eclipses from 1900 to 2060 in 3D.',
    icon: CalendarClock,
    accentClass: 'text-violet-400',
    accentIconBgDark: 'bg-violet-500/12',
    accentIconBgLight: 'bg-violet-50',
    warp: true,
  },
  {
    id: 'nasa-news',
    view: 'nasa-news',
    category: 'observe',
    titleFr: 'Actualités & APOD NASA',
    titleEn: 'NASA News & APOD',
    descFr: 'Image astronomique du jour et dépêches officielles.',
    descEn: 'Astronomy Picture of the Day and official dispatches.',
    icon: Radio,
    accentClass: 'text-indigo-400',
    accentIconBgDark: 'bg-indigo-500/12',
    accentIconBgLight: 'bg-indigo-50',
  },
  {
    id: 'articles',
    view: 'articles',
    category: 'observe',
    titleFr: 'Articles NASA / ASC',
    titleEn: 'NASA / CSA Articles',
    descFr: 'Lisez les dossiers officiels et publiez vos articles sourcés.',
    descEn: 'Read official dossiers and publish your cited articles.',
    icon: Newspaper,
    accentClass: 'text-amber-400',
    accentIconBgDark: 'bg-amber-500/12',
    accentIconBgLight: 'bg-amber-50',
  },

  // APPRENDRE (6 compact modules — even 2x3 grid)
  {
    id: 'mythology',
    view: 'mythology',
    category: 'learn',
    titleFr: 'Mythologie grecque',
    titleEn: 'Greek Mythology',
    descFr: '6 dossiers et 56 fiches reliant planètes, lunes et constellations.',
    descEn: '6 folders and 56 sheets linking planets, moons, and constellations.',
    icon: ScrollText,
    accentClass: 'text-amber-400',
    accentIconBgDark: 'bg-amber-500/12',
    accentIconBgLight: 'bg-amber-50',
  },
  {
    id: 'research',
    view: 'research',
    category: 'learn',
    titleFr: 'Recherches spatiales',
    titleEn: 'Space Research',
    descFr: 'Dossiers techniques des télescopes, rovers, fusées et exoplanètes.',
    descEn: 'Technical dossiers on telescopes, rovers, rockets, and exoplanets.',
    icon: Telescope,
    accentClass: 'text-violet-400',
    accentIconBgDark: 'bg-violet-500/12',
    accentIconBgLight: 'bg-violet-50',
  },
  {
    id: 'comparison',
    view: 'comparison',
    category: 'learn',
    titleFr: 'Comparaison planétaire',
    titleEn: 'Planetary Comparison',
    descFr: 'Comparez taille, masse, gravité et poids entre deux mondes.',
    descEn: 'Compare size, mass, gravity, and weight across two worlds.',
    icon: Scale,
    accentClass: 'text-sky-400',
    accentIconBgDark: 'bg-sky-500/12',
    accentIconBgLight: 'bg-sky-50',
  },
  {
    id: 'glossary',
    view: 'glossary',
    category: 'learn',
    titleFr: 'Glossaire spatial',
    titleEn: 'Space Glossary',
    descFr: '36 termes expliqués simplement et accessibles hors-ligne.',
    descEn: '36 terms explained plainly and available offline.',
    icon: BookMarked,
    accentClass: 'text-emerald-400',
    accentIconBgDark: 'bg-emerald-500/12',
    accentIconBgLight: 'bg-emerald-50',
  },
  {
    id: 'archives',
    view: 'archives',
    category: 'learn',
    titleFr: 'Archives des missions',
    titleEn: 'Mission Archives',
    descFr: 'Frise chronologique interactive de Spoutnik (1957) à Artemis.',
    descEn: 'Interactive timeline from Sputnik (1957) to Artemis.',
    icon: History,
    accentClass: 'text-amber-400',
    accentIconBgDark: 'bg-amber-500/12',
    accentIconBgLight: 'bg-amber-50',
  },
  {
    id: 'quiz',
    action: 'quiz',
    category: 'learn',
    titleFr: 'Quiz spatial',
    titleEn: 'Space Quiz',
    descFr: 'Testez vos connaissances sur tout le Système solaire.',
    descEn: 'Test your knowledge across the entire Solar System.',
    icon: HelpCircle,
    accentClass: 'text-purple-400',
    accentIconBgDark: 'bg-purple-500/12',
    accentIconBgLight: 'bg-purple-50',
  },

  // OUTILS (3 compact modules — even 1x3 row, privacy intentionally excluded)
  {
    id: 'pdf-studio',
    view: 'pdf-studio',
    category: 'tools',
    titleFr: 'Atelier PDF intégral',
    titleEn: 'Complete PDF Studio',
    descFr: 'Lisez, modifiez, prévisualisez et téléchargez tout le livre PDF.',
    descEn: 'Read, edit, preview, and download the complete PDF book.',
    icon: Edit3,
    accentClass: 'text-cyan-400',
    accentIconBgDark: 'bg-cyan-500/12',
    accentIconBgLight: 'bg-cyan-50',
  },
  {
    id: 'logbook',
    view: 'logbook',
    category: 'tools',
    titleFr: 'Journal de bord',
    titleEn: 'Logbook',
    descFr: 'Notez et sauvegardez vos observations célestes et succès.',
    descEn: 'Record and save your sky observations and achievements.',
    icon: BookOpen,
    accentClass: 'text-amber-400',
    accentIconBgDark: 'bg-amber-500/12',
    accentIconBgLight: 'bg-amber-50',
  },
  {
    id: 'download-pdf',
    action: 'download-pdf',
    category: 'tools',
    titleFr: 'Télécharger tout (1 PDF)',
    titleEn: 'Download All (1 PDF)',
    descFr: 'Exporte en un clic l’encyclopédie complète sans abréviation.',
    descEn: 'Exports the entire unabridged encyclopedia in one click.',
    icon: FileDown,
    accentClass: 'text-emerald-400',
    accentIconBgDark: 'bg-emerald-500/12',
    accentIconBgLight: 'bg-emerald-50',
  },
];

const SECTION_ORDER: SectionCategory[] = ['essentials', 'observe', 'learn', 'tools'];

export const MainMenu: React.FC<MainMenuProps> = ({
  onNavigate,
  onOpenPrivacy,
  onOpenQuiz,
  onOpenInfoTarget,
  onExplorePlanet,
}) => {
  const { effectiveTheme, language, t } = useSettings();
  const { openAuthModal } = useAuth();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [category, setCategory] = useState<MenuCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showLivePanel, setShowLivePanel] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [favoriteKeys, setFavoriteKeys] = useState<string[]>(() => readFavoriteKeys());

  const [pdfAllBusy, setPdfAllBusy] = useState(false);
  const [pdfAllProgress, setPdfAllProgress] = useState<CompletePdfProgress | null>(null);
  const [pdfAllDone, setPdfAllDone] = useState(false);
  const [pdfAllError, setPdfAllError] = useState<string | null>(null);

  useEffect(() => {
    const handleOpenLive = () => setShowLivePanel(true);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowLivePanel(false);
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === FAVORITES_STORAGE_KEY) {
        setFavoriteKeys(readFavoriteKeys());
      }
    };
    const handleFavoritesUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{ keys?: string[] }>).detail;
      if (Array.isArray(detail?.keys)) {
        setFavoriteKeys(detail.keys);
      } else {
        setFavoriteKeys(readFavoriteKeys());
      }
    };
    window.addEventListener('astroma:open-live-panel', handleOpenLive);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('storage', handleStorage);
    window.addEventListener(FAVORITES_UPDATED_EVENT, handleFavoritesUpdated);
    return () => {
      window.removeEventListener('astroma:open-live-panel', handleOpenLive);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(FAVORITES_UPDATED_EVENT, handleFavoritesUpdated);
    };
  }, []);

  const favoriteEntries = useMemo(
    () => resolveFavoriteEntries(favoriteKeys),
    [favoriteKeys]
  );

  const handleRemoveFavorite = (key: string) => {
    soundEngine.playClickSound();
    const next = favoriteKeys.filter((k) => k !== key);
    setFavoriteKeys(next);
    writeFavoriteKeys(next);
  };

  const handleHoloMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    e.currentTarget.style.setProperty('--holo-x', `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty('--holo-y', `${y.toFixed(1)}%`);
  };

  const handleHoloLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty('--holo-x', '50%');
    e.currentTarget.style.setProperty('--holo-y', '35%');
  };

  useEffect(() => {
    if (!showLivePanel) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showLivePanel]);

  const handleExportCompletePdf = async () => {
    if (pdfAllBusy) return;
    soundEngine.playClickSound();
    setPdfAllBusy(true);
    setPdfAllError(null);
    setPdfAllDone(false);
    setPdfAllProgress({
      done: 0,
      total: 1,
      label: isEn ? 'Preparing...' : 'Préparation...',
    });
    try {
      await exportCompleteEncyclopediaPdf({
        isEn,
        onProgress: (progress) => setPdfAllProgress(progress),
      });
      setPdfAllDone(true);
      window.setTimeout(() => setPdfAllDone(false), 4500);
    } catch (err) {
      console.error('Complete PDF export failed:', err);
      setPdfAllError(
        isEn
          ? 'PDF export failed. Please retry.'
          : 'Échec de l’export PDF. Veuillez réessayer.'
      );
      window.setTimeout(() => setPdfAllError(null), 4000);
    } finally {
      setPdfAllBusy(false);
      setPdfAllProgress(null);
    }
  };

  const pdfAllPercent =
    pdfAllProgress && pdfAllProgress.total > 0
      ? Math.min(100, Math.round((pdfAllProgress.done / pdfAllProgress.total) * 100))
      : 0;

  const counts = useMemo(() => {
    const byCat: Record<SectionCategory, number> = {
      essentials: 0,
      observe: 0,
      learn: 0,
      tools: 0,
    };
    MENU_ITEMS.forEach((item) => {
      byCat[item.category] += 1;
    });
    return byCat;
  }, []);

  const tabs: Array<{ id: MenuCategory; label: string; count: number }> = [
    { id: 'all', label: isEn ? 'All' : 'Tout', count: MENU_ITEMS.length },
    { id: 'essentials', label: isEn ? 'Essentials' : 'Essentiels', count: counts.essentials },
    { id: 'observe', label: isEn ? 'Observe' : 'Observer', count: counts.observe },
    { id: 'learn', label: isEn ? 'Learn' : 'Apprendre', count: counts.learn },
    { id: 'tools', label: isEn ? 'Tools' : 'Outils', count: counts.tools },
  ];

  const sectionMeta: Record<
    SectionCategory,
    { labelFr: string; labelEn: string; gridClass: string }
  > = {
    essentials: {
      labelFr: 'Modules essentiels',
      labelEn: 'Essential modules',
      gridClass: 'grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5',
    },
    observe: {
      labelFr: 'Observer le ciel',
      labelEn: 'Observe the sky',
      gridClass: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4',
    },
    learn: {
      labelFr: 'Apprendre & explorer',
      labelEn: 'Learn & explore',
      gridClass: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4',
    },
    tools: {
      labelFr: 'Outils & documents',
      labelEn: 'Tools & documents',
      gridClass: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4',
    },
  };

  const groupedSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = MENU_ITEMS.filter((item) => {
      if (q) {
        const hay = `${item.titleFr} ${item.titleEn} ${item.descFr} ${item.descEn}`.toLowerCase();
        return hay.includes(q);
      }
      if (category === 'all') return true;
      return item.category === category;
    });

    return SECTION_ORDER.map((cat) => ({
      category: cat,
      items: filtered.filter((item) => item.category === cat),
    })).filter((group) => group.items.length > 0);
  }, [category, searchQuery]);

  const handleOpenItem = (item: MenuItem) => {
    if (item.action === 'download-pdf') {
      void handleExportCompletePdf();
      return;
    }
    if (item.action === 'quiz') {
      soundEngine.playClickSound();
      onOpenQuiz();
      return;
    }
    if (item.view) {
      if (item.warp) soundEngine.playWarpSound();
      else soundEngine.playClickSound();
      onNavigate(item.view);
    }
  };

  const renderEssentialCard = (item: MenuItem) => {
    const Icon = item.icon;
    const title = isEn ? item.titleEn : item.titleFr;
    const desc = isEn ? item.descEn : item.descFr;
    const themeKey: EssentialThemeKey = item.essentialTheme ?? 'cyan';
    const theme = ESSENTIAL_THEME_STYLES[themeKey];

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleOpenItem(item)}
        onMouseMove={handleHoloMove}
        onMouseLeave={handleHoloLeave}
        className={`astroma-holo-card group text-left flex flex-col justify-between p-6 sm:p-7 rounded-2xl border transition-all duration-300 cursor-pointer min-h-[196px] sm:min-h-[212px] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
          isLight ? theme.cardLight : theme.cardDark
        }`}
      >
        <div className="relative z-10 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                isLight ? theme.iconLight : theme.iconDark
              }`}
            >
              <Icon className="w-6 h-6" />
            </div>
            <ChevronRight
              className={`w-5 h-5 mt-1 shrink-0 transition-transform duration-200 group-hover:translate-x-1 ${
                isLight
                  ? 'text-slate-400 group-hover:text-slate-700'
                  : 'text-slate-500 group-hover:text-white'
              }`}
            />
          </div>

          <h2
            className={`font-orbitron font-bold text-lg sm:text-xl tracking-wide leading-snug ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            {title}
          </h2>

          <p
            className={`text-sm leading-relaxed mt-2 ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}
          >
            {desc}
          </p>
        </div>

        <div
          className={`relative z-10 mt-5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide transition-colors ${
            isLight ? theme.ctaLight : theme.ctaDark
          }`}
        >
          <span>{isEn ? 'Open module' : 'Ouvrir le module'}</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </div>
      </button>
    );
  };

  const renderCompactCard = (item: MenuItem) => {
    const Icon = item.icon;
    const isPdfAction = item.action === 'download-pdf';
    const title = isEn ? item.titleEn : item.titleFr;
    const desc = isEn ? item.descEn : item.descFr;

    return (
      <button
        key={item.id}
        type="button"
        disabled={isPdfAction && pdfAllBusy}
        onClick={() => handleOpenItem(item)}
        onMouseMove={handleHoloMove}
        onMouseLeave={handleHoloLeave}
        className={`astroma-holo-card relative overflow-hidden group text-left flex flex-col justify-between p-4 sm:p-5 rounded-2xl border transition-all duration-300 cursor-pointer min-h-[132px] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 disabled:cursor-wait ${
          isLight
            ? 'bg-white/90 border-slate-200 hover:border-cyan-400/70 text-slate-900'
            : 'bg-slate-950/75 border-slate-800/90 hover:border-cyan-400/50 text-slate-100'
        }`}
      >
        {isPdfAction && pdfAllBusy && (
          <span
            className="absolute inset-y-0 left-0 bg-emerald-500/15 transition-all duration-150 pointer-events-none"
            style={{ width: `${pdfAllPercent}%` }}
          />
        )}

        <div className="relative z-10 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isLight ? item.accentIconBgLight : item.accentIconBgDark
              }`}
            >
              {isPdfAction && pdfAllBusy ? (
                <Loader2 className={`w-4 h-4 animate-spin ${item.accentClass}`} />
              ) : isPdfAction && pdfAllDone ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Icon className={`w-4 h-4 ${item.accentClass}`} />
              )}
            </div>
            <ChevronRight
              className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                isLight
                  ? 'text-slate-300 group-hover:text-slate-700'
                  : 'text-slate-600 group-hover:text-slate-200'
              }`}
            />
          </div>

          <h3
            className={`font-orbitron font-semibold text-sm sm:text-[15px] leading-snug ${
              isLight ? 'text-slate-900' : 'text-slate-50'
            }`}
          >
            {title}
          </h3>

          <p
            className={`text-xs leading-relaxed mt-1.5 ${
              isLight ? 'text-slate-600' : 'text-slate-400'
            }`}
          >
            {isPdfAction && pdfAllBusy
              ? isEn
                ? `Building PDF… ${pdfAllProgress?.done ?? 0}/${pdfAllProgress?.total ?? 0}`
                : `Création du PDF… ${pdfAllProgress?.done ?? 0}/${pdfAllProgress?.total ?? 0}`
              : isPdfAction && pdfAllDone
                ? isEn
                  ? 'PDF downloaded!'
                  : 'PDF téléchargé !'
                : isPdfAction && pdfAllError
                  ? pdfAllError
                  : desc}
          </p>
        </div>
      </button>
    );
  };

  return (
    <div className="w-full flex-1 flex flex-col max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 z-20 hide-in-astrophoto">
      {/* HERO + NASA PICTURE OF THE DAY DIRECTLY ON THE MENU */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-10">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <p
            className={`text-xs font-medium tracking-wide mb-3 ${
              isLight ? 'text-slate-500' : 'text-slate-400'
            }`}
          >
            {isEn
              ? 'Solar System Observatory · NASA & CSA Data'
              : 'Observatoire du Système solaire · Données NASA & ASC'}
          </p>

          <h1
            className={`font-orbitron font-bold leading-tight tracking-tight text-balance ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
            style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.85rem)' }}
          >
            {isEn ? 'Explore the cosmos, calmly.' : 'Explorez le cosmos, simplement.'}
          </h1>

          <p
            className={`text-sm sm:text-base leading-relaxed mt-3 max-w-xl ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}
          >
            {isEn
              ? 'Travel across the Solar System in 3D, listen to each planet’s radio waves and orbital frequencies, explore NASA & CSA sheets, Greek mythology, and edit the complete PDF encyclopedia.'
              : 'Voyagez en 3D au cœur du Système solaire, écoutez les ondes radio et fréquences orbitales de chaque planète, explorez les fiches NASA et ASC, la mythologie grecque et l’encyclopédie PDF intégrale.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => {
                soundEngine.playWarpSound();
                onNavigate('simulation');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              <span>{isEn ? 'Start 3D Simulation' : 'Lancer la simulation 3D'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                onNavigate('pdf-studio');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                isLight
                  ? 'border-slate-300 bg-white/80 text-slate-800 hover:bg-slate-100'
                  : 'border-slate-700 bg-slate-900/60 text-slate-200 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Edit3 className="w-4 h-4 opacity-80" />
              <span>{isEn ? 'PDF Studio' : 'Atelier PDF'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setShowTutorial(true);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                isLight
                  ? 'border-cyan-300 bg-cyan-50/80 text-cyan-800 hover:bg-cyan-100'
                  : 'border-cyan-500/40 bg-cyan-950/40 text-cyan-200 hover:bg-cyan-900/50 hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-cyan-400" />
              <span>{isEn ? 'Tutorial' : 'Tutoriel'}</span>
            </button>

            <button
              type="button"
              disabled={pdfAllBusy}
              onClick={() => void handleExportCompletePdf()}
              className={`relative overflow-hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer disabled:cursor-wait ${
                pdfAllDone
                  ? 'text-emerald-400'
                  : pdfAllError
                    ? 'text-rose-400'
                    : isLight
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              {pdfAllBusy && (
                <span
                  className="absolute inset-y-0 left-0 bg-cyan-500/20 transition-all duration-150 pointer-events-none rounded-xl"
                  style={{ width: `${pdfAllPercent}%` }}
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {pdfAllBusy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="font-mono tabular-nums text-xs">
                      {pdfAllProgress?.done ?? 0}/{pdfAllProgress?.total ?? 0}
                    </span>
                  </>
                ) : pdfAllDone ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{isEn ? 'PDF downloaded' : 'PDF téléchargé'}</span>
                  </>
                ) : pdfAllError ? (
                  <span>{pdfAllError}</span>
                ) : (
                  <>
                    <FileDown className="w-4 h-4" />
                    <span>{isEn ? 'Download 1 full PDF' : 'Tout en 1 PDF'}</span>
                  </>
                )}
              </span>
            </button>
          </div>
        </div>

        {/* NASA Picture of the Day directly visible in the main menu */}
        <div className="lg:col-span-5">
          <MenuApodWidget variant="hero" onOpenResearch={() => onNavigate('nasa-news')} />
        </div>
      </section>

      {/* PINNED CELESTIAL FAVORITES QUICK ACCESS */}
      <section
        aria-label={isEn ? 'Pinned celestial favorites' : 'Astres favoris épinglés'}
        className={`mb-8 rounded-2xl border px-4 py-3.5 sm:px-5 transition-colors ${
          isLight
            ? 'bg-white/85 border-amber-200/90 shadow-xs'
            : 'bg-slate-950/65 border-amber-500/25'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Star
              className={`w-4 h-4 shrink-0 ${
                favoriteEntries.length > 0
                  ? 'text-amber-400 fill-amber-400'
                  : isLight
                    ? 'text-amber-500'
                    : 'text-amber-400/80'
              }`}
            />
            <h2
              className={`font-orbitron font-semibold text-xs sm:text-sm tracking-wide ${
                isLight ? 'text-slate-800' : 'text-slate-100'
              }`}
            >
              {isEn ? 'My Pinned Favorites' : 'Mes astres favoris'}
            </h2>
            {favoriteEntries.length > 0 && (
              <span
                className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded-md ${
                  isLight
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {favoriteEntries.length}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onNavigate('information');
            }}
            className={`inline-flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer ${
              isLight
                ? 'text-amber-700 hover:text-amber-900'
                : 'text-amber-300 hover:text-amber-200'
            }`}
          >
            <span>
              {favoriteEntries.length > 0
                ? isEn
                  ? 'Manage in sheets'
                  : 'Gérer dans les fiches'
                : isEn
                  ? 'Browse planetary sheets'
                  : 'Ouvrir les fiches planétaires'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {favoriteEntries.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {favoriteEntries.map((fav) => (
              <div
                key={fav.key}
                className={`inline-flex items-center rounded-xl border text-xs transition-all ${
                  isLight
                    ? 'bg-amber-50/70 border-amber-200 hover:border-amber-400 text-slate-800'
                    : 'bg-slate-900/80 border-amber-500/30 hover:border-amber-400/70 text-slate-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    if (onOpenInfoTarget) {
                      onOpenInfoTarget({ category: fav.category, id: fav.id });
                    } else {
                      onNavigate('information');
                    }
                  }}
                  className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 cursor-pointer"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-white/30"
                    style={{ backgroundColor: fav.color }}
                  />
                  <span className="font-orbitron font-semibold whitespace-nowrap">
                    {isEn ? fav.labelEn : fav.labelFr}
                  </span>
                  <span
                    className={`hidden sm:inline text-[10px] font-mono ${
                      isLight ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  >
                    {isEn ? fav.categoryLabelEn : fav.categoryLabelFr}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveFavorite(fav.key)}
                  aria-label={
                    isEn
                      ? `Unpin ${fav.labelEn} from favorites`
                      : `Retirer ${fav.labelFr} des favoris`
                  }
                  title={isEn ? 'Unpin favorite' : 'Retirer des favoris'}
                  className={`pr-2.5 pl-1 py-1.5 cursor-pointer transition-colors ${
                    isLight
                      ? 'text-slate-400 hover:text-rose-600'
                      : 'text-slate-500 hover:text-rose-400'
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p
            className={`text-xs mt-2 ${
              isLight ? 'text-slate-600' : 'text-slate-400'
            }`}
          >
            {isEn
              ? 'Pin planets, moons, stars, or galaxies from their info sheets to jump straight back here.'
              : 'Épinglez vos planètes, lunes, étoiles ou galaxies depuis leurs fiches pour y revenir en un clic depuis le menu.'}
          </p>
        )}
      </section>

      {/* FILTER BAR: "TOUT" FIRST + SEARCH */}
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-7 border-b ${
          isLight ? 'border-slate-200' : 'border-slate-800/80'
        }`}
      >
        <div
          className={`flex items-center gap-1 p-1 rounded-xl w-fit max-w-full overflow-x-auto ${
            isLight ? 'bg-slate-200/70' : 'bg-slate-900/70'
          }`}
          role="tablist"
          aria-label={isEn ? 'Module categories' : 'Catégories de modules'}
        >
          {tabs.map((tab) => {
            const active = !searchQuery.trim() && category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  soundEngine.playClickSound();
                  setSearchQuery('');
                  setCategory(tab.id);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? isLight
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'bg-slate-800 text-white'
                    : isLight
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono tabular-nums text-[11px] opacity-55">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quiet search input */}
        <div className="relative w-full md:w-64 shrink-0">
          <Search
            className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
              isLight ? 'text-slate-400' : 'text-slate-500'
            }`}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEn ? 'Find a section…' : 'Rechercher une section…'}
            className={`w-full pl-9 pr-8 py-2 rounded-xl border text-xs transition-colors focus:outline-none ${
              isLight
                ? 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500'
                : 'bg-slate-950/70 border-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-cyan-500/70'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
              aria-label={isEn ? 'Clear search' : 'Effacer la recherche'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* MODULE SECTIONS: ESSENTIALS LARGER & COLORED, OTHERS COMPACT & BALANCED */}
      {groupedSections.length > 0 ? (
        <div className="space-y-10">
          {groupedSections.map((group) => {
            const meta = sectionMeta[group.category];
            const isEssentials = group.category === 'essentials';
            const showHeading = category === 'all' || Boolean(searchQuery.trim());

            return (
              <section key={group.category}>
                {showHeading && (
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <h2
                      className={`font-orbitron font-semibold tracking-wide ${
                        isEssentials ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
                      } ${isLight ? 'text-slate-800' : 'text-slate-200'}`}
                    >
                      {isEn ? meta.labelEn : meta.labelFr}
                    </h2>
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        isLight ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {group.items.length}
                    </span>
                  </div>
                )}

                <div className={meta.gridClass}>
                  {group.items.map((item) =>
                    isEssentials ? renderEssentialCard(item) : renderCompactCard(item)
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div
          className={`rounded-2xl border p-10 text-center ${
            isLight
              ? 'bg-white border-slate-200 text-slate-600'
              : 'bg-slate-950/60 border-slate-800 text-slate-400'
          }`}
        >
          <p className="text-sm">
            {isEn
              ? `No module found for “${searchQuery}”.`
              : `Aucune section trouvée pour « ${searchQuery} ».`}
          </p>
        </div>
      )}

      {/* LEFT-EDGE RETRACTABLE HANDLE & SLIDE-OVER DRAWER FOR LIVE DATA, APOD & MISSIONS */}
      <button
        type="button"
        aria-expanded={showLivePanel}
        aria-controls="live-space-left-drawer"
        onClick={() => {
          soundEngine.playClickSound();
          setShowLivePanel((prev) => !prev);
        }}
        title={
          isEn
            ? 'Live space data, Picture of the Day & missions'
            : 'Données spatiales en direct, image du jour & missions'
        }
        className={`fixed left-0 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2 py-3.5 px-2 rounded-r-2xl border border-l-0 shadow-xl backdrop-blur-md transition-all cursor-pointer hide-in-astrophoto ${
          showLivePanel
            ? 'opacity-0 pointer-events-none -translate-x-full'
            : isLight
              ? 'bg-white/95 border-slate-300 text-slate-800 hover:bg-white hover:pl-3'
              : 'bg-slate-950/90 border-cyan-500/35 text-slate-100 hover:bg-slate-900 hover:border-cyan-400/70 hover:pl-3'
        }`}
      >
        <Activity
          className={`w-4 h-4 shrink-0 ${
            isLight ? 'text-cyan-600' : 'text-cyan-400'
          }`}
        />
        <span
          className="text-[10px] font-orbitron font-semibold tracking-widest uppercase select-none whitespace-nowrap"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          {isEn ? 'Live & Missions' : 'En direct & Missions'}
        </span>
        <ChevronRight
          className={`w-3.5 h-3.5 shrink-0 ${
            isLight ? 'text-slate-500' : 'text-cyan-300'
          }`}
        />
      </button>

      {/* Full-screen slide-over panel from the left at 70% opacity */}
      <aside
        id="live-space-left-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={
          isEn
            ? 'Live space data, Picture of the Day & missions'
            : 'Données spatiales en direct, image du jour & missions'
        }
        className={`fixed inset-0 z-50 w-full h-full flex flex-col backdrop-blur-md transition-all duration-300 ease-out hide-in-astrophoto ${
          showLivePanel
            ? 'translate-x-0 opacity-100'
            : '-translate-x-full opacity-0 pointer-events-none'
        } ${
          isLight
            ? 'bg-slate-50/70 text-slate-900'
            : 'bg-[#050814]/70 text-slate-100'
        }`}
      >
        {/* Sticky Header */}
        <div
          className={`border-b shrink-0 backdrop-blur-md ${
            isLight
              ? 'border-slate-300/70 bg-white/70'
              : 'border-slate-700/60 bg-slate-950/70'
          }`}
        >
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isLight ? 'bg-cyan-100 text-cyan-700' : 'bg-cyan-500/20 text-cyan-300'
                }`}
              >
                <Activity className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="font-orbitron font-bold text-sm sm:text-base truncate">
                  {isEn
                    ? 'Live space data, Picture of the Day & missions'
                    : 'Données spatiales en direct, image du jour & missions'}
                </h2>
                <p
                  className={`text-xs truncate ${
                    isLight ? 'text-slate-600' : 'text-slate-300'
                  }`}
                >
                  {isEn
                    ? 'NASA / NOAA alerts, real-time telemetry & daily objectives'
                    : 'Alertes NASA / NOAA, télémétrie en direct et objectifs du jour'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setShowLivePanel(false);
              }}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                isLight
                  ? 'border-slate-300 bg-white/80 text-slate-700 hover:bg-white hover:text-slate-900'
                  : 'border-slate-700 bg-slate-900/80 text-slate-200 hover:bg-slate-800 hover:text-white'
              }`}
              aria-label={isEn ? 'Collapse panel' : 'Fermer le volet'}
              title={isEn ? 'Collapse panel' : 'Fermer le volet'}
            >
              <PanelLeftClose className="w-4 h-4" />
              <span className="hidden sm:inline">
                {isEn ? 'Close' : 'Réduire'}
              </span>
            </button>
          </div>
        </div>

        {/* Full-width Scrollable Content (mounted lazily when opened) */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
          {showLivePanel && (
            <div className="max-w-7xl mx-auto w-full space-y-6 pb-8">
              <SolarFlareAlertWidget />
              <AstronomicalAlertsBanner
                onOpenSkyGuide={() => {
                  setShowLivePanel(false);
                  onNavigate('sky-guide');
                }}
              />
              <AstronomyStatsWidgets />
              <MenuApodWidget
                onOpenResearch={() => {
                  setShowLivePanel(false);
                  onNavigate('nasa-news');
                }}
              />
              <MissionBriefing
                onOpenLogbook={() => {
                  setShowLivePanel(false);
                  onNavigate('logbook');
                }}
                onExplorePlanet={(planetId) => {
                  setShowLivePanel(false);
                  if (onExplorePlanet) onExplorePlanet(planetId);
                  else onNavigate('exploration');
                }}
              />
              <HomeMissionsSection
                onNavigateView={(view) => {
                  setShowLivePanel(false);
                  onNavigate(view);
                }}
                onExplorePlanet={(planetId) => {
                  setShowLivePanel(false);
                  if (onExplorePlanet) onExplorePlanet(planetId);
                  else onNavigate('exploration');
                }}
              />
            </div>
          )}
        </div>
      </aside>

      {/* QUIET MINIMAL FOOTER */}
      <footer
        className={`mt-auto pt-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs select-none ${
          isLight ? 'text-slate-500' : 'text-slate-500'
        }`}
      >
        <div className="flex items-center gap-2">
          <span
            className={`font-orbitron font-semibold ${
              isLight ? 'text-slate-700' : 'text-slate-300'
            }`}
          >
            Astro-Ma
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {t('footerCredit')}
            <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>
              {t('footerCsaName')}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onOpenQuiz();
            }}
            className={`hover:underline transition-colors cursor-pointer ${
              isLight
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t('footerQuiz')}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onOpenPrivacy();
            }}
            className={`hover:underline transition-colors cursor-pointer ${
              isLight
                ? 'text-slate-600 hover:text-slate-900'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t('footerPrivacy')}
          </button>
        </div>
      </footer>

      <MenuTutorialModal
        isOpen={showTutorial}
        onClose={() => setShowTutorial(false)}
        onNavigate={onNavigate}
        onOpenLivePanel={() => setShowLivePanel(true)}
        onOpenQuiz={onOpenQuiz}
        onOpenAuth={openAuthModal}
      />
    </div>
  );
};
