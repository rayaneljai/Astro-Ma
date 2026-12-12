export type BriefingChallengeKind = 'orbital-iss' | 'valles-marineris' | 'jupiter-slingshot' | 'solar-shield';

export interface BriefingQuizOption {
  id: string;
  labelFr: string;
  labelEn: string;
  isCorrect: boolean;
  explanationFr: string;
  explanationEn: string;
}

export interface MissionBriefingChallenge {
  id: string;
  kind: BriefingChallengeKind;
  code: string;
  titleFr: string;
  titleEn: string;
  subtitleFr: string;
  subtitleEn: string;
  targetCelestialFr: string;
  targetCelestialEn: string;
  logTargetName: string;
  xpReward: number;
  estimatedMin: number;
  briefingTextFr: string;
  briefingTextEn: string;
  telemetryFormulaFr: string;
  telemetryFormulaEn: string;
  /** Interactive parameters for ISS orbital trajectory solver */
  issParams?: {
    targetAltitudeKm: number;
    earthRadiusKm: number;
    earthMuKm3s2: number;
  };
  /** Surface feature checklist for Valles Marineris or planetary target */
  surfaceClues?: Array<{
    id: string;
    labelFr: string;
    labelEn: string;
    detailFr: string;
    detailEn: string;
    isAuthenticFeature: boolean;
  }>;
  /** Verification choice question for briefing check */
  questionFr: string;
  questionEn: string;
  options: BriefingQuizOption[];
  logSummaryFr: string;
  logSummaryEn: string;
}

export interface MissionBriefingProgress {
  dateStr: string;
  completedIds: string[];
  loggedTaskIds: string[];
}

export const BRIEFING_STORAGE_KEY = 'astroma_mission_briefing_progress_v1';

export const MISSION_BRIEFING_CHALLENGES: MissionBriefingChallenge[] = [
  {
    id: 'brief-iss-trajectory',
    kind: 'orbital-iss',
    code: 'BRIEF-01 · LEO',
    titleFr: "Calculer la trajectoire orbitale de l'ISS",
    titleEn: 'Calculate the orbital trajectory of ISS',
    subtitleFr: 'Mécanique orbitale · Vitesse circulaire & Période',
    subtitleEn: 'Orbital mechanics · Circular speed & Period',
    targetCelestialFr: 'Terre (Orbite Basse 408 km)',
    targetCelestialEn: 'Earth (Low Earth Orbit 408 km)',
    logTargetName: 'Terre (Vue Orbitale)',
    xpReward: 75,
    estimatedMin: 3,
    briefingTextFr:
      "Ajustez l'altitude orbitale à 408 km pour résoudre la vitesse de satellisation circulaire de la Station Spatiale Internationale et valider sa fenêtre de passage.",
    briefingTextEn:
      'Tune the orbital altitude to 408 km to solve the International Space Station circular velocity and validate its orbital period.',
    telemetryFormulaFr: 'v = √(μ / (R⊕ + h)) · μ = 398 600 km³/s²',
    telemetryFormulaEn: 'v = √(μ / (R⊕ + h)) · μ = 398,600 km³/s²',
    issParams: {
      targetAltitudeKm: 408,
      earthRadiusKm: 6371,
      earthMuKm3s2: 398600.44,
    },
    questionFr: "À 408 km d'altitude, combien de levers de Soleil l'équipage de l'ISS observe-t-il en 24 heures ?",
    questionEn: 'At 408 km altitude, how many sunrises does the ISS crew observe every 24 hours?',
    options: [
      {
        id: 'iss-16',
        labelFr: 'Environ 15,5 à 16 orbites (~7,66 km/s)',
        labelEn: 'About 15.5 to 16 orbits (~7.66 km/s)',
        isCorrect: true,
        explanationFr: "Exact ! Avec une période de ~92,7 min, l'ISS boucle ~15,5 révolutions par jour.",
        explanationEn: 'Correct! With a ~92.7 min orbital period, the ISS completes ~15.5 revolutions daily.',
      },
      {
        id: 'iss-1',
        labelFr: '1 seule orbite (orbite géostationnaire)',
        labelEn: '1 orbit only (geostationary orbit)',
        isCorrect: false,
        explanationFr: "L'orbite géostationnaire se situe à 35 786 km, bien plus haut que les 408 km de l'ISS.",
        explanationEn: 'Geostationary orbit sits at 35,786 km, far higher than the ISS at 408 km.',
      },
      {
        id: 'iss-4',
        labelFr: '4 orbites par jour (~2,1 km/s)',
        labelEn: '4 orbits per day (~2.1 km/s)',
        isCorrect: false,
        explanationFr: 'À seulement 2,1 km/s en orbite basse, un vaisseau retomberait dans l’atmosphère.',
        explanationEn: 'At only 2.1 km/s in LEO, a spacecraft would quickly re-enter the atmosphere.',
      },
    ],
    logSummaryFr:
      'Trajectoire orbitale ISS validée à h = 408 km : vitesse v = 7,66 km/s, période T = 92,7 min (~15,5 révolutions/jour).',
    logSummaryEn:
      'ISS orbital trajectory solved at h = 408 km: velocity v = 7.66 km/s, period T = 92.7 min (~15.5 orbits/day).',
  },
  {
    id: 'brief-valles-marineris',
    kind: 'valles-marineris',
    code: 'BRIEF-02 · MARS',
    titleFr: 'Identifier les formations de surface de Valles Marineris',
    titleEn: 'Identify surface features of Valles Marineris',
    subtitleFr: 'Géologie martienne · Canyon équatorial',
    subtitleEn: 'Martian geology · Equatorial canyon system',
    targetCelestialFr: 'Mars (Valles Marineris)',
    targetCelestialEn: 'Mars (Valles Marineris)',
    logTargetName: 'Mars',
    xpReward: 80,
    estimatedMin: 4,
    briefingTextFr:
      "Sélectionnez uniquement les 3 structures géologiques authentiques de Valles Marineris puis validez le diagnostic de reconnaissance.",
    briefingTextEn:
      'Select only the 3 authentic geological features of Valles Marineris and validate the reconnaissance briefing.',
    telemetryFormulaFr: 'Longueur : 4 000 km · Profondeur max : 7 km',
    telemetryFormulaEn: 'Length: 4,000 km · Max depth: 7 km',
    surfaceClues: [
      {
        id: 'clue-tectonic-rift',
        labelFr: 'Fossé d’effondrement tectonique lié au bombement de Tharsis',
        labelEn: 'Tectonic rift graben fractured by Tharsis crustal uplift',
        detailFr: 'Extension crustale géante ouvrant Melas Chasma et Coprates Chasma.',
        detailEn: 'Massive crustal extension opening Melas and Coprates Chasma.',
        isAuthenticFeature: true,
      },
      {
        id: 'clue-landslides',
        labelFr: 'Éboulements géants & strates sédimentaires de sulfates hydratés',
        labelEn: 'Colossal canyon landslides & layered hydrated sulfate strata',
        detailFr: 'Preuve spectroscopique d’anciens lacs et circulation d’eau passée.',
        detailEn: 'Spectroscopic evidence of ancient lakes and water-altered deposits.',
        isAuthenticFeature: true,
      },
      {
        id: 'clue-cryovolcano-ocean',
        labelFr: 'Geysers actifs d’azote liquide en éruption permanente',
        labelEn: 'Active liquid nitrogen geysers erupting continuously',
        detailFr: 'Caractéristique typique de Triton (lune de Neptune), non de Mars.',
        detailEn: 'Characteristic of Neptune’s moon Triton, not Mars.',
        isAuthenticFeature: false,
      },
      {
        id: 'clue-outflow-channels',
        labelFr: 'Chenaux de débâcle cataclysmiques débouchant vers Chryse Planitia',
        labelEn: 'Cataclysmic outflow channels draining toward Chryse Planitia',
        detailFr: 'Sculptés par d’immenses crues torrentielles il y a ~3 milliards d’années.',
        detailEn: 'Carved by ancient mega-floods ~3 billion years ago.',
        isAuthenticFeature: true,
      },
    ],
    questionFr: 'Quelle est l’échelle approximative de Valles Marineris par rapport au Grand Canyon terrestre ?',
    questionEn: 'How does Valles Marineris compare in scale to Earth’s Grand Canyon?',
    options: [
      {
        id: 'vm-10x',
        labelFr: 'Environ 9 à 10 fois plus long (~4 000 km) et jusqu’à 7 km de profondeur',
        labelEn: 'Roughly 9–10× longer (~4,000 km) and up to 7 km deep',
        isCorrect: true,
        explanationFr: 'Exact ! Il couvrirait la largeur entière des États-Unis ou de l’Europe.',
        explanationEn: 'Spot on! It spans a distance comparable to the entire width of Europe or the US.',
      },
      {
        id: 'vm-equal',
        labelFr: 'Quasi identique (450 km de long)',
        labelEn: 'Nearly identical (450 km long)',
        isCorrect: false,
        explanationFr: 'Valles Marineris est près de dix fois plus vaste que le Grand Canyon.',
        explanationEn: 'Valles Marineris dwarfs the Grand Canyon by nearly tenfold.',
      },
    ],
    logSummaryFr:
      'Reconnaissance de Valles Marineris achevée : fossé tectonique du dôme de Tharsis (4 000 km × 7 km), dépôts de sulfates hydratés et chenaux vers Chryse Planitia.',
    logSummaryEn:
      'Valles Marineris reconnaissance complete: Tharsis tectonic rift (4,000 km × 7 km), hydrated sulfate strata, and Chryse Planitia outflow channels.',
  },
  {
    id: 'brief-jupiter-slingshot',
    kind: 'jupiter-slingshot',
    code: 'BRIEF-03 · JUPITER',
    titleFr: 'Planifier une assistance gravitationnelle autour de Jupiter',
    titleEn: 'Plan a gravitational slingshot past Jupiter',
    subtitleFr: 'Astrodynamique · Frondes planétaires',
    subtitleEn: 'Astrodynamics · Gravity-assist flyby',
    targetCelestialFr: 'Jupiter (5,20 UA)',
    targetCelestialEn: 'Jupiter (5.20 AU)',
    logTargetName: 'Jupiter & Satellites Galiléens',
    xpReward: 70,
    estimatedMin: 3,
    briefingTextFr:
      'Analysez le gain de vitesse héliocentrique qu’une sonde obtient en survolant Jupiter à son périgée pour rejoindre le Système solaire externe.',
    briefingTextEn:
      'Evaluate the heliocentric speed boost a probe gains during a Jupiter gravity-assist flyby toward the outer Solar System.',
    telemetryFormulaFr: 'g_Jupiter = 24,79 m/s² · v_libération = 59,5 km/s',
    telemetryFormulaEn: 'g_Jupiter = 24.79 m/s² · v_escape = 59.5 km/s',
    questionFr: 'Comment une sonde gagne-t-elle de l’énergie cinétique lors d’une fronde gravitationnelle ?',
    questionEn: 'How does a spacecraft gain kinetic energy during a gravity-assist maneuver?',
    options: [
      {
        id: 'slingshot-momentum',
        labelFr: 'En prélevant une infime fraction du moment orbital de la planète autour du Soleil',
        labelEn: 'By borrowing a tiny fraction of the planet’s orbital momentum around the Sun',
        isCorrect: true,
        explanationFr: 'Correct ! Voyager 1 et 2 ont ainsi atteint la vitesse de libération solaire sans carburant supplémentaire.',
        explanationEn: 'Correct! Voyager 1 and 2 reached solar escape velocity this way with minimal propellant.',
      },
      {
        id: 'slingshot-drag',
        labelFr: 'En freinant dans l’atmosphère supérieure d’hydrogène',
        labelEn: 'By braking inside the upper hydrogen atmosphere',
        isCorrect: false,
        explanationFr: "Le freinage atmosphérique (aérofreinage) sert à ralentir pour se mettre en orbite, pas à accélérer.",
        explanationEn: 'Aerobraking slows spacecraft into orbit rather than accelerating them outward.',
      },
    ],
    logSummaryFr:
      'Briefing astrodynamique validé : survol de Jupiter à 5,20 UA exploité pour transférer du moment orbital vers la sonde sans dépense majeure d’ergols.',
    logSummaryEn:
      'Astrodynamics briefing cleared: Jupiter gravity assist at 5.20 AU validated to boost probe heliocentric velocity.',
  },
];

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function loadBriefingProgress(): MissionBriefingProgress {
  const today = getTodayIsoDate();
  try {
    const raw = localStorage.getItem(BRIEFING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MissionBriefingProgress;
      if (parsed && parsed.dateStr === today) {
        return {
          dateStr: today,
          completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
          loggedTaskIds: Array.isArray(parsed.loggedTaskIds) ? parsed.loggedTaskIds : [],
        };
      }
    }
  } catch {
    // ignore storage read issues
  }
  return { dateStr: today, completedIds: [], loggedTaskIds: [] };
}

export function saveBriefingProgress(progress: MissionBriefingProgress): void {
  try {
    localStorage.setItem(BRIEFING_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function computeIssOrbitalTelemetry(altitudeKm: number) {
  const earthRadius = 6371;
  const mu = 398600.44; // km^3 / s^2
  const r = earthRadius + altitudeKm;
  const velocityKms = Math.sqrt(mu / r);
  const periodSec = 2 * Math.PI * Math.sqrt((r * r * r) / mu);
  const periodMin = periodSec / 60;
  const orbitsPerDay = 86400 / periodSec;
  return {
    radiusKm: r,
    velocityKms,
    periodMin,
    orbitsPerDay,
  };
}
