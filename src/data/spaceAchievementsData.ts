import { PLANETS_DATA } from './solarSystemData';

export interface LagrangePointDefinition {
  id: string;
  code: 'L1' | 'L2' | 'L3' | 'L4' | 'L5';
  nameFr: string;
  nameEn: string;
  distanceLabelFr: string;
  distanceLabelEn: string;
  stabilityFr: string;
  stabilityEn: string;
  missionsLabel: string;
  descriptionFr: string;
  descriptionEn: string;
  color: string;
}

export interface NavigationAchievement {
  id: string;
  titleFr: string;
  titleEn: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'cyan' | 'violet';
  category: 'planets' | 'lagrange' | 'master';
  descriptionFr: string;
  descriptionEn: string;
  requiredPlanetIds?: string[];
  requiredLagrangeIds?: string[];
  xpBonus: number;
}

export interface SpaceNavigationProgress {
  visitedPlanetIds: string[];
  visitedLagrangeIds: string[];
  unlockedAchievementIds: string[];
  unlockedAtById: Record<string, number>;
}

export const ALL_PLANETARY_SYSTEM_IDS = PLANETS_DATA.map((p) => p.id);

export const LAGRANGE_POINTS_DATA: LagrangePointDefinition[] = [
  {
    id: 'l1-sun-earth',
    code: 'L1',
    nameFr: 'Point de Lagrange L1 (Soleil–Terre)',
    nameEn: 'Lagrange Point L1 (Sun–Earth)',
    distanceLabelFr: '1,5 M km vers le Soleil',
    distanceLabelEn: '1.5M km sunward of Earth',
    stabilityFr: 'Équilibre instable (orbite de Lissajous)',
    stabilityEn: 'Unstable saddle (Lissajous/Halo station-keeping)',
    missionsLabel: 'SOHO · DSCOVR · LISA Pathfinder',
    descriptionFr:
      'Situé entre la Terre et le Soleil, L1 offre une vue ininterrompue de notre étoile et permet d’alerter en amont sur les éruptions et tempêtes solaires.',
    descriptionEn:
      'Positioned between Earth and the Sun, L1 provides an uninterrupted solar view for early space weather and coronal mass ejection warnings.',
    color: '#fbbf24',
  },
  {
    id: 'l2-sun-earth',
    code: 'L2',
    nameFr: 'Point de Lagrange L2 (Soleil–Terre)',
    nameEn: 'Lagrange Point L2 (Sun–Earth)',
    distanceLabelFr: '1,5 M km au-delà de la Terre',
    distanceLabelEn: '1.5M km anti-sunward of Earth',
    stabilityFr: 'Équilibre instable (orbite de Halo)',
    stabilityEn: 'Unstable saddle (Halo orbit)',
    missionsLabel: 'James Webb (JWST) · Gaia · Euclid · Planck',
    descriptionFr:
      'Placé dans le cône d’ombre thermique terrestre côté nuit, L2 est le sanctuaire idéal des télescopes infrarouges et cartographes galactiques.',
    descriptionEn:
      'Located 1.5M km beyond Earth’s nightside, L2 shields deep-space infrared observatories like JWST from solar and terrestrial glare.',
    color: '#38bdf8',
  },
  {
    id: 'l3-sun-earth',
    code: 'L3',
    nameFr: 'Point de Lagrange L3 (Soleil–Terre)',
    nameEn: 'Lagrange Point L3 (Sun–Earth)',
    distanceLabelFr: '1,00 UA opposé au Soleil',
    distanceLabelEn: '1.00 AU opposite the Sun',
    stabilityFr: 'Équilibre instable (alignement colinéaire)',
    stabilityEn: 'Unstable collinear equilibrium',
    missionsLabel: 'Surveillance héliophysique théorique',
    descriptionFr:
      'Point d’équilibre caché derrière le Soleil à l’exact opposé de l’orbite terrestre, où les gravités solaire et terrestre se combinent avec la force centrifuge.',
    descriptionEn:
      'Hidden behind the Sun directly opposite Earth’s orbit, balancing combined gravitational pull with orbital centrifugal force.',
    color: '#fb7185',
  },
  {
    id: 'l4-sun-earth',
    code: 'L4',
    nameFr: 'Point de Lagrange L4 (Troyen Avant)',
    nameEn: 'Lagrange Point L4 (Leading Trojan)',
    distanceLabelFr: '+60° en avance sur l’orbite terrestre',
    distanceLabelEn: '+60° ahead along Earth’s orbit',
    stabilityFr: 'Équilibre triangulaire stable',
    stabilityEn: 'Stable triangular Trojan well',
    missionsLabel: 'Astéroïde troyen 2010 TK7 · 2020 XL5',
    descriptionFr:
      'Sommet d’un triangle équilatéral Soleil–Terre–L4, ce puits gravitationnel stable piège naturellement des poussières interplanétaires et astéroïdes troyens.',
    descriptionEn:
      'Apex of an equilateral triangle with Sun and Earth, this gravitationally stable point traps dust clouds and Earth Trojan asteroids.',
    color: '#a855f7',
  },
  {
    id: 'l5-sun-earth',
    code: 'L5',
    nameFr: 'Point de Lagrange L5 (Troyen Arrière)',
    nameEn: 'Lagrange Point L5 (Trailing Trojan)',
    distanceLabelFr: '−60° en retrait sur l’orbite terrestre',
    distanceLabelEn: '−60° trailing along Earth’s orbit',
    stabilityFr: 'Équilibre triangulaire stable',
    stabilityEn: 'Stable triangular Trojan well',
    missionsLabel: 'Concept d’observatoire solaire latéral & colonies L5',
    descriptionFr:
      'Symétrique de L4 derrière la Terre, L5 offre une stabilité gravitationnelle naturelle idéale pour l’observation coronale latérale du Soleil.',
    descriptionEn:
      'Symmetric counterpart to L4 trailing Earth, naturally stable and prized for stereoscopic lateral monitoring of solar flares.',
    color: '#10b981',
  },
];

export const NAVIGATION_ACHIEVEMENTS: NavigationAchievement[] = [
  {
    id: 'ach-rocky-worlds',
    titleFr: 'Explorateur des Mondes Telluriques',
    titleEn: 'Terrestrial Worlds Explorer',
    tier: 'bronze',
    category: 'planets',
    descriptionFr: 'Visiter les 4 planètes rocheuses internes : Mercure, Vénus, Terre et Mars.',
    descriptionEn: 'Visit all 4 inner rocky planets: Mercury, Venus, Earth, and Mars.',
    requiredPlanetIds: ['mercury', 'venus', 'earth', 'mars'],
    xpBonus: 150,
  },
  {
    id: 'ach-outer-giants',
    titleFr: 'Maître des Géantes Externes',
    titleEn: 'Outer Giants Navigator',
    tier: 'silver',
    category: 'planets',
    descriptionFr: 'Visiter les 4 planètes géantes gazeuses et de glaces : Jupiter, Saturne, Uranus et Neptune.',
    descriptionEn: 'Visit all 4 outer gas and ice giants: Jupiter, Saturn, Uranus, and Neptune.',
    requiredPlanetIds: ['jupiter', 'saturn', 'uranus', 'neptune'],
    xpBonus: 200,
  },
  {
    id: 'ach-all-planets',
    titleFr: 'Grand Tour du Système Solaire',
    titleEn: 'Solar System Grand Tour',
    tier: 'gold',
    category: 'planets',
    descriptionFr: 'Visiter tous les 8 systèmes planétaires du Système solaire (Mercure à Neptune).',
    descriptionEn: 'Visit all 8 planetary systems across the Solar System (Mercury to Neptune).',
    requiredPlanetIds: ALL_PLANETARY_SYSTEM_IDS,
    xpBonus: 400,
  },
  {
    id: 'ach-lagrange-l1',
    titleFr: 'Sentinelle Solaire (Point L1)',
    titleEn: 'Solar Sentinel (L1 Point)',
    tier: 'cyan',
    category: 'lagrange',
    descriptionFr: 'Atteindre le point de Lagrange Soleil–Terre L1 dans la simulation 3D.',
    descriptionEn: 'Reach Sun–Earth Lagrange Point L1 in the 3D simulation.',
    requiredLagrangeIds: ['l1-sun-earth'],
    xpBonus: 120,
  },
  {
    id: 'ach-lagrange-l2',
    titleFr: 'Œil du James Webb (Point L2)',
    titleEn: 'James Webb Horizon (L2 Point)',
    tier: 'gold',
    category: 'lagrange',
    descriptionFr: 'Atteindre le point de Lagrange Soleil–Terre L2 abritant le télescope JWST.',
    descriptionEn: 'Reach Sun–Earth Lagrange Point L2 hosting the James Webb Space Telescope.',
    requiredLagrangeIds: ['l2-sun-earth'],
    xpBonus: 150,
  },
  {
    id: 'ach-lagrange-trojans',
    titleFr: 'Navigateur des Troyens (L4 & L5)',
    titleEn: 'Trojan Points Navigator (L4 & L5)',
    tier: 'violet',
    category: 'lagrange',
    descriptionFr: 'Atteindre les deux points d’équilibre triangulaires stables L4 et L5.',
    descriptionEn: 'Reach both stable triangular equilibrium points L4 and L5.',
    requiredLagrangeIds: ['l4-sun-earth', 'l5-sun-earth'],
    xpBonus: 180,
  },
  {
    id: 'ach-all-lagrange',
    titleFr: 'Architecte des Points de Lagrange',
    titleEn: 'Lagrange Network Architect',
    tier: 'platinum',
    category: 'lagrange',
    descriptionFr: 'Atteindre l’ensemble des 5 points de Lagrange Soleil–Terre (L1 à L5).',
    descriptionEn: 'Reach all 5 Sun–Earth Lagrange Points (L1 through L5).',
    requiredLagrangeIds: LAGRANGE_POINTS_DATA.map((l) => l.id),
    xpBonus: 350,
  },
  {
    id: 'ach-master-navigator',
    titleFr: 'Commandant de Navigation Spatiale',
    titleEn: 'Master Space Navigator',
    tier: 'platinum',
    category: 'master',
    descriptionFr: 'Visiter les 8 systèmes planétaires et atteindre les 5 points de Lagrange.',
    descriptionEn: 'Visit all 8 planetary systems and reach all 5 Lagrange points.',
    requiredPlanetIds: ALL_PLANETARY_SYSTEM_IDS,
    requiredLagrangeIds: LAGRANGE_POINTS_DATA.map((l) => l.id),
    xpBonus: 600,
  },
];

const NAV_ACHIEVEMENTS_KEY = 'astroma_nav_achievements_v1';
const CAREER_EXPLORED_SYNC_KEY = 'astroma_explored_planets_v1';

function readSeededExploredPlanets(): string[] {
  try {
    const raw = localStorage.getItem(CAREER_EXPLORED_SYNC_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => ALL_PLANETARY_SYSTEM_IDS.includes(id));
  } catch {
    return [];
  }
}

function evaluateUnlockedAchievements(
  visitedPlanetIds: string[],
  visitedLagrangeIds: string[],
  existingUnlocked: string[],
  existingTimestamps: Record<string, number>
): {
  unlockedIds: string[];
  unlockedAtById: Record<string, number>;
  newlyUnlocked: NavigationAchievement[];
} {
  const unlockedIds = [...existingUnlocked];
  const unlockedAtById = { ...existingTimestamps };
  const newlyUnlocked: NavigationAchievement[] = [];
  const now = Date.now();

  for (const ach of NAVIGATION_ACHIEVEMENTS) {
    const planetsOk =
      !ach.requiredPlanetIds ||
      ach.requiredPlanetIds.every((id) => visitedPlanetIds.includes(id));
    const lagrangeOk =
      !ach.requiredLagrangeIds ||
      ach.requiredLagrangeIds.every((id) => visitedLagrangeIds.includes(id));

    if (planetsOk && lagrangeOk && !unlockedIds.includes(ach.id)) {
      unlockedIds.push(ach.id);
      unlockedAtById[ach.id] = now;
      newlyUnlocked.push(ach);
    }
  }

  return { unlockedIds, unlockedAtById, newlyUnlocked };
}

export function loadSpaceNavigationProgress(): SpaceNavigationProgress {
  const careerPlanets = readSeededExploredPlanets();
  let state: SpaceNavigationProgress = {
    visitedPlanetIds: careerPlanets,
    visitedLagrangeIds: [],
    unlockedAchievementIds: [],
    unlockedAtById: {},
  };

  try {
    const raw = localStorage.getItem(NAV_ACHIEVEMENTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SpaceNavigationProgress>;
      const mergedPlanets = Array.from(
        new Set([
          ...(Array.isArray(parsed.visitedPlanetIds) ? parsed.visitedPlanetIds : []),
          ...careerPlanets,
        ])
      ).filter((id) => ALL_PLANETARY_SYSTEM_IDS.includes(id));

      const validLagrange = (
        Array.isArray(parsed.visitedLagrangeIds) ? parsed.visitedLagrangeIds : []
      ).filter((id) => LAGRANGE_POINTS_DATA.some((l) => l.id === id));

      state = {
        visitedPlanetIds: mergedPlanets,
        visitedLagrangeIds: validLagrange,
        unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds)
          ? parsed.unlockedAchievementIds
          : [],
        unlockedAtById:
          parsed.unlockedAtById && typeof parsed.unlockedAtById === 'object'
            ? parsed.unlockedAtById
            : {},
      };
    }
  } catch {
    // fallback cleanly
  }

  const evalRes = evaluateUnlockedAchievements(
    state.visitedPlanetIds,
    state.visitedLagrangeIds,
    state.unlockedAchievementIds,
    state.unlockedAtById
  );

  const normalized: SpaceNavigationProgress = {
    visitedPlanetIds: state.visitedPlanetIds,
    visitedLagrangeIds: state.visitedLagrangeIds,
    unlockedAchievementIds: evalRes.unlockedIds,
    unlockedAtById: evalRes.unlockedAtById,
  };

  try {
    localStorage.setItem(NAV_ACHIEVEMENTS_KEY, JSON.stringify(normalized));
  } catch {
    // ignore storage quota errors
  }

  return normalized;
}

function saveAndNotifyProgress(
  next: SpaceNavigationProgress,
  newlyUnlocked: NavigationAchievement[]
): void {
  try {
    localStorage.setItem(NAV_ACHIEVEMENTS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('astroma:achievements-updated', {
        detail: { progress: next, newlyUnlocked },
      })
    );
  }
}

export function recordPlanetarySystemVisit(planetId: string): {
  progress: SpaceNavigationProgress;
  newlyUnlocked: NavigationAchievement[];
} {
  const cleanId = planetId.toLowerCase().trim();
  const current = loadSpaceNavigationProgress();
  if (!ALL_PLANETARY_SYSTEM_IDS.includes(cleanId)) {
    return { progress: current, newlyUnlocked: [] };
  }
  if (current.visitedPlanetIds.includes(cleanId)) {
    return { progress: current, newlyUnlocked: [] };
  }

  const nextPlanets = [...current.visitedPlanetIds, cleanId];
  const evalRes = evaluateUnlockedAchievements(
    nextPlanets,
    current.visitedLagrangeIds,
    current.unlockedAchievementIds,
    current.unlockedAtById
  );

  const next: SpaceNavigationProgress = {
    visitedPlanetIds: nextPlanets,
    visitedLagrangeIds: current.visitedLagrangeIds,
    unlockedAchievementIds: evalRes.unlockedIds,
    unlockedAtById: evalRes.unlockedAtById,
  };
  saveAndNotifyProgress(next, evalRes.newlyUnlocked);
  return { progress: next, newlyUnlocked: evalRes.newlyUnlocked };
}

export function recordLagrangePointVisit(lagrangeId: string): {
  progress: SpaceNavigationProgress;
  newlyUnlocked: NavigationAchievement[];
} {
  const cleanId = lagrangeId.toLowerCase().trim();
  const current = loadSpaceNavigationProgress();
  const isValid = LAGRANGE_POINTS_DATA.some((l) => l.id === cleanId);
  if (!isValid || current.visitedLagrangeIds.includes(cleanId)) {
    return { progress: current, newlyUnlocked: [] };
  }

  const nextLagrange = [...current.visitedLagrangeIds, cleanId];
  const evalRes = evaluateUnlockedAchievements(
    current.visitedPlanetIds,
    nextLagrange,
    current.unlockedAchievementIds,
    current.unlockedAtById
  );

  const next: SpaceNavigationProgress = {
    visitedPlanetIds: current.visitedPlanetIds,
    visitedLagrangeIds: nextLagrange,
    unlockedAchievementIds: evalRes.unlockedIds,
    unlockedAtById: evalRes.unlockedAtById,
  };
  saveAndNotifyProgress(next, evalRes.newlyUnlocked);
  return { progress: next, newlyUnlocked: evalRes.newlyUnlocked };
}

export function getAchievementProgressRatio(
  ach: NavigationAchievement,
  progress: SpaceNavigationProgress
): { current: number; total: number; pct: number } {
  const planetTotal = ach.requiredPlanetIds?.length ?? 0;
  const lagrangeTotal = ach.requiredLagrangeIds?.length ?? 0;
  const planetDone = ach.requiredPlanetIds
    ? ach.requiredPlanetIds.filter((id) => progress.visitedPlanetIds.includes(id)).length
    : 0;
  const lagrangeDone = ach.requiredLagrangeIds
    ? ach.requiredLagrangeIds.filter((id) => progress.visitedLagrangeIds.includes(id)).length
    : 0;

  const total = Math.max(1, planetTotal + lagrangeTotal);
  const current = planetDone + lagrangeDone;
  return {
    current,
    total,
    pct: Math.round((current / total) * 100),
  };
}
