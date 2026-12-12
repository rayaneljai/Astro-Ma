import { recordPlanetarySystemVisit } from './spaceAchievementsData';

export interface DailyChallenge {
  id: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  targetPlanets: string[];
  xpReward: number;
  category: 'exploration' | 'gravite' | 'cryo' | 'pionnier';
  badgeLabel: string;
}

export type MissionActionView =
  | 'exploration'
  | 'information'
  | 'rocket-tour'
  | 'simulation'
  | 'structure'
  | 'quiz'
  | 'sky-guide';

export interface DailyEngagementObjective {
  id: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  targetCount: number;
  xpReward: number;
  actionView: MissionActionView;
  actionLabelFr: string;
  actionLabelEn: string;
  metricKey: 'surfaces' | 'info' | 'flight' | 'quiz';
}

export interface CareerProgressState {
  xp: number;
  exploredPlanets: string[];
  claimedDailyIds: string[];
  lastClaimDateKey: string;
  dailySurfaceVisits: string[];
  dailyInfoViews: string[];
  dailyFlightActions: number;
  dailyQuizCompletions: number;
  claimedObjectiveIds: string[];
  streakDays: number;
  lastStreakDateKey: string;
}

export interface AstronautRankInfo {
  titleFr: string;
  titleEn: string;
  level: number;
  minXp: number;
  nextXp: number;
  color: string;
}

const EXPLORED_STORAGE_KEY = 'astroma_explored_planets_v1';
const CAREER_PROGRESS_KEY = 'astroma_career_progress_v1';

export const DAILY_ENGAGEMENT_OBJECTIVES: DailyEngagementObjective[] = [
  {
    id: 'obj-visit-3-surfaces',
    titleFr: 'Visiter 3 surfaces planétaires',
    titleEn: 'Visit 3 planetary surfaces',
    descriptionFr:
      'Explorez 3 mondes différents aujourd’hui via l’Exploration 360° ou la Visite Spatiale en Fusée.',
    descriptionEn:
      'Explore 3 distinct planetary worlds today in 360° Surface Exploration or Rocket Space Tour.',
    targetCount: 3,
    xpReward: 200,
    actionView: 'exploration',
    actionLabelFr: 'Explorer une surface',
    actionLabelEn: 'Explore a surface',
    metricKey: 'surfaces',
  },
  {
    id: 'obj-inspect-2-sheets',
    titleFr: 'Consulter 2 fiches planétaires',
    titleEn: 'Inspect 2 planetary dossiers',
    descriptionFr:
      'Ouvrez au moins 2 fiches scientifiques et courbes thermiques dans la section Informations.',
    descriptionEn:
      'Browse at least 2 planetary dossiers and thermal charts in the Information section.',
    targetCount: 2,
    xpReward: 120,
    actionView: 'information',
    actionLabelFr: 'Ouvrir les fiches',
    actionLabelEn: 'Open dossiers',
    metricKey: 'info',
  },
  {
    id: 'obj-launch-flight-3d',
    titleFr: 'Décoller en Fusée 3D ou explorer le Système',
    titleEn: 'Launch 3D Rocket or Solar System flight',
    descriptionFr:
      'Prenez les commandes du vol spatial en fusée 3D ou inspectez une planète en 3D.',
    descriptionEn:
      'Take control of the 3D Rocket Space Tour or inspect a planet in 3D view.',
    targetCount: 1,
    xpReward: 150,
    actionView: 'rocket-tour',
    actionLabelFr: 'Lancer la fusée 3D',
    actionLabelEn: 'Launch 3D Rocket',
    metricKey: 'flight',
  },
  {
    id: 'obj-complete-quiz',
    titleFr: 'Compléter un Quiz d’astronomie',
    titleEn: 'Complete an astronomy Quiz',
    descriptionFr:
      'Testez vos connaissances sur le Système solaire en terminant une série de questions.',
    descriptionEn:
      'Test your Solar System knowledge by completing a full quiz session.',
    targetCount: 1,
    xpReward: 140,
    actionView: 'quiz',
    actionLabelFr: 'Lancer le Quiz',
    actionLabelEn: 'Start Quiz',
    metricKey: 'quiz',
  },
];

export const EXPLORABLE_WORLDS_CATALOG: Array<{
  id: string;
  nameFr: string;
  nameEn: string;
  type: 'tellurique' | 'gazeuse' | 'naine' | 'lune';
  color: string;
}> = [
  { id: 'mercury', nameFr: 'Mercure', nameEn: 'Mercury', type: 'tellurique', color: '#94a3b8' },
  { id: 'venus', nameFr: 'Vénus', nameEn: 'Venus', type: 'tellurique', color: '#eab308' },
  { id: 'earth', nameFr: 'La Terre', nameEn: 'Earth', type: 'tellurique', color: '#38bdf8' },
  { id: 'moon', nameFr: 'La Lune', nameEn: 'The Moon', type: 'lune', color: '#cbd5e1' },
  { id: 'mars', nameFr: 'Mars', nameEn: 'Mars', type: 'tellurique', color: '#ef4444' },
  { id: 'jupiter', nameFr: 'Jupiter', nameEn: 'Jupiter', type: 'gazeuse', color: '#f59e0b' },
  { id: 'saturn', nameFr: 'Saturne', nameEn: 'Saturn', type: 'gazeuse', color: '#fbbf24' },
  { id: 'uranus', nameFr: 'Uranus', nameEn: 'Uranus', type: 'gazeuse', color: '#22d3ee' },
  { id: 'neptune', nameFr: 'Neptune', nameEn: 'Neptune', type: 'gazeuse', color: '#6366f1' },
  { id: 'pluto', nameFr: 'Pluton', nameEn: 'Pluto', type: 'naine', color: '#d8b4fe' },
  { id: 'ceres', nameFr: 'Cérès', nameEn: 'Ceres', type: 'naine', color: '#9ca3af' },
  { id: 'eris', nameFr: 'Éris', nameEn: 'Eris', type: 'naine', color: '#cbd5e1' },
  { id: 'haumea', nameFr: 'Hauméa', nameEn: 'Haumea', type: 'naine', color: '#a855f7' },
  { id: 'makemake', nameFr: 'Makémaké', nameEn: 'Makemake', type: 'naine', color: '#f97316' },
];

const DAILY_CHALLENGE_POOL: DailyChallenge[] = [
  {
    id: 'daily-rocky-recon',
    titleFr: 'Reconnaissance des Mondes Telluriques',
    titleEn: 'Terrestrial Worlds Reconnaissance',
    descriptionFr: 'Atterrissez sur Mercure et Mars en mode Exploration 360° pour comparer leurs cratères et gravités.',
    descriptionEn: 'Land on Mercury and Mars in 360° Exploration to compare craters and surface gravity.',
    targetPlanets: ['mercury', 'mars'],
    xpReward: 180,
    category: 'exploration',
    badgeLabel: 'GÉOLOGUE',
  },
  {
    id: 'daily-apollo-lunar',
    titleFr: 'Sur les Traces d’Apollo 11 & Jezero',
    titleEn: 'In the Footsteps of Apollo 11 & Jezero',
    descriptionFr: 'Explorez la surface de la Lune puis celle de Mars pour préparer la future liaison Terre-Lune-Mars.',
    descriptionEn: 'Explore the Moon and Mars surfaces to prepare Earth-Moon-Mars logistics.',
    targetPlanets: ['moon', 'mars'],
    xpReward: 160,
    category: 'pionnier',
    badgeLabel: 'ARTEMIS',
  },
  {
    id: 'daily-kuiper-cryo',
    titleFr: 'Expédition Cryogénique de Kuiper',
    titleEn: 'Kuiper Belt Cryogenic Expedition',
    descriptionFr: 'Visitez deux planètes naines glacées : Pluton (Tombaugh Regio) et Hauméa (rotation rapide).',
    descriptionEn: 'Visit two icy dwarf planets: Pluto and fast-spinning Haumea.',
    targetPlanets: ['pluto', 'haumea'],
    xpReward: 220,
    category: 'cryo',
    badgeLabel: 'CRYO-SONDE',
  },
  {
    id: 'daily-venus-furnace',
    titleFr: 'Descente Extrême sur Vénus & Cérès',
    titleEn: 'Extreme Descent: Venus & Ceres',
    descriptionFr: 'Ressentez le contraste entre la fournaise de Vénus (92 bars) et la microgravité extrême de Cérès (0,03 g).',
    descriptionEn: 'Compare crushing 92-bar Venus with 0.03 g microgravity on Ceres.',
    targetPlanets: ['venus', 'ceres'],
    xpReward: 200,
    category: 'gravite',
    badgeLabel: 'BAROMÈTRE',
  },
  {
    id: 'daily-ice-giants',
    titleFr: 'Aux Confins des Géantes de Glace',
    titleEn: 'Voyage to the Ice Giants',
    descriptionFr: 'Observez les couches atmosphériques dynamiques d’Uranus et de Neptune.',
    descriptionEn: 'Observe atmospheric layers of Uranus and Neptune.',
    targetPlanets: ['uranus', 'neptune'],
    xpReward: 190,
    category: 'exploration',
    badgeLabel: 'VOYAGER',
  },
  {
    id: 'daily-distant-dwarfs',
    titleFr: 'Frontière Lointaine : Éris & Makémaké',
    titleEn: 'Outer Frontier: Eris & Makemake',
    descriptionFr: 'Explorez Éris dans le Disque Dispersé et les plaines rougeâtres de tholins sur Makémaké.',
    descriptionEn: 'Explore Eris in the Scattered Disc and red tholin plains of Makemake.',
    targetPlanets: ['eris', 'makemake'],
    xpReward: 240,
    category: 'cryo',
    badgeLabel: 'HORIZONS',
  },
  {
    id: 'daily-earth-jupiter',
    titleFr: 'Référence Terrestre & Géante Jupiter',
    titleEn: 'Earth Baseline & Gas Giant Jupiter',
    descriptionFr: 'Comparez la gravité standard de la Terre (1 g) aux vents et nuages titanesques de Jupiter.',
    descriptionEn: 'Compare Earth 1 g reference with Jupiter’s colossal atmospheric bands.',
    targetPlanets: ['earth', 'jupiter'],
    xpReward: 170,
    category: 'gravite',
    badgeLabel: 'ORBITAL',
  },
];

export function getTodayUtcKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayUtcKey(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function getDailyChallengesForToday(): DailyChallenge[] {
  const dateStr = getTodayUtcKey();
  const dayNumber = Math.floor(new Date(dateStr).getTime() / 86400000);
  const startIdx = Math.abs(dayNumber) % DAILY_CHALLENGE_POOL.length;
  const selected: DailyChallenge[] = [];
  for (let i = 0; i < 4; i++) {
    selected.push(DAILY_CHALLENGE_POOL[(startIdx + i * 2) % DAILY_CHALLENGE_POOL.length]);
  }
  return selected;
}

export function loadCareerProgress(): CareerProgressState {
  const todayKey = getTodayUtcKey();
  try {
    const raw = localStorage.getItem(CAREER_PROGRESS_KEY);
    const exploredRaw = localStorage.getItem(EXPLORED_STORAGE_KEY);
    const exploredList = exploredRaw ? (JSON.parse(exploredRaw) as string[]) : [];
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CareerProgressState>;
      const mergedExplored = Array.from(
        new Set([...(parsed.exploredPlanets || []), ...(Array.isArray(exploredList) ? exploredList : [])])
      );
      const isSameDay = parsed.lastClaimDateKey === todayKey;
      return {
        xp: Number(parsed.xp) || mergedExplored.length * 45,
        exploredPlanets: mergedExplored,
        claimedDailyIds: isSameDay && Array.isArray(parsed.claimedDailyIds) ? parsed.claimedDailyIds : [],
        lastClaimDateKey: todayKey,
        dailySurfaceVisits: isSameDay && Array.isArray(parsed.dailySurfaceVisits) ? parsed.dailySurfaceVisits : [],
        dailyInfoViews: isSameDay && Array.isArray(parsed.dailyInfoViews) ? parsed.dailyInfoViews : [],
        dailyFlightActions: isSameDay ? Number(parsed.dailyFlightActions) || 0 : 0,
        dailyQuizCompletions: isSameDay ? Number(parsed.dailyQuizCompletions) || 0 : 0,
        claimedObjectiveIds: isSameDay && Array.isArray(parsed.claimedObjectiveIds) ? parsed.claimedObjectiveIds : [],
        streakDays: Number(parsed.streakDays) || 0,
        lastStreakDateKey: typeof parsed.lastStreakDateKey === 'string' ? parsed.lastStreakDateKey : '',
      };
    }
  } catch {
    // fallback
  }
  return {
    xp: 0,
    exploredPlanets: [],
    claimedDailyIds: [],
    lastClaimDateKey: todayKey,
    dailySurfaceVisits: [],
    dailyInfoViews: [],
    dailyFlightActions: 0,
    dailyQuizCompletions: 0,
    claimedObjectiveIds: [],
    streakDays: 0,
    lastStreakDateKey: '',
  };
}

export function saveCareerProgress(state: CareerProgressState): void {
  try {
    localStorage.setItem(CAREER_PROGRESS_KEY, JSON.stringify(state));
    localStorage.setItem(EXPLORED_STORAGE_KEY, JSON.stringify(state.exploredPlanets));
    window.dispatchEvent(new CustomEvent('astroma:career-updated', { detail: state }));
  } catch {
    // ignore storage quota errors
  }
}

function advanceStreakIfNeeded(state: CareerProgressState): CareerProgressState {
  const todayKey = getTodayUtcKey();
  if (state.lastStreakDateKey === todayKey) return state;
  const yesterdayKey = getYesterdayUtcKey();
  const nextStreak = state.lastStreakDateKey === yesterdayKey ? state.streakDays + 1 : 1;
  return {
    ...state,
    streakDays: nextStreak,
    lastStreakDateKey: todayKey,
  };
}

export function recordPlanetExploration(planetId: string): {
  newlyDiscovered: boolean;
  xpEarned: number;
  state: CareerProgressState;
} {
  const cleanId = planetId.toLowerCase().trim();
  recordPlanetarySystemVisit(cleanId);
  const validWorld = EXPLORABLE_WORLDS_CATALOG.some((w) => w.id === cleanId);
  const current = loadCareerProgress();

  const alreadyExploredAllTime = current.exploredPlanets.includes(cleanId);
  const alreadyVisitedToday = current.dailySurfaceVisits.includes(cleanId);

  if (!validWorld || (alreadyExploredAllTime && alreadyVisitedToday)) {
    return { newlyDiscovered: false, xpEarned: 0, state: current };
  }

  const next: CareerProgressState = {
    ...current,
    exploredPlanets: alreadyExploredAllTime ? current.exploredPlanets : [...current.exploredPlanets, cleanId],
    dailySurfaceVisits: alreadyVisitedToday ? current.dailySurfaceVisits : [...current.dailySurfaceVisits, cleanId],
    xp: alreadyExploredAllTime ? current.xp : current.xp + 60,
  };
  saveCareerProgress(next);
  return { newlyDiscovered: !alreadyExploredAllTime, xpEarned: alreadyExploredAllTime ? 0 : 60, state: next };
}

export function recordInfoSheetView(itemId: string): void {
  const cleanId = itemId.toLowerCase().trim();
  if (!cleanId) return;
  const current = loadCareerProgress();
  if (current.dailyInfoViews.includes(cleanId)) return;
  const next: CareerProgressState = {
    ...current,
    dailyInfoViews: [...current.dailyInfoViews, cleanId],
  };
  saveCareerProgress(next);
}

export function recordFlightMissionAction(): void {
  const current = loadCareerProgress();
  const next: CareerProgressState = {
    ...current,
    dailyFlightActions: current.dailyFlightActions + 1,
  };
  saveCareerProgress(next);
}

export function recordQuizCompletion(): void {
  const current = loadCareerProgress();
  const next: CareerProgressState = {
    ...current,
    dailyQuizCompletions: current.dailyQuizCompletions + 1,
  };
  saveCareerProgress(next);
}

export function getObjectiveCurrentCount(
  objective: DailyEngagementObjective,
  state: CareerProgressState
): number {
  switch (objective.metricKey) {
    case 'surfaces':
      return state.dailySurfaceVisits.length;
    case 'info':
      return state.dailyInfoViews.length;
    case 'flight':
      return state.dailyFlightActions;
    case 'quiz':
      return state.dailyQuizCompletions;
  }
}

export function claimDailyObjectiveReward(objective: DailyEngagementObjective): {
  claimed: boolean;
  state: CareerProgressState;
} {
  const current = loadCareerProgress();
  const todayKey = getTodayUtcKey();
  const claimedToday =
    current.lastClaimDateKey === todayKey ? current.claimedObjectiveIds : [];

  if (claimedToday.includes(objective.id)) {
    return { claimed: false, state: current };
  }

  const count = getObjectiveCurrentCount(objective, current);
  if (count < objective.targetCount) {
    return { claimed: false, state: current };
  }

  const withStreak = advanceStreakIfNeeded(current);
  const next: CareerProgressState = {
    ...withStreak,
    xp: withStreak.xp + objective.xpReward,
    claimedObjectiveIds: [...claimedToday, objective.id],
    lastClaimDateKey: todayKey,
  };
  saveCareerProgress(next);
  return { claimed: true, state: next };
}

export function claimDailyChallengeReward(challenge: DailyChallenge): {
  claimed: boolean;
  state: CareerProgressState;
} {
  const current = loadCareerProgress();
  const todayKey = getTodayUtcKey();
  const claimedToday =
    current.lastClaimDateKey === todayKey ? current.claimedDailyIds : [];

  if (claimedToday.includes(challenge.id)) {
    return { claimed: false, state: current };
  }

  const allTargetsVisited = challenge.targetPlanets.every((p) =>
    current.exploredPlanets.includes(p)
  );
  if (!allTargetsVisited) {
    return { claimed: false, state: current };
  }

  const withStreak = advanceStreakIfNeeded(current);
  const next: CareerProgressState = {
    ...withStreak,
    xp: withStreak.xp + challenge.xpReward,
    claimedDailyIds: [...claimedToday, challenge.id],
    lastClaimDateKey: todayKey,
  };
  saveCareerProgress(next);
  return { claimed: true, state: next };
}

export function getAstronautRank(xp: number): AstronautRankInfo {
  const tiers: AstronautRankInfo[] = [
    {
      titleFr: 'Cadet Spatial',
      titleEn: 'Space Cadet',
      level: 1,
      minXp: 0,
      nextXp: 250,
      color: '#38bdf8',
    },
    {
      titleFr: 'Spécialiste de Mission',
      titleEn: 'Mission Specialist',
      level: 2,
      minXp: 250,
      nextXp: 650,
      color: '#34d399',
    },
    {
      titleFr: 'Pilote Orbital',
      titleEn: 'Orbital Pilot',
      level: 3,
      minXp: 650,
      nextXp: 1200,
      color: '#fbbf24',
    },
    {
      titleFr: 'Commandant de Bord',
      titleEn: 'Mission Commander',
      level: 4,
      minXp: 1200,
      nextXp: 2000,
      color: '#f97316',
    },
    {
      titleFr: 'Pionnier Galactique',
      titleEn: 'Galactic Pioneer',
      level: 5,
      minXp: 2000,
      nextXp: 3500,
      color: '#c084fc',
    },
  ];

  let currentTier = tiers[0];
  for (const tier of tiers) {
    if (xp >= tier.minXp) currentTier = tier;
  }
  return currentTier;
}

/* =========================================================
   WEEKLY INTERACTIVE MISSION CALENDAR & PLANNER STORAGE
   ========================================================= */

export type PlannedMissionSlot = 'morning' | 'afternoon' | 'evening';
export type PlannedMissionPriority = 'normal' | 'high';

export interface PlannedMissionGoal {
  id: string;
  dateKey: string; // YYYY-MM-DD (UTC)
  title: string;
  targetPlanetId: string;
  targetView: MissionActionView;
  slot: PlannedMissionSlot;
  priority: PlannedMissionPriority;
  completed: boolean;
  xpClaimed: boolean;
  xpReward: number;
  createdAt: number;
}

export interface WeekDayDescriptor {
  dateKey: string;
  date: Date;
  dayOfMonth: number;
  isPast: boolean;
  isToday: boolean;
  isFuture: boolean;
  shortLabelFr: string;
  shortLabelEn: string;
  fullLabelFr: string;
  fullLabelEn: string;
}

const WEEKLY_PLANNER_STORAGE_KEY = 'astroma_weekly_mission_plan_v1';

export function formatUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getWeekDays(weekOffset = 0): WeekDayDescriptor[] {
  const todayKey = getTodayUtcKey();
  const base = new Date(`${todayKey}T12:00:00Z`);
  // Align to Monday (ISO week start: Mon = 0 .. Sun = 6)
  const utcDay = base.getUTCDay();
  const diffToMonday = utcDay === 0 ? -6 : 1 - utcDay;
  base.setUTCDate(base.getUTCDate() + diffToMonday + weekOffset * 7);

  const shortFr = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const shortEn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const days: WeekDayDescriptor[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setUTCDate(base.getUTCDate() + i);
    const dateKey = formatUtcDateKey(d);
    days.push({
      dateKey,
      date: d,
      dayOfMonth: d.getUTCDate(),
      isPast: dateKey < todayKey,
      isToday: dateKey === todayKey,
      isFuture: dateKey > todayKey,
      shortLabelFr: shortFr[i],
      shortLabelEn: shortEn[i],
      fullLabelFr: d.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        timeZone: 'UTC',
      }),
      fullLabelEn: d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      }),
    });
  }
  return days;
}

export function getChallengesForDateKey(dateKey: string): DailyChallenge[] {
  const parsed = Date.parse(`${dateKey}T12:00:00Z`);
  const dayNumber = Math.floor((Number.isNaN(parsed) ? Date.now() : parsed) / 86400000);
  const startIdx = Math.abs(dayNumber) % DAILY_CHALLENGE_POOL.length;
  const selected: DailyChallenge[] = [];
  for (let i = 0; i < 3; i++) {
    selected.push(DAILY_CHALLENGE_POOL[(startIdx + i * 2) % DAILY_CHALLENGE_POOL.length]);
  }
  return selected;
}

export function loadPlannedMissions(): PlannedMissionGoal[] {
  try {
    const raw = localStorage.getItem(WEEKLY_PLANNER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PlannedMissionGoal[]) : [];
  } catch {
    return [];
  }
}

function savePlannedMissions(items: PlannedMissionGoal[]): void {
  try {
    localStorage.setItem(WEEKLY_PLANNER_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('astroma:planner-updated', { detail: items }));
  } catch {
    // ignore storage quota errors
  }
}

export function addPlannedMission(input: {
  dateKey: string;
  title: string;
  targetPlanetId: string;
  targetView: MissionActionView;
  slot?: PlannedMissionSlot;
  priority?: PlannedMissionPriority;
}): PlannedMissionGoal[] {
  const current = loadPlannedMissions();
  const nextItem: PlannedMissionGoal = {
    id: `plan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dateKey: input.dateKey,
    title: input.title.trim(),
    targetPlanetId: input.targetPlanetId,
    targetView: input.targetView,
    slot: input.slot || 'evening',
    priority: input.priority || 'normal',
    completed: false,
    xpClaimed: false,
    xpReward: 30,
    createdAt: Date.now(),
  };
  const updated = [nextItem, ...current];
  savePlannedMissions(updated);
  return updated;
}

export function togglePlannedMissionComplete(id: string): {
  items: PlannedMissionGoal[];
  xpAwarded: number;
} {
  const current = loadPlannedMissions();
  let xpAwarded = 0;

  const updated = current.map((item) => {
    if (item.id !== id) return item;
    const nextCompleted = !item.completed;
    let nextClaimed = item.xpClaimed;
    if (nextCompleted && !item.xpClaimed) {
      nextClaimed = true;
      xpAwarded = item.xpReward || 30;
    }
    return {
      ...item,
      completed: nextCompleted,
      xpClaimed: nextClaimed,
    };
  });

  savePlannedMissions(updated);

  if (xpAwarded > 0) {
    const career = loadCareerProgress();
    const nextCareer = advanceStreakIfNeeded({
      ...career,
      xp: career.xp + xpAwarded,
    });
    saveCareerProgress(nextCareer);
  }

  return { items: updated, xpAwarded };
}

export function deletePlannedMission(id: string): PlannedMissionGoal[] {
  const current = loadPlannedMissions();
  const updated = current.filter((item) => item.id !== id);
  savePlannedMissions(updated);
  return updated;
}

