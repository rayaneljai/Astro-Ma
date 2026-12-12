import type { GeolocationSkyEvent } from './astronomicalEventsEngine';
import type { MissionBriefingChallenge } from './missionBriefingData';
import type { NavigationAchievement } from './spaceAchievementsData';

export type LogCategory = 
  | 'visuel' 
  | 'astrophoto' 
  | 'spectro' 
  | 'eva_mission' 
  | 'transit' 
  | 'meteorite';

export type HandwrittenCategory = 'observation' | 'recherche' | 'mission';

export const HANDWRITTEN_CATEGORIES: {
  id: HandwrittenCategory;
  labelFr: string;
  labelEn: string;
  mappedLogCategory: LogCategory;
  descriptionFr: string;
  descriptionEn: string;
}[] = [
  {
    id: 'observation',
    labelFr: 'Observation',
    labelEn: 'Observation',
    mappedLogCategory: 'visuel',
    descriptionFr: 'Croquis visuel & notes astronomiques directes',
    descriptionEn: 'Direct visual sketch & astronomical field notes',
  },
  {
    id: 'recherche',
    labelFr: 'Recherche',
    labelEn: 'Research',
    mappedLogCategory: 'spectro',
    descriptionFr: 'Hypothèses scientifiques, mesures & spectres',
    descriptionEn: 'Scientific hypotheses, measurements & spectral notes',
  },
  {
    id: 'mission',
    labelFr: 'Mission',
    labelEn: 'Mission',
    mappedLogCategory: 'eva_mission',
    descriptionFr: 'Journal de bord de vol, EVA & manœuvres',
    descriptionEn: 'Flight deck log, EVA notes & orbital maneuvers',
  },
];

export interface ObservationLog {
  id: string;
  title: string;
  target: string;
  category: LogCategory;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  stardate: string;
  location: string;
  seeing: 1 | 2 | 3 | 4 | 5; // 1 = Très turbulent, 5 = Parfait / Cristallin
  instrument: string;
  content: string;
  tags: string[];
  starred?: boolean;
  taskCompleted?: boolean;
  briefingChallengeId?: string;
  handwritten?: boolean;
  handwrittenCategory?: HandwrittenCategory;
  handwrittenTimestampIso?: string;
  handwrittenInkDataUrl?: string;
  createdAt: number;
  updatedAt: number;
}

export const CELESTIAL_TARGETS = [
  'Soleil',
  'Lune',
  'Mercure',
  'Vénus',
  'Terre (Vue Orbitale)',
  'Mars',
  'Jupiter & Satellites Galiléens',
  'Saturne & Anneaux',
  'Uranus',
  'Neptune',
  'Pluton & Objets de Kuiper',
  'Constellation d\'Orion (M42)',
  'Grande Ourse',
  'Galaxie d\'Andromède (M31)',
  'Pléiades (M45)',
  'Voie Lactée & Centre Galactique',
  'Nébuleuse de la Carène',
  'Aurore Boréale / Polaire',
  'Pluie d\'Étoiles Filantes',
  'Autre Objet Céleste'
];

export const LOG_CATEGORIES: { id: LogCategory; label: string; icon: string; color: string; border: string; bg: string }[] = [
  { 
    id: 'visuel', 
    label: 'Visuel Télescopique', 
    icon: 'Eye', 
    color: 'text-cyan-400', 
    border: 'border-cyan-500/40', 
    bg: 'bg-cyan-950/60' 
  },
  { 
    id: 'astrophoto', 
    label: 'Astrophotographie', 
    icon: 'Camera', 
    color: 'text-purple-400', 
    border: 'border-purple-500/40', 
    bg: 'bg-purple-950/60' 
  },
  { 
    id: 'spectro', 
    label: 'Spectroscopie', 
    icon: 'Activity', 
    color: 'text-amber-400', 
    border: 'border-amber-500/40', 
    bg: 'bg-amber-950/60' 
  },
  { 
    id: 'eva_mission', 
    label: 'Mission EVA / Sortie', 
    icon: 'Compass', 
    color: 'text-emerald-400', 
    border: 'border-emerald-500/40', 
    bg: 'bg-emerald-950/60' 
  },
  { 
    id: 'transit', 
    label: 'Transit & Éclipse', 
    icon: 'Orbit', 
    color: 'text-rose-400', 
    border: 'border-rose-500/40', 
    bg: 'bg-rose-950/60' 
  },
  { 
    id: 'meteorite', 
    label: 'Météore & Aurore', 
    icon: 'Sparkles', 
    color: 'text-blue-400', 
    border: 'border-blue-500/40', 
    bg: 'bg-blue-950/60' 
  }
];

export const OBSERVATION_TEMPLATES = [
  {
    name: 'Observation Planétaire',
    category: 'visuel' as LogCategory,
    instrument: 'Télescope Schmidt-Cassegrain 203mm f/10 + Oculaire 9mm',
    location: 'Dôme d\'Observation Principal',
    seeing: 4 as const,
    tags: ['Planétaire', 'Bandes Nuageuses', 'Haute Résolution'],
    content: `## Conditions d'Observation
- Turbulence atmosphérique : Faible (Seeing stable)
- Transparence du ciel : 90%
- Grossissement : 225x

## Détails Visuels Constatés
- Structures zonales nettement découpées à la surface du disque.
- Contraste marqué entre les bandes équatoriales nord et sud.
- Découpe limbaire très nette sans chromatisme résiduel.

## Remarques Spéciales
- Stabilité optique optimale durant une fenêtre de 35 minutes.`
  },
  {
    name: 'Ciel Profond & Nébuleuse',
    category: 'astrophoto' as LogCategory,
    instrument: 'Lunette Apochromatique 106mm f/5 + Capteur CMOS Refroidi',
    location: 'Plateforme Extérieure Réfrigérée',
    seeing: 5 as const,
    tags: ['Ciel Profond', 'Émission H-alpha', 'Nébuleuse'],
    content: `## Paramètres de Prise de Vue
- Temps de pose unitaire : 180s (Gain 100, Offset 30)
- Filtre à bande étroite bi-bande H-alpha (7nm) et OIII (6.5nm)
- Suivi sidéral guidé par caméra d'autoguidage active (RMS < 0.45")

## Morphologie Observée
- Extensions gazeuses périphériques très détaillées s'étirant au-delà du cœur lumineux.
- Régions de poussières sombres et globules de Bok clairement délinéés en silhouette.
- Teintes cyan prononcées dans le noyau dues à l'oxygène doublement ionisé.`
  },
  {
    name: 'Chronique de Sortie EVA / Spatiale',
    category: 'eva_mission' as LogCategory,
    instrument: 'Visière Scaphandre EMU Dorée + Caméra Haute Définition de Casque',
    location: 'Sas de Décompression Quest / Poutre Centrale',
    seeing: 5 as const,
    tags: ['Mission EVA', 'Orbite Basse', 'Terre-Horizon'],
    content: `## Déroulement de la Mission
- Heure d'ouverture du sas : 13:20 UTC
- Pression résiduelle scaphandre : 29.6 kPa (100% O2)
- Durée de la sortie : 6h 38min

## Observations Visuelles depuis l'Espace
- Le terminateur jour/nuit s'avance à 28 000 km/h au-dessus de l'océan Pacifique.
- L'atmosphère terrestre apparaît comme un ruban bleu électrique incroyablement fin et fragile.
- Les constellations ne scintillent pas : les étoiles sont des pointes d'épingles d'un éclat fixe et absolu sur un fond noir profond.`
  }
];

export const INITIAL_SEED_LOGS: ObservationLog[] = [
  {
    id: 'log-seed-1',
    title: 'Survol & Observation de la Grande Tache Rouge de Jupiter',
    target: 'Jupiter & Satellites Galiléens',
    category: 'visuel',
    date: '2026-10-22',
    time: '23:45',
    stardate: 'SD-2026.295',
    location: 'Station Orbitale / Observatoire Céleste',
    seeing: 4,
    instrument: 'Télescope Rétro-Focal 250mm + Filtre Néodyme',
    content: `Conditions exceptionnelles ce soir. La Grande Tache Rouge (GTR) a franchi le méridien central de Jupiter à 23h40 UTC avec une teinte brique très soutenue.\n\nL'anticyclone présente des tourbillons internes turbulents visibles à 280x. Simultanément, l'ombre d'Europe a été repérée projetant un point d'encre noir parfait sur la Bande Équatoriale Sud (SEB). Les quatre satellites galiléens forment un alignement spectaculaire à l'est du disque planétaire.`,
    tags: ['Jupiter', 'GTR', 'Europe', 'Transit'],
    starred: true,
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now() - 86400000 * 3
  },
  {
    id: 'log-seed-2',
    title: 'Cartographie de la Calotte Polaire Martienne (Planum Boreum)',
    target: 'Mars',
    category: 'astrophoto',
    date: '2026-10-24',
    time: '02:15',
    stardate: 'SD-2026.297',
    location: 'Base d\'Observation Haute-Altitude',
    seeing: 5,
    instrument: 'Capteur CMOS Haute Sensibilité + Filtre IR-Pass 685nm',
    content: `Mars se trouve actuellement dans une position d'opposition favorable avec un diamètre apparent de 14.8 secondes d'arc. \n\nLa calotte polaire boréale montre un albédo étincelant avec une frange sombre de dégel bien définie (Chasma Boreale). La région volcanique d'Elysium Mons est discernable sous un léger voile de nuages orographiques d'altitude. L'usage du filtre infrarouge a permis de neutraliser la turbulence résiduelle et de révéler des contrastes de régolithe impressionnants.`,
    tags: ['Mars', 'CalottePolaire', 'IR-Pass', 'Opposition'],
    starred: true,
    createdAt: Date.now() - 86400000 * 1,
    updatedAt: Date.now() - 86400000 * 1
  },
  {
    id: 'log-seed-3',
    title: 'Examen Spectrophotométrique du Cœur d\'Orion (M42)',
    target: 'Constellation d\'Orion (M42)',
    category: 'spectro',
    date: '2026-10-25',
    time: '04:10',
    stardate: 'SD-2026.298',
    location: 'Laboratoire d\'Astrophysique Spatiale',
    seeing: 5,
    instrument: 'Spectrographe à Fente Echelle 0.2 Å/pixel',
    content: `Acquisition spectrale des gaz ionisés entourant l'amas du Trapèze (Theta-1 Orionis).\n\nLes raies d'émission de l'Oxygène doublement ionisé [O III] à 500.7 nm et de l'Hydrogène H-alpha à 656.3 nm présentent une intensité relative conforme aux modèles de photo-ionisation par les jeunes étoiles massives de type spectral O. Détection nette du doublet de l'Azote ionisé [N II]. Les quatre étoiles du trapèze (A, B, C, D) sont parfaitement résolues avec une séparation minimale de 8.8 secondes d'arc.`,
    tags: ['M42', 'Spectre', 'OIII', 'H-alpha', 'Trapèze'],
    starred: false,
    createdAt: Date.now() - 3600000 * 5,
    updatedAt: Date.now() - 3600000 * 5
  }
];

export const STORAGE_KEY = 'astroma_astronaut_logbook_v1';

export function calculateStardate(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const startOfYear = new Date(Date.UTC(year, 0, 1));
  const diff = date.getTime() - startOfYear.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const fractionOfDay = (date.getUTCHours() * 60 + date.getUTCMinutes()) / 1440;
  const solNumber = (dayOfYear + fractionOfDay).toFixed(1);
  return `SD-${year}.${solNumber}`;
}

export function loadLogsFromStorage(): ObservationLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveLogsToStorage(INITIAL_SEED_LOGS);
      return INITIAL_SEED_LOGS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_SEED_LOGS;
  } catch (err) {
    console.warn('Erreur lors du chargement du journal de bord depuis localStorage:', err);
    return INITIAL_SEED_LOGS;
  }
}

export function saveLogsToStorage(logs: ObservationLog[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    return true;
  } catch (err) {
    console.error('Erreur lors de la sauvegarde du journal de bord dans localStorage:', err);
    return false;
  }
}

export function getEventReminderTag(eventId: string): string {
  return `rappel:${eventId}`;
}

export function isEventReminderInLogbook(
  eventId: string,
  logs: ObservationLog[] = loadLogsFromStorage()
): boolean {
  const tag = getEventReminderTag(eventId);
  return logs.some((l) => Array.isArray(l.tags) && l.tags.includes(tag));
}

function mapEventCategoryToLogCategory(
  category: GeolocationSkyEvent['category']
): LogCategory {
  if (category === 'meteor') return 'meteorite';
  if (category === 'lunar') return 'visuel';
  return 'transit';
}

function mapEventToCelestialTarget(event: GeolocationSkyEvent): string {
  if (event.category === 'meteor') return 'Pluie d\'Étoiles Filantes';
  if (event.category === 'lunar') return 'Lune';
  if (event.category === 'eclipse') {
    return event.title.toLowerCase().includes('soleil') ? 'Soleil' : 'Lune';
  }
  return 'Autre Objet Céleste';
}

function getEventCategoryFrenchLabel(
  category: GeolocationSkyEvent['category']
): string {
  switch (category) {
    case 'eclipse':
      return 'Éclipse';
    case 'meteor':
      return 'Étoiles Filantes';
    case 'lunar':
      return 'Phase Lunaire';
    case 'conjunction':
      return 'Conjonction Planétaire';
  }
}

export function addEventReminderToLogbook(
  event: GeolocationSkyEvent,
  locationName: string
): { added: boolean; log: ObservationLog; logs: ObservationLog[] } {
  const existingLogs = loadLogsFromStorage();
  const reminderTag = getEventReminderTag(event.id);
  const existing = existingLogs.find(
    (l) => Array.isArray(l.tags) && l.tags.includes(reminderTag)
  );
  if (existing) {
    return { added: false, log: existing, logs: existingLogs };
  }

  const now = Date.now();
  const eventIso = event.eventDate.toISOString();
  const newLog: ObservationLog = {
    id: `log-rem-${event.id}-${now}`,
    title: `Rappel · ${event.title}`,
    target: mapEventToCelestialTarget(event),
    category: mapEventCategoryToLogCategory(event.category),
    date: eventIso.slice(0, 10),
    time: eventIso.slice(11, 16),
    stardate: calculateStardate(event.eventDate),
    location: locationName,
    seeing: event.visibilityStatus === 'optimal' ? 5 : event.visibilityStatus === 'partial' ? 3 : 2,
    instrument: event.directionHint,
    content: [
      `## Rappel d'Événement Astronomique`,
      `- Date prévue : ${event.dateLabel}`,
      `- Statut local (${locationName}) : ${event.visibilityLabel}`,
      `- Repère de pointage : ${event.directionHint}`,
      ``,
      `## Contexte Scientifique`,
      event.summary,
      ``,
      `## Protocole d'Observation Recommandé`,
      event.geolocatedAdvice,
    ].join('\n'),
    tags: ['Rappel', 'CalendrierAstro', getEventCategoryFrenchLabel(event.category), reminderTag],
    starred: true,
    createdAt: now,
    updatedAt: now,
  };

  const nextLogs = [newLog, ...existingLogs];
  saveLogsToStorage(nextLogs);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('astroma:logbook-updated', { detail: { logs: nextLogs } })
    );
  }
  return { added: true, log: newLog, logs: nextLogs };
}

export function getBriefingTaskTag(challengeId: string, dateStr: string): string {
  return `briefing:${challengeId}:${dateStr}`;
}

export function isBriefingTaskInLogbook(
  challengeId: string,
  dateStr: string = new Date().toISOString().slice(0, 10),
  logs: ObservationLog[] = loadLogsFromStorage()
): boolean {
  const tag = getBriefingTaskTag(challengeId, dateStr);
  return logs.some((l) => Array.isArray(l.tags) && l.tags.includes(tag));
}

export function addBriefingChallengeTaskToLogbook(
  challenge: MissionBriefingChallenge,
  isEn: boolean = false,
  customTelemetryNote?: string
): { added: boolean; log: ObservationLog; logs: ObservationLog[] } {
  const existingLogs = loadLogsFromStorage();
  const nowDate = new Date();
  const dateStr = nowDate.toISOString().slice(0, 10);
  const timeStr = nowDate.toTimeString().slice(0, 5);
  const briefingTag = getBriefingTaskTag(challenge.id, dateStr);

  const existing = existingLogs.find(
    (l) => Array.isArray(l.tags) && l.tags.includes(briefingTag)
  );
  if (existing) {
    return { added: false, log: existing, logs: existingLogs };
  }

  const now = Date.now();
  const titleText = isEn ? challenge.titleEn : challenge.titleFr;
  const summaryText = isEn ? challenge.logSummaryEn : challenge.logSummaryFr;

  const newLog: ObservationLog = {
    id: `log-briefing-${challenge.id}-${now}`,
    title: `[x] ${isEn ? 'Mission Task' : 'Tâche Mission'} · ${titleText}`,
    target: challenge.logTargetName,
    category: 'eva_mission',
    date: dateStr,
    time: timeStr,
    stardate: calculateStardate(nowDate),
    location: isEn ? 'Mission Briefing Console' : 'Console Mission Briefing',
    seeing: 5,
    instrument: challenge.code,
    content: [
      `## ${isEn ? 'Daily Mission Briefing Completed' : 'Briefing Quotidien Validé'}`,
      `- [x] ${titleText} (+${challenge.xpReward} XP)`,
      `- ${isEn ? 'Target' : 'Cible'} : ${isEn ? challenge.targetCelestialEn : challenge.targetCelestialFr}`,
      customTelemetryNote ? `- ${customTelemetryNote}` : '',
      ``,
      `## ${isEn ? 'Recorded Telemetry & Findings' : 'Télémétrie & Observations Enregistrées'}`,
      summaryText,
    ]
      .filter(Boolean)
      .join('\n'),
    tags: ['MissionBriefing', 'TâcheMission', challenge.kind, briefingTag],
    starred: true,
    taskCompleted: true,
    briefingChallengeId: challenge.id,
    createdAt: now,
    updatedAt: now,
  };

  const nextLogs = [newLog, ...existingLogs];
  saveLogsToStorage(nextLogs);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('astroma:logbook-updated', { detail: { logs: nextLogs } })
    );
  }
  return { added: true, log: newLog, logs: nextLogs };
}

export function getAchievementBadgeTag(achievementId: string): string {
  return `badge:${achievementId}`;
}

export function isAchievementBadgeInLogbook(
  achievementId: string,
  logs: ObservationLog[] = loadLogsFromStorage()
): boolean {
  const tag = getAchievementBadgeTag(achievementId);
  return logs.some((l) => Array.isArray(l.tags) && l.tags.includes(tag));
}

export function addAchievementBadgeToLogbook(
  achievement: NavigationAchievement,
  isEn: boolean = false
): { added: boolean; log: ObservationLog; logs: ObservationLog[] } {
  const existingLogs = loadLogsFromStorage();
  const badgeTag = getAchievementBadgeTag(achievement.id);
  const existing = existingLogs.find(
    (l) => Array.isArray(l.tags) && l.tags.includes(badgeTag)
  );
  if (existing) {
    return { added: false, log: existing, logs: existingLogs };
  }

  const nowDate = new Date();
  const now = nowDate.getTime();
  const titleText = isEn ? achievement.titleEn : achievement.titleFr;
  const descText = isEn ? achievement.descriptionEn : achievement.descriptionFr;

  const newLog: ObservationLog = {
    id: `log-badge-${achievement.id}-${now}`,
    title: `${isEn ? 'Achievement Badge' : 'Succès Débloqué'} · ${titleText}`,
    target:
      achievement.category === 'lagrange'
        ? isEn
          ? 'Sun–Earth Lagrange Points'
          : 'Points de Lagrange Soleil–Terre'
        : isEn
          ? 'Solar System Navigation'
          : 'Navigation Système Solaire',
    category: 'eva_mission',
    date: nowDate.toISOString().slice(0, 10),
    time: nowDate.toTimeString().slice(0, 5),
    stardate: calculateStardate(nowDate),
    location: isEn ? 'Deep Space Navigation Deck' : 'Passerelle de Navigation Spatiale',
    seeing: 5,
    instrument: isEn ? '3D Astrometrics & Telemetry' : 'Télémétrie & Astrométrie 3D',
    content: [
      `## ${isEn ? 'Space Navigation Milestone' : 'Succès de Navigation Spatiale'}`,
      `- ${isEn ? 'Badge' : 'Badge'} : ${titleText} (+${achievement.xpBonus} XP)`,
      `- ${isEn ? 'Tier' : 'Rang'} : ${achievement.tier.toUpperCase()}`,
      ``,
      `## ${isEn ? 'Requirement Completed' : 'Objectif Validé'}`,
      descText,
    ].join('\n'),
    tags: ['SuccèsSpatial', 'Navigation3D', badgeTag],
    starred: true,
    createdAt: now,
    updatedAt: now,
  };

  const nextLogs = [newLog, ...existingLogs];
  saveLogsToStorage(nextLogs);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('astroma:logbook-updated', { detail: { logs: nextLogs } })
    );
  }
  return { added: true, log: newLog, logs: nextLogs };
}

export function exportLogsAsJson(logs: ObservationLog[]): void {
  const jsonStr = JSON.stringify(logs, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `journal-astronaute-astroma-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportSingleLogAsText(log: ObservationLog): void {
  const text = `=====================================================
JOURNAL DE BORD DE L'ASTRONAUTE - ASTRO-MA
Rapport d'Observation Céleste Spatiale
=====================================================

TITRE : ${log.title}
CIBLE CÉLESTE : ${log.target}
CATÉGORIE : ${log.category.toUpperCase()}
DATE : ${log.date} à ${log.time} UTC
DATE STELLAIRE : ${log.stardate}
LIEU / STATION : ${log.location}
INSTRUMENT UTILISÉ : ${log.instrument}
INDICE DE SEEING : ${log.seeing}/5
TAGS : ${log.tags.join(', ')}

-----------------------------------------------------
NOTES D'OBSERVATION DÉTAILLÉES :
-----------------------------------------------------

${log.content}

=====================================================
Enregistré localement dans le système ASTRO-MA
Généré le ${new Date().toLocaleString('fr-FR')}
=====================================================`;

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const safeTitle = log.title.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 30);
  link.download = `rapport-${safeTitle}-${log.date}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}
