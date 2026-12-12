export interface PlanetaryWeatherTrendPoint {
  timeLabel: string;
  tempC: number;
  windKmh: number;
  pressureIndex: number;
}

export interface PlanetaryWeatherSnapshot {
  planetId: string;
  stationCode: string;
  updatedAtIso: string;
  tempC: number;
  tempMin24hC: number;
  tempMax24hC: number;
  pressureBar: number;
  pressureLabelFr: string;
  pressureLabelEn: string;
  windKmh: number;
  windGustKmh: number;
  windPatternFr: string;
  windPatternEn: string;
  aerosolOpacityPct: number;
  solarRadiationWm2: number;
  conditionFr: string;
  conditionEn: string;
  advisoryFr: string;
  advisoryEn: string;
  history: PlanetaryWeatherTrendPoint[];
}

interface WeatherBaselineConfig {
  stationCode: string;
  baseTempC: number;
  tempSwingC: number;
  basePressureBar: number;
  pressureLabelFr: string;
  pressureLabelEn: string;
  baseWindKmh: number;
  windVarianceKmh: number;
  windPatternFr: string;
  windPatternEn: string;
  aerosolOpacityPct: number;
  solarRadiationWm2: number;
  conditionFr: string;
  conditionEn: string;
  advisoryFr: string;
  advisoryEn: string;
}

const PLANET_WEATHER_BASELINES: Record<string, WeatherBaselineConfig> = {
  mercury: {
    stationCode: 'MER-CALORIS-01',
    baseTempC: 178,
    tempSwingC: 245,
    basePressureBar: 0.000000000001,
    pressureLabelFr: '< 10⁻¹² bar (Exosphère)',
    pressureLabelEn: '< 10⁻¹² bar (Exosphere)',
    baseWindKmh: 0,
    windVarianceKmh: 0,
    windPatternFr: 'Aucun vent atmosphérique · Vent solaire direct',
    windPatternEn: 'Zero atmospheric wind · Direct solar wind flux',
    aerosolOpacityPct: 1,
    solarRadiationWm2: 9080,
    conditionFr: 'Choc radiatif diurne extrême',
    conditionEn: 'Extreme daytime radiative glare',
    advisoryFr: 'Bouclier thermique multicouche obligatoire : 430 °C au zénith.',
    advisoryEn: 'Multi-layer thermal shielding mandatory: 430 °C at subsolar noon.',
  },
  venus: {
    stationCode: 'VEN-MAXWELL-04',
    baseTempC: 465,
    tempSwingC: 6,
    basePressureBar: 92.1,
    pressureLabelFr: '92,1 bar (Écrasante)',
    pressureLabelEn: '92.1 bar (Crushing)',
    baseWindKmh: 360,
    windVarianceKmh: 35,
    windPatternFr: 'Super-rotation nuageuse Est → Ouest',
    windPatternEn: 'East-to-West upper cloud super-rotation',
    aerosolOpacityPct: 96,
    solarRadiationWm2: 2601,
    conditionFr: 'Dôme CO₂ dense · Brume H₂SO₄',
    conditionEn: 'Dense CO₂ dome · H₂SO₄ cloud deck',
    advisoryFr: 'Pression équivalente à 900 m sous les océans terrestres.',
    advisoryEn: 'Surface pressure equals 900 m depth beneath Earth oceans.',
  },
  earth: {
    stationCode: 'TER-LEO-SYNOP',
    baseTempC: 15,
    tempSwingC: 7,
    basePressureBar: 1.013,
    pressureLabelFr: '1 013 hPa (1,01 bar)',
    pressureLabelEn: '1,013 hPa (1.01 bar)',
    baseWindKmh: 28,
    windVarianceKmh: 22,
    windPatternFr: 'Courants-jets troposphériques modérés',
    windPatternEn: 'Moderate tropospheric jet streams',
    aerosolOpacityPct: 34,
    solarRadiationWm2: 1361,
    conditionFr: 'Cycle tempéré · Couverture partielle',
    conditionEn: 'Temperate cycle · Scattered cloud cover',
    advisoryFr: 'Conditions atmosphériques nominales pour l’observation optique.',
    advisoryEn: 'Nominal atmospheric window for optical sky observation.',
  },
  mars: {
    stationCode: 'MAR-JEZERO-MET',
    baseTempC: -55,
    tempSwingC: 48,
    basePressureBar: 0.0061,
    pressureLabelFr: '6,1 hPa (0,006 bar CO₂)',
    pressureLabelEn: '6.1 hPa (0.006 bar CO₂)',
    baseWindKmh: 72,
    windVarianceKmh: 46,
    windPatternFr: 'Rafales poussiéreuses d’oxyde de fer',
    windPatternEn: 'Iron-oxide dust convective gusts',
    aerosolOpacityPct: 62,
    solarRadiationWm2: 589,
    conditionFr: 'Brume de poussière · Givre nocturne',
    conditionEn: 'Suspended dust haze · Nocturnal frost',
    advisoryFr: 'Nettoyage électrostatique des panneaux solaires recommandé.',
    advisoryEn: 'Electrostatic dust clearing advised on solar arrays.',
  },
  jupiter: {
    stationCode: 'JUP-GTR-SONDE',
    baseTempC: -145,
    tempSwingC: 12,
    basePressureBar: 1.0,
    pressureLabelFr: '1,0 bar (Strate NH₃)',
    pressureLabelEn: '1.0 bar (NH₃ Cloud Deck)',
    baseWindKmh: 540,
    windVarianceKmh: 110,
    windPatternFr: 'Vortex anticyclonique Grande Tache Rouge',
    windPatternEn: 'Great Red Spot anticyclonic shear winds',
    aerosolOpacityPct: 91,
    solarRadiationWm2: 50.5,
    conditionFr: 'Orages d’ammoniac & éclairs géants',
    conditionEn: 'Ammonia superstorms & megabolt lightning',
    advisoryFr: 'Turbulence convective extrême et ceintures radiatives intenses.',
    advisoryEn: 'Severe convective shear and intense Jovian radiation belts.',
  },
  saturn: {
    stationCode: 'SAT-HEXAGONE-06',
    baseTempC: -178,
    tempSwingC: 10,
    basePressureBar: 1.0,
    pressureLabelFr: '1,0 bar (Strate H₂/He)',
    pressureLabelEn: '1.0 bar (H₂/He Deck)',
    baseWindKmh: 1620,
    windVarianceKmh: 180,
    windPatternFr: 'Courant équatorial supersonique + Vortex polaire',
    windPatternEn: 'Supersonic equatorial jet + North hexagon',
    aerosolOpacityPct: 84,
    solarRadiationWm2: 14.8,
    conditionFr: 'Bourrasques rapides sous voile doré',
    conditionEn: 'High-speed equatorial gales under golden haze',
    advisoryFr: 'Vents équatoriaux dépassant 1 600 km/h dans la haute troposphère.',
    advisoryEn: 'Equatorial winds exceed 1,600 km/h in upper troposphere.',
  },
  uranus: {
    stationCode: 'URA-MIRANDA-OBS',
    baseTempC: -197,
    tempSwingC: 14,
    basePressureBar: 1.0,
    pressureLabelFr: '1,0 bar (Brume CH₄)',
    pressureLabelEn: '1.0 bar (CH₄ Haze)',
    baseWindKmh: 840,
    windVarianceKmh: 95,
    windPatternFr: 'Vents zonaux glacials sur axe incliné 98°',
    windPatternEn: 'Frigid zonal winds on 98° tilted axis',
    aerosolOpacityPct: 71,
    solarRadiationWm2: 3.69,
    conditionFr: 'Brouillard cryogénique cyan calme',
    conditionEn: 'Calm cryogenic cyan methane mist',
    advisoryFr: 'Atmosphère la plus froide mesurée : pics minimaux à -224 °C.',
    advisoryEn: 'Coldest planetary atmosphere measured: minimums near -224 °C.',
  },
  neptune: {
    stationCode: 'NEP-TRITON-MET',
    baseTempC: -201,
    tempSwingC: 9,
    basePressureBar: 1.0,
    pressureLabelFr: '1,0 bar (Glaces méthane)',
    pressureLabelEn: '1.0 bar (Methane Clouds)',
    baseWindKmh: 1980,
    windVarianceKmh: 210,
    windPatternFr: 'Vents supersoniques records du Système solaire',
    windPatternEn: 'Fastest supersonic winds in the Solar System',
    aerosolOpacityPct: 78,
    solarRadiationWm2: 1.51,
    conditionFr: 'Tempête supersonique & cirrus de méthane',
    conditionEn: 'Supersonic storm streaks & methane cirrus',
    advisoryFr: 'Bourrasques dépassant Mach 1,6 entraînées par la chaleur interne.',
    advisoryEn: 'Supersonic gusts exceeding Mach 1.6 driven by internal heat.',
  },
};

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Simulated real-time planetary weather API returning live meteorological conditions
 * and a 12-step historical telemetry series for Recharts visualization.
 */
export async function fetchSimulatedPlanetWeather(
  planetId: string,
  refreshSalt: number = 0
): Promise<PlanetaryWeatherSnapshot> {
  // Simulate realistic lightweight async API fetch latency
  await new Promise((resolve) => setTimeout(resolve, 140));

  const cfg = PLANET_WEATHER_BASELINES[planetId] || PLANET_WEATHER_BASELINES.earth;
  const now = new Date();
  const timeBucket = Math.floor(now.getTime() / 60000) + refreshSalt * 7;

  const history: PlanetaryWeatherTrendPoint[] = [];
  for (let i = 11; i >= 0; i--) {
    const stepSeed = timeBucket - i + planetId.charCodeAt(0) * 13;
    const wave = Math.sin((11 - i) * 0.55 + refreshSalt * 0.6);
    const jitterT = (seededNoise(stepSeed) - 0.5) * 0.28;
    const jitterW = (seededNoise(stepSeed + 99) - 0.5) * 0.35;

    const pointTemp = Math.round(cfg.baseTempC + wave * (cfg.tempSwingC * 0.45) + jitterT * cfg.tempSwingC);
    const rawWind =
      cfg.baseWindKmh === 0
        ? 0
        : Math.max(
            4,
            Math.round(cfg.baseWindKmh + Math.cos((11 - i) * 0.6 + refreshSalt) * (cfg.windVarianceKmh * 0.6) + jitterW * cfg.windVarianceKmh)
          );

    const pressureOsc =
      cfg.basePressureBar < 0.001
        ? Number((cfg.basePressureBar * (1 + wave * 0.04)).toExponential(2))
        : Number((cfg.basePressureBar * (1 + wave * 0.025 + (seededNoise(stepSeed + 41) - 0.5) * 0.02)).toFixed(3));

    const label = i === 0 ? 'Live' : `-${i}h`;
    history.push({
      timeLabel: label,
      tempC: pointTemp,
      windKmh: rawWind,
      pressureIndex: Number.isFinite(pressureOsc) ? pressureOsc : cfg.basePressureBar,
    });
  }

  const latest = history[history.length - 1];
  const temps = history.map((h) => h.tempC);
  const tempMin24hC = Math.min(...temps);
  const tempMax24hC = Math.max(...temps);

  return {
    planetId,
    stationCode: cfg.stationCode,
    updatedAtIso: now.toISOString(),
    tempC: latest.tempC,
    tempMin24hC,
    tempMax24hC,
    pressureBar: cfg.basePressureBar,
    pressureLabelFr: cfg.pressureLabelFr,
    pressureLabelEn: cfg.pressureLabelEn,
    windKmh: latest.windKmh,
    windGustKmh: latest.windKmh === 0 ? 0 : Math.round(latest.windKmh * 1.18),
    windPatternFr: cfg.windPatternFr,
    windPatternEn: cfg.windPatternEn,
    aerosolOpacityPct: cfg.aerosolOpacityPct,
    solarRadiationWm2: cfg.solarRadiationWm2,
    conditionFr: cfg.conditionFr,
    conditionEn: cfg.conditionEn,
    advisoryFr: cfg.advisoryFr,
    advisoryEn: cfg.advisoryEn,
    history,
  };
}
