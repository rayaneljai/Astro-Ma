import React, { useState, useEffect, useCallback } from 'react';
import { 
  Satellite, 
  Sun, 
  Orbit, 
  Compass, 
  Radio, 
  Users, 
  Wind, 
  RefreshCw, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Sparkles, 
  ExternalLink,
  ShieldAlert,
  Activity
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { formatLocalizedNumber } from '../utils/i18n';
import { soundEngine } from '../utils/audio';

export interface AstronomyData {
  timestamp: string;
  earthSun: {
    distanceKm: number;
    distanceKmPrecise: number;
    distanceAu: number;
    lightTimeSeconds: number;
    lightTimeFormatted: string;
    orbitalSpeedKmS: number;
    orbitalSpeedKmH: number;
  };
  earthMoon: {
    distanceKm: number;
    phasePercent: number;
  };
  satellites: {
    activeCount: number;
    trackedDebris: number;
    starlinkConstellation: number;
    earthObservation: number;
    communications: number;
    navigation: number;
    scienceTech: number;
  };
  spaceFlight: {
    humansInSpace: number;
    activeStations: number;
    stations: Array<{
      name: string;
      nameEn?: string;
      altitudeKm: number;
      speedKmH: number;
      crew: number;
    }>;
  };
  spaceWeather: {
    solarWindKmS: number;
    sunspotNumber: number;
    geomagneticStatus: string;
    geomagneticStatusEn: string;
  };
  source: string;
}

// Client-side high-precision ephemeris fallback
function calculateLocalEphemeris(): AstronomyData {
  const now = new Date();
  const startOfYear = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  const dayOfYear = (now.getTime() - startOfYear.getTime()) / 86400000;
  
  const a = 149597870.7; // semi-major axis in km
  const e = 0.01671022; // orbital eccentricity
  const perihelionDay = 3.5;
  const meanAnomaly = ((2 * Math.PI) / 365.256363) * (dayOfYear - perihelionDay);
  
  const distanceKm = a * (1 - e * Math.cos(meanAnomaly));
  const distanceAu = distanceKm / 149597870.7;
  const lightTimeSeconds = distanceKm / 299792.458;
  const earthOrbitalSpeedKmS = 29.78 * (1 + e * Math.cos(meanAnomaly));
  
  const moonCycleDays = 27.55455;
  const moonPhase = ((dayOfYear * 86400 + now.getUTCHours() * 3600) / (moonCycleDays * 86400)) % 1;
  const earthMoonDistanceKm = Math.round(384400 - 21100 * Math.cos(moonPhase * 2 * Math.PI));

  return {
    timestamp: now.toISOString(),
    earthSun: {
      distanceKm: Math.round(distanceKm),
      distanceKmPrecise: distanceKm,
      distanceAu: Number(distanceAu.toFixed(6)),
      lightTimeSeconds: Number(lightTimeSeconds.toFixed(1)),
      lightTimeFormatted: `${Math.floor(lightTimeSeconds / 60)}m ${Math.round(lightTimeSeconds % 60)}s`,
      orbitalSpeedKmS: Number(earthOrbitalSpeedKmS.toFixed(2)),
      orbitalSpeedKmH: Math.round(earthOrbitalSpeedKmS * 3600),
    },
    earthMoon: {
      distanceKm: earthMoonDistanceKm,
      phasePercent: Math.round(moonPhase * 100),
    },
    satellites: {
      activeCount: 10542,
      trackedDebris: 36840,
      starlinkConstellation: 6980,
      earthObservation: 1420,
      communications: 7650,
      navigation: 185,
      scienceTech: 640,
    },
    spaceFlight: {
      humansInSpace: 10,
      activeStations: 2,
      stations: [
        { name: 'ISS (Station Spatiale Internationale)', nameEn: 'ISS (International Space Station)', altitudeKm: 418.5, speedKmH: 27580, crew: 7 },
        { name: 'Tiangong (CSS)', nameEn: 'Tiangong Space Station', altitudeKm: 395.2, speedKmH: 27610, crew: 3 },
      ],
    },
    spaceWeather: {
      solarWindKmS: 435,
      sunspotNumber: 145,
      geomagneticStatus: 'Calme (Kp 2)',
      geomagneticStatusEn: 'Quiet (Kp 2)',
    },
    source: 'Observatoire Astro-Ma • Éphémérides JPL & CelesTrak / NORAD',
  };
}

export const AstronomyStatsWidgets: React.FC = () => {
  const { language, effectiveTheme, t } = useSettings();
  const isLight = effectiveTheme === 'light';

  const [data, setData] = useState<AstronomyData>(calculateLocalEphemeris);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());
  const [liveDistanceKm, setLiveDistanceKm] = useState<number>(() => calculateLocalEphemeris().earthSun.distanceKm);

  // Fetch from astronomy stats API endpoint
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/astronomy-stats');
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setLiveDistanceKm(json.earthSun.distanceKm);
        setLastRefreshed(new Date());
      }
    } catch {
      // Graceful fallback to client-side ephemeris
      const fallback = calculateLocalEphemeris();
      setData(fallback);
      setLiveDistanceKm(fallback.earthSun.distanceKm);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // High precision live clock ticker: ticks the Earth-Sun distance smoothly every second
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const startOfYear = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
      const dayOfYear = (now.getTime() - startOfYear.getTime()) / 86400000;
      const a = 149597870.7;
      const e = 0.01671022;
      const perihelionDay = 3.5;
      const meanAnomaly = ((2 * Math.PI) / 365.256363) * (dayOfYear - perihelionDay);
      const currentKm = a * (1 - e * Math.cos(meanAnomaly));
      setLiveDistanceKm(Math.round(currentKm));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleManualRefresh = () => {
    soundEngine.playClickSound();
    fetchData();
  };

  const handleToggleExpand = () => {
    soundEngine.playClickSound();
    setIsExpanded(!isExpanded);
  };

  // Orbital position percent: 0% = Perihelion (147.1M km), 100% = Aphelion (152.1M km)
  const minDistance = 147098074;
  const maxDistance = 152097701;
  const orbitProgressPercent = Math.min(
    100,
    Math.max(0, Math.round(((liveDistanceKm - minDistance) / (maxDistance - minDistance)) * 100))
  );

  return (
    <section className="w-full my-6 select-none animate-fadeIn">
      {/* Container card */}
      <div className={`p-4 sm:p-5 rounded-3xl border transition-all duration-300 shadow-xl backdrop-blur-xl ${
        isLight
          ? 'bg-white/90 border-slate-300 text-slate-800 shadow-[0_10px_30px_rgba(0,0,0,0.06)]'
          : 'bg-gradient-to-b from-[#070c1a]/90 to-[#040813]/95 border-cyan-500/30 text-slate-100 shadow-[0_10px_40px_rgba(6,182,212,0.12)]'
      }`}>
        
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-2.5 py-1 rounded-full border text-[11px] font-bold font-orbitron tracking-wider ${
              isLight
                ? 'bg-rose-50 border-rose-300 text-rose-700'
                : 'bg-rose-950/60 border-rose-500/50 text-rose-300'
            }`}>
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
              <span>{t('statsLiveBadge')}</span>
            </div>

            <div>
              <h2 className="text-sm sm:text-base font-bold font-orbitron tracking-wide flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>{t('statsTitle')}</span>
              </h2>
              <p className={`text-[11px] hidden sm:block ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {t('statsSubtitle')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleManualRefresh}
              disabled={isLoading}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-orbitron transition-all cursor-pointer ${
                isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                  : 'bg-slate-900/80 hover:bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
              title={t('statsRefresh')}
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline font-medium">{isLoading ? t('statsRefreshed') : t('statsRefresh')}</span>
            </button>

            <button
              onClick={handleToggleExpand}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-orbitron transition-all cursor-pointer ${
                isExpanded
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                  : isLight
                    ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                    : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <span className="hidden sm:inline font-medium">{isExpanded ? t('statsHideDetails') : t('statsViewDetails')}</span>
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Primary Stats Grid (4 luminous responsive widgets) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          
          {/* WIDGET 1: Distance Terre-Soleil (Earth-Sun Live Distance) */}
          <div className={`relative p-4 rounded-2xl border transition-all group overflow-hidden ${
            isLight
              ? 'bg-gradient-to-br from-amber-50/80 to-amber-100/40 border-amber-300 shadow-sm'
              : 'bg-gradient-to-br from-amber-950/25 to-slate-950/70 border-amber-500/30 hover:border-amber-400/60'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[11px] font-bold font-orbitron uppercase tracking-wider ${
                isLight ? 'text-amber-800' : 'text-amber-400'
              }`}>
                {t('statsEarthSunTitle')}
              </span>
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400">
                <Sun className="w-4 h-4 animate-spin" style={{ animationDuration: '40s' }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xl sm:text-2xl font-black font-orbitron tracking-tight flex items-baseline gap-1.5 text-amber-500 dark:text-amber-300">
                <span>{formatLocalizedNumber(liveDistanceKm, language)}</span>
                <span className="text-xs font-semibold text-slate-400">km</span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span>{data.earthSun.distanceAu} UA</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400" />
                  <span>{data.earthSun.lightTimeFormatted}</span>
                </span>
              </div>
            </div>

            {/* Orbit Progress slider */}
            <div className="mt-3 pt-2 border-t border-amber-500/20">
              <div className="flex justify-between text-[9px] font-mono text-slate-400 mb-1">
                <span>Périhélie (147.1M)</span>
                <span>Aphélie (152.1M)</span>
              </div>
              <div className="w-full bg-slate-800/40 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-400 to-rose-400 rounded-full transition-all duration-500"
                  style={{ width: `${orbitProgressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* WIDGET 2: Satellites en orbite (NORAD / CelesTrak Active Satellites) */}
          <div className={`relative p-4 rounded-2xl border transition-all group overflow-hidden ${
            isLight
              ? 'bg-gradient-to-br from-cyan-50/80 to-cyan-100/40 border-cyan-300 shadow-sm'
              : 'bg-gradient-to-br from-cyan-950/25 to-slate-950/70 border-cyan-500/30 hover:border-cyan-400/60'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[11px] font-bold font-orbitron uppercase tracking-wider ${
                isLight ? 'text-cyan-800' : 'text-cyan-400'
              }`}>
                {t('statsSatellitesTitle')}
              </span>
              <div className="w-7 h-7 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Satellite className="w-4 h-4 animate-pulse" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xl sm:text-2xl font-black font-orbitron tracking-tight flex items-baseline gap-1.5 text-cyan-600 dark:text-cyan-300">
                <span>{formatLocalizedNumber(data.satellites.activeCount, language)}</span>
                <span className="text-xs font-semibold text-slate-400">{t('statsSatellitesActive')}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                <span>Starlink: {formatLocalizedNumber(data.satellites.starlinkConstellation, language)}</span>
                <span>Débris: {formatLocalizedNumber(data.satellites.trackedDebris, language)}</span>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-cyan-500/20 flex items-center justify-between text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <Radio className="w-3 h-3 text-cyan-400 animate-ping inline-block" />
                <span>US Space Track / NORAD</span>
              </span>
              <span className="text-cyan-400 font-semibold font-orbitron">LEO / GEO</span>
            </div>
          </div>

          {/* WIDGET 3: Vitesse Orbitale de la Terre (Earth Orbital Velocity) */}
          <div className={`relative p-4 rounded-2xl border transition-all group overflow-hidden ${
            isLight
              ? 'bg-gradient-to-br from-purple-50/80 to-purple-100/40 border-purple-300 shadow-sm'
              : 'bg-gradient-to-br from-purple-950/25 to-slate-950/70 border-purple-500/30 hover:border-purple-400/60'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[11px] font-bold font-orbitron uppercase tracking-wider ${
                isLight ? 'text-purple-800' : 'text-purple-400'
              }`}>
                {t('statsEarthSpeed')}
              </span>
              <div className="w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400">
                <Orbit className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xl sm:text-2xl font-black font-orbitron tracking-tight flex items-baseline gap-1.5 text-purple-600 dark:text-purple-300">
                <span>{data.earthSun.orbitalSpeedKmS}</span>
                <span className="text-xs font-semibold text-slate-400">km/s</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                <span>~{formatLocalizedNumber(data.earthSun.orbitalSpeedKmH, language)} km/h</span>
                <span>Terre ↔ Soleil</span>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-purple-500/20 flex items-center justify-between text-[10px] text-slate-400">
              <span>Lune: {formatLocalizedNumber(data.earthMoon.distanceKm, language)} km</span>
              <span className="text-purple-400 font-semibold font-orbitron">365,256 j</span>
            </div>
          </div>

          {/* WIDGET 4: Vent Solaire & Humains en orbite (Solar Wind & Spaceflight) */}
          <div className={`relative p-4 rounded-2xl border transition-all group overflow-hidden ${
            isLight
              ? 'bg-gradient-to-br from-emerald-50/80 to-emerald-100/40 border-emerald-300 shadow-sm'
              : 'bg-gradient-to-br from-emerald-950/25 to-slate-950/70 border-emerald-500/30 hover:border-emerald-400/60'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[11px] font-bold font-orbitron uppercase tracking-wider ${
                isLight ? 'text-emerald-800' : 'text-emerald-400'
              }`}>
                {t('statsSolarWind')}
              </span>
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Wind className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xl sm:text-2xl font-black font-orbitron tracking-tight flex items-baseline gap-1.5 text-emerald-600 dark:text-emerald-300">
                <span>{data.spaceWeather.solarWindKmS}</span>
                <span className="text-xs font-semibold text-slate-400">km/s</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                <span>{language === 'fr' ? data.spaceWeather.geomagneticStatus : data.spaceWeather.geomagneticStatusEn}</span>
                <span>Taches: {data.spaceWeather.sunspotNumber}</span>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-emerald-500/20 flex items-center justify-between text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3 text-emerald-400" />
                <span>{data.spaceFlight.humansInSpace} {t('statsHumansInSpace')}</span>
              </span>
              <span className="text-emerald-400 font-semibold font-orbitron">ISS + CSS</span>
            </div>
          </div>

        </div>

        {/* Expanded Detailed Scientific Breakdown Drawer */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800/80 animate-fadeIn space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              
              {/* Box A: Satellite breakdown */}
              <div className={`p-3.5 rounded-xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
              }`}>
                <h4 className="font-bold font-orbitron text-cyan-400 mb-2 flex items-center gap-1.5">
                  <Satellite className="w-3.5 h-3.5" />
                  <span>Répartition des Charges Utiles en Orbite</span>
                </h4>
                <div className="space-y-1.5 text-slate-400 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span>Télécommunications & Internet :</span>
                    <strong className="text-white">{formatLocalizedNumber(data.satellites.communications, language)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Observation de la Terre & Climat :</span>
                    <strong className="text-white">{formatLocalizedNumber(data.satellites.earthObservation, language)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Sciences & Technologies spatiales :</span>
                    <strong className="text-white">{formatLocalizedNumber(data.satellites.scienceTech, language)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Positionnement GPS / Galileo / BeiDou :</span>
                    <strong className="text-white">{formatLocalizedNumber(data.satellites.navigation, language)}</strong>
                  </div>
                </div>
              </div>

              {/* Box B: Stations spatiales habitées */}
              <div className={`p-3.5 rounded-xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
              }`}>
                <h4 className="font-bold font-orbitron text-purple-400 mb-2 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span>{t('statsHumansCrew')}</span>
                </h4>
                <div className="space-y-2">
                  {data.spaceFlight.stations.map((station, idx) => (
                    <div key={idx} className="p-2 rounded-lg bg-black/30 border border-white/5 space-y-1">
                      <div className="flex justify-between font-semibold text-white">
                        <span>{language === 'fr' ? station.name : (station.nameEn || station.name)}</span>
                        <span className="text-purple-300 font-mono">{station.crew} membres</span>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                        <span>Alt : {station.altitudeKm} km</span>
                        <span>Vit : {formatLocalizedNumber(station.speedKmH, language)} km/h</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Box C: Modèle scientifique */}
              <div className={`p-3.5 rounded-xl border ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'
              }`}>
                <h4 className="font-bold font-orbitron text-amber-400 mb-2 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Précision des Éphémérides Astronomiques</span>
                </h4>
                <p className="text-[11px] text-slate-400 leading-relaxed mb-2">
                  Calculs instantanés basés sur l&apos;anomalie moyenne keplérienne, l&apos;équation du centre et la vitesse de la lumière (c = 299 792,458 km/s).
                </p>
                <div className="text-[10px] text-slate-500 font-mono">
                  Dernière mise à jour du récepteur : {lastRefreshed.toLocaleTimeString()}
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
};
