/**
 * Real-Time NOAA SWPC Space Weather Service & Planetary Surface Radiation Engine
 * Fetches live Kp geomagnetic index and GOES X-ray flare flux with resilient caching and fallbacks,
 * and computes dynamic surface UV & ionizing radiation exposure for bodies selected in the 3D simulation.
 */

export interface SpaceWeatherTrendPoint {
  timeLabel: string;
  kpIndex: number;
  xrayFluxLog: number; // log10(flux) mapped e.g. -8 (A) to -3 (X10) for smooth charting
  xrayClass: string;
  flareIntensityScore: number; // 0-100 normalized for clean dual chart comparison
}

export interface LiveSpaceWeatherReport {
  kpIndex: number;
  xrayFluxWm2: number;
  xrayClass: string;
  geomagneticScale: string; // G0 - G5
  solarStormScale: string;  // S0 - S5
  radioBlackoutScale: string; // R0 - R5
  solarWindSpeedKms: number;
  solarUvBaselineIndex: number; // 1 AU top-of-atmosphere solar UV scale (~11 nominal)
  statusLevel: 'calm' | 'moderate' | 'strong' | 'severe';
  statusLabelFr: string;
  statusLabelEn: string;
  forecastSummaryFr: string;
  forecastSummaryEn: string;
  sourceLabel: string;
  fetchedAtIso: string;
  trendSeries: SpaceWeatherTrendPoint[];
}

export interface SurfaceRadiationProfile {
  bodyId: string;
  bodyNameFr: string;
  bodyNameEn: string;
  distanceAu: number;
  surfaceUvIndex: number;
  uvCategoryFr: string;
  uvCategoryEn: string;
  solarIrradianceWm2: number;
  ionizingDoseMsvPerDay: number;
  atmosphereShieldingPct: number;
  magnetosphereShieldingPct: number;
  shieldingSummaryFr: string;
  shieldingSummaryEn: string;
  suitRecommendationFr: string;
  suitRecommendationEn: string;
  riskLevel: 'low' | 'moderate' | 'high' | 'extreme';
}

export const ACTIVE_SURFACE_STORAGE_KEY = 'astroma_active_surface_planet_v1';

const CACHE_TTL_MS = 4 * 60 * 1000;
let cachedWeather: { timestamp: number; data: LiveSpaceWeatherReport } | null = null;

export function fluxToXrayClass(flux: number): string {
  if (!Number.isFinite(flux) || flux <= 0) return 'B1.0';
  if (flux >= 1e-4) return `X${Math.min(99, flux / 1e-4).toFixed(1)}`;
  if (flux >= 1e-5) return `M${(flux / 1e-5).toFixed(1)}`;
  if (flux >= 1e-6) return `C${(flux / 1e-6).toFixed(1)}`;
  if (flux >= 1e-7) return `B${(flux / 1e-7).toFixed(1)}`;
  return `A${Math.max(1, flux / 1e-8).toFixed(1)}`;
}

function kpToGeomagneticScale(kp: number): string {
  if (kp >= 9) return 'G5';
  if (kp >= 8) return 'G4';
  if (kp >= 7) return 'G3';
  if (kp >= 6) return 'G2';
  if (kp >= 5) return 'G1';
  return 'G0';
}

function fluxToRadioScale(flux: number): string {
  if (flux >= 2e-3) return 'R5';
  if (flux >= 1e-3) return 'R4';
  if (flux >= 1e-4) return 'R3';
  if (flux >= 5e-5) return 'R2';
  if (flux >= 1e-5) return 'R1';
  return 'R0';
}

function fluxToFlareScore(flux: number): number {
  const logVal = Math.log10(Math.max(1e-8, Math.min(1e-3, flux)));
  return Math.round(((logVal + 8) / 5) * 100);
}

function buildFallbackTrend(kpNow: number, fluxNow: number): SpaceWeatherTrendPoint[] {
  const now = Date.now();
  const points: SpaceWeatherTrendPoint[] = [];
  for (let i = 11; i >= 0; i--) {
    const dt = new Date(now - i * 30 * 60 * 1000);
    const label = dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const wave = Math.sin((11 - i) * 0.65);
    const kp = Math.max(0.3, Math.min(9, Number((kpNow + wave * 0.6).toFixed(1))));
    const flux = Math.max(1e-8, fluxNow * Math.pow(10, wave * 0.22));
    points.push({
      timeLabel: label,
      kpIndex: kp,
      xrayFluxLog: Number(Math.log10(flux).toFixed(2)),
      xrayClass: fluxToXrayClass(flux),
      flareIntensityScore: fluxToFlareScore(flux),
    });
  }
  return points;
}

function finalizeReport(
  kpIndex: number,
  xrayFluxWm2: number,
  trendSeries: SpaceWeatherTrendPoint[],
  sourceLabel: string
): LiveSpaceWeatherReport {
  const safeKp = Math.max(0, Math.min(9, Number(kpIndex.toFixed(1))));
  const safeFlux = Math.max(1e-8, xrayFluxWm2);
  const xrayClass = fluxToXrayClass(safeFlux);
  const gScale = kpToGeomagneticScale(safeKp);
  const rScale = fluxToRadioScale(safeFlux);
  const sScale = safeFlux >= 1e-4 ? 'S2' : safeKp >= 6 ? 'S1' : 'S0';

  const statusLevel: LiveSpaceWeatherReport['statusLevel'] =
    safeKp >= 7 || safeFlux >= 1e-4
      ? 'severe'
      : safeKp >= 5 || safeFlux >= 1e-5
        ? 'strong'
        : safeKp >= 3.5 || safeFlux >= 2e-6
          ? 'moderate'
          : 'calm';

  const statusLabelFr =
    statusLevel === 'severe'
      ? 'Tempête Solaire Sévère'
      : statusLevel === 'strong'
        ? 'Activité Éruptive Élevée'
        : statusLevel === 'moderate'
          ? 'Perturbation Géomagnétique Modérée'
          : 'Activité Solaire Nominale';

  const statusLabelEn =
    statusLevel === 'severe'
      ? 'Severe Solar Storm'
      : statusLevel === 'strong'
        ? 'Elevated Flare Activity'
        : statusLevel === 'moderate'
          ? 'Moderate Geomagnetic Unrest'
          : 'Nominal Solar Activity';

  const forecastSummaryFr =
    statusLevel === 'severe'
      ? `Éruption solaire majeure (${xrayClass}) et orage géomagnétique ${gScale} (Kp ${safeKp}). Risque accru de protons énergétiques pour les sorties EVA.`
      : statusLevel === 'strong'
        ? `Activité solaire active (${xrayClass}, Kp ${safeKp}). Aurores boréales probables aux hautes latitudes et flux UV/X renforcé.`
        : statusLevel === 'moderate'
          ? `Vent solaire modérément soutenu (Kp ${safeKp}, classe ${xrayClass}). Surveillance standard des boucliers orbitaux.`
          : `Conditions calmes (${xrayClass}, Kp ${safeKp}). Environnement radiatif nominal pour l’exploration orbitale et planétaire.`;

  const forecastSummaryEn =
    statusLevel === 'severe'
      ? `Major solar flare (${xrayClass}) and ${gScale} geomagnetic storm (Kp ${safeKp}). Elevated energetic particle risk during EVA operations.`
      : statusLevel === 'strong'
        ? `Active solar conditions (${xrayClass}, Kp ${safeKp}). High-latitude auroral ovals active and heightened UV/X-ray irradiance.`
        : statusLevel === 'moderate'
          ? `Moderately enhanced solar wind (Kp ${safeKp}, class ${xrayClass}). Standard radiation dosimetry monitoring active.`
          : `Quiet conditions (${xrayClass}, Kp ${safeKp}). Nominal radiative environment for orbital and surface missions.`;

  const solarWindSpeedKms = Math.round(350 + safeKp * 62 + (safeFlux >= 1e-5 ? 95 : 0));
  const flareBoost = safeFlux >= 1e-4 ? 4.2 : safeFlux >= 1e-5 ? 2.1 : safeFlux >= 1e-6 ? 0.8 : 0.2;
  const solarUvBaselineIndex = Number((10.5 + flareBoost + safeKp * 0.25).toFixed(1));

  return {
    kpIndex: safeKp,
    xrayFluxWm2: safeFlux,
    xrayClass,
    geomagneticScale: gScale,
    solarStormScale: sScale,
    radioBlackoutScale: rScale,
    solarWindSpeedKms,
    solarUvBaselineIndex,
    statusLevel,
    statusLabelFr,
    statusLabelEn,
    forecastSummaryFr,
    forecastSummaryEn,
    sourceLabel,
    fetchedAtIso: new Date().toISOString(),
    trendSeries,
  };
}

export async function fetchLiveSpaceWeather(forceRefresh = false): Promise<LiveSpaceWeatherReport> {
  if (!forceRefresh && cachedWeather && Date.now() - cachedWeather.timestamp < CACHE_TTL_MS) {
    return cachedWeather.data;
  }

  try {
    const [kpRes, xrayRes] = await Promise.allSettled([
      fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json'),
      fetch('https://services.swpc.noaa.gov/json/goes/primary/xrays-6-hour.json'),
    ]);

    const kpSeries: Array<{ label: string; kp: number }> = [];
    if (kpRes.status === 'fulfilled' && kpRes.value.ok) {
      const rows = (await kpRes.value.json()) as Array<string[]>;
      if (Array.isArray(rows) && rows.length > 1) {
        const recentRows = rows.slice(-12);
        for (const r of recentRows) {
          const val = parseFloat(r?.[1] ?? '');
          if (Number.isFinite(val)) {
            const rawTime = String(r[0] || '');
            const label = rawTime.slice(11, 16) || 'UTC';
            kpSeries.push({ label, kp: val });
          }
        }
      }
    }

    const xraySeries: Array<{ label: string; flux: number }> = [];
    if (xrayRes.status === 'fulfilled' && xrayRes.value.ok) {
      const rows = (await xrayRes.value.json()) as Array<{
        time_tag?: string;
        flux?: number;
        energy?: string;
      }>;
      if (Array.isArray(rows)) {
        const longBand = rows.filter(
          (item) => item.energy === '0.1-0.8nm' && typeof item.flux === 'number' && item.flux > 0
        );
        const step = Math.max(1, Math.floor(longBand.length / 12));
        for (let i = Math.max(0, longBand.length - step * 12); i < longBand.length; i += step) {
          const item = longBand[i];
          if (!item || typeof item.flux !== 'number') continue;
          const timeLabel = item.time_tag ? item.time_tag.slice(11, 16) : `${xraySeries.length}h`;
          xraySeries.push({ label: timeLabel, flux: item.flux });
          if (xraySeries.length >= 12) break;
        }
      }
    }

    if (kpSeries.length > 0 || xraySeries.length > 0) {
      const kpNow = kpSeries[kpSeries.length - 1]?.kp ?? 2.3;
      const fluxNow = xraySeries[xraySeries.length - 1]?.flux ?? 6.5e-7;
      const len = Math.max(kpSeries.length, xraySeries.length, 8);
      const trendSeries: SpaceWeatherTrendPoint[] = [];

      for (let i = 0; i < len; i++) {
        const kpItem = kpSeries[Math.min(i, kpSeries.length - 1)];
        const xrayItem = xraySeries[Math.min(i, xraySeries.length - 1)];
        const kp = kpItem ? kpItem.kp : kpNow;
        const flux = xrayItem ? xrayItem.flux : fluxNow;
        trendSeries.push({
          timeLabel: xrayItem?.label || kpItem?.label || `T-${len - i}`,
          kpIndex: Number(kp.toFixed(1)),
          xrayFluxLog: Number(Math.log10(Math.max(1e-8, flux)).toFixed(2)),
          xrayClass: fluxToXrayClass(flux),
          flareIntensityScore: fluxToFlareScore(flux),
        });
      }

      const report = finalizeReport(kpNow, fluxNow, trendSeries, 'NOAA SWPC (Direct)');
      cachedWeather = { timestamp: Date.now(), data: report };
      return report;
    }
  } catch {
    // Fall through to local API proxy
  }

  try {
    const proxyRes = await fetch('/api/nasa/solar-alerts');
    if (proxyRes.ok) {
      const data = (await proxyRes.json()) as {
        kpIndex?: number;
        xrayFluxWm2?: number;
      };
      const kp = typeof data.kpIndex === 'number' ? data.kpIndex : 2.5;
      const flux = typeof data.xrayFluxWm2 === 'number' ? data.xrayFluxWm2 : 7.5e-7;
      const report = finalizeReport(kp, flux, buildFallbackTrend(kp, flux), 'NASA DONKI / NOAA');
      cachedWeather = { timestamp: Date.now(), data: report };
      return report;
    }
  } catch {
    // Fall through to deterministic baseline model
  }

  const fallback = finalizeReport(2.7, 1.1e-6, buildFallbackTrend(2.7, 1.1e-6), 'Modèle SWPC Hors-Ligne');
  cachedWeather = { timestamp: Date.now(), data: fallback };
  return fallback;
}

export function setActiveSurfacePlanet(planetId: string): void {
  if (!planetId) return;
  try {
    window.localStorage.setItem(ACTIVE_SURFACE_STORAGE_KEY, planetId);
    window.dispatchEvent(new CustomEvent('astroma:surface-selected', { detail: { bodyId: planetId } }));
  } catch {
    // Ignore storage restriction
  }
}

export function getActiveSurfacePlanet(): string {
  try {
    return window.localStorage.getItem(ACTIVE_SURFACE_STORAGE_KEY) || 'mars';
  } catch {
    return 'mars';
  }
}

interface BodyRadiationModel {
  nameFr: string;
  nameEn: string;
  distanceAu: number;
  uvTransmission: number; // Fraction of top-of-atmosphere UV reaching surface (e.g. Earth ~0.08 due to ozone)
  atmoShieldPct: number;
  magShieldPct: number;
  gcrBaselineMsvDay: number;
  shieldingFr: string;
  shieldingEn: string;
}

export const RADIATION_BODY_MODELS: Record<string, BodyRadiationModel> = {
  mercury: {
    nameFr: 'Mercure',
    nameEn: 'Mercury',
    distanceAu: 0.39,
    uvTransmission: 0.99,
    atmoShieldPct: 0,
    magShieldPct: 8,
    gcrBaselineMsvDay: 3.1,
    shieldingFr: 'Exosphère quasi nulle (0 % d’absorption UV) et magnétosphère 100× plus faible que la Terre.',
    shieldingEn: 'Negligible exosphere (0% UV absorption) and a weak magnetosphere 100× dimmer than Earth’s.',
  },
  venus: {
    nameFr: 'Vénus',
    nameEn: 'Venus',
    distanceAu: 0.72,
    uvTransmission: 0.01,
    atmoShieldPct: 99,
    magShieldPct: 5,
    gcrBaselineMsvDay: 0.02,
    shieldingFr: 'Atmosphère de CO₂ de 92 bars + nuages d’acide sulfurique bloquant ~99 % du rayonnement UV/ionisant.',
    shieldingEn: '92-bar CO₂ atmosphere and thick sulfuric cloud decks attenuate ~99% of UV and ionizing particles.',
  },
  earth: {
    nameFr: 'Terre',
    nameEn: 'Earth',
    distanceAu: 1.0,
    uvTransmission: 0.42,
    atmoShieldPct: 78,
    magShieldPct: 92,
    gcrBaselineMsvDay: 0.006,
    shieldingFr: 'Bouclier complet : couche d’ozone stratosphérique (UV-B/C) + magnétosphère dipolaire déviant le vent solaire.',
    shieldingEn: 'Dual protection: stratospheric ozone blocks UV-B/C while the geomagnetic field deflects solar plasma.',
  },
  moon: {
    nameFr: 'Lune',
    nameEn: 'The Moon',
    distanceAu: 1.0,
    uvTransmission: 1.0,
    atmoShieldPct: 0,
    magShieldPct: 2,
    gcrBaselineMsvDay: 1.37,
    shieldingFr: 'Aucun bouclier atmosphérique ni champ magnétique global : exposition directe au rayonnement UV et cosmique.',
    shieldingEn: 'No atmosphere and no global magnetic shield: full exposure to solar UV, flares, and cosmic rays.',
  },
  mars: {
    nameFr: 'Mars',
    nameEn: 'Mars',
    distanceAu: 1.52,
    uvTransmission: 0.86,
    atmoShieldPct: 14,
    magShieldPct: 4,
    gcrBaselineMsvDay: 0.67,
    shieldingFr: 'Fine atmosphère CO₂ (~6 mbar) sans ozone ni dipôle magnétique : les UV-C atteignent le régolithe.',
    shieldingEn: 'Thin 6-mbar CO₂ atmosphere with no ozone layer or dipole field; harsh UV-C reaches the surface.',
  },
  jupiter: {
    nameFr: 'Jupiter (Pont Nuageux)',
    nameEn: 'Jupiter (Cloud Deck)',
    distanceAu: 5.2,
    uvTransmission: 0.15,
    atmoShieldPct: 85,
    magShieldPct: 96,
    gcrBaselineMsvDay: 36.0,
    shieldingFr: 'Ceintures de radiations synchrotron piégées ultra-intenses autour du géant champ magnétique jovien.',
    shieldingEn: 'Immense magnetosphere traps lethal synchrotron radiation belts despite dense upper cloud absorption.',
  },
  europa: {
    nameFr: 'Europe (Lune de Jupiter)',
    nameEn: 'Europa (Jupiter Moon)',
    distanceAu: 5.2,
    uvTransmission: 0.98,
    atmoShieldPct: 2,
    magShieldPct: 0,
    gcrBaselineMsvDay: 5400,
    shieldingFr: 'Immersée dans les ceintures de radiations joviennes : dose ionisante extrême en surface glacée.',
    shieldingEn: 'Embedded deep inside Jupiter’s electron/ion belts: extreme surface ionizing radiation load.',
  },
  saturn: {
    nameFr: 'Saturne (Pont Nuageux)',
    nameEn: 'Saturn (Cloud Deck)',
    distanceAu: 9.54,
    uvTransmission: 0.18,
    atmoShieldPct: 82,
    magShieldPct: 88,
    gcrBaselineMsvDay: 1.2,
    shieldingFr: 'Rayonnement solaire très atténué à 9,5 UA ; magnétosphère modérée en partie absorbée par les anneaux.',
    shieldingEn: 'Solar UV is 90× weaker at 9.5 AU; rings absorb a notable share of trapped magnetospheric particles.',
  },
  titan: {
    nameFr: 'Titan (Lune de Saturne)',
    nameEn: 'Titan (Saturn Moon)',
    distanceAu: 9.54,
    uvTransmission: 0.02,
    atmoShieldPct: 98,
    magShieldPct: 20,
    gcrBaselineMsvDay: 0.05,
    shieldingFr: 'Épaisse brume d’azote et d’hydrocarbures (1,45 bar) filtrant quasi totalement les UV solaires.',
    shieldingEn: 'Dense 1.45-bar nitrogen-methane haze screens out nearly all solar ultraviolet radiation.',
  },
  uranus: {
    nameFr: 'Uranus',
    nameEn: 'Uranus',
    distanceAu: 19.2,
    uvTransmission: 0.2,
    atmoShieldPct: 80,
    magShieldPct: 70,
    gcrBaselineMsvDay: 0.45,
    shieldingFr: 'Flux solaire 370× plus faible qu’à 1 UA ; atmosphère d’hydrogène-méthane à absorption élevée.',
    shieldingEn: 'Solar irradiance is 370× dimmer than at Earth; methane-rich atmosphere filters UV efficiently.',
  },
  neptune: {
    nameFr: 'Neptune',
    nameEn: 'Neptune',
    distanceAu: 30.1,
    uvTransmission: 0.22,
    atmoShieldPct: 78,
    magShieldPct: 68,
    gcrBaselineMsvDay: 0.38,
    shieldingFr: 'Flux UV solaire quasi négligeable à 30 UA ; rayonnement galactique dominant hors atmosphère.',
    shieldingEn: 'Solar UV is almost negligible at 30 AU; galactic cosmic rays dominate upper cloud exposure.',
  },
  pluto: {
    nameFr: 'Pluton',
    nameEn: 'Pluto',
    distanceAu: 39.5,
    uvTransmission: 0.96,
    atmoShieldPct: 4,
    magShieldPct: 0,
    gcrBaselineMsvDay: 1.9,
    shieldingFr: 'Soleil distant (0,06 % de l’irradiance terrestre), mais exposition totale aux rayons cosmiques galactiques.',
    shieldingEn: 'Sunlight is 1,500× fainter than Earth’s, yet zero magnetic shield leaves the surface open to cosmic rays.',
  },
  ceres: {
    nameFr: 'Cérès',
    nameEn: 'Ceres',
    distanceAu: 2.77,
    uvTransmission: 0.99,
    atmoShieldPct: 1,
    magShieldPct: 0,
    gcrBaselineMsvDay: 1.65,
    shieldingFr: 'Corps rocheux sans atmosphère dans la ceinture principale : vulnérable aux éruptions solaires et UV directs.',
    shieldingEn: 'Airless dwarf world in the asteroid belt: unprotected against solar flares and direct UV.',
  },
};

export function computeSurfaceRadiationProfile(
  rawBodyId: string,
  weather: LiveSpaceWeatherReport
): SurfaceRadiationProfile {
  const key = RADIATION_BODY_MODELS[rawBodyId] ? rawBodyId : 'mars';
  const model = RADIATION_BODY_MODELS[key];

  // Inverse-square law for solar electromagnetic UV flux
  const solarIrradianceWm2 = Number((1361 / (model.distanceAu * model.distanceAu)).toFixed(1));
  const rawOrbitalUv = (weather.solarUvBaselineIndex / (model.distanceAu * model.distanceAu));
  // Earth ozone + atmosphere calibrated to surface ~0-11+ realistic UV index
  const earthOzoneFactor = key === 'earth' ? 1.0 : 1.55;
  const kpStormMultiplier = 1 + Math.max(0, weather.kpIndex - 2) * 0.035;
  const surfaceUvIndex = Number(
    Math.min(180, rawOrbitalUv * model.uvTransmission * earthOzoneFactor * kpStormMultiplier).toFixed(1)
  );

  // Ionizing dose in mSv/day rises during solar particle / flare events on weakly shielded worlds
  const flareBoostFactor =
    weather.xrayFluxWm2 >= 1e-4
      ? 2.6
      : weather.xrayFluxWm2 >= 1e-5
        ? 1.55
        : 1 + weather.kpIndex * 0.04;
  const shieldingAttenuation = 1 - Math.min(0.95, (model.atmoShieldPct * 0.6 + model.magShieldPct * 0.4) / 100);
  const ionizingDoseMsvPerDay = Number(
    Math.max(0.004, model.gcrBaselineMsvDay * (1 + (flareBoostFactor - 1) * shieldingAttenuation)).toFixed(3)
  );

  let uvCategoryFr = 'Faible';
  let uvCategoryEn = 'Low';
  if (surfaceUvIndex >= 11) {
    uvCategoryFr = 'Extrême';
    uvCategoryEn = 'Extreme';
  } else if (surfaceUvIndex >= 8) {
    uvCategoryFr = 'Très Élevé';
    uvCategoryEn = 'Very High';
  } else if (surfaceUvIndex >= 6) {
    uvCategoryFr = 'Élevé';
    uvCategoryEn = 'High';
  } else if (surfaceUvIndex >= 3) {
    uvCategoryFr = 'Modéré';
    uvCategoryEn = 'Moderate';
  }

  let riskLevel: SurfaceRadiationProfile['riskLevel'] = 'low';
  if (ionizingDoseMsvPerDay >= 5 || surfaceUvIndex >= 22) riskLevel = 'extreme';
  else if (ionizingDoseMsvPerDay >= 1.1 || surfaceUvIndex >= 9) riskLevel = 'high';
  else if (ionizingDoseMsvPerDay >= 0.3 || surfaceUvIndex >= 4) riskLevel = 'moderate';

  const suitRecommendationFr =
    riskLevel === 'extreme'
      ? 'Sortie EVA proscrite hors abri blindé (>15 g/cm² polyéthylène-eau) ; visière dorée UV-C opaque obligatoire.'
      : riskLevel === 'high'
        ? 'Scaphandre EVA multicouche avec visière filtrante UV totale et limitation de sortie lors des éruptions M/X.'
        : riskLevel === 'moderate'
          ? 'Protection standard avec visière anti-UV et suivi dosimétrique continu pendant les travaux de surface.'
          : 'Exposition nominale : protection standard de combinaison spatiale ou atmosphérique suffisante.';

  const suitRecommendationEn =
    riskLevel === 'extreme'
      ? 'EVA prohibited without heavy storm shelter (>15 g/cm² polyethylene/water); opaque gold UV-C visor mandatory.'
      : riskLevel === 'high'
        ? 'Multi-layer EVA suit with full UV-C filtering visor and flare-shelter protocol during M/X events.'
        : riskLevel === 'moderate'
          ? 'Standard EVA visor shielding and continuous personal dosimetry monitoring recommended.'
          : 'Nominal radiation load: standard spacesuit or natural planetary shielding is sufficient.';

  return {
    bodyId: key,
    bodyNameFr: model.nameFr,
    bodyNameEn: model.nameEn,
    distanceAu: model.distanceAu,
    surfaceUvIndex,
    uvCategoryFr,
    uvCategoryEn,
    solarIrradianceWm2,
    ionizingDoseMsvPerDay,
    atmosphereShieldingPct: model.atmoShieldPct,
    magnetosphereShieldingPct: model.magShieldPct,
    shieldingSummaryFr: model.shieldingFr,
    shieldingSummaryEn: model.shieldingEn,
    suitRecommendationFr,
    suitRecommendationEn,
    riskLevel,
  };
}
