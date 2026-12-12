import {
  CONSTELLATIONS_CATALOG,
  ConstellationData,
  ObservingLocation,
  POPULAR_LOCATIONS,
  calculateAltAz,
  calculateLocalSiderealTime,
  calculateMoonPhaseData,
  calculateSunAltitude,
  getActiveMeteorShowers,
} from './nightSkyData';
import {
  CareerProgressState,
  getTodayUtcKey,
  loadCareerProgress,
  saveCareerProgress,
} from './careerChallengesData';

export interface SavedUserGeolocation extends ObservingLocation {
  accuracyM?: number;
  source: 'gps' | 'preset';
  updatedAt: number;
}

export interface VisibleConstellationSummary {
  id: string;
  name: string;
  latinName: string;
  altitudeDeg: number;
  azimuthDeg: number;
  compassDirection: string;
  brightestStarName: string;
  difficulty: ConstellationData['difficulty'];
}

export interface GeoMissionVerification {
  questionFr: string;
  questionEn: string;
  options: Array<{ id: string; labelFr: string; labelEn: string }>;
  correctOptionId: string;
}

export interface ContextualGeoMission {
  id: string;
  kind: 'constellation' | 'hemisphere' | 'sky-window';
  titleFr: string;
  titleEn: string;
  telemetryLineFr: string;
  telemetryLineEn: string;
  descriptionFr: string;
  descriptionEn: string;
  howToHintFr: string;
  howToHintEn: string;
  xpReward: number;
  targetConstellationId?: string;
  verification: GeoMissionVerification;
}

export interface GeoMissionSnapshot {
  location: SavedUserGeolocation;
  lstHours: number;
  lstFormatted: string;
  sunAltitudeDeg: number;
  skyState: string;
  isNight: boolean;
  moonPhaseName: string;
  moonIlluminationPercent: number;
  moonImpact: string;
  activeMeteorName: string | null;
  visibleConstellations: VisibleConstellationSummary[];
  missions: ContextualGeoMission[];
}

export const GEO_LOCATION_STORAGE_KEY = 'astroma_user_geolocation_v1';
const GEO_MISSIONS_COMPLETED_KEY = 'astroma_geo_missions_completed_v1';
const GEO_OBSERVED_CONSTELLATIONS_KEY = 'astroma_geo_observed_constellations_v1';

export function loadSavedGeolocation(): SavedUserGeolocation | null {
  try {
    const raw = localStorage.getItem(GEO_LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedUserGeolocation>;
    if (
      typeof parsed.latitude === 'number' &&
      Number.isFinite(parsed.latitude) &&
      typeof parsed.longitude === 'number' &&
      Number.isFinite(parsed.longitude)
    ) {
      return {
        id: parsed.id || 'saved_geo',
        name: parsed.name || 'Position Enregistrée',
        country: parsed.country || 'Localisation',
        latitude: parsed.latitude,
        longitude: parsed.longitude,
        elevationM: typeof parsed.elevationM === 'number' ? parsed.elevationM : 40,
        accuracyM: parsed.accuracyM,
        source: parsed.source === 'gps' ? 'gps' : 'preset',
        updatedAt: parsed.updatedAt || Date.now(),
      };
    }
  } catch {
    // ignore invalid storage
  }
  return null;
}

export function getEffectiveGeolocation(): SavedUserGeolocation {
  const saved = loadSavedGeolocation();
  if (saved) return saved;
  const fallback = POPULAR_LOCATIONS[0];
  return {
    ...fallback,
    source: 'preset',
    updatedAt: 0,
  };
}

export function saveUserGeolocation(loc: SavedUserGeolocation): void {
  try {
    localStorage.setItem(GEO_LOCATION_STORAGE_KEY, JSON.stringify(loc));
    window.dispatchEvent(new CustomEvent('astroma:geo-updated', { detail: loc }));
  } catch {
    // ignore storage errors
  }
}

export function loadCompletedGeoMissionsToday(): string[] {
  const todayKey = getTodayUtcKey();
  try {
    const raw = localStorage.getItem(GEO_MISSIONS_COMPLETED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { dateKey?: string; completedIds?: string[] };
    if (parsed.dateKey === todayKey && Array.isArray(parsed.completedIds)) {
      return parsed.completedIds;
    }
  } catch {
    // ignore
  }
  return [];
}

export function loadObservedConstellationsToday(): string[] {
  const todayKey = getTodayUtcKey();
  try {
    const raw = localStorage.getItem(GEO_OBSERVED_CONSTELLATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { dateKey?: string; ids?: string[] };
    if (parsed.dateKey === todayKey && Array.isArray(parsed.ids)) {
      return parsed.ids;
    }
  } catch {
    // ignore
  }
  return [];
}

export function recordObservedConstellation(constellationId: string): void {
  const todayKey = getTodayUtcKey();
  const cleanId = constellationId.trim();
  if (!cleanId) return;
  const current = loadObservedConstellationsToday();
  if (current.includes(cleanId)) return;
  const updated = [...current, cleanId];
  try {
    localStorage.setItem(
      GEO_OBSERVED_CONSTELLATIONS_KEY,
      JSON.stringify({ dateKey: todayKey, ids: updated })
    );
    window.dispatchEvent(new CustomEvent('astroma:geo-mission-updated'));
  } catch {
    // ignore
  }
}

export function completeGeoMissionWithXp(
  missionId: string,
  xpReward: number
): { newlyCompleted: boolean; state: CareerProgressState } {
  const todayKey = getTodayUtcKey();
  const completedToday = loadCompletedGeoMissionsToday();
  const currentCareer = loadCareerProgress();

  if (completedToday.includes(missionId)) {
    return { newlyCompleted: false, state: currentCareer };
  }

  const nextCompleted = [...completedToday, missionId];
  try {
    localStorage.setItem(
      GEO_MISSIONS_COMPLETED_KEY,
      JSON.stringify({ dateKey: todayKey, completedIds: nextCompleted })
    );
  } catch {
    // ignore
  }

  const yesterdayDate = new Date();
  yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
  const yesterdayKey = yesterdayDate.toISOString().slice(0, 10);

  const shouldAdvanceStreak = currentCareer.lastStreakDateKey !== todayKey;
  const nextStreak = shouldAdvanceStreak
    ? currentCareer.lastStreakDateKey === yesterdayKey
      ? currentCareer.streakDays + 1
      : 1
    : currentCareer.streakDays;

  const nextCareer: CareerProgressState = {
    ...currentCareer,
    xp: currentCareer.xp + xpReward,
    streakDays: nextStreak,
    lastStreakDateKey: todayKey,
  };
  saveCareerProgress(nextCareer);
  window.dispatchEvent(new CustomEvent('astroma:geo-mission-updated'));
  return { newlyCompleted: true, state: nextCareer };
}

export function formatLstHours(lstHours: number): string {
  const norm = ((lstHours % 24) + 24) % 24;
  const h = Math.floor(norm);
  const m = Math.floor((norm - h) * 60);
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
}

export function formatCoordPair(lat: number, lng: number): string {
  const latStr = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}`;
  const lngStr = `${Math.abs(lng).toFixed(2)}° ${lng >= 0 ? 'E' : 'O'}`;
  return `${latStr}, ${lngStr}`;
}

export function computeContextualGeoMissions(
  location: SavedUserGeolocation,
  date: Date = new Date()
): GeoMissionSnapshot {
  const lstHours = calculateLocalSiderealTime(date, location.longitude);
  const sunData = calculateSunAltitude(date, location.latitude, location.longitude);
  const moonData = calculateMoonPhaseData(date);
  const activeShowers = getActiveMeteorShowers(date);

  const computed = CONSTELLATIONS_CATALOG.map((c) => {
    const altAz = calculateAltAz(c.raHoursCenter, c.decDegCenter, location.latitude, lstHours);
    return { constellation: c, altAz };
  }).sort((a, b) => b.altAz.altitudeDeg - a.altAz.altitudeDeg);

  const visibleList = computed.filter((entry) => entry.altAz.altitudeDeg > 2);
  const visibleSummary: VisibleConstellationSummary[] = visibleList
    .slice(0, 5)
    .map((entry) => ({
      id: entry.constellation.id,
      name: entry.constellation.name,
      latinName: entry.constellation.latinName,
      altitudeDeg: Math.round(entry.altAz.altitudeDeg * 10) / 10,
      azimuthDeg: Math.round(entry.altAz.azimuthDeg),
      compassDirection: entry.altAz.compassDirection,
      brightestStarName: entry.constellation.brightestStar.name,
      difficulty: entry.constellation.difficulty,
    }));

  // Pick optimal primary visible constellation (prefer easy naked-eye target >= 15° alt, else highest visible)
  const primaryEntry =
    visibleList.find(
      (e) => e.constellation.difficulty === 'Facile (Œil nu)' && e.altAz.altitudeDeg >= 15
    ) ||
    visibleList[0] ||
    computed[0];

  const primary = primaryEntry.constellation;
  const primaryAlt = Math.round(primaryEntry.altAz.altitudeDeg);
  const primaryAz = Math.round(primaryEntry.altAz.azimuthDeg);

  // Build distractor star names from other constellations in catalog
  const distractorStars = CONSTELLATIONS_CATALOG.filter((c) => c.id !== primary.id)
    .map((c) => c.brightestStar.name)
    .filter((starName, idx, arr) => starName !== primary.brightestStar.name && arr.indexOf(starName) === idx)
    .slice(0, 2);

  const starOptions = [
    {
      id: 'correct',
      labelFr: `${primary.brightestStar.name} (${primaryEntry.altAz.compassDirection})`,
      labelEn: `${primary.brightestStar.name} (${primaryEntry.altAz.compassDirection})`,
    },
    {
      id: 'dist-1',
      labelFr: distractorStars[0] || 'Véga',
      labelEn: distractorStars[0] || 'Vega',
    },
    {
      id: 'dist-2',
      labelFr: distractorStars[1] || 'Sirius',
      labelEn: distractorStars[1] || 'Sirius',
    },
  ];
  // Rotate deterministically by constellation length so correct answer isn't always first
  const shift = primary.id.length % starOptions.length;
  const rotatedStarOptions = [
    ...starOptions.slice(shift),
    ...starOptions.slice(0, shift),
  ];

  const constellationMission: ContextualGeoMission = {
    id: `geo-constellation-${primary.id}`,
    kind: 'constellation',
    titleFr: 'Identifier une constellation visible depuis votre position actuelle',
    titleEn: 'Identify a constellation visible from your current location',
    telemetryLineFr: `Cible : ${primary.name} · Alt ${primaryAlt}° · Az ${primaryAz}° (${primaryEntry.altAz.compassDirection})`,
    telemetryLineEn: `Target: ${primary.englishName} · Alt ${primaryAlt}° · Az ${primaryAz}° (${primaryEntry.altAz.compassDirection})`,
    descriptionFr: `Depuis ${location.name} (${formatCoordPair(location.latitude, location.longitude)}), ${primary.name} culmine actuellement à ${primaryAlt}° au-dessus de l’horizon ${primaryEntry.altAz.compassDirection}.`,
    descriptionEn: `From ${location.name} (${formatCoordPair(location.latitude, location.longitude)}), ${primary.englishName} currently sits at ${primaryAlt}° altitude toward ${primaryEntry.altAz.compassDirection}.`,
    howToHintFr: `Repère : ${primary.howToFind}`,
    howToHintEn: `Guide: ${primary.howToFind}`,
    xpReward: 150,
    targetConstellationId: primary.id,
    verification: {
      questionFr: `Quelle étoile dominante permet d’identifier ${primary.name} à ${primaryAlt}° d’élévation ?`,
      questionEn: `Which dominant star helps identify ${primary.englishName} at ${primaryAlt}° altitude?`,
      options: rotatedStarOptions,
      correctOptionId: 'correct',
    },
  };

  // Second mission: Hemisphere / Latitude celestial anchor
  const isNorth = location.latitude >= 0;
  const absLat = Math.abs(Math.round(location.latitude * 10) / 10);
  const polarAltAz = calculateAltAz(2.53, 89.26, location.latitude, lstHours);
  const southernPick =
    visibleList.find((e) => e.constellation.decDegCenter < -15) ||
    visibleList[1] ||
    primaryEntry;

  const hemisphereMission: ContextualGeoMission = isNorth
    ? {
        id: 'geo-hemisphere-polaris',
        kind: 'hemisphere',
        titleFr: `Calibrer votre latitude (${absLat}° N) sur l’Étoile Polaire`,
        titleEn: `Calibrate your latitude (${absLat}° N) with Polaris`,
        telemetryLineFr: `Hauteur de Polaris : ${Math.round(polarAltAz.altitudeDeg)}° · Direction : Nord (Az ${Math.round(polarAltAz.azimuthDeg)}°)`,
        telemetryLineEn: `Polaris Altitude: ${Math.round(polarAltAz.altitudeDeg)}° · Bearing: North (Az ${Math.round(polarAltAz.azimuthDeg)}°)`,
        descriptionFr: `En astronomie de position, la hauteur de Polaris au-dessus de l’horizon Nord correspond directement à votre latitude (${absLat}°).`,
        descriptionEn: `In celestial navigation, the altitude of Polaris above the northern horizon directly equals your latitude (${absLat}°).`,
        howToHintFr:
          'Orientez-vous vers le Nord géographique : Polaris reste quasi immobile toute la nuit.',
        howToHintEn:
          'Face true North: Polaris stays nearly stationary throughout the night.',
        xpReward: 130,
        targetConstellationId: 'ursa_minor',
        verification: {
          questionFr: `À ${absLat}° de latitude Nord, à quelle hauteur se situe Polaris ?`,
          questionEn: `At ${absLat}° North latitude, at what altitude is Polaris located?`,
          options: [
            { id: 'd1', labelFr: 'Toujours à 90° (au zénith)', labelEn: 'Always at 90° (zenith)' },
            {
              id: 'correct',
              labelFr: `Environ ${Math.round(polarAltAz.altitudeDeg)}° au-dessus du Nord`,
              labelEn: `About ${Math.round(polarAltAz.altitudeDeg)}° above North`,
            },
            { id: 'd2', labelFr: 'À 0° sur l’horizon Sud', labelEn: 'At 0° on the South horizon' },
          ],
          correctOptionId: 'correct',
        },
      }
    : {
        id: 'geo-hemisphere-south',
        kind: 'hemisphere',
        titleFr: `Cartographier le ciel austral depuis ${absLat}° S`,
        titleEn: `Chart the southern sky from ${absLat}° S`,
        telemetryLineFr: `Cible australe : ${southernPick.constellation.name} · Alt ${Math.round(southernPick.altAz.altitudeDeg)}°`,
        telemetryLineEn: `Southern target: ${southernPick.constellation.englishName} · Alt ${Math.round(southernPick.altAz.altitudeDeg)}°`,
        descriptionFr: `Depuis l’hémisphère Sud (${absLat}° S), les constellations australes tournent autour du pôle Sud céleste (Octant).`,
        descriptionEn: `From the Southern Hemisphere (${absLat}° S), southern constellations wheel around the south celestial pole.`,
        howToHintFr: southernPick.constellation.howToFind,
        howToHintEn: southernPick.constellation.howToFind,
        xpReward: 130,
        targetConstellationId: southernPick.constellation.id,
        verification: {
          questionFr: 'Dans quelle direction pointe l’axe de rotation apparente de votre ciel austral ?',
          questionEn: 'Which direction does your southern sky rotation axis point toward?',
          options: [
            { id: 'd1', labelFr: 'L’Étoile Polaire (Nord)', labelEn: 'Polaris (North)' },
            { id: 'correct', labelFr: 'Le pôle Sud céleste', labelEn: 'South celestial pole' },
            { id: 'd2', labelFr: 'L’équateur est toujours fixe', labelEn: 'The equator is always fixed' },
          ],
          correctOptionId: 'correct',
        },
      };

  // Third mission: Live solar/lunar/meteor observing condition window at user's position
  const activeMeteor = activeShowers[0] || null;
  const sunAltRounded = Math.round(sunData.altitudeDeg * 10) / 10;
  const skyWindowMission: ContextualGeoMission = {
    id: 'geo-sky-condition-window',
    kind: 'sky-window',
    titleFr: activeMeteor
      ? `Évaluer la fenêtre locale (${activeMeteor.name})`
      : 'Évaluer les conditions d’observation à votre position',
    titleEn: activeMeteor
      ? `Assess local observing window (${activeMeteor.name})`
      : 'Assess sky observing conditions at your location',
    telemetryLineFr: `Soleil : ${sunAltRounded}° (${sunData.skyState}) · Lune : ${moonData.phaseName} (${moonData.illuminationPercent}%)`,
    telemetryLineEn: `Sun: ${sunAltRounded}° (${sunData.skyState}) · Moon: ${moonData.phaseName} (${moonData.illuminationPercent}%)`,
    descriptionFr: activeMeteor
      ? `Essaim actif : ${activeMeteor.name} (radiant ${activeMeteor.radiantConstellation}, ZHR ${activeMeteor.zhr}/h). Impact lunaire actuel : ${moonData.impactOnSeeing}.`
      : `Condition solaire locale : ${sunData.skyState}. Illumination lunaire : ${moonData.illuminationPercent}% (${moonData.impactOnSeeing}).`,
    descriptionEn: activeMeteor
      ? `Active shower: ${activeMeteor.name} (${activeMeteor.zhr}/hr). Lunar seeing impact: ${moonData.impactOnSeeing}.`
      : `Local solar state: ${sunData.skyState}. Lunar illumination: ${moonData.illuminationPercent}%.`,
    howToHintFr: sunData.isNight
      ? 'Le Soleil est sous -12° : le ciel profond et la Voie lactée sont observables à votre position.'
      : 'Le Soleil éclaire encore l’atmosphère : préparez vos repères pour la tombée de la nuit astronomique (Soleil < -18°).',
    howToHintEn: sunData.isNight
      ? 'The Sun is below -12°: deep-sky targets are observable right now.'
      : 'The Sun is still above astronomical darkness (-18°): plan your targets for dusk.',
    xpReward: 120,
    verification: {
      questionFr: 'À quelle altitude solaire débute la « nuit noire astronomique » idéale pour les nébuleuses ?',
      questionEn: 'Below which solar altitude does true astronomical night begin for deep-sky observing?',
      options: [
        { id: 'd1', labelFr: 'En dessous de 0° (coucher du Soleil)', labelEn: 'Below 0° (sunset)' },
        { id: 'd2', labelFr: 'En dessous de -6° (crépuscule civil)', labelEn: 'Below -6° (civil twilight)' },
        { id: 'correct', labelFr: 'En dessous de -18° sous l’horizon', labelEn: 'Below -18° under horizon' },
      ],
      correctOptionId: 'correct',
    },
  };

  return {
    location,
    lstHours,
    lstFormatted: formatLstHours(lstHours),
    sunAltitudeDeg: sunAltRounded,
    skyState: sunData.skyState,
    isNight: sunData.isNight,
    moonPhaseName: moonData.phaseName,
    moonIlluminationPercent: moonData.illuminationPercent,
    moonImpact: moonData.impactOnSeeing,
    activeMeteorName: activeMeteor ? activeMeteor.name : null,
    visibleConstellations: visibleSummary,
    missions: [constellationMission, hemisphereMission, skyWindowMission],
  };
}
