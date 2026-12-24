import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Compass,
  Thermometer,
  Clock,
  Calendar,
  Orbit,
  Moon as MoonIcon,
  Wind,
  Sparkles,
  Volume2,
  Play,
  Pause,
  Square,
  Star,
  Globe,
  Disc,
  Flame,
  Copy,
  Check,
  X,
  Search,
  SlidersHorizontal,
  Wifi,
  WifiOff,
  Database,
  Download,
  Trash2,
  FileDown,
  Box,
} from 'lucide-react';
import { PLANETS_DATA, PlanetData } from '../data/solarSystemData';
import {
  InfographicCategory,
  CATEGORY_DEFINITIONS,
  COSMOS_INFOGRAPHICS,
  CosmosInfographicEntry,
} from '../data/cosmosInfographicsData';
import { CSA_MISSION_MILESTONES } from '../data/planetaryAtmosphereCsaData';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import { PlanetaryInfographicView } from './PlanetaryInfographicView';
import { CosmosInfographicPoster } from './CosmosInfographicPoster';
import { PlanetTemperatureChart } from './PlanetTemperatureChart';
import { GravityAttractionD3Chart } from './GravityAttractionD3Chart';
import { PlanetaryWeatherDashboard } from './PlanetaryWeatherDashboard';
import { PlanetaryAtmosphereComparisonPanel } from './PlanetaryAtmosphereComparisonPanel';
import { CsaMissionMilestonesPanel } from './CsaMissionMilestonesPanel';
import { useSpeechSynthesis } from '../utils/useSpeechSynthesis';
import { recordInfoSheetView } from '../data/careerChallengesData';
import {
  CSA_CATALOG_SCHEMA_VERSION,
  CachedCsaSheet,
  CsaOfflineCacheState,
  cacheAllCsaSheets,
  cacheSingleCsaSheet,
  clearCsaOfflineCache,
  formatBytesCompact,
  getAllCsaCatalogKeys,
  initCsaOfflineCache,
  removeCachedCsaSheet,
  setCsaOfflineModePreference,
} from '../utils/csaOfflineDb';
import {
  exportCsaPlanetSheetPdf,
  exportCosmosBodySheetPdf,
  loadImageAsPdfJpeg,
  PdfEmbeddedImage,
} from '../utils/pdfExporter';
import {
  exportCosmosBodyModelToGltf,
  exportPlanetModelToGltf,
} from '../utils/planetaryGltfExporter';
import { NasaBodyImageCard } from './NasaBodyImageCard';
import {
  ResolvedNasaBodyImage,
  fetchNasaBodyImage,
} from '../data/nasaBodyQueries';

import {
  FAVORITES_STORAGE_KEY,
  FAVORITES_UPDATED_EVENT,
  FavoriteQuickEntry,
  FavoriteTarget,
  readFavoriteKeys,
  resolveFavoriteEntries,
  writeFavoriteKeys,
} from '../utils/planetaryFavorites';

interface PlanetaryInfoModalProps {
  onBack: () => void;
  onExploreSurface?: (planetId: string) => void;
  initialTarget?: FavoriteTarget | null;
}

const CATEGORY_TABS: Array<{
  id: InfographicCategory;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'planets', icon: Globe },
  { id: 'dwarfPlanets', icon: Disc },
  { id: 'moons', icon: MoonIcon },
  { id: 'stars', icon: Star },
  { id: 'comets', icon: Flame },
  { id: 'galaxies', icon: Sparkles },
];

type BodyTypeFilter =
  | 'all'
  | 'tellurique'
  | 'gazeuse'
  | 'glace'
  | 'dwarfPlanets'
  | 'moons'
  | 'stars'
  | 'comets'
  | 'galaxies';

type BodySizeFilter = 'all' | 'small' | 'medium' | 'giant';
type BodyAtmoFilter = 'all' | 'none' | 'n2-o2' | 'co2' | 'h2-he' | 'plasma-ice';

const PLANET_DIAMETER_KM: Record<string, number> = {
  mercury: 4879,
  venus: 12104,
  earth: 12742,
  mars: 6779,
  jupiter: 139820,
  saturn: 116460,
  uranus: 50724,
  neptune: 49244,
};

function getPlanetAtmoBucket(id: string): BodyAtmoFilter {
  if (id === 'mercury') return 'none';
  if (id === 'venus' || id === 'mars') return 'co2';
  if (id === 'earth') return 'n2-o2';
  return 'h2-he';
}

function getCosmosSizeBucket(entry: CosmosInfographicEntry): BodySizeFilter {
  if (entry.category === 'stars' || entry.category === 'galaxies') return 'giant';
  if (entry.category === 'comets' || entry.category === 'dwarfPlanets') return 'small';
  if (entry.id === 'titan' || entry.id === 'ganymede') return 'small';
  return 'small';
}

function getCosmosAtmoBucket(entry: CosmosInfographicEntry): BodyAtmoFilter {
  if (entry.category === 'stars' || entry.category === 'galaxies' || entry.category === 'comets') {
    return 'plasma-ice';
  }
  if (entry.id === 'titan') return 'n2-o2';
  if (entry.id === 'pluto' || entry.id === 'triton' || entry.id === 'eris') return 'n2-o2';
  return 'none';
}

export const PlanetaryInfoModal: React.FC<PlanetaryInfoModalProps> = ({
  onBack,
  onExploreSurface,
  initialTarget,
}) => {
  const { language, t, effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [activeCategory, setActiveCategory] = useState<InfographicCategory>('planets');
  const [selectedPlanetId, setSelectedPlanetId] = useState<string>('mercury');
  const [selectedCosmosId, setSelectedCosmosId] = useState<Record<Exclude<InfographicCategory, 'planets'>, string>>({
    dwarfPlanets: 'pluto',
    moons: 'moon',
    stars: 'sun',
    comets: 'halley',
    galaxies: 'milky_way',
  });
  const [showFullImage, setShowFullImage] = useState<boolean>(false);
  const [copiedDesc, setCopiedDesc] = useState<boolean>(false);
  const [pdfExported, setPdfExported] = useState<boolean>(false);
  const [pdfGenerating, setPdfGenerating] = useState<boolean>(false);
  const [gltfExported, setGltfExported] = useState<boolean>(false);
  const [gltfGenerating, setGltfGenerating] = useState<boolean>(false);
  const [gltfError, setGltfError] = useState<string | null>(null);
  const [resolvedNasaImages, setResolvedNasaImages] = useState<Record<string, ResolvedNasaBodyImage | null>>({});
  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineCache, setOfflineCache] = useState<CsaOfflineCacheState>({
    sheets: {},
    engine: 'indexeddb',
    lastFullSyncAt: null,
    offlineModePreferred: false,
    totalSizeBytes: 0,
    cachedSchemaVersion: null,
    cachedPostersCount: 0,
  });
  const [isSyncingOffline, setIsSyncingOffline] = useState<boolean>(false);
  const [syncProgressText, setSyncProgressText] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<BodyTypeFilter>('all');
  const [sizeFilter, setSizeFilter] = useState<BodySizeFilter>('all');
  const [atmoFilter, setAtmoFilter] = useState<BodyAtmoFilter>('all');
  const [favoriteKeys, setFavoriteKeys] = useState<string[]>(() => readFavoriteKeys());

  // Apply deep-linked celestial target when opened from Main Menu favorites
  useEffect(() => {
    if (!initialTarget) return;
    setActiveCategory(initialTarget.category);
    if (initialTarget.category === 'planets') {
      if (PLANETS_DATA.some((p) => p.id === initialTarget.id)) {
        setSelectedPlanetId(initialTarget.id);
      }
    } else {
      const targetCat = initialTarget.category;
      if (COSMOS_INFOGRAPHICS[targetCat]?.some((entry) => entry.id === initialTarget.id)) {
        setSelectedCosmosId((prev) => ({
          ...prev,
          [targetCat]: initialTarget.id,
        }));
      }
    }
  }, [initialTarget]);

  // Keep favorites synced across tabs and components
  useEffect(() => {
    const handleStorage = (evt: StorageEvent) => {
      if (evt.key === FAVORITES_STORAGE_KEY) {
        setFavoriteKeys(readFavoriteKeys());
      }
    };
    const handleCustom = (evt: Event) => {
      const detail = (evt as CustomEvent<{ keys?: string[] }>).detail;
      if (Array.isArray(detail?.keys)) {
        setFavoriteKeys(detail.keys);
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(FAVORITES_UPDATED_EVENT, handleCustom);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(FAVORITES_UPDATED_EVENT, handleCustom);
    };
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsBrowserOnline(true);
    const handleOffline = () => setIsBrowserOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    let cancelled = false;
    initCsaOfflineCache()
      .then(async (state) => {
        if (cancelled) return;
        setOfflineCache(state);
        let clearedFlag = false;
        try {
          clearedFlag = window.localStorage.getItem('astroma_csa_cache_cleared_v1') === 'true';
        } catch {
          clearedFlag = false;
        }
        const isEmpty = Object.keys(state.sheets).length === 0;
        const isSchemaOutdated =
          !isEmpty && state.cachedSchemaVersion !== CSA_CATALOG_SCHEMA_VERSION;
        const isOnline = typeof navigator === 'undefined' || navigator.onLine;
        if (isOnline && !clearedFlag && (isEmpty || isSchemaOutdated)) {
          const warmed = await cacheAllCsaSheets(undefined, {
            includePostersInSwCache: false,
          });
          if (!cancelled) setOfflineCache(warmed);
        }
      })
      .catch(() => {
        // Keep live catalog usable if IndexedDB fails in restricted environments
      });

    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const isOfflineModeActive = !isBrowserOnline || offlineCache.offlineModePreferred;
  const totalCatalogCount = getAllCsaCatalogKeys().length;
  const cachedCount = Object.keys(offlineCache.sheets).length;

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'all' ||
    sizeFilter !== 'all' ||
    atmoFilter !== 'all';

  const unifiedFilteredBodies = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const results: Array<{
      key: string;
      category: InfographicCategory;
      id: string;
      labelFr: string;
      labelEn: string;
      subFr: string;
      subEn: string;
      color: string;
    }> = [];

    for (const p of PLANETS_DATA) {
      const km = PLANET_DIAMETER_KM[p.id] || 10000;
      const sBucket: BodySizeFilter = km < 6000 ? 'small' : km <= 20000 ? 'medium' : 'giant';
      const aBucket = getPlanetAtmoBucket(p.id);
      const tMatches = typeFilter === 'all' || typeFilter === p.type;
      const sMatches = sizeFilter === 'all' || sizeFilter === sBucket;
      const aMatches = atmoFilter === 'all' || atmoFilter === aBucket;
      const qMatches =
        !q ||
        p.frenchName.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.surfaceFeatures.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q);
      if (tMatches && sMatches && aMatches && qMatches) {
        results.push({
          key: `planets:${p.id}`,
          category: 'planets',
          id: p.id,
          labelFr: p.frenchName,
          labelEn: p.name,
          subFr: p.type === 'tellurique' ? 'Tellurique' : p.type === 'gazeuse' ? 'Gazeuse' : 'Glace',
          subEn: p.type === 'tellurique' ? 'Terrestrial' : p.type === 'gazeuse' ? 'Gas Giant' : 'Ice Giant',
          color: p.colors.primary,
        });
      }
    }

    const cosmosCats: Array<Exclude<InfographicCategory, 'planets'>> = [
      'dwarfPlanets',
      'moons',
      'stars',
      'comets',
      'galaxies',
    ];
    for (const cat of cosmosCats) {
      for (const item of COSMOS_INFOGRAPHICS[cat]) {
        const sBucket = getCosmosSizeBucket(item);
        const aBucket = getCosmosAtmoBucket(item);
        const tMatches = typeFilter === 'all' || typeFilter === cat;
        const sMatches = sizeFilter === 'all' || sizeFilter === sBucket;
        const aMatches = atmoFilter === 'all' || atmoFilter === aBucket;
        const qMatches =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.nameEn.toLowerCase().includes(q) ||
          item.classification.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        if (tMatches && sMatches && aMatches && qMatches) {
          results.push({
            key: `${cat}:${item.id}`,
            category: cat,
            id: item.id,
            labelFr: item.name,
            labelEn: item.nameEn,
            subFr: item.classification,
            subEn: item.classificationEn,
            color: item.accentColor,
          });
        }
      }
    }
    return results;
  }, [searchQuery, typeFilter, sizeFilter, atmoFilter]);

  const livePlanet =
    PLANETS_DATA.find((p) => p.id === selectedPlanetId) || PLANETS_DATA[0];

  const currentCosmosList: CosmosInfographicEntry[] =
    activeCategory === 'planets' ? [] : COSMOS_INFOGRAPHICS[activeCategory];

  const liveCosmosEntry: CosmosInfographicEntry | null =
    activeCategory === 'planets'
      ? null
      : currentCosmosList.find((item) => item.id === selectedCosmosId[activeCategory]) ||
        currentCosmosList[0];

  const activeCacheKey =
    activeCategory === 'planets'
      ? `planets:${livePlanet.id}`
      : liveCosmosEntry
      ? `${activeCategory}:${liveCosmosEntry.id}`
      : '';

  const cachedActiveSheet: CachedCsaSheet | undefined = activeCacheKey
    ? offlineCache.sheets[activeCacheKey]
    : undefined;

  const isCurrentSheetCached = Boolean(cachedActiveSheet);
  const isMissingOfflineSheet = !isBrowserOnline && !cachedActiveSheet;
  const isCachedRecordCurrent =
    Boolean(cachedActiveSheet) &&
    cachedActiveSheet?.schemaVersion === CSA_CATALOG_SCHEMA_VERSION;

  const currentPlanet: PlanetData =
    isOfflineModeActive && cachedActiveSheet?.planetData && isCachedRecordCurrent
      ? {
          ...livePlanet,
          ...cachedActiveSheet.planetData,
          colors: cachedActiveSheet.planetData.colors || livePlanet.colors,
          highlights:
            Array.isArray(cachedActiveSheet.planetData.highlights) &&
            cachedActiveSheet.planetData.highlights.length > 0
              ? cachedActiveSheet.planetData.highlights
              : livePlanet.highlights,
          image:
            cachedActiveSheet.cachedImageDataUrl ||
            livePlanet.image ||
            cachedActiveSheet.planetData.image,
        }
      : livePlanet;

  const currentCosmosEntry: CosmosInfographicEntry | null =
    isOfflineModeActive &&
    cachedActiveSheet?.cosmosEntry &&
    liveCosmosEntry &&
    isCachedRecordCurrent
      ? {
          ...liveCosmosEntry,
          ...cachedActiveSheet.cosmosEntry,
          metrics:
            Array.isArray(cachedActiveSheet.cosmosEntry.metrics) &&
            cachedActiveSheet.cosmosEntry.metrics.length > 0
              ? cachedActiveSheet.cosmosEntry.metrics
              : liveCosmosEntry.metrics,
          highlights:
            Array.isArray(cachedActiveSheet.cosmosEntry.highlights) &&
            cachedActiveSheet.cosmosEntry.highlights.length > 0
              ? cachedActiveSheet.cosmosEntry.highlights
              : liveCosmosEntry.highlights,
          highlightsEn:
            Array.isArray(cachedActiveSheet.cosmosEntry.highlightsEn) &&
            cachedActiveSheet.cosmosEntry.highlightsEn.length > 0
              ? cachedActiveSheet.cosmosEntry.highlightsEn
              : liveCosmosEntry.highlightsEn,
          posterImage:
            liveCosmosEntry.posterImage ||
            cachedActiveSheet.cosmosEntry.posterImage,
        }
      : liveCosmosEntry;

  const {
    isSupported: isSpeechSupported,
    isPlaying: isVoicePlaying,
    isPaused: isVoicePaused,
    currentId: voiceId,
    speak: speakVoice,
    togglePauseResume,
    stop: stopVoice,
    speechRate,
    setRate: setSpeechRate,
    currentChunk,
    totalChunks,
  } = useSpeechSynthesis();

  useEffect(() => {
    setCopiedDesc(false);
    const viewedId =
      activeCategory === 'planets'
        ? `planets:${selectedPlanetId}`
        : currentCosmosEntry
        ? `${activeCategory}:${currentCosmosEntry.id}`
        : '';
    if (viewedId) {
      recordInfoSheetView(viewedId);
    }
  }, [activeCategory, selectedPlanetId, selectedCosmosId, currentCosmosEntry]);

  const activeFavoriteKey =
    activeCategory === 'planets'
      ? `planets:${currentPlanet.id}`
      : currentCosmosEntry
      ? `${activeCategory}:${currentCosmosEntry.id}`
      : '';

  const isCurrentFavorite = activeFavoriteKey ? favoriteKeys.includes(activeFavoriteKey) : false;

  const toggleFavoriteKey = (key: string) => {
    if (!key) return;
    soundEngine.playClickSound();
    const next = favoriteKeys.includes(key)
      ? favoriteKeys.filter((k) => k !== key)
      : [...favoriteKeys, key];
    setFavoriteKeys(next);
    writeFavoriteKeys(next);
  };

  const resolvedFavorites: FavoriteQuickEntry[] = resolveFavoriteEntries(favoriteKeys);

  useEffect(() => {
    return () => {
      stopVoice();
    };
  }, [stopVoice]);

  const activeAudioId =
    activeCategory === 'planets'
      ? `planet-${selectedPlanetId}`
      : `cosmos-${activeCategory}-${currentCosmosEntry?.id || ''}`;

  const isCurrentSpeaking = isVoicePlaying && voiceId === activeAudioId;
  const isCurrentPaused = isCurrentSpeaking && isVoicePaused;

  const planetDisplayName = isEn ? currentPlanet.name : currentPlanet.frenchName;
  const planetTypeLabel = isEn
    ? currentPlanet.type === 'tellurique'
      ? t('typeTerrestrial')
      : currentPlanet.type === 'gazeuse'
      ? t('typeGasGiant')
      : t('typeIceGiant')
    : currentPlanet.type === 'tellurique'
    ? 'Planète tellurique (rocheuse)'
    : currentPlanet.type === 'gazeuse'
    ? 'Géante gazeuse'
    : 'Géante de glaces';

  const distanceStr = isEn
    ? currentPlanet.distanceFromEarthStrEn ||
      currentPlanet.distanceFromEarthStr
        .replace('De', 'From')
        .replace('à', 'to')
        .replace('millions de km', 'million km')
        .replace('milliards de km', 'billion km')
        .replace('milliard de km', 'billion km')
        .replace('Notre berceau spatial', 'Our home cradle')
    : currentPlanet.distanceFromEarthStr;

  const surfaceDesc = isEn
    ? currentPlanet.surfaceFeaturesEn || currentPlanet.surfaceFeatures
    : currentPlanet.surfaceFeatures;

  const yearStr = isEn
    ? currentPlanet.yearDurationEn ||
      currentPlanet.yearDuration
        .replace('jours terrestres', 'Earth days')
        .replace('années terrestres', 'Earth years')
        .replace('jours', 'days')
    : currentPlanet.yearDuration;

  const dayStr = isEn
    ? currentPlanet.dayDurationEn ||
      currentPlanet.dayDuration
        .replace('jours terrestres', 'Earth days')
        .replace('heures', 'hours')
        .replace('minutes', 'minutes')
        .replace('secondes', 'seconds')
    : currentPlanet.dayDuration;

  const sizeRatioStr = isEn
    ? currentPlanet.diameterRatioEn ||
      currentPlanet.diameterRatio
        .replace('de la taille de la Terre', 'size of Earth')
        .replace('fois la taille de la Terre', 'times size of Earth')
        .replace('fois plus petite que la Terre', 'times smaller than Earth')
        .replace('Taille de référence', 'Reference size')
    : currentPlanet.diameterRatio;

  const highlightsList =
    isEn && currentPlanet.highlightsEn
      ? currentPlanet.highlightsEn
      : currentPlanet.highlights;

  const csaUrl = isEn
    ? currentPlanet.ascUrlEn ||
      currentPlanet.ascUrl
        .replace('/fra/', '/eng/')
        .replace('/systeme-solaire/', '/astronomy/solar-system/')
    : currentPlanet.ascUrl;

  const handleToggleSpeech = () => {
    soundEngine.playClickSound();
    if (voiceId === activeAudioId && isVoicePlaying) {
      togglePauseResume();
      return;
    }

    let narrationText = '';
    if (activeCategory === 'planets') {
      narrationText = isEn
        ? `Astronomical observation dossier: ${planetDisplayName}. Classification: ${planetTypeLabel}. Distance from Earth: ${distanceStr}. Orbital revolution period: ${yearStr}. Sidereal day rotation: ${dayStr}. Average surface temperature: ${currentPlanet.avgTemp}. Natural satellites: ${currentPlanet.moonsCount} moons. Size ratio compared to Earth: ${sizeRatioStr}. ${
            currentPlanet.windSpeed
              ? `Atmospheric wind speeds: ${
                  currentPlanet.windSpeedEn || currentPlanet.windSpeed
                }. `
              : ''
          }Physical characteristics: ${surfaceDesc}. Highlights: ${highlightsList.join('. ')}.`
        : `Fiche d'observation astronomique : ${planetDisplayName}. Classification : ${planetTypeLabel}. Distance par rapport à la Terre : ${distanceStr}. Révolution orbitale : ${yearStr}. Rotation sidérale : ${dayStr}. Température moyenne : ${currentPlanet.avgTemp}. Satellites naturels : ${currentPlanet.moonsCount} lunes. Rapport de taille : ${sizeRatioStr}. ${
            currentPlanet.windSpeed ? `Vents atmosphériques : ${currentPlanet.windSpeed}. ` : ''
          }Caractéristiques : ${surfaceDesc}. Points scientifiques : ${highlightsList.join('. ')}.`;
    } else if (currentCosmosEntry) {
      const e = currentCosmosEntry;
      const eName = isEn ? e.nameEn : e.name;
      const eClass = isEn ? e.classificationEn : e.classification;
      const eDist = isEn ? e.distanceLabelEn : e.distanceLabel;
      const eDesc = isEn ? e.descriptionEn : e.description;
      const eHl = isEn ? e.highlightsEn : e.highlights;
      narrationText = isEn
        ? `Astronomical infographic: ${eName}. Classification: ${eClass}. Location: ${eDist}. ${eDesc} Key facts: ${eHl.join('. ')}.`
        : `Infographie astronomique : ${eName}. Classification : ${eClass}. Localisation : ${eDist}. ${eDesc} Faits marquants : ${eHl.join('. ')}.`;
    }

    if (!narrationText) return;
    speakVoice({
      id: activeAudioId,
      text: narrationText,
      lang: language,
      rate: speechRate,
    });
  };

  const catDef = CATEGORY_DEFINITIONS[activeCategory];

  return (
    <div className="w-full flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      {/* Top Bar with back to menu */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b ${
          isLight ? 'border-slate-300' : 'border-red-900/40'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              stopVoice();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md ${
              isLight
                ? 'bg-white/90 border-slate-300 text-slate-800 hover:border-red-500 hover:text-red-600'
                : 'bg-slate-900/80 border-slate-700/80 hover:border-red-400 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-red-400 group-hover:-translate-x-1 transition-transform" />
            <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">
              {t('backToMenu')}
            </span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <span className="text-xs font-bold tracking-widest text-red-400 uppercase font-orbitron">
              {t('infoSectionTag')}
            </span>
            <h2
              className={`text-lg sm:text-xl font-black font-orbitron ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isEn ? 'COSMIC INFOGRAPHICS & DOSSIERS' : 'INFOGRAPHIES & FICHES COSMIQUES'}
            </h2>
          </div>
        </div>

        {/* Dynamic Category Attribution & Connection Indicator */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs ${
              isLight
                ? 'bg-red-50 border-red-300 text-red-800'
                : 'bg-red-950/50 border-red-500/30 text-red-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-red-400" />
            <span>{isEn ? catDef.accentBadgeEn : catDef.accentBadgeFr}</span>
          </div>
        </div>
      </div>

      {/* Offline Mode & IndexedDB Cache Bar for Canadian Space Agency (CSA) Sheets */}
      <div
        className={`mb-4 p-3.5 rounded-2xl border flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
          isOfflineModeActive
            ? isLight
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-amber-950/30 border-amber-500/45 text-amber-100'
            : isLight
            ? 'bg-white border-slate-200 text-slate-800'
            : 'bg-[#0b101d] border-slate-800 text-slate-200'
        }`}
      >
        <div className="flex items-start sm:items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
              isOfflineModeActive
                ? 'bg-amber-500/20 border-amber-400/60 text-amber-400'
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
            }`}
          >
            {isOfflineModeActive ? (
              <WifiOff className="w-4 h-4" />
            ) : (
              <Wifi className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-orbitron font-bold">
              <span>
                {isOfflineModeActive
                  ? isEn
                    ? 'Offline Mode Active — Reading CSA Sheets from IndexedDB'
                    : 'Mode Hors-Ligne Actif — Lecture des fiches ASC depuis IndexedDB'
                  : isEn
                  ? 'CSA Offline Cache Ready (IndexedDB)'
                  : 'Cache Hors-Ligne ASC / CSA (IndexedDB)'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400 mt-0.5 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Database className="w-3 h-3 text-cyan-400" />
                {cachedCount}/{totalCatalogCount} {isEn ? 'CSA sheets cached' : 'fiches en cache'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatBytesCompact(offlineCache.totalSizeBytes, isEn)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {offlineCache.cachedPostersCount}/{totalCatalogCount}{' '}
                {isEn ? 'posters cached' : 'affiches hors-ligne'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {offlineCache.engine === 'indexeddb' ? 'IndexedDB' : 'LocalStorage'}
              </span>
              {syncProgressText && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-cyan-400">{syncProgressText}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isSyncingOffline || !isBrowserOnline}
            onClick={async () => {
              soundEngine.playClickSound();
              try {
                window.localStorage.removeItem('astroma_csa_cache_cleared_v1');
              } catch {
                // ignore storage errors
              }
              setIsSyncingOffline(true);
              try {
                const updated = await cacheAllCsaSheets(
                  (done, total) => {
                    setSyncProgressText(`${done}/${total}`);
                  },
                  { includePostersInSwCache: true }
                );
                setOfflineCache(updated);
                setSyncProgressText(
                  isEn
                    ? 'All sheets & posters cached'
                    : 'Fiches et affiches en cache !'
                );
                setTimeout(() => setSyncProgressText(null), 2600);
              } finally {
                setIsSyncingOffline(false);
              }
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-orbitron font-semibold cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-800 hover:border-cyan-500'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400'
            }`}
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              {isSyncingOffline
                ? isEn
                  ? 'Caching...'
                  : 'Mise en cache...'
                : isEn
                ? 'Cache All CSA Sheets'
                : 'Tout mettre en cache'}
            </span>
          </button>

          {cachedCount > 0 && (
            <button
              type="button"
              disabled={isSyncingOffline}
              onClick={async () => {
                soundEngine.playClickSound();
                try {
                  window.localStorage.setItem('astroma_csa_cache_cleared_v1', 'true');
                } catch {
                  // ignore storage errors
                }
                const cleared = await clearCsaOfflineCache();
                setOfflineCache(cleared);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-orbitron cursor-pointer transition-colors ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-600 hover:text-red-600 hover:border-red-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40'
              }`}
              title={isEn ? 'Clear IndexedDB offline cache' : 'Vider le cache IndexedDB'}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isEn ? 'Clear' : 'Vider'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={async () => {
              soundEngine.playClickSound();
              const nextPref = !offlineCache.offlineModePreferred;
              await setCsaOfflineModePreference(nextPref);
              setOfflineCache((prev) => ({
                ...prev,
                offlineModePreferred: nextPref,
              }));
            }}
            aria-pressed={isOfflineModeActive}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-orbitron font-bold cursor-pointer transition-colors ${
              isOfflineModeActive
                ? 'bg-amber-600 border-amber-400 text-white'
                : isLight
                ? 'bg-slate-100 border-slate-300 text-slate-800 hover:border-amber-400'
                : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
            }`}
          >
            {isOfflineModeActive ? (
              <WifiOff className="w-3.5 h-3.5" />
            ) : (
              <Wifi className="w-3.5 h-3.5" />
            )}
            <span>
              {isOfflineModeActive
                ? isEn
                  ? 'Exit Offline Mode'
                  : 'Quitter Hors-Ligne'
                : isEn
                ? 'Offline Mode'
                : 'Mode Hors-Ligne'}
            </span>
          </button>
        </div>
      </div>

      {/* Dynamic Cross-Catalog Search & Categorization Filter Toolbar */}
      <div
        className={`mb-4 p-3.5 rounded-2xl border space-y-3 ${
          isLight ? 'bg-white border-slate-200 shadow-xs' : 'bg-[#0b101d] border-slate-800'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isEn
                  ? 'Search planet, moon, star, galaxy, or surface...'
                  : 'Rechercher une planète, lune, étoile, comète, galaxie...'
              }
              className={`w-full pl-9 pr-8 py-2 rounded-xl border text-xs outline-none ${
                isLight
                  ? 'bg-slate-50 border-slate-300 text-slate-900 focus:border-red-500'
                  : 'bg-slate-950 border-slate-700 text-slate-100 focus:border-red-400'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Effacer recherche"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1 text-slate-400">
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as BodyTypeFilter)}
              aria-label={isEn ? 'Filter by type' : 'Filtrer par type'}
              className={`px-2.5 py-2 rounded-xl border text-xs cursor-pointer ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-800' : 'bg-slate-950 border-slate-700 text-slate-200'
              }`}
            >
              <option value="all">{isEn ? 'All Types' : 'Tous types'}</option>
              <option value="tellurique">{isEn ? 'Terrestrial Planets' : 'Planètes Telluriques'}</option>
              <option value="gazeuse">{isEn ? 'Gas Giants' : 'Géantes Gazeuses'}</option>
              <option value="glace">{isEn ? 'Ice Giants' : 'Géantes de Glaces'}</option>
              <option value="dwarfPlanets">{isEn ? 'Dwarf Planets' : 'Planètes Naines'}</option>
              <option value="moons">{isEn ? 'Natural Moons' : 'Lunes'}</option>
              <option value="stars">{isEn ? 'Stars' : 'Étoiles'}</option>
              <option value="comets">{isEn ? 'Comets' : 'Comètes'}</option>
              <option value="galaxies">{isEn ? 'Galaxies' : 'Galaxies'}</option>
            </select>

            <select
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value as BodySizeFilter)}
              aria-label={isEn ? 'Filter by size' : 'Filtrer par taille'}
              className={`px-2.5 py-2 rounded-xl border text-xs cursor-pointer ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-800' : 'bg-slate-950 border-slate-700 text-slate-200'
              }`}
            >
              <option value="all">{isEn ? 'All Sizes' : 'Toutes tailles'}</option>
              <option value="small">{isEn ? 'Small (< 6,000 km)' : 'Petit (< 6 000 km)'}</option>
              <option value="medium">{isEn ? 'Earth-scale (6k–20k km)' : 'Moyen (6 000–20 000 km)'}</option>
              <option value="giant">{isEn ? 'Giant / Stellar (> 20k km)' : 'Géant / Stellaire (> 20 000 km)'}</option>
            </select>

            <select
              value={atmoFilter}
              onChange={(e) => setAtmoFilter(e.target.value as BodyAtmoFilter)}
              aria-label={isEn ? 'Filter by atmospheric composition' : 'Filtrer par atmosphère'}
              className={`px-2.5 py-2 rounded-xl border text-xs cursor-pointer ${
                isLight ? 'bg-slate-50 border-slate-300 text-slate-800' : 'bg-slate-950 border-slate-700 text-slate-200'
              }`}
            >
              <option value="all">{isEn ? 'All Atmospheres' : 'Toutes atmosphères'}</option>
              <option value="none">{isEn ? 'Airless / Trace Exosphere' : 'Sans atmosphère / Exosphère'}</option>
              <option value="n2-o2">{isEn ? 'Nitrogen / Oxygen / Methane' : 'Azote (N₂) / Oxygène / CH₄'}</option>
              <option value="co2">{isEn ? 'Carbon Dioxide (CO₂)' : 'Dioxyde de Carbone (CO₂)'}</option>
              <option value="h2-he">{isEn ? 'Hydrogen / Helium (H₂-He)' : 'Hydrogène / Hélium (H₂-He)'}</option>
              <option value="plasma-ice">{isEn ? 'Stellar Plasma / Coma' : 'Plasma Stellaire / Coma glacée'}</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setSearchQuery('');
                  setTypeFilter('all');
                  setSizeFilter('all');
                  setAtmoFilter('all');
                }}
                className="px-2.5 py-2 rounded-xl border border-red-500/40 text-red-400 hover:bg-red-500/10 text-xs font-mono cursor-pointer"
              >
                {isEn ? 'Reset' : 'Réinitialiser'}
              </button>
            )}
          </div>
        </div>

        {hasActiveFilters && (
          <div className="pt-2 border-t border-slate-800/30">
            <div className="text-[11px] font-mono text-slate-400 mb-2">
              {unifiedFilteredBodies.length}{' '}
              {isEn ? 'matching celestial body(ies):' : 'corps céleste(s) correspondant(s) :'}
            </div>
            {unifiedFilteredBodies.length === 0 ? (
              <div className="text-xs text-slate-400 py-1">
                {isEn ? 'No celestial body matches your active filters.' : 'Aucun astre ne correspond à ces critères.'}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                {unifiedFilteredBodies.map((entry) => {
                  const isCurrent =
                    activeCategory === entry.category &&
                    (entry.category === 'planets'
                      ? selectedPlanetId === entry.id
                      : selectedCosmosId[entry.category] === entry.id);
                  return (
                    <button
                      key={entry.key}
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        if (isVoicePlaying) stopVoice();
                        setActiveCategory(entry.category);
                        if (entry.category === 'planets') {
                          setSelectedPlanetId(entry.id);
                        } else {
                          const catKey = entry.category;
                          setSelectedCosmosId((prev) => ({
                            ...prev,
                            [catKey]: entry.id,
                          }));
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-orbitron cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-red-600 text-white border-red-400 font-bold'
                          : isLight
                            ? 'bg-slate-50 border-slate-300 text-slate-800 hover:border-red-400'
                            : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-red-400'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span>{isEn ? entry.labelEn : entry.labelFr}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Category Switcher Bar: Planètes, Planètes Naines, Lunes, Étoiles, Comètes, Galaxies */}
      <div className="flex items-center gap-2 pb-3 mb-4 overflow-x-auto no-scrollbar">
        {CATEGORY_TABS.map(({ id, icon: Icon }) => {
          const isActive = activeCategory === id;
          const def = CATEGORY_DEFINITIONS[id];
          const count =
            id === 'planets' ? PLANETS_DATA.length : COSMOS_INFOGRAPHICS[id].length;

          return (
            <button
              key={id}
              onClick={() => {
                soundEngine.playClickSound();
                if (isVoicePlaying) stopVoice();
                setActiveCategory(id);
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-orbitron text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border ${
                isActive
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white border-red-400 shadow-lg glow-red'
                  : isLight
                  ? 'bg-white text-slate-700 border-slate-300 hover:border-red-400'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-red-500/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{isEn ? def.titleEn : def.titleFr}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                  isActive
                    ? 'bg-black/25 text-white'
                    : isLight
                    ? 'bg-slate-100 text-slate-600'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Educational definition banner for active category */}
      <div
        className={`mb-5 p-4 sm:p-5 rounded-2xl border shadow-xl backdrop-blur-md ${
          isLight
            ? 'bg-gradient-to-r from-red-50 via-white to-red-50 border-red-200'
            : 'bg-gradient-to-r from-red-950/70 via-slate-900/90 to-red-950/70 border-red-500/40'
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-red-950 border border-red-400/50 flex items-center justify-center text-red-300 shrink-0 mt-0.5">
            <Orbit className="w-5 h-5" />
          </div>
          <div>
            <h3
              className={`text-xs font-bold uppercase tracking-widest font-orbitron mb-1.5 ${
                isLight ? 'text-red-700' : 'text-red-300'
              }`}
            >
              {isEn ? catDef.defTitleEn : catDef.defTitleFr}
            </h3>
            <p
              className={`text-xs sm:text-sm leading-relaxed font-normal ${
                isLight ? 'text-slate-700' : 'text-slate-200'
              }`}
            >
              {isEn ? catDef.defTextEn : catDef.defTextFr}
            </p>
          </div>
        </div>
      </div>

      {/* Saved Favorites Quick-Access Strip */}
      {resolvedFavorites.length > 0 && (
        <div
          className={`mb-5 px-4 py-3 rounded-xl border flex flex-wrap items-center gap-2 ${
            isLight
              ? 'bg-amber-50/90 border-amber-200 text-amber-950'
              : 'bg-amber-950/25 border-amber-500/35 text-amber-100'
          }`}
        >
          <div className="flex items-center gap-1.5 mr-1">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="font-orbitron text-[11px] font-bold uppercase tracking-wider">
              {isEn ? 'My Favorites' : 'Mes favoris'}
            </span>
            <span
              className={`font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded ${
                isLight ? 'bg-amber-200/80 text-amber-900' : 'bg-amber-500/20 text-amber-300'
              }`}
            >
              {resolvedFavorites.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {resolvedFavorites.map((fav) => {
              const isCurrent =
                activeCategory === fav.category &&
                (fav.category === 'planets'
                  ? selectedPlanetId === fav.id
                  : selectedCosmosId[fav.category] === fav.id);

              return (
                <div
                  key={fav.key}
                  className={`inline-flex items-center rounded-lg border text-xs font-orbitron transition-all ${
                    isCurrent
                      ? 'bg-amber-500 text-slate-950 border-amber-300 font-bold shadow-sm'
                      : isLight
                      ? 'bg-white border-amber-300 text-slate-800 hover:border-amber-500'
                      : 'bg-slate-900/90 border-amber-500/30 text-amber-100 hover:border-amber-400'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      if (isVoicePlaying) stopVoice();
                      setActiveCategory(fav.category);
                      if (fav.category === 'planets') {
                        setSelectedPlanetId(fav.id);
                      } else {
                        const cosmosCat = fav.category;
                        setSelectedCosmosId((prev) => ({
                          ...prev,
                          [cosmosCat]: fav.id,
                        }));
                      }
                    }}
                    className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 cursor-pointer"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: fav.color }}
                    />
                    <span>{isEn ? fav.labelEn : fav.labelFr}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavoriteKey(fav.key)}
                    aria-label={isEn ? 'Remove from favorites' : 'Retirer des favoris'}
                    title={isEn ? 'Remove from favorites' : 'Retirer des favoris'}
                    className={`pr-2 pl-1 py-1 cursor-pointer transition-opacity opacity-70 hover:opacity-100 ${
                      isCurrent ? 'text-slate-900' : 'text-slate-400 hover:text-red-400'
                    }`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Object Selector Pills for Active Category */}
      <div className="flex items-center gap-2 pb-3 mb-6 overflow-x-auto no-scrollbar">
        {activeCategory === 'planets'
          ? PLANETS_DATA.map((planet) => {
              const isSelected = planet.id === selectedPlanetId;
              const isFav = favoriteKeys.includes(`planets:${planet.id}`);
              const label = isEn ? planet.name : planet.frenchName;
              return (
                <button
                  key={planet.id}
                  onClick={() => {
                    soundEngine.playClickSound();
                    if (isVoicePlaying) stopVoice();
                    setSelectedPlanetId(planet.id);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-orbitron text-xs font-semibold tracking-wider uppercase whitespace-nowrap transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-red-600 text-white border-red-400 glow-red shadow-lg scale-105'
                      : isLight
                      ? 'bg-white text-slate-700 border-slate-300 hover:border-red-400 hover:bg-red-50'
                      : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:border-red-500/50 hover:bg-slate-800/80'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: planet.colors.primary }}
                  />
                  <span>{label}</span>
                  {isFav && (
                    <Star
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected
                          ? 'text-amber-300 fill-amber-300'
                          : 'text-amber-400 fill-amber-400'
                      }`}
                    />
                  )}
                </button>
              );
            })
          : currentCosmosList.map((item) => {
              const isSelected = item.id === currentCosmosEntry?.id;
              const isFav = favoriteKeys.includes(`${activeCategory}:${item.id}`);
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    soundEngine.playClickSound();
                    if (isVoicePlaying) stopVoice();
                    setSelectedCosmosId((prev) => ({
                      ...prev,
                      [activeCategory]: item.id,
                    }));
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-orbitron text-xs font-semibold tracking-wider uppercase whitespace-nowrap transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-red-600 text-white border-red-400 glow-red shadow-lg scale-105'
                      : isLight
                      ? 'bg-white text-slate-700 border-slate-300 hover:border-red-400 hover:bg-red-50'
                      : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:border-red-500/50 hover:bg-slate-800/80'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.accentColor }}
                  />
                  <span>{isEn ? item.nameEn : item.name}</span>
                  {isFav && (
                    <Star
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected
                          ? 'text-amber-300 fill-amber-300'
                          : 'text-amber-400 fill-amber-400'
                      }`}
                    />
                  )}
                </button>
              );
            })}
      </div>

      {/* Main Sheet Layout: Left Infographic Poster + Right Scientific Details */}
      {isMissingOfflineSheet ? (
        <div
          className={`p-8 rounded-2xl border text-center space-y-4 ${
            isLight ? 'bg-white border-amber-300 text-slate-800' : 'bg-slate-900/85 border-amber-500/40 text-slate-100'
          }`}
        >
          <WifiOff className="w-10 h-10 text-amber-400 mx-auto" />
          <h3 className="text-lg font-orbitron font-bold">
            {isEn
              ? 'This CSA sheet is not yet stored in IndexedDB'
              : 'Cette fiche de l’ASC n’est pas encore enregistrée dans IndexedDB'}
          </h3>
          <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
            {isEn
              ? 'Offline Mode is currently active. Select one of your cached CSA sheets below or return online to cache all dossiers.'
              : 'Le Mode Hors-Ligne est activé. Sélectionnez une fiche déjà mise en cache ci-dessous ou reconnectez-vous pour synchroniser l’ensemble du catalogue.'}
          </p>
          {cachedCount > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              {Object.values(offlineCache.sheets)
                .slice(0, 10)
                .map((sheet) => (
                  <button
                    key={sheet.key}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setActiveCategory(sheet.category);
                      if (sheet.category === 'planets') {
                        setSelectedPlanetId(sheet.id);
                      } else {
                        const cCat = sheet.category;
                        setSelectedCosmosId((prev) => ({
                          ...prev,
                          [cCat]: sheet.id,
                        }));
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-xs font-orbitron font-semibold cursor-pointer"
                  >
                    {isEn ? sheet.titleEn : sheet.titleFr}
                  </button>
                ))}
            </div>
          )}
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          {activeCategory === 'planets' ? (
            <>
              <PlanetaryInfographicView
                planet={currentPlanet}
                language={language}
                onExpandLightbox={() => setShowFullImage(true)}
              />
              <NasaBodyImageCard
                bodyId={currentPlanet.id}
                bodyNameFr={currentPlanet.frenchName}
                bodyNameEn={currentPlanet.name}
                accentHex="#ef4444"
                isLight={isLight}
                isEn={isEn}
                onImageResolved={(img) => {
                  setResolvedNasaImages((prev) =>
                    prev[currentPlanet.id]?.imageUrl === img?.imageUrl
                      ? prev
                      : { ...prev, [currentPlanet.id]: img }
                  );
                }}
              />
              <p className="text-[11px] text-slate-400 italic text-center">
                {t('sourceCsa')}
              </p>
            </>
          ) : currentCosmosEntry ? (
            <>
              <CosmosInfographicPoster
                entry={currentCosmosEntry}
                language={language}
                onExpandLightbox={() => setShowFullImage(true)}
              />
              <NasaBodyImageCard
                bodyId={currentCosmosEntry.id}
                bodyNameFr={currentCosmosEntry.name}
                bodyNameEn={currentCosmosEntry.nameEn}
                accentHex={currentCosmosEntry.accentColor || '#ef4444'}
                isLight={isLight}
                isEn={isEn}
                onImageResolved={(img) => {
                  setResolvedNasaImages((prev) =>
                    prev[currentCosmosEntry.id]?.imageUrl === img?.imageUrl
                      ? prev
                      : { ...prev, [currentCosmosEntry.id]: img }
                  );
                }}
              />
              <p className="text-[11px] text-slate-400 italic text-center">
                {currentCosmosEntry.officialSourceName} — {isEn ? 'Scientific Infographic & NASA Image' : 'Infographie Scientifique & Image NASA'}
              </p>
            </>
          ) : null}
        </div>

        {/* Right Column */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Card: Header & Voice Synthesis */}
          <div
            className={`p-6 rounded-2xl border backdrop-blur-md shadow-xl ${
              isLight
                ? 'bg-white/95 border-red-200'
                : 'bg-slate-900/80 border-red-500/30'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs uppercase font-orbitron tracking-widest text-red-500 font-bold">
                {activeCategory === 'planets'
                  ? planetTypeLabel
                  : isEn
                  ? currentCosmosEntry?.classificationEn
                  : currentCosmosEntry?.classification}
              </span>
              <span
                className={`text-xs font-orbitron ${
                  isLight ? 'text-slate-500' : 'text-slate-400'
                }`}
              >
                {activeCategory === 'planets'
                  ? `${t('distanceFromEarth')} ${distanceStr}`
                  : isEn
                  ? currentCosmosEntry?.distanceLabelEn
                  : currentCosmosEntry?.distanceLabel}
              </span>
            </div>

            <h3
              className={`text-3xl font-black font-orbitron tracking-wide ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {activeCategory === 'planets'
                ? planetDisplayName
                : isEn
                ? currentCosmosEntry?.nameEn
                : currentCosmosEntry?.name}
            </h3>

            <div className="mt-2 space-y-2.5">
              <p
                className={`text-sm leading-relaxed ${
                  isLight ? 'text-slate-700' : 'text-slate-300'
                }`}
              >
                {activeCategory === 'planets'
                  ? surfaceDesc
                  : isEn
                  ? currentCosmosEntry?.descriptionEn
                  : currentCosmosEntry?.description}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => toggleFavoriteKey(activeFavoriteKey)}
                  aria-pressed={isCurrentFavorite}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-orbitron font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shadow-sm ${
                    isCurrentFavorite
                      ? isLight
                        ? 'bg-amber-100 border-amber-400 text-amber-900 hover:bg-amber-200'
                        : 'bg-amber-500/20 border-amber-400 text-amber-300 hover:bg-amber-500/30 shadow-[0_0_14px_rgba(245,158,11,0.22)]'
                      : isLight
                      ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-400 hover:text-amber-700'
                      : 'bg-slate-950/75 border-slate-700 text-slate-200 hover:border-amber-400 hover:text-amber-300'
                  }`}
                >
                  <Star
                    className={`w-4 h-4 transition-transform ${
                      isCurrentFavorite ? 'text-amber-400 fill-amber-400 scale-110' : ''
                    }`}
                  />
                  <span>
                    {isCurrentFavorite
                      ? isEn
                        ? 'Pinned in Favorites'
                        : 'Épinglé en favori'
                      : isEn
                      ? 'Pin to Favorites'
                      : 'Épingler en favori'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    soundEngine.playClickSound();
                    const textToCopy =
                      activeCategory === 'planets'
                        ? surfaceDesc
                        : (isEn
                            ? currentCosmosEntry?.descriptionEn
                            : currentCosmosEntry?.description) || '';
                    if (!textToCopy) return;
                    try {
                      await navigator.clipboard.writeText(textToCopy);
                    } catch {
                      const ta = document.createElement('textarea');
                      ta.value = textToCopy;
                      ta.style.position = 'fixed';
                      ta.style.opacity = '0';
                      document.body.appendChild(ta);
                      ta.select();
                      document.execCommand('copy');
                      document.body.removeChild(ta);
                    }
                    setCopiedDesc(true);
                    setTimeout(() => setCopiedDesc(false), 2200);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    copiedDesc
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400'
                      : isLight
                      ? 'bg-slate-100 border-slate-300 text-slate-700 hover:border-red-400 hover:text-red-700'
                      : 'bg-slate-950/70 border-slate-700 text-slate-300 hover:border-red-400 hover:text-white'
                  }`}
                  title={isEn ? 'Copy description to clipboard' : 'Copier la description dans le presse-papiers'}
                >
                  {copiedDesc ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{isEn ? 'Copied!' : 'Description copiée !'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Copy description' : 'Copier la description'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    soundEngine.playClickSound();
                    if (!activeCacheKey) return;
                    if (isCurrentSheetCached) {
                      await removeCachedCsaSheet(activeCacheKey);
                      const next = await initCsaOfflineCache();
                      setOfflineCache(next);
                    } else {
                      const targetId =
                        activeCategory === 'planets'
                          ? livePlanet.id
                          : liveCosmosEntry?.id || '';
                      if (!targetId) return;
                      await cacheSingleCsaSheet(activeCategory, targetId);
                      const next = await initCsaOfflineCache();
                      setOfflineCache(next);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isCurrentSheetCached
                      ? 'bg-emerald-600/15 border-emerald-500/60 text-emerald-400 hover:bg-emerald-600/25'
                      : isLight
                      ? 'bg-slate-100 border-slate-300 text-slate-700 hover:border-cyan-500'
                      : 'bg-slate-950/70 border-slate-700 text-slate-300 hover:border-cyan-400'
                  }`}
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>
                    {isCurrentSheetCached
                      ? isEn
                        ? 'Cached Offline'
                        : 'En cache hors-ligne'
                      : isEn
                      ? 'Save Offline'
                      : 'Enregistrer hors-ligne'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={pdfGenerating}
                  onClick={async () => {
                    if (pdfGenerating) return;
                    soundEngine.playClickSound();
                    setPdfGenerating(true);
                    try {
                      const targetId =
                        activeCategory === 'planets'
                          ? currentPlanet.id
                          : currentCosmosEntry?.id;
                      const targetNameEn =
                        activeCategory === 'planets'
                          ? currentPlanet.name
                          : currentCosmosEntry?.nameEn || '';
                      if (!targetId) return;

                      let nasaMeta = resolvedNasaImages[targetId] ?? null;
                      if (!nasaMeta && isBrowserOnline) {
                        nasaMeta = await fetchNasaBodyImage(targetId, targetNameEn);
                        if (nasaMeta) {
                          setResolvedNasaImages((prev) => ({ ...prev, [targetId]: nasaMeta }));
                        }
                      }

                      let embeddedImg: PdfEmbeddedImage | null = null;
                      let caption: string | undefined;

                      if (nasaMeta?.imageUrl) {
                        embeddedImg = await loadImageAsPdfJpeg(
                          `/api/nasa/image-proxy?url=${encodeURIComponent(nasaMeta.imageUrl)}`,
                          720,
                          0.84
                        );
                        if (embeddedImg) {
                          caption = `${nasaMeta.title} — ${nasaMeta.center}${nasaMeta.nasaId ? ` (${nasaMeta.nasaId})` : ''}`;
                        }
                      }

                      if (!embeddedImg && activeCategory === 'planets' && currentPlanet.image) {
                        embeddedImg = await loadImageAsPdfJpeg(currentPlanet.image, 720, 0.84);
                        if (embeddedImg) {
                          caption = isEn
                            ? `${currentPlanet.name} — CSA / Planetary Visual`
                            : `${currentPlanet.frenchName} — Visuel ASC / Planétaire`;
                        }
                      }

                      if (activeCategory === 'planets') {
                        const linkedMilestones = CSA_MISSION_MILESTONES.filter((m) =>
                          m.relatedBodies.includes(currentPlanet.id)
                        );
                        exportCsaPlanetSheetPdf({
                          planet: currentPlanet,
                          milestones: linkedMilestones,
                          isEn,
                          fromOfflineCache: isOfflineModeActive,
                          nasaImage: embeddedImg,
                          nasaCaption: caption,
                        });
                      } else if (currentCosmosEntry) {
                        const linkedMilestones = CSA_MISSION_MILESTONES.filter((m) =>
                          m.relatedBodies.includes(currentCosmosEntry.id)
                        );
                        exportCosmosBodySheetPdf({
                          entry: currentCosmosEntry,
                          milestones: linkedMilestones,
                          isEn,
                          fromOfflineCache: isOfflineModeActive,
                          nasaImage: embeddedImg,
                          nasaCaption: caption,
                        });
                      }

                      setPdfExported(true);
                      setTimeout(() => setPdfExported(false), 2400);
                    } finally {
                      setPdfGenerating(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-xs font-orbitron font-bold cursor-pointer whitespace-nowrap"
                >
                  {pdfExported ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{isEn ? 'PDF Exported' : 'PDF exporté !'}</span>
                    </>
                  ) : pdfGenerating ? (
                    <>
                      <FileDown className="w-3.5 h-3.5 animate-pulse" />
                      <span>{isEn ? 'PDF...' : 'PDF...'}</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-3.5 h-3.5" />
                      <span>{isEn ? 'PDF Sheet (NASA)' : 'Fiche PDF (NASA)'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={gltfGenerating}
                  onClick={async () => {
                    if (gltfGenerating) return;
                    soundEngine.playClickSound();
                    setGltfError(null);
                    setGltfGenerating(true);
                    try {
                      if (activeCategory === 'planets') {
                        await exportPlanetModelToGltf(currentPlanet, isEn);
                      } else if (currentCosmosEntry) {
                        await exportCosmosBodyModelToGltf(currentCosmosEntry, isEn);
                      } else {
                        return;
                      }
                      setGltfExported(true);
                      window.setTimeout(() => setGltfExported(false), 2400);
                    } catch {
                      setGltfError(
                        isEn
                          ? '3D GLTF export failed.'
                          : "L'export 3D GLTF a échoué."
                      );
                      window.setTimeout(() => setGltfError(null), 3500);
                    } finally {
                      setGltfGenerating(false);
                    }
                  }}
                  title={
                    isEn
                      ? 'Export a simplified 3D model (.gltf) with embedded procedural textures'
                      : 'Exporter un modèle 3D simplifié (.gltf) avec textures intégrées'
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                    gltfExported
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400'
                      : isLight
                      ? 'bg-cyan-50 border-cyan-400 text-cyan-900 hover:bg-cyan-100'
                      : 'bg-cyan-950/60 border-cyan-500/60 text-cyan-200 hover:bg-cyan-900/70 hover:text-white'
                  }`}
                >
                  {gltfExported ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{isEn ? 'GLTF Exported' : 'GLTF exporté !'}</span>
                    </>
                  ) : gltfGenerating ? (
                    <>
                      <Box className="w-3.5 h-3.5 animate-pulse" />
                      <span>{isEn ? '3D...' : 'Export 3D...'}</span>
                    </>
                  ) : (
                    <>
                      <Box className="w-3.5 h-3.5" />
                      <span>{isEn ? '3D Model (.gltf)' : 'Modèle 3D (.gltf)'}</span>
                    </>
                  )}
                </button>
              </div>
              {gltfError && (
                <p className="mt-2 text-xs text-rose-400" role="alert">
                  {gltfError}
                </p>
              )}
            </div>

            {/* Voice Synthesis Audio Narration Panel */}
            {isSpeechSupported && (
              <div
                className={`mt-4 p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 transition-all ${
                  isCurrentSpeaking
                    ? 'bg-red-950/50 border-red-500/70 shadow-[0_0_15px_rgba(239,68,68,0.25)]'
                    : isLight
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                      isCurrentSpeaking
                        ? 'bg-red-600 text-white shadow-lg glow-red'
                        : isLight
                        ? 'bg-red-100 text-red-600'
                        : 'bg-red-950/80 border border-red-500/40 text-red-400'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </div>

                  <div>
                    <div className="text-xs font-orbitron font-bold uppercase tracking-wider text-red-400">
                      {t('voiceNarration')}
                    </div>
                    <div
                      className={`text-[11px] ${
                        isLight ? 'text-slate-500' : 'text-slate-400'
                      }`}
                    >
                      {isCurrentSpeaking
                        ? isCurrentPaused
                          ? t('voicePaused')
                          : `${t('voiceSpeaking')} (${currentChunk + 1}/${totalChunks})`
                        : t('voiceObservationGuide')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-[10px] font-orbitron">
                    {[0.85, 1.0, 1.25].map((speed) => (
                      <button
                        key={speed}
                        type="button"
                        onClick={() => {
                          soundEngine.playClickSound();
                          setSpeechRate(speed);
                        }}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono border transition-all cursor-pointer ${
                          speechRate === speed
                            ? 'bg-red-600 text-white border-red-400 font-bold'
                            : isLight
                            ? 'bg-white text-slate-600 border-slate-200 hover:border-red-300'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-red-500/50'
                        }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleSpeech}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-orbitron text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md ${
                      isCurrentSpeaking
                        ? isCurrentPaused
                          ? 'bg-amber-600 hover:bg-amber-500 text-white'
                          : 'bg-red-600 hover:bg-red-500 text-white glow-red'
                        : 'bg-red-600 hover:bg-red-500 text-white glow-red'
                    }`}
                  >
                    {isCurrentSpeaking ? (
                      isCurrentPaused ? (
                        <>
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>{t('resumeNarration')}</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-white" />
                          <span>{t('pauseNarration')}</span>
                        </>
                      )
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-white" />
                        <span>{t('playNarration')}</span>
                      </>
                    )}
                  </button>

                  {isCurrentSpeaking && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClickSound();
                        stopVoice();
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
                      title={t('stopNarration')}
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Explore Surface 360° CTA (Planets + Explorable Dwarf Planets + The Moon) */}
            {onExploreSurface &&
              (activeCategory === 'planets' || currentCosmosEntry?.canExploreSurface) && (
                <div
                  className={`mt-4 pt-3 border-t flex items-center justify-between ${
                    isLight ? 'border-slate-200' : 'border-slate-800'
                  }`}
                >
                  <span
                    className={`text-xs ${
                      isLight ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  >
                    {t('wantToExplore')}
                  </span>
                  <button
                    onClick={() => {
                      soundEngine.playWarpSound();
                      stopVoice();
                      onExploreSurface(
                        activeCategory === 'planets'
                          ? currentPlanet.id
                          : currentCosmosEntry!.id
                      );
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600/80 hover:bg-blue-500 border border-blue-400 text-white text-xs font-orbitron font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-md glow-blue"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>{t('view360Surface')}</span>
                  </button>
                </div>
              )}
          </div>

          {/* Quick Metrics Grid */}
          {activeCategory === 'planets' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div
                className={`p-3.5 rounded-xl border backdrop-blur-sm ${
                  isLight
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${
                    isLight ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 text-red-400" />
                  <span>{t('metricRevolution')}</span>
                </div>
                <div
                  className={`text-sm font-bold font-orbitron ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {yearStr}
                </div>
              </div>

              <div
                className={`p-3.5 rounded-xl border backdrop-blur-sm ${
                  isLight
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${
                    isLight ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-red-400" />
                  <span>{t('metricRotation')}</span>
                </div>
                <div
                  className={`text-sm font-bold font-orbitron ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {dayStr}
                </div>
              </div>

              <div
                className={`p-3.5 rounded-xl border backdrop-blur-sm ${
                  isLight
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${
                    isLight ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  <Thermometer className="w-3.5 h-3.5 text-red-400" />
                  <span>{t('metricTemperature')}</span>
                </div>
                <div
                  className={`text-sm font-bold font-orbitron ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {currentPlanet.avgTemp}
                </div>
              </div>

              <div
                className={`p-3.5 rounded-xl border backdrop-blur-sm ${
                  isLight
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${
                    isLight ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  <MoonIcon className="w-3.5 h-3.5 text-red-400" />
                  <span>{t('metricMoons')}</span>
                </div>
                <div
                  className={`text-sm font-bold font-orbitron ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {currentPlanet.moonsCount} {t('metricMoonsCount')}
                </div>
              </div>

              <div
                className={`p-3.5 rounded-xl border backdrop-blur-sm ${
                  isLight
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div
                  className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${
                    isLight ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  <Orbit className="w-3.5 h-3.5 text-red-400" />
                  <span>{t('metricSizeRatio')}</span>
                </div>
                <div
                  className={`text-sm font-bold font-orbitron ${
                    isLight ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  {sizeRatioStr}
                </div>
              </div>

              {currentPlanet.windSpeed && (
                <div
                  className={`p-3.5 rounded-xl border backdrop-blur-sm ${
                    isLight
                      ? 'bg-white border-slate-200'
                      : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${
                      isLight ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  >
                    <Wind className="w-3.5 h-3.5 text-red-400" />
                    <span>{t('metricWinds')}</span>
                  </div>
                  <div
                    className={`text-sm font-bold font-orbitron ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {isEn
                      ? currentPlanet.windSpeedEn || currentPlanet.windSpeed
                      : currentPlanet.windSpeed}
                  </div>
                </div>
              )}
            </div>
          ) : currentCosmosEntry ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {currentCosmosEntry.metrics.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl border backdrop-blur-sm ${
                    isLight
                      ? 'bg-white border-slate-200'
                      : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <div
                    className={`text-[11px] font-orbitron mb-1 ${
                      isLight ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  >
                    {isEn ? m.labelEn : m.label}
                  </div>
                  <div
                    className={`text-xs sm:text-sm font-bold font-orbitron ${
                      isLight ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {isEn && m.valueEn ? m.valueEn : m.value}
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {/* Real-Time Planetary Weather Dashboard + Recharts Historical Trend + D3 Charts */}
          {activeCategory === 'planets' && (
            <>
              <PlanetaryWeatherDashboard
                planet={currentPlanet}
                isLight={isLight}
                isEn={isEn}
              />
              <PlanetTemperatureChart
                planet={currentPlanet}
                isLight={isLight}
                isEn={isEn}
                onSelectPlanet={(id) => {
                  if (isVoicePlaying) stopVoice();
                  setSelectedPlanetId(id);
                }}
              />
              <GravityAttractionD3Chart
                compact
                isLight={isLight}
                isEn={isEn}
                selectedPlanetId={currentPlanet.id}
                onSelectPlanet={(id) => {
                  const isPlanet = PLANETS_DATA.some((p) => p.id === id);
                  if (isPlanet) {
                    if (isVoicePlaying) stopVoice();
                    setSelectedPlanetId(id);
                  }
                }}
              />
              <PlanetaryAtmosphereComparisonPanel
                planet={currentPlanet}
                isLight={isLight}
                isEn={isEn}
                onSelectPlanet={(id) => {
                  if (isVoicePlaying) stopVoice();
                  setSelectedPlanetId(id);
                }}
              />
            </>
          )}

          <CsaMissionMilestonesPanel
            activeBodyId={
              activeCategory === 'planets'
                ? currentPlanet.id
                : currentCosmosEntry?.id === 'moon'
                ? 'moon'
                : activeCategory
            }
            activeBodyLabel={
              activeCategory === 'planets'
                ? planetDisplayName
                : (isEn ? currentCosmosEntry?.nameEn : currentCosmosEntry?.name) || ''
            }
            isLight={isLight}
            isEn={isEn}
          />

          {/* Highlights & Facts */}
          <div
            className={`p-5 rounded-2xl border backdrop-blur-md ${
              isLight
                ? 'bg-white/95 border-slate-200'
                : 'bg-slate-900/70 border-slate-800'
            }`}
          >
            <h4 className="text-xs font-bold text-red-400 uppercase tracking-widest font-orbitron mb-3">
              {t('keyHighlights')}
            </h4>
            <ul className="space-y-2">
              {(activeCategory === 'planets'
                ? highlightsList
                : isEn
                ? currentCosmosEntry?.highlightsEn || []
                : currentCosmosEntry?.highlights || []
              ).map((hl, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-xs text-slate-300"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>
                    {hl}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Resource Link Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-red-950/80 via-slate-900/90 to-red-950/80 border-2 border-red-500/70 shadow-xl glow-red flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xs font-orbitron font-semibold text-red-300 uppercase tracking-wider">
                {t('officialResources')}
              </div>
              <div className="text-sm font-bold text-white mt-0.5">
                {activeCategory === 'planets'
                  ? `${t('consultOfficialDossier')} ${planetDisplayName} ${t('onCsaWebsite')}`
                  : `${t('consultOfficialDossier')} — ${currentCosmosEntry?.officialSourceName}`}
              </div>
            </div>

            <a
              href={
                isOfflineModeActive
                  ? undefined
                  : activeCategory === 'planets'
                  ? csaUrl
                  : currentCosmosEntry?.officialUrl || '#'
              }
              target={isOfflineModeActive ? undefined : '_blank'}
              rel={isOfflineModeActive ? undefined : 'noopener noreferrer'}
              onClick={(e) => {
                soundEngine.playClickSound();
                if (isOfflineModeActive) e.preventDefault();
              }}
              aria-disabled={isOfflineModeActive}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-orbitron font-bold text-xs uppercase tracking-widest transition-all shrink-0 ${
                isOfflineModeActive
                  ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                  : 'bg-red-600 hover:bg-red-500 text-white cursor-pointer shadow-lg hover:scale-105 glow-red'
              }`}
            >
              <span>
                {isOfflineModeActive
                  ? isEn
                    ? 'External Link Offline'
                    : 'Lien externe hors-ligne'
                  : t('learnMore')}
              </span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
      )}

      {/* Fullscreen Infographic Lightbox Modal */}
      {showFullImage && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4"
          onClick={() => setShowFullImage(false)}
        >
          <div
            className="relative max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowFullImage(false)}
              className="self-end mb-2 px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-orbitron uppercase tracking-wider hover:bg-red-500 transition-colors cursor-pointer"
            >
              {t('closeLightbox')}
            </button>
            <div className="w-full">
              {activeCategory === 'planets' ? (
                <PlanetaryInfographicView
                  planet={currentPlanet}
                  language={language}
                  isLightbox={true}
                />
              ) : currentCosmosEntry ? (
                <CosmosInfographicPoster
                  entry={currentCosmosEntry}
                  language={language}
                  isLightbox={true}
                />
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
