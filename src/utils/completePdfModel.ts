import { PLANETS_DATA } from '../data/solarSystemData';
import { COSMOS_INFOGRAPHICS, InfographicCategory } from '../data/cosmosInfographicsData';
import {
  CSA_MISSION_MILESTONES,
  PLANET_ATMOSPHERIC_PROFILES,
} from '../data/planetaryAtmosphereCsaData';
import {
  GREEK_MYTHOLOGY_ENTRIES,
  MYTHOLOGY_FOLDERS,
  getMythologyEntriesByFolder,
} from '../data/greekMythologyData';
import { FAMOUS_ASTRONAUTS_DATA } from '../data/famousAstronautsData';
import { SPACE_RESEARCH_DATA } from '../data/spaceResearchData';
import { EXOPLANETS_CATALOG } from '../data/exoplanetsData';
import {
  PLANET_ONLY_PHYSICS,
  PlanetaryPhysicsProfile,
  formatEarthDuration,
  formatRotationHours,
} from '../data/planetaryComparisonData';
import { fetchNasaBodyImage, getCachedNasaBodyImage } from '../data/nasaBodyQueries';
import {
  ObservatoryPdfBuilder,
  PdfEmbeddedImage,
  formatNowLabel,
  loadImageAsPdfJpeg,
} from './pdfExporter';

export type PdfPartId =
  | 'info'
  | 'mythology'
  | 'astronaut'
  | 'structure'
  | 'research'
  | 'comparison';

export type PdfBlock =
  | {
      type: 'paragraph';
      text: string;
      size?: number;
      color?: [number, number, number];
      label?: string;
    }
  | {
      type: 'metrics';
      columns: number;
      items: Array<{ label: string; value: string; unit?: string; accentHex?: string }>;
    }
  | {
      type: 'bullets';
      title: string;
      items: string[];
      accentHex: string;
    }
  | {
      type: 'table';
      headers: string[];
      colWidths: number[];
      colColors?: Array<[number, number, number] | undefined>;
      rows: string[][];
    }
  | {
      type: 'chart';
      labelA: string;
      labelB: string;
      colorAHex: string;
      colorBHex: string;
      bars: Array<{
        metricLabel: string;
        pctA: number;
        pctB: number;
        valALabel: string;
        valBLabel: string;
      }>;
    }
  | {
      type: 'image';
      imageKind: 'nasa-body' | 'local-planet' | 'portrait';
      bodyId?: string;
      bodyNameEn?: string;
      localSrc?: string;
      caption: string;
      maxHeight: number;
      maxWidth: number;
    };

export interface PdfSheetItem {
  id: string;
  partId: PdfPartId;
  code: string;
  title: string;
  subtitle?: string;
  blocks: PdfBlock[];
  isCustom?: boolean;
  newPageBefore?: boolean;
  personalNote?: string;
  minSpace?: number;
  countInMetrics?: boolean;
}

export interface PdfPartData {
  id: PdfPartId;
  label: string;
  title: string;
  subtitle: string;
  accentHex: string;
  items: PdfSheetItem[];
}

export interface PdfCoverSettings {
  title: string;
  category: string;
  authorLabel: string;
  generatedLabel: string;
  introText: string;
  accentHex: string;
  includeImages: boolean;
  filename: string;
}

export interface PdfItemOverride {
  title?: string;
  subtitle?: string;
  blocks?: PdfBlock[];
  personalNote?: string;
}

export interface PdfPartOverride {
  label?: string;
  title?: string;
  subtitle?: string;
  accentHex?: string;
}

export interface PdfOverridesState {
  cover?: Partial<PdfCoverSettings>;
  partOrder?: PdfPartId[];
  partOverrides?: Partial<Record<PdfPartId, PdfPartOverride>>;
  disabledPartIds?: PdfPartId[];
  disabledItemIds?: string[];
  itemOverrides?: Record<string, PdfItemOverride>;
  customItems?: PdfSheetItem[];
  updatedAt?: string;
}

export interface CompletePdfProgress {
  done: number;
  total: number;
  label: string;
}

const STRUCTURE_NAMES_EN: Record<string, string> = {
  mercury: 'Mercury',
  venus: 'Venus',
  earth: 'Earth',
  mars: 'Mars',
  jupiter: 'Jupiter',
  saturn: 'Saturn',
  uranus: 'Uranus',
  neptune: 'Neptune',
  pluto: 'Pluto',
  haumea: 'Haumea',
};

const LAYER_NAMES_EN: Record<string, string> = {
  'Noyau interne solide': 'Solid Inner Core',
  'Noyau interne solide (cristallin)': 'Solid Crystalline Inner Core',
  'Noyau externe liquide': 'Liquid Outer Core',
  'Noyau externe fondu': 'Molten Outer Core',
  'Manteau silicaté': 'Silicate Mantle',
  'Manteau rocheux mince': 'Thin Rocky Mantle',
  'Manteau supérieur visqueux': 'Viscous Upper Mantle',
  'Manteau inférieur': 'Lower Mantle',
  'Croûte rocheuse': 'Rocky Crust',
  'Croûte basaltique': 'Basaltic Crust',
  'Croûte continentale & océanique': 'Continental & Oceanic Crust',
  'Cœur rocheux et métallique': 'Rocky & Metallic Core',
  'Hydrogène métallique liquide': 'Liquid Metallic Hydrogen',
  'Hydrogène moléculaire liquide': 'Liquid Molecular Hydrogen',
  'Atmosphère nuageuse': 'Cloudy Atmosphere',
  'Noyau rocheux & glaces': 'Rocky & Icy Core',
  "Manteau d'eau, ammoniac et méthane": 'Mantle of Water, Ammonia & Methane Ices',
  'Atmosphère supérieure gazeuse': 'Gaseous Upper Atmosphere',
  'Noyau de silicates': 'Silicate Core',
  "Manteau de glace d'eau": 'Water Ice Mantle',
  "Croûte d'azote et méthane gelés": 'Frozen Nitrogen & Methane Crust',
  'Cœur rocheux dense': 'Dense Rocky Core',
  "Croûte de glace d'eau pure cristalline": 'Pure Crystalline Water Ice Crust',
};

const STORAGE_PREFIX = 'astroma_pdf_studio_v1_';

export function getPdfOverridesStorageKey(isEn: boolean): string {
  return `${STORAGE_PREFIX}${isEn ? 'en' : 'fr'}`;
}

export function loadPdfOverrides(isEn: boolean): PdfOverridesState {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(getPdfOverridesStorageKey(isEn));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PdfOverridesState;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function savePdfOverrides(isEn: boolean, state: PdfOverridesState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getPdfOverridesStorageKey(isEn),
      JSON.stringify({ ...state, updatedAt: new Date().toISOString() })
    );
  } catch (err) {
    console.warn('Unable to save PDF studio overrides:', err);
  }
}

export function clearPdfOverrides(isEn: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(getPdfOverridesStorageKey(isEn));
  } catch {
    // ignore storage errors
  }
}

export function countPdfOverrides(state: PdfOverridesState): number {
  let count = 0;
  if (state.cover) count += Object.keys(state.cover).length;
  if (state.partOrder && state.partOrder.length > 0) count += 1;
  if (state.partOverrides) count += Object.keys(state.partOverrides).length;
  if (state.disabledPartIds) count += state.disabledPartIds.length;
  if (state.disabledItemIds) count += state.disabledItemIds.length;
  if (state.itemOverrides) count += Object.keys(state.itemOverrides).length;
  if (state.customItems) count += state.customItems.length;
  return count;
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(fallback), ms);
    promise
      .then((val) => {
        window.clearTimeout(timer);
        resolve(val);
      })
      .catch(() => {
        window.clearTimeout(timer);
        resolve(fallback);
      });
  });
}

function yieldFrame(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, 0));
}

async function resolveBodyNasaImage(
  bodyId: string,
  bodyNameEn: string,
  isOnline: boolean
): Promise<{ image: PdfEmbeddedImage | null; caption?: string }> {
  let meta = getCachedNasaBodyImage(bodyId);
  if (!meta && isOnline) {
    meta = await withTimeout(fetchNasaBodyImage(bodyId, bodyNameEn), 4500, null);
  }
  if (!meta?.imageUrl) return { image: null };

  const proxiedUrl = `/api/nasa/image-proxy?url=${encodeURIComponent(meta.imageUrl)}`;
  const jpeg = await withTimeout(loadImageAsPdfJpeg(proxiedUrl, 560, 0.78), 4500, null);
  if (!jpeg) return { image: null };
  return {
    image: jpeg,
    caption: `${meta.title} — ${meta.center}${meta.nasaId ? ` (${meta.nasaId})` : ''}`,
  };
}

/**
 * Builds the complete, unabridged structured book model used by BOTH the
 * quick one-click download and the interactive PDF Viewer & Editor Studio.
 */
export async function buildBaseCompleteBook(isEn: boolean): Promise<{
  cover: PdfCoverSettings;
  parts: PdfPartData[];
}> {
  // Dynamic imports avoid pulling Three.js eagerly into MainMenu
  const [{ STRUCTURE_CATALOG }, { STAGES_EN, STAGES_FR }] = await Promise.all([
    import('../components/PlanetaryStructure3D'),
    import('../components/AstronautCareerModal'),
  ]);

  const cosmosEntries = (
    Object.keys(COSMOS_INFOGRAPHICS) as Array<Exclude<InfographicCategory, 'planets'>>
  ).flatMap((cat) => COSMOS_INFOGRAPHICS[cat].map((entry) => ({ cat, entry })));

  const structureIds = Object.keys(STRUCTURE_CATALOG) as Array<keyof typeof STRUCTURE_CATALOG>;

  const comparisonPairs: Array<[string, string]> = [
    ['earth', 'mars'],
    ['earth', 'jupiter'],
    ['earth', 'venus'],
    ['saturn', 'jupiter'],
  ];

  const validPairs = comparisonPairs.filter(
    ([a, b]) =>
      PLANET_ONLY_PHYSICS.some((p) => p.id === a) &&
      PLANET_ONLY_PHYSICS.some((p) => p.id === b)
  );

  const cover: PdfCoverSettings = {
    title: isEn
      ? 'Astro-Ma Complete Unabridged PDF Encyclopedia'
      : 'Encyclopédie PDF Intégrale Astro-Ma',
    category: isEn
      ? 'All Modules · Complete Edition (Nothing Abbreviated)'
      : 'Tous les Modules · Édition Intégrale Sans Abréviation',
    authorLabel: isEn ? 'Observatoire Astro-Ma Edition' : 'Édition Observatoire Astro-Ma',
    generatedLabel: formatNowLabel(isEn),
    introText: isEn
      ? 'This single PDF document consolidates every scientific sheet, historical narrative, NASA photograph, Greek mythology dossier, astronaut biography, internal planetary cutaway table, Observatory research report, exoplanet catalog entry, and planetary comparison available across Astro-Ma — with zero abbreviations.'
      : 'Ce document PDF unique réunit l’intégralité des fiches scientifiques, photographies NASA, dossiers de mythologie grecque, parcours et biographies d’astronautes, structures internes planétaires, rapports de recherche de l’Observatoire, catalogue d’exoplanètes et comparaisons planétaires d’Astro-Ma — sans rien abréger.',
    accentHex: '#0284c7',
    includeImages: true,
    filename: isEn
      ? 'astro-ma-complete-encyclopedia.pdf'
      : 'astro-ma-encyclopedie-complete.pdf',
  };

  // =========================================================================
  // PARTIE I — INFORMATION : 8 PLANETS + 28 COSMOS BODIES (36 FULL SHEETS)
  // =========================================================================
  const infoItems: PdfSheetItem[] = [];

  PLANETS_DATA.forEach((planet, idx) => {
    const name = isEn ? planet.name : planet.frenchName;
    const atmo = PLANET_ATMOSPHERIC_PROFILES[planet.id];
    const milestones = CSA_MISSION_MILESTONES.filter((m) =>
      m.relatedBodies.includes(planet.id)
    );
    const blocks: PdfBlock[] = [
      {
        type: 'image',
        imageKind: 'nasa-body',
        bodyId: planet.id,
        bodyNameEn: planet.name,
        localSrc: planet.image,
        caption: isEn
          ? `${planet.name} — NASA / CSA Visual`
          : `${planet.frenchName} — Visuel NASA / ASC`,
        maxHeight: 195,
        maxWidth: 380,
      },
      {
        type: 'paragraph',
        text: isEn ? planet.surfaceFeaturesEn || planet.surfaceFeatures : planet.surfaceFeatures,
        size: 9.2,
      },
      {
        type: 'metrics',
        columns: 4,
        items: [
          {
            label: isEn ? 'Orbital Year' : 'Révolution',
            value: isEn ? planet.yearDurationEn || planet.yearDuration : planet.yearDuration,
            accentHex: '#dc2626',
          },
          {
            label: isEn ? 'Rotation Day' : 'Rotation',
            value: isEn ? planet.dayDurationEn || planet.dayDuration : planet.dayDuration,
            accentHex: '#dc2626',
          },
          {
            label: isEn ? 'Mean Temp.' : 'Temp. moyenne',
            value: planet.avgTemp,
            accentHex: '#dc2626',
          },
          {
            label: isEn ? 'Natural Moons' : 'Lunes',
            value: String(planet.moonsCount),
            accentHex: '#dc2626',
          },
        ],
      },
    ];

    if (atmo) {
      blocks.push({
        type: 'paragraph',
        text: `${isEn ? 'Atmosphere: ' : 'Atmosphère : '}${
          isEn ? atmo.regimeEn : atmo.regimeFr
        } — ${isEn ? 'Surface pressure' : 'Pression'} : ${
          atmo.surfacePressureBar
        }. ${atmo.gases.map((g) => `${g.formula} (${g.percent}%)`).join(', ')}. ${
          isEn ? atmo.greenhouseNoteEn : atmo.greenhouseNoteFr
        }`,
        size: 8.8,
        color: [0.08, 0.25, 0.4],
      });
    }

    blocks.push({
      type: 'bullets',
      title: isEn ? 'Observed Properties & Highlights' : 'Faits Scientifiques Marquants',
      items: isEn && planet.highlightsEn ? [...planet.highlightsEn] : [...planet.highlights],
      accentHex: '#dc2626',
    });

    if (milestones.length > 0) {
      blocks.push({
        type: 'table',
        headers: [
          isEn ? 'Year' : 'Année',
          isEn ? 'CSA Mission / Program' : 'Mission / Programme ASC',
          isEn ? 'Canadian Instrument' : 'Instrument canadien',
        ],
        colWidths: [65, 215, 235],
        rows: milestones.map((m) => [
          m.year,
          isEn ? m.titleEn : m.titleFr,
          isEn ? m.instrumentEn : m.instrumentFr,
        ]),
      });
    }

    infoItems.push({
      id: `info-planet-${planet.id}`,
      partId: 'info',
      code: `I.1.${idx + 1}`,
      title: `${name} (${planet.type.toUpperCase()})`,
      subtitle: `${
        isEn ? planet.distanceFromEarthStrEn || planet.distanceFromEarthStr : planet.distanceFromEarthStr
      }`,
      blocks,
      minSpace: 190,
      countInMetrics: true,
    });
  });

  const cosmosCategoryLabelFr: Record<Exclude<InfographicCategory, 'planets'>, string> = {
    dwarfPlanets: 'Planètes naines',
    moons: 'Lunes majeures',
    stars: 'Étoiles',
    comets: 'Comètes',
    galaxies: 'Galaxies',
  };
  const cosmosCategoryLabelEn: Record<Exclude<InfographicCategory, 'planets'>, string> = {
    dwarfPlanets: 'Dwarf Planets',
    moons: 'Major Moons',
    stars: 'Stars',
    comets: 'Comets',
    galaxies: 'Galaxies',
  };

  cosmosEntries.forEach(({ cat, entry }, idx) => {
    const name = isEn ? entry.nameEn : entry.name;
    const classification = isEn ? entry.classificationEn : entry.classification;
    const catLabel = isEn ? cosmosCategoryLabelEn[cat] : cosmosCategoryLabelFr[cat];
    const milestones = CSA_MISSION_MILESTONES.filter((m) =>
      m.relatedBodies.includes(entry.id)
    );

    const blocks: PdfBlock[] = [
      {
        type: 'image',
        imageKind: 'nasa-body',
        bodyId: entry.id,
        bodyNameEn: entry.nameEn,
        caption: `Image NASA — ${name}`,
        maxHeight: 195,
        maxWidth: 380,
      },
      {
        type: 'paragraph',
        text: isEn ? entry.descriptionEn : entry.description,
        size: 9.2,
      },
      {
        type: 'metrics',
        columns: Math.min(3, Math.max(2, entry.metrics.length)),
        items: entry.metrics.map((m) => ({
          label: isEn ? m.labelEn : m.label,
          value: isEn && m.valueEn ? m.valueEn : m.value,
          accentHex: entry.accentColor || '#dc2626',
        })),
      },
      {
        type: 'bullets',
        title: isEn ? 'Key Scientific Highlights' : 'Points Scientifiques Marquants',
        items: isEn ? [...entry.highlightsEn] : [...entry.highlights],
        accentHex: entry.accentColor || '#dc2626',
      },
    ];

    if (milestones.length > 0) {
      blocks.push({
        type: 'table',
        headers: [
          isEn ? 'Year' : 'Année',
          isEn ? 'CSA Mission' : 'Mission ASC',
          isEn ? 'Instrument' : 'Instrument',
        ],
        colWidths: [65, 215, 235],
        rows: milestones.map((m) => [
          m.year,
          isEn ? m.titleEn : m.titleFr,
          isEn ? m.instrumentEn : m.instrumentFr,
        ]),
      });
    }

    blocks.push({
      type: 'paragraph',
      text: `${isEn ? 'Source: ' : 'Source officielle : '}${entry.officialSourceName} — ${entry.officialUrl}`,
      size: 8.2,
      color: [0.32, 0.4, 0.5],
    });

    infoItems.push({
      id: `info-cosmos-${entry.id}`,
      partId: 'info',
      code: `I.2.${idx + 1}`,
      title: `${catLabel} — ${name}`,
      subtitle: `${classification} · ${isEn ? entry.distanceLabelEn : entry.distanceLabel}`,
      blocks,
      minSpace: 175,
      countInMetrics: true,
    });
  });

  // =========================================================================
  // PARTIE II — MYTHOLOGIE GRECQUE (6 DOSSIERS · 56 FICHES)
  // =========================================================================
  const mythItems: PdfSheetItem[] = [];

  for (const folder of MYTHOLOGY_FOLDERS) {
    const entries = getMythologyEntriesByFolder(folder.id);
    mythItems.push({
      id: `myth-folder-${folder.id}`,
      partId: 'mythology',
      code: `II.${folder.order}`,
      title: `${isEn ? 'Folder' : 'Dossier'} ${folder.order} — ${
        isEn ? folder.titleEn : folder.titleFr
      } (${entries.length})`,
      subtitle: isEn ? folder.subtitleEn : folder.subtitleFr,
      blocks: [
        {
          type: 'paragraph',
          text: isEn ? folder.descriptionEn : folder.descriptionFr,
          size: 9.2,
        },
        {
          type: 'table',
          headers: [
            isEn ? 'Element' : 'Élément',
            isEn ? 'Greek Origin' : 'Origine grecque',
            isEn ? 'Roman / Modern' : 'Romain / Moderne',
            isEn ? 'Role' : 'Rôle mythologique',
          ],
          colWidths: [105, 115, 105, 190],
          rows: entries.map((e) => [
            isEn ? e.celestialNameEn : e.celestialNameFr,
            isEn ? e.greekNameEn : e.greekNameFr,
            isEn ? e.romanNameEn : e.romanNameFr,
            isEn ? e.titleRoleEn : e.titleRoleFr,
          ]),
        },
      ],
      minSpace: 140,
      countInMetrics: false,
    });

    entries.forEach((e, idx) => {
      mythItems.push({
        id: `myth-${e.id}`,
        partId: 'mythology',
        code: `II.${folder.order}.${idx + 1}`,
        title: `${isEn ? e.celestialNameEn : e.celestialNameFr} — ${
          isEn ? e.greekNameEn : e.greekNameFr
        } (${isEn ? e.romanNameEn : e.romanNameFr})`,
        subtitle: `${e.orderLabel} · ${isEn ? e.titleRoleEn : e.titleRoleFr}`,
        blocks: [
          {
            type: 'paragraph',
            text: isEn ? e.mythStoryEn : e.mythStoryFr,
            size: 9.1,
          },
          {
            type: 'paragraph',
            text: `${isEn ? 'Why this name: ' : 'Pourquoi ce nom : '}${
              isEn ? e.whyThisNameEn : e.whyThisNameFr
            }`,
            size: 8.9,
            color: [0.36, 0.24, 0.05],
          },
          {
            type: 'paragraph',
            text: `${isEn ? 'Astronomical reality: ' : 'Réalité astronomique : '}${
              isEn ? e.astronomyFactEn : e.astronomyFactFr
            }`,
            size: 8.9,
            color: [0.04, 0.35, 0.5],
          },
          {
            type: 'bullets',
            title: isEn ? folder.entourageLabelEn : folder.entourageLabelFr,
            items: isEn ? [...e.associatedMoonsEn] : [...e.associatedMoonsFr],
            accentHex: folder.accentHex,
          },
          {
            type: 'paragraph',
            text: `${isEn ? 'Did you know? ' : 'Le saviez-vous ? '}${
              isEn ? e.funFactEn : e.funFactFr
            }`,
            size: 8.7,
            color: [0.05, 0.42, 0.3],
          },
        ],
        minSpace: 145,
        countInMetrics: true,
      });
    });
  }

  // =========================================================================
  // PARTIE III — MÉTIER D'ASTRONAUTE
  // =========================================================================
  const heroIntro = isEn
    ? 'Becoming an astronaut is one of humanity’s most demanding scientific endeavors. Fewer than 700 humans have orbited Earth since Yuri Gagarin in 1961. Discover how astronauts train—and explore infographics of the pioneers who shaped space history.'
    : "Devenir astronaute est l'une des aventures humaines et scientifiques les plus exigeantes au monde. Moins de 700 êtres humains ont voyagé dans l'espace depuis Youri Gagarine en 1961. Découvrez leur formation et les infographies des pionniers légendaires.";

  const stages = isEn ? STAGES_EN : STAGES_FR;

  const astronautItems: PdfSheetItem[] = [
    {
      id: 'astro-intro',
      partId: 'astronaut',
      code: 'III.1',
      title: isEn ? 'Overview — Becoming an Astronaut' : 'Introduction — Devenir Astronaute',
      blocks: [{ type: 'paragraph', text: heroIntro, size: 9.4 }],
      minSpace: 90,
      countInMetrics: false,
    },
    {
      id: 'astro-stages',
      partId: 'astronaut',
      code: 'III.2',
      title: isEn
        ? 'The 4 Stages: Selection, Training, ISS & Future'
        : 'Les 4 Grandes Étapes : Sélection, Entraînement, ISS & Futur',
      blocks: stages.map((stage) => ({
        type: 'bullets' as const,
        title: `${isEn ? 'Stage' : 'Étape'} ${stage.step} — ${stage.title} (${stage.badge})`,
        items: [stage.desc, ...stage.details],
        accentHex: '#d97706',
      })),
      minSpace: 130,
      countInMetrics: false,
    },
    {
      id: 'astro-radiation',
      partId: 'astronaut',
      code: 'III.3',
      title: isEn
        ? 'Radiation Protection & Space Medicine'
        : 'Protection contre les Radiations & Santé Spatiale',
      blocks: [
        {
          type: 'paragraph',
          text: isEn
            ? 'Outside Earth’s magnetosphere and ozone layer, astronauts face solar ultraviolet (UV) radiation, solar particle events (SPE), and galactic cosmic rays (GCR). Protection relies on spacecraft shielding (hydrogen-rich polyethylene and water walls), storm shelters during solar flares, UV-filtered gold visors during EVAs, real-time dosimetry, and continuous NOAA/NASA DONKI space-weather monitoring.'
            : 'Hors du bouclier magnétique et de la couche d’ozone terrestres, les astronautes sont exposés aux rayons ultraviolets (UV), aux éruptions de particules solaires (SPE) et aux rayons cosmiques galactiques (GCR). La protection repose sur les blindages (polyéthylène riche en hydrogène, réservoirs d’eau), des abris anti-tempêtes solaires, les visières dorées anti-UV en sortie extravéhiculaire, des dosimètres personnels et le suivi temps réel NOAA/NASA DONKI.',
          size: 9.2,
        },
      ],
      minSpace: 100,
      countInMetrics: false,
    },
  ];

  FAMOUS_ASTRONAUTS_DATA.forEach((astro, idx) => {
    const blocks: PdfBlock[] = [];
    if (astro.portraitSrc) {
      blocks.push({
        type: 'image',
        imageKind: 'portrait',
        localSrc: astro.portraitSrc,
        caption: `${astro.name} (${astro.agencyBadge} · ${astro.era})`,
        maxHeight: 165,
        maxWidth: 165,
      });
    }
    blocks.push(
      {
        type: 'paragraph',
        text: isEn ? astro.summaryEn : astro.summaryFr,
        size: 9.1,
      },
      {
        type: 'paragraph',
        text: `${isEn ? 'Historic Record: ' : 'Record historique : '}${
          isEn ? astro.recordEn : astro.recordFr
        }`,
        size: 9,
        color: [0.52, 0.32, 0.02],
      },
      {
        type: 'metrics',
        columns: Math.min(4, Math.max(2, astro.infographicStats.length)),
        items: astro.infographicStats.map((st) => ({
          label: isEn ? st.labelEn : st.labelFr,
          value: isEn ? st.valueEn : st.valueFr,
          accentHex: astro.accentColor || '#d97706',
        })),
      },
      {
        type: 'paragraph',
        text: `${isEn ? 'Spacecraft & Equipment: ' : 'Vaisseau & Équipement : '}${
          isEn ? astro.equipmentEn : astro.equipmentFr
        }`,
        size: 8.9,
        color: [0.25, 0.32, 0.42],
      },
      {
        type: 'bullets',
        title: isEn ? 'Chronology & Career Milestones' : 'Chronologie & Faits Marquants',
        items: (isEn ? astro.milestonesEn : astro.milestonesFr).map(
          (m) => `${m.date} — ${m.event}`
        ),
        accentHex: astro.accentColor || '#d97706',
      },
      {
        type: 'paragraph',
        text: `« ${isEn ? astro.quoteEn : astro.quoteFr} »`,
        size: 9,
        color: [0.42, 0.28, 0.04],
      }
    );

    astronautItems.push({
      id: `astro-profile-${astro.id}`,
      partId: 'astronaut',
      code: `III.4.${idx + 1}`,
      title: `${astro.name} (${astro.agencyBadge} · ${astro.era})`,
      subtitle: `${isEn ? astro.roleLabelEn : astro.roleLabelFr} · ${astro.missionPrimary} · ${
        isEn ? astro.titleEn : astro.titleFr
      }`,
      blocks,
      minSpace: 190,
      countInMetrics: true,
    });
  });

  // =========================================================================
  // PARTIE IV — STRUCTURES INTERNES PLANÉTAIRES (10 ASTRES)
  // =========================================================================
  const structureItems: PdfSheetItem[] = [
    {
      id: 'structure-intro',
      partId: 'structure',
      code: 'IV.0',
      title: isEn
        ? 'Introduction — Geophysics & Planetary Differentiation'
        : 'Introduction — Géophysique & Différenciation Planétaire',
      blocks: [
        {
          type: 'paragraph',
          text: isEn
            ? '4.5 billion years ago, accretion and proto-planetary collisions melted the young worlds of the Solar System. Under gravity, dense metals (iron, nickel, cobalt) sank to form hot cores while lighter silicates rose to crystallize into mantles and crusts — a process called planetary differentiation.'
            : 'Il y a 4,5 milliards d’années, l’accrétion de poussières et de protoplanètes a engendré une fusion thermique quasi-totale. Sous l’effet de la gravité, les métaux denses (fer, nickel, cobalt) ont sombré au centre pour former des noyaux incandescents, tandis que les silicates plus légers ont flotté pour cristalliser en manteaux et croûtes superficielles : c’est la différenciation planétaire.',
          size: 9.2,
        },
        {
          type: 'bullets',
          title: isEn ? 'Three Major Structural Families' : 'Trois Grandes Familles Structurales',
          items: isEn
            ? [
                'Terrestrial Worlds: Iron-nickel metallic core (often generating a magnetic dynamo), silicate mantle with slow convection, and thin rocky crust.',
                'Gas Giants: Compressed rock-metal core surrounded by liquid metallic hydrogen (superconducting dynamo) and a thick H2/He atmosphere.',
                'Ice Giants & Dwarf Planets: Supercritical fluid mantles of water, ammonia, and methane (potential diamond rain), plus subsurface oceans under icy crusts.',
              ]
            : [
                'Mondes Telluriques : noyau métallique fer-nickel (souvent générateur d’un champ magnétique), manteau silicaté convectif et fine croûte rocheuse.',
                'Géantes Gazeuses : cœur roches/métaux comprimé, immense manteau d’hydrogène métallique liquide supraconducteur et épaisse atmosphère H2/He.',
                'Géantes de Glaces & Naines : manteaux fluides supercritiques d’eau, ammoniac et méthane (pluies de diamants possibles) et océans subglaciaires.',
              ],
          accentHex: '#9333ea',
        },
        {
          type: 'paragraph',
          text: isEn
            ? 'Key geophysical probes: InSight (SEIS seismometer on Mars), Apollo 11–16 (lunar seismic network), Juno (Jupiter gravimetry), Cassini (Saturn magnetometry), New Horizons (Pluto geology).'
            : 'Missions & sondages clés : InSight (sismomètre SEIS sur Mars), Apollo 11-16 (réseau sismique lunaire), Juno (gravimétrie jovienne), Cassini (magnétométrie saturnienne), New Horizons (survol géologique de Pluton).',
          size: 8.6,
          color: [0.32, 0.24, 0.48],
        },
        {
          type: 'table',
          headers: [
            isEn ? 'World' : 'Astre',
            isEn ? 'Category' : 'Catégorie',
            isEn ? 'Radius' : 'Rayon',
            isEn ? 'Core Temp.' : 'Temp. cœur',
            isEn ? 'Layers' : 'Couches',
          ],
          colWidths: [95, 115, 85, 130, 90],
          rows: structureIds.map((id) => {
            const b = STRUCTURE_CATALOG[id];
            return [
              isEn ? STRUCTURE_NAMES_EN[b.id] || b.name : b.name,
              b.category,
              `${b.radiusKm.toLocaleString('fr-FR')} km`,
              b.centerTemp,
              String(b.layers.length),
            ];
          }),
        },
      ],
      minSpace: 160,
      countInMetrics: false,
    },
  ];

  structureIds.forEach((id, idx) => {
    const body = STRUCTURE_CATALOG[id];
    const displayName = isEn ? STRUCTURE_NAMES_EN[body.id] || body.name : body.name;
    structureItems.push({
      id: `structure-${body.id}`,
      partId: 'structure',
      code: `IV.${idx + 1}`,
      title: `${displayName} (${body.category})`,
      subtitle: `${isEn ? 'Radius' : 'Rayon'} ${body.radiusKm.toLocaleString('fr-FR')} km · ${
        body.massEarth
      } · ${body.centerPressure}`,
      blocks: [
        {
          type: 'metrics',
          columns: 4,
          items: [
            {
              label: isEn ? 'Mean Radius' : 'Rayon moyen',
              value: `${body.radiusKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km`,
              accentHex: '#9333ea',
            },
            { label: isEn ? 'Mass' : 'Masse', value: body.massEarth, accentHex: '#9333ea' },
            {
              label: isEn ? 'Core Temperature' : 'Temp. centrale',
              value: body.centerTemp,
              accentHex: '#9333ea',
            },
            {
              label: isEn ? 'Core Pressure' : 'Pression centrale',
              value: body.centerPressure,
              accentHex: '#9333ea',
            },
          ],
        },
        {
          type: 'paragraph',
          text: `${isEn ? 'Magnetic Field: ' : 'Champ magnétique : '}${body.magneticField}. ${
            isEn ? 'Key Feature: ' : 'Particularité clé : '
          }${body.keyFeature}`,
          size: 9.1,
        },
        {
          type: 'table',
          headers: [
            isEn ? 'Layer' : 'Couche',
            isEn ? 'Depth & Thick.' : 'Profondeur',
            isEn ? 'Temp.' : 'Temp.',
            isEn ? 'Composition & Role' : 'Composition & Rôle',
          ],
          colWidths: [105, 95, 75, 240],
          rows: body.layers.map((l) => [
            isEn ? LAYER_NAMES_EN[l.frenchName] || LAYER_NAMES_EN[l.name] || l.name : l.frenchName,
            `${l.depthKm} (~${l.thicknessKm.toLocaleString('fr-FR')} km)`,
            l.temperature,
            `${l.composition}. ${l.description}`,
          ]),
        },
      ],
      minSpace: 155,
      countInMetrics: true,
    });
  });

  // =========================================================================
  // PARTIE V — RECHERCHES SPATIALES & EXOPLANÈTES
  // =========================================================================
  const activeCount = SPACE_RESEARCH_DATA.filter((e) => e.status === 'Actif').length;
  const historicalCount = SPACE_RESEARCH_DATA.filter((e) => e.status === 'Historique').length;
  const devCount = SPACE_RESEARCH_DATA.filter((e) => e.status === 'En développement').length;

  const researchItems: PdfSheetItem[] = [
    {
      id: 'research-overview',
      partId: 'research',
      code: 'V.0',
      title: isEn
        ? 'Master Inventory — Space Research Programs'
        : 'Inventaire Complet — Programmes de Recherche Spatiale',
      blocks: [
        {
          type: 'metrics',
          columns: 4,
          items: [
            {
              label: isEn ? 'Included Dossiers' : 'Dossiers inclus',
              value: String(SPACE_RESEARCH_DATA.length),
              accentHex: '#0891b2',
            },
            {
              label: isEn ? 'Active Missions' : 'Missions actives',
              value: String(activeCount),
              accentHex: '#10b981',
            },
            {
              label: isEn ? 'Historic Missions' : 'Historiques',
              value: String(historicalCount),
              accentHex: '#64748b',
            },
            {
              label: isEn ? 'In Development' : 'En développement',
              value: String(devCount),
              accentHex: '#f59e0b',
            },
          ],
        },
        {
          type: 'table',
          headers: [
            isEn ? 'Program / Instrument' : 'Programme / Instrument',
            isEn ? 'Agency' : 'Agence',
            isEn ? 'Year' : 'Année',
            isEn ? 'Status' : 'Statut',
            isEn ? 'Target / Orbit' : 'Cible / Orbite',
          ],
          colWidths: [145, 95, 50, 80, 145],
          rows: SPACE_RESEARCH_DATA.map((e) => [
            e.name,
            e.agency,
            e.year,
            e.status,
            e.targetOrOrbit,
          ]),
        },
      ],
      minSpace: 140,
      countInMetrics: false,
    },
  ];

  SPACE_RESEARCH_DATA.forEach((entry, index) => {
    researchItems.push({
      id: `research-${entry.id}`,
      partId: 'research',
      code: `V.${index + 1}`,
      title: entry.name,
      subtitle: `${entry.agency} · ${entry.year} · ${entry.status} · ${entry.targetOrOrbit}`,
      blocks: [
        { type: 'paragraph', text: entry.summary, size: 9.1 },
        {
          type: 'metrics',
          columns: Math.min(4, Math.max(2, entry.specs.length)),
          items: entry.specs.map((s) => ({
            label: s.label,
            value: s.value,
            unit: s.unit,
            accentHex: entry.accentColor,
          })),
        },
        {
          type: 'bullets',
          title: isEn ? 'Scientific Objectives' : 'Objectifs Scientifiques',
          items: [...entry.scientificObjectives],
          accentHex: '#0284c7',
        },
        {
          type: 'bullets',
          title: isEn ? 'Key Discoveries & Milestones' : 'Découvertes & Avancées Majeures',
          items: [...entry.keyDiscoveries],
          accentHex: '#10b981',
        },
        {
          type: 'paragraph',
          text: `${entry.agency} — ${entry.officialUrl}`,
          size: 8.2,
          color: [0.25, 0.35, 0.48],
        },
      ],
      minSpace: 135,
      countInMetrics: true,
    });
  });

  if (EXOPLANETS_CATALOG.length > 0) {
    researchItems.push({
      id: 'research-exoplanets',
      partId: 'research',
      code: `V.${SPACE_RESEARCH_DATA.length + 1}`,
      title: isEn
        ? 'Exoplanet Discovery Hub — Complete Catalog'
        : 'Annexe — Catalogue Complet des Exoplanètes Confirmées',
      subtitle: isEn
        ? 'Earth Similarity Index (ESI), Orbital Period & Equilibrium Temperature'
        : 'Indice de Similarité Terrestre (ESI), période orbitale et température d’équilibre',
      blocks: [
        {
          type: 'table',
          headers: [
            isEn ? 'Exoplanet' : 'Exoplanète',
            isEn ? 'Dist. (ly)' : 'Dist. (al)',
            'ESI',
            isEn ? 'Period (d)' : 'Période (j)',
            isEn ? 'Eq. Temp.' : 'Temp. Éq.',
          ],
          colWidths: [150, 80, 70, 95, 120],
          rows: EXOPLANETS_CATALOG.map((exo) => [
            `${exo.name} (${exo.constellationFr || exo.hostStarName})`,
            `${exo.distanceLy} ${isEn ? 'ly' : 'al'}`,
            `${Math.round(exo.esiIndex * 100)}%`,
            `${exo.orbitalPeriodDays} ${isEn ? 'd' : 'j'}`,
            `${exo.equilibriumTempC} °C`,
          ]),
        },
      ],
      minSpace: 130,
      countInMetrics: false,
    });
  }

  // =========================================================================
  // PARTIE VI — COMPARAISONS PLANÉTAIRES
  // =========================================================================
  const ratioStr = (a: number, b: number) => {
    if (b === 0 && a === 0) return '1,00x';
    if (b === 0) return '--';
    return `A = ${(a / b).toLocaleString(isEn ? 'en-US' : 'fr-FR', {
      maximumFractionDigits: 2,
    })}x B`;
  };

  const comparisonItems: PdfSheetItem[] = [
    {
      id: 'comparison-matrix',
      partId: 'comparison',
      code: 'VI.0',
      title: isEn
        ? 'Solar System Reference Matrix (8 Planets)'
        : 'Matrice de Référence Complète (8 Planètes)',
      blocks: [
        {
          type: 'table',
          headers: [
            isEn ? 'Planet' : 'Planète',
            isEn ? 'Diameter' : 'Diamètre',
            isEn ? 'Gravity' : 'Gravité',
            isEn ? 'Sun (AU)' : 'Dist. (UA)',
            isEn ? 'Temp.' : 'Temp.',
            isEn ? 'Moons' : 'Lunes',
          ],
          colWidths: [95, 95, 85, 75, 80, 85],
          rows: PLANET_ONLY_PHYSICS.map((p) => [
            isEn ? p.nameEn : p.nameFr,
            `${p.diameterKm.toLocaleString('fr-FR')} km`,
            `${p.gravityMs2.toFixed(2)} m/s²`,
            `${(p.distanceAu || 0).toFixed(2)} UA`,
            `${p.avgTempC} °C`,
            `${p.moonsCount}`,
          ]),
        },
      ],
      minSpace: 120,
      countInMetrics: false,
    },
  ];

  validPairs.forEach(([idA, idB], idx) => {
    const physicsA = PLANET_ONLY_PHYSICS.find((p) => p.id === idA)!;
    const physicsB = PLANET_ONLY_PHYSICS.find((p) => p.id === idB)!;
    const nameA = isEn ? physicsA.nameEn : physicsA.nameFr;
    const nameB = isEn ? physicsB.nameEn : physicsB.nameFr;

    const chartSpecs = [
      {
        label: isEn ? 'Diameter' : 'Diamètre',
        getVal: (p: PlanetaryPhysicsProfile) => p.diameterKm,
        fmt: (p: PlanetaryPhysicsProfile) => `${p.diameterKm.toLocaleString('fr-FR')} km`,
      },
      {
        label: isEn ? 'Mass (Earth=1)' : 'Masse (Terre=1)',
        getVal: (p: PlanetaryPhysicsProfile) => p.massEarth,
        fmt: (p: PlanetaryPhysicsProfile) => `${p.massEarth} M(Terre)`,
      },
      {
        label: isEn ? 'Sun Distance' : 'Distance Soleil',
        getVal: (p: PlanetaryPhysicsProfile) => p.distanceAu || 0,
        fmt: (p: PlanetaryPhysicsProfile) => `${(p.distanceAu || 0).toFixed(2)} UA`,
      },
      {
        label: isEn ? 'Surface Gravity' : 'Gravité surface',
        getVal: (p: PlanetaryPhysicsProfile) => p.gravityMs2,
        fmt: (p: PlanetaryPhysicsProfile) => `${p.gravityMs2.toFixed(2)} m/s²`,
      },
      {
        label: isEn ? 'Escape Velocity' : 'Vit. libération',
        getVal: (p: PlanetaryPhysicsProfile) => p.escapeVelocityKms,
        fmt: (p: PlanetaryPhysicsProfile) => `${p.escapeVelocityKms.toFixed(2)} km/s`,
      },
      {
        label: isEn ? 'Orbital Year' : 'Année orbitale',
        getVal: (p: PlanetaryPhysicsProfile) => p.orbitalPeriodDays,
        fmt: (p: PlanetaryPhysicsProfile) => formatEarthDuration(p.orbitalPeriodDays, isEn),
      },
      {
        label: isEn ? 'Natural Moons' : 'Lunes connues',
        getVal: (p: PlanetaryPhysicsProfile) => p.moonsCount,
        fmt: (p: PlanetaryPhysicsProfile) => `${p.moonsCount}`,
      },
    ];

    const blocks: PdfBlock[] = [
      {
        type: 'chart',
        labelA: nameA,
        labelB: nameB,
        colorAHex: '#0284c7',
        colorBHex: '#ea580c',
        bars: chartSpecs.map((spec) => {
          const sysMax = Math.max(...PLANET_ONLY_PHYSICS.map((p) => spec.getVal(p)), 1);
          return {
            metricLabel: spec.label,
            pctA: (spec.getVal(physicsA) / sysMax) * 100,
            pctB: (spec.getVal(physicsB) / sysMax) * 100,
            valALabel: spec.fmt(physicsA),
            valBLabel: spec.fmt(physicsB),
          };
        }),
      },
      {
        type: 'table',
        headers: [
          isEn ? 'Parameter' : 'Paramètre',
          nameA,
          nameB,
          isEn ? 'Ratio / Delta' : 'Écart / Ratio',
        ],
        colWidths: [145, 130, 130, 110],
        colColors: [undefined, [0.02, 0.38, 0.65], [0.76, 0.3, 0.04], [0.05, 0.45, 0.55]],
        rows: [
          [
            isEn ? 'Classification' : 'Classification',
            isEn ? physicsA.typeEn : physicsA.typeFr,
            isEn ? physicsB.typeEn : physicsB.typeFr,
            physicsA.typeFr === physicsB.typeFr
              ? isEn
                ? 'Same class'
                : 'Même classe'
              : isEn
              ? 'Distinct'
              : 'Distincte',
          ],
          [
            isEn ? 'Equatorial Diameter' : 'Diamètre équatorial',
            `${physicsA.diameterKm.toLocaleString('fr-FR')} km`,
            `${physicsB.diameterKm.toLocaleString('fr-FR')} km`,
            ratioStr(physicsA.diameterKm, physicsB.diameterKm),
          ],
          [
            isEn ? 'Mass' : 'Masse totale',
            `${physicsA.massKgLabel} (${physicsA.massEarth}x)`,
            `${physicsB.massKgLabel} (${physicsB.massEarth}x)`,
            ratioStr(physicsA.massEarth, physicsB.massEarth),
          ],
          [
            isEn ? 'Distance from Sun' : 'Distance au Soleil',
            `${(physicsA.distanceMillionKm || 0).toLocaleString('fr-FR')} M km (${(
              physicsA.distanceAu || 0
            ).toFixed(2)} UA)`,
            `${(physicsB.distanceMillionKm || 0).toLocaleString('fr-FR')} M km (${(
              physicsB.distanceAu || 0
            ).toFixed(2)} UA)`,
            ratioStr(physicsA.distanceAu || 0, physicsB.distanceAu || 0),
          ],
          [
            isEn ? 'Surface Gravity' : 'Gravité de surface',
            `${physicsA.gravityMs2.toFixed(2)} m/s² (${physicsA.gravityEarthRatio.toFixed(2)} g)`,
            `${physicsB.gravityMs2.toFixed(2)} m/s² (${physicsB.gravityEarthRatio.toFixed(2)} g)`,
            ratioStr(physicsA.gravityMs2, physicsB.gravityMs2),
          ],
          [
            isEn ? 'Weight of 100 kg' : 'Poids pour 100 kg',
            `${Math.round(100 * physicsA.gravityEarthRatio)} kg-f`,
            `${Math.round(100 * physicsB.gravityEarthRatio)} kg-f`,
            `Delta ${Math.abs(
              Math.round(100 * (physicsA.gravityEarthRatio - physicsB.gravityEarthRatio))
            )} kg-f`,
          ],
          [
            isEn ? 'Escape Velocity' : 'Vitesse de libération',
            `${physicsA.escapeVelocityKms.toFixed(2)} km/s`,
            `${physicsB.escapeVelocityKms.toFixed(2)} km/s`,
            ratioStr(physicsA.escapeVelocityKms, physicsB.escapeVelocityKms),
          ],
          [
            isEn ? 'Orbital Period' : 'Période orbitale',
            formatEarthDuration(physicsA.orbitalPeriodDays, isEn),
            formatEarthDuration(physicsB.orbitalPeriodDays, isEn),
            ratioStr(physicsA.orbitalPeriodDays, physicsB.orbitalPeriodDays),
          ],
          [
            isEn ? 'Sidereal Rotation' : 'Rotation sidérale',
            formatRotationHours(physicsA.rotationPeriodHours, isEn),
            formatRotationHours(physicsB.rotationPeriodHours, isEn),
            (physicsA.rotationPeriodHours < 0) !== (physicsB.rotationPeriodHours < 0)
              ? isEn
                ? 'Opposite spin'
                : 'Sens opposé'
              : isEn
              ? 'Same spin'
              : 'Même sens',
          ],
          [
            isEn ? 'Mean Temp.' : 'Température moyenne',
            `${physicsA.avgTempC} °C`,
            `${physicsB.avgTempC} °C`,
            `Delta ${Math.abs(physicsA.avgTempC - physicsB.avgTempC)} °C`,
          ],
          [
            isEn ? 'Density & Tilt' : 'Densité & Inclinaison',
            `${physicsA.densityGcm3.toFixed(2)} g/cm³ · ${physicsA.axialTiltDeg}°`,
            `${physicsB.densityGcm3.toFixed(2)} g/cm³ · ${physicsB.axialTiltDeg}°`,
            `Delta ${(physicsA.densityGcm3 - physicsB.densityGcm3).toFixed(2)} g/cm³`,
          ],
          [
            isEn ? 'Atmosphere' : 'Atmosphère principale',
            isEn ? physicsA.atmosphereEn : physicsA.atmosphereFr,
            isEn ? physicsB.atmosphereEn : physicsB.atmosphereFr,
            `${physicsA.moonsCount} vs ${physicsB.moonsCount} ${isEn ? 'moons' : 'lunes'}`,
          ],
        ],
      },
    ];

    const atmoA = PLANET_ATMOSPHERIC_PROFILES[physicsA.id];
    const atmoB = PLANET_ATMOSPHERIC_PROFILES[physicsB.id];
    if (atmoA) {
      blocks.push({
        type: 'paragraph',
        text: `${nameA} — ${isEn ? atmoA.regimeEn : atmoA.regimeFr} (${
          isEn ? 'Pressure' : 'Pression'
        }: ${atmoA.surfacePressureBar}). ${atmoA.gases
          .map((g) => `${g.formula} ${g.percent}%`)
          .join(', ')}. ${isEn ? atmoA.greenhouseNoteEn : atmoA.greenhouseNoteFr}`,
        size: 8.8,
      });
    }
    if (atmoB) {
      blocks.push({
        type: 'paragraph',
        text: `${nameB} — ${isEn ? atmoB.regimeEn : atmoB.regimeFr} (${
          isEn ? 'Pressure' : 'Pression'
        }: ${atmoB.surfacePressureBar}). ${atmoB.gases
          .map((g) => `${g.formula} ${g.percent}%`)
          .join(', ')}. ${isEn ? atmoB.greenhouseNoteEn : atmoB.greenhouseNoteFr}`,
        size: 8.8,
      });
    }

    comparisonItems.push({
      id: `comparison-${idA}-${idB}`,
      partId: 'comparison',
      code: `VI.${idx + 1}`,
      title: `${nameA} vs ${nameB}`,
      subtitle: isEn
        ? `${physicsA.typeEn} vs ${physicsB.typeEn}`
        : `${physicsA.typeFr} face à ${physicsB.typeFr}`,
      blocks,
      newPageBefore: true,
      countInMetrics: true,
    });
  });

  const parts: PdfPartData[] = [
    {
      id: 'info',
      label: isEn ? 'Part I' : 'Partie I',
      title: isEn
        ? 'Information & Official NASA Imagery (36 Bodies)'
        : 'Information & Photographies Officielles NASA (36 Astres)',
      subtitle: isEn
        ? 'Full CSA planetary dossiers, dwarf planets, major moons, stars, comets, and galaxies — unabridged with atmospheric profiles and mission milestones.'
        : 'Fiches intégrales des 8 planètes, 6 planètes naines, 7 lunes, 5 étoiles, 5 comètes et 5 galaxies, avec atmosphères, jalons ASC et photographies NASA.',
      accentHex: '#dc2626',
      items: infoItems,
    },
    {
      id: 'mythology',
      label: isEn ? 'Part II' : 'Partie II',
      title: isEn
        ? `Astronomy & Greek Mythology (6 Folders · ${GREEK_MYTHOLOGY_ENTRIES.length} Sheets)`
        : `L’astronomie liée à la mythologie grecque (6 Dossiers · ${GREEK_MYTHOLOGY_ENTRIES.length} Fiches)`,
      subtitle: isEn
        ? 'Planets, dwarf planets & asteroids, major moons, 12 constellations, all 12 Zodiac constellations, Pleiades, eclipses, comets & Greek vocabulary.'
        : 'Planètes, naines & astéroïdes, grandes lunes, 12 constellations, les 12 constellations du Zodiaque, Pléiades, éclipses, comètes et vocabulaire grec.',
      accentHex: '#d97706',
      items: mythItems,
    },
    {
      id: 'astronaut',
      label: isEn ? 'Part III' : 'Partie III',
      title: isEn ? 'Astronaut Career & Pioneers' : 'Métier d’Astronaute & Pionniers',
      subtitle: isEn
        ? 'Selection, neutral buoyancy & centrifuge training, life aboard the ISS, radiation protection, Artemis/Mars future, and every pioneer biography with portrait.'
        : 'Sélection, entraînement extrême, vie à bord de l’ISS, protection contre les radiations, futur Artemis/Mars et toutes les biographies illustrées.',
      accentHex: '#eab308',
      items: astronautItems,
    },
    {
      id: 'structure',
      label: isEn ? 'Part IV' : 'Partie IV',
      title: isEn
        ? `Planetary Internal Structures (${structureIds.length} Worlds)`
        : `Structures Internes Planétaires (${structureIds.length} Astres)`,
      subtitle: isEn
        ? 'Geophysical differentiation, structural families, key probing missions, global matrix, and complete internal layer tables for every modeled world.'
        : 'Différenciation planétaire, familles structurales, sondages clés, tableau comparatif global et détail intégral de chaque couche interne.',
      accentHex: '#9333ea',
      items: structureItems,
    },
    {
      id: 'research',
      label: isEn ? 'Part V' : 'Partie V',
      title: isEn
        ? `Observatory Space Research (${SPACE_RESEARCH_DATA.length} Dossiers + Exoplanets)`
        : `Recherches Spatiales & Observatoire (${SPACE_RESEARCH_DATA.length} Dossiers + Exoplanètes)`,
      subtitle: isEn
        ? 'Full technical dossiers for telescopes, rovers, rockets, and planetary probes plus the complete confirmed exoplanet catalog.'
        : 'Dossiers techniques intégraux des télescopes, rovers, fusées et sondes planétaires, accompagnés du catalogue complet des exoplanètes confirmées.',
      accentHex: '#0891b2',
      items: researchItems,
    },
    {
      id: 'comparison',
      label: isEn ? 'Part VI' : 'Partie VI',
      title: isEn
        ? 'Planetary Comparisons & Solar System Matrix'
        : 'Comparaisons Planétaires & Matrice du Système Solaire',
      subtitle: isEn
        ? 'Normalized multi-metric vector charts, full side-by-side physical & orbital tables, atmospheric chemistry, and the 8-planet reference matrix.'
        : 'Graphiques vectoriels normalisés, tableaux comparatifs complets, composition atmosphérique et matrice de référence des 8 planètes.',
      accentHex: '#0284c7',
      items: comparisonItems,
    },
  ];

  return { cover, parts };
}

/**
 * Merges user edits (overrides, ordering, disabled parts/items, custom sheets)
 * cleanly on top of the base unabridged book.
 */
export function applyPdfOverrides(
  baseCover: PdfCoverSettings,
  baseParts: PdfPartData[],
  overrides: PdfOverridesState
): {
  cover: PdfCoverSettings;
  parts: PdfPartData[];
  disabledPartSet: Set<PdfPartId>;
  disabledItemSet: Set<string>;
} {
  const cover: PdfCoverSettings = {
    ...baseCover,
    ...(overrides.cover || {}),
  };

  const disabledPartSet = new Set<PdfPartId>(overrides.disabledPartIds || []);
  const disabledItemSet = new Set<string>(overrides.disabledItemIds || []);

  const orderMap = new Map<PdfPartId, number>();
  (overrides.partOrder || []).forEach((pid, idx) => orderMap.set(pid, idx));

  const sortedParts = [...baseParts].sort((a, b) => {
    const oa = orderMap.has(a.id) ? orderMap.get(a.id)! : 999;
    const ob = orderMap.has(b.id) ? orderMap.get(b.id)! : 999;
    if (oa !== ob) return oa - ob;
    return baseParts.indexOf(a) - baseParts.indexOf(b);
  });

  const parts = sortedParts.map((part) => {
    const pOv = overrides.partOverrides?.[part.id];
    const baseMergedItems = part.items.map((item) => {
      const iOv = overrides.itemOverrides?.[item.id];
      if (!iOv) return item;
      return {
        ...item,
        title: iOv.title !== undefined ? iOv.title : item.title,
        subtitle: iOv.subtitle !== undefined ? iOv.subtitle : item.subtitle,
        blocks: iOv.blocks !== undefined ? iOv.blocks : item.blocks,
        personalNote: iOv.personalNote !== undefined ? iOv.personalNote : item.personalNote,
      };
    });

    const customs = (overrides.customItems || [])
      .filter((c) => c.partId === part.id)
      .map((c) => {
        const iOv = overrides.itemOverrides?.[c.id];
        if (!iOv) return c;
        return {
          ...c,
          title: iOv.title !== undefined ? iOv.title : c.title,
          subtitle: iOv.subtitle !== undefined ? iOv.subtitle : c.subtitle,
          blocks: iOv.blocks !== undefined ? iOv.blocks : c.blocks,
          personalNote: iOv.personalNote !== undefined ? iOv.personalNote : c.personalNote,
        };
      });

    return {
      ...part,
      label: pOv?.label !== undefined ? pOv.label : part.label,
      title: pOv?.title !== undefined ? pOv.title : part.title,
      subtitle: pOv?.subtitle !== undefined ? pOv.subtitle : part.subtitle,
      accentHex: pOv?.accentHex !== undefined ? pOv.accentHex : part.accentHex,
      items: [...baseMergedItems, ...customs],
    };
  });

  return { cover, parts, disabledPartSet, disabledItemSet };
}

/**
 * Compiles any merged book state (default or user-edited) into a single real PDF binary.
 */
export async function renderCompleteBookToPdf(options: {
  cover: PdfCoverSettings;
  parts: PdfPartData[];
  disabledPartIds?: PdfPartId[];
  disabledItemIds?: string[];
  isEn: boolean;
  onProgress?: (progress: CompletePdfProgress) => void;
}): Promise<{
  bytes: Uint8Array;
  filename: string;
  pageCount: number;
  itemCount: number;
  includedPartsCount: number;
}> {
  const { cover, parts, isEn, onProgress } = options;
  const disabledPartSet = new Set(options.disabledPartIds || []);
  const disabledItemSet = new Set(options.disabledItemIds || []);

  const activeParts = parts
    .filter((p) => !disabledPartSet.has(p.id))
    .map((p) => ({
      ...p,
      items: p.items.filter((i) => !disabledItemSet.has(i.id)),
    }))
    .filter((p) => p.items.length > 0);

  const totalItems = Math.max(
    1,
    activeParts.reduce((acc, p) => acc + p.items.length, 0)
  );

  let done = 0;
  const report = (label: string) => {
    done += 1;
    onProgress?.({ done, total: totalItems, label });
  };

  // Probe NASA proxy once when images are enabled
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  let nasaProxyAvailable = false;
  if (cover.includeImages && isOnline) {
    try {
      const probe = await withTimeout(fetch('/api/nasa/image-proxy?url=invalid'), 1500, null);
      nasaProxyAvailable = Boolean(probe && probe.status === 400);
    } catch {
      nasaProxyAvailable = false;
    }
  }

  const pdf = new ObservatoryPdfBuilder({
    title: cover.title,
    category: cover.category,
    generatedLabel: cover.generatedLabel || formatNowLabel(isEn),
    authorLabel: cover.authorLabel,
    accentHex: cover.accentHex || '#0284c7',
  });

  // =========================================================================
  // COVER PAGE & TABLE OF CONTENTS
  // =========================================================================
  if (cover.introText.trim()) {
    pdf.addParagraph(cover.introText.trim(), 10);
  }

  const totalMetricCount = activeParts.reduce(
    (sum, p) => sum + p.items.filter((i) => i.countInMetrics !== false).length,
    0
  );
  const totalAllItemsCount = activeParts.reduce((sum, p) => sum + p.items.length, 0);

  const kpiCells = activeParts.slice(0, 4).map((p) => ({
    label: p.title.length > 24 ? `${p.title.slice(0, 22)}..` : p.title,
    value: String(p.items.filter((i) => i.countInMetrics !== false).length || p.items.length),
    unit: isEn ? 'sheets' : 'fiches',
    accentHex: p.accentHex,
  }));
  if (kpiCells.length === 0) {
    kpiCells.push({
      label: isEn ? 'Sheets' : 'Fiches',
      value: String(totalAllItemsCount),
      unit: isEn ? 'total' : 'total',
      accentHex: cover.accentHex,
    });
  }
  pdf.addMetricGrid(kpiCells, Math.min(4, Math.max(1, kpiCells.length)));

  pdf.addSectionTitle(
    isEn ? 'Table of Contents' : 'Sommaire de cette Édition',
    `${activeParts.length} ${isEn ? 'parts' : 'parties'} · ${totalMetricCount || totalAllItemsCount} ${
      isEn ? 'sheets included' : 'fiches incluses'
    }`
  );

  if (activeParts.length > 0) {
    pdf.addTable({
      headers: [
        isEn ? 'Part' : 'Partie',
        isEn ? 'Section / Module' : 'Section / Module',
        isEn ? 'Summary' : 'Contenu inclus',
        isEn ? 'Sheets' : 'Fiches',
      ],
      colWidths: [60, 170, 220, 65],
      rows: activeParts.map((p, idx) => [
        `${idx + 1} / ${activeParts.length}`,
        p.title,
        p.subtitle,
        String(p.items.filter((i) => i.countInMetrics !== false).length || p.items.length),
      ]),
    });
  }

  pdf.addParagraph(
    cover.includeImages
      ? isEn
        ? `Image embedding mode: ${
            nasaProxyAvailable
              ? 'Live NASA Image Proxy active — NASA photographs embedded alongside local visuals and portraits.'
              : 'Local image fallback active — planetary visuals and astronaut portraits embedded directly.'
          }`
        : `Mode d’intégration des images : ${
            nasaProxyAvailable
              ? 'Relais NASA actif — photographies officielles NASA, visuels planétaires et portraits intégrés.'
              : 'Mode local de secours — visuels planétaires locaux et portraits d’astronautes intégrés directement.'
          }`
      : isEn
      ? 'Text-only compact mode — images omitted by user setting.'
      : 'Mode compact sans images — désactivées depuis l’éditeur PDF.',
    8.6,
    [0.25, 0.35, 0.48]
  );

  // =========================================================================
  // RENDER EACH ACTIVE PART
  // =========================================================================
  for (let pIdx = 0; pIdx < activeParts.length; pIdx++) {
    const part = activeParts[pIdx];
    pdf.startPartDivider(
      `${isEn ? 'Part' : 'Partie'} ${pIdx + 1} / ${activeParts.length}`,
      part.title,
      part.subtitle,
      part.accentHex
    );

    // Preload images in batches of 4 for smooth speed & UI responsiveness
    for (let i = 0; i < part.items.length; i += 4) {
      const batch = part.items.slice(i, i + 4);
      const imageMaps = await Promise.all(
        batch.map(async (item) => {
          const map = new Map<number, { image: PdfEmbeddedImage; caption: string }>();
          if (!cover.includeImages) return map;
          for (let bIdx = 0; bIdx < item.blocks.length; bIdx++) {
            const block = item.blocks[bIdx];
            if (block.type !== 'image') continue;
            let loadedImg: PdfEmbeddedImage | null = null;
            let caption = block.caption;
            if (block.imageKind === 'nasa-body' && nasaProxyAvailable && block.bodyId && block.bodyNameEn) {
              const res = await resolveBodyNasaImage(block.bodyId, block.bodyNameEn, isOnline);
              if (res.image) {
                loadedImg = res.image;
                caption = res.caption || caption;
              }
            }
            if (!loadedImg && block.localSrc) {
              loadedImg = await withTimeout(
                loadImageAsPdfJpeg(
                  block.localSrc,
                  block.imageKind === 'portrait' ? 480 : 560,
                  block.imageKind === 'portrait' ? 0.8 : 0.78
                ),
                3000,
                null
              );
            }
            if (loadedImg) {
              map.set(bIdx, { image: loadedImg, caption });
            }
          }
          return map;
        })
      );

      for (let j = 0; j < batch.length; j++) {
        const item = batch[j];
        const imgMap = imageMaps[j];

        if (item.newPageBefore) {
          pdf.newPage();
        } else {
          pdf.ensureSpace(item.minSpace ?? 140);
        }

        pdf.addSectionTitle(
          item.code ? `${item.code} ${item.title}` : item.title,
          item.subtitle
        );

        item.blocks.forEach((block, bIdx) => {
          if (block.type === 'image') {
            const imgData = imgMap.get(bIdx);
            if (imgData) {
              pdf.addImage(imgData.image, {
                maxHeight: block.maxHeight,
                maxWidth: block.maxWidth,
                align: 'center',
                caption: imgData.caption,
              });
            }
          } else if (block.type === 'paragraph') {
            if (block.text.trim()) {
              pdf.addParagraph(block.text, block.size ?? 9.2, block.color);
            }
          } else if (block.type === 'metrics') {
            pdf.addMetricGrid(block.items, block.columns);
          } else if (block.type === 'bullets') {
            pdf.addBulletList(block.title, block.items.filter(Boolean), block.accentHex);
          } else if (block.type === 'table') {
            pdf.addTable({
              headers: block.headers,
              colWidths: block.colWidths,
              colColors: block.colColors,
              rows: block.rows,
            });
          } else if (block.type === 'chart') {
            pdf.addComparativeBarChart({
              labelA: block.labelA,
              labelB: block.labelB,
              colorAHex: block.colorAHex,
              colorBHex: block.colorBHex,
              bars: block.bars,
            });
          }
        });

        if (item.personalNote && item.personalNote.trim()) {
          pdf.addBulletList(
            isEn ? 'Personal Note' : 'Note personnelle',
            [item.personalNote.trim()],
            cover.accentHex || '#0284c7'
          );
        }

        report(item.title);
      }

      await yieldFrame();
    }
  }

  const bytes = pdf.buildBytes();
  const safeName = (cover.filename || 'astro-ma-encyclopedie-complete.pdf')
    .trim()
    .replace(/[/\\:*?"<>|]+/g, '-');
  const filename = safeName.toLowerCase().endsWith('.pdf') ? safeName : `${safeName}.pdf`;

  return {
    bytes,
    filename,
    pageCount: pdf.getPageCount(),
    itemCount: totalAllItemsCount,
    includedPartsCount: activeParts.length,
  };
}
