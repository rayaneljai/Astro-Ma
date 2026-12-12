import React, { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  CloudSun,
  Gauge,
  RefreshCw,
  Sun,
  Thermometer,
  TrendingUp,
  Wind,
  LayoutGrid,
} from 'lucide-react';
import { PlanetData } from '../data/solarSystemData';
import {
  PlanetaryWeatherSnapshot,
  fetchSimulatedPlanetWeather,
} from '../services/planetaryWeatherMockApi';
import { soundEngine } from '../utils/audio';

interface PlanetaryWeatherDashboardProps {
  planet: PlanetData;
  isLight: boolean;
  isEn: boolean;
}

export const PlanetaryWeatherDashboard: React.FC<PlanetaryWeatherDashboardProps> = ({
  planet,
  isLight,
  isEn,
}) => {
  const [weather, setWeather] = useState<PlanetaryWeatherSnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshCount, setRefreshCount] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'live' | 'trend'>('live');
  const [trendSeries, setTrendSeries] = useState<'both' | 'temp' | 'wind'>('both');

  const loadWeather = useCallback(async () => {
    setLoading(true);
    try {
      const snapshot = await fetchSimulatedPlanetWeather(planet.id, refreshCount);
      setWeather(snapshot);
    } finally {
      setLoading(false);
    }
  }, [planet.id, refreshCount]);

  useEffect(() => {
    void loadWeather();
  }, [loadWeather]);

  const planetName = isEn ? planet.name : planet.frenchName;

  return (
    <section
      aria-label={isEn ? `${planetName} Live Weather Dashboard` : `Météo Planétaire · ${planetName}`}
      className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
        isLight
          ? 'bg-white/95 border-slate-200 text-slate-900 shadow-sm'
          : 'bg-slate-900/75 border-slate-800 text-slate-100'
      }`}
    >
      {/* Header + View Mode Toggle (Live Dashboard vs Recharts Historical Trend) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-cyan-500">
            <CloudSun className="w-3.5 h-3.5" />
            <span>{isEn ? 'Planetary Weather Telemetry' : 'Station Météo Planétaire'}</span>
            {weather && (
              <>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="text-slate-400">{weather.stationCode}</span>
              </>
            )}
          </div>
          <h3 className="text-sm sm:text-base font-bold font-orbitron mt-1">
            {isEn
              ? `Atmospheric Conditions — ${planetName}`
              : `Conditions Atmosphériques — ${planetName}`}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Toggle: Live Weather vs Historical Recharts Trend */}
          <div
            className={`inline-flex rounded-xl p-1 border ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-950 border-slate-800'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setViewMode('live');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold cursor-pointer transition-colors ${
                viewMode === 'live'
                  ? isLight
                    ? 'bg-white text-cyan-700 shadow-xs border border-cyan-200'
                    : 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/40'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{isEn ? 'Live Weather' : 'Météo Direct'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setViewMode('trend');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold cursor-pointer transition-colors ${
                viewMode === 'trend'
                  ? isLight
                    ? 'bg-white text-amber-700 shadow-xs border border-amber-200'
                    : 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{isEn ? 'Historical Trend' : 'Courbe Historique'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setRefreshCount((prev) => prev + 1);
            }}
            disabled={loading}
            title={isEn ? 'Fetch updated simulated telemetry' : 'Actualiser la télémétrie'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-mono font-semibold cursor-pointer transition-colors disabled:opacity-50 ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-700 hover:border-cyan-500'
                : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-cyan-400'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
            <span className="hidden sm:inline">{isEn ? 'Refresh' : 'Actualiser'}</span>
          </button>
        </div>
      </div>

      {/* Loading / Weather Content */}
      {loading && !weather ? (
        <div className="py-10 text-center text-xs font-mono text-slate-400">
          {isEn
            ? `Polling meteorological telemetry from ${planetName}...`
            : `Réception de la télémétrie météo depuis ${planetName}...`}
        </div>
      ) : weather ? (
        viewMode === 'live' ? (
          <div className="pt-4 space-y-4">
            {/* Condition Headline Strip */}
            <div
              className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
              }`}
            >
              <div>
                <div className="text-xs font-orbitron font-bold text-cyan-500">
                  {isEn ? weather.conditionEn : weather.conditionFr}
                </div>
                <div className={`text-xs mt-0.5 ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  {isEn ? weather.advisoryEn : weather.advisoryFr}
                </div>
              </div>
              <div className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                UTC {weather.updatedAtIso.slice(11, 19)}
              </div>
            </div>

            {/* 4 Real-Time Meteorological Telemetry Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
              <div
                className={`p-3.5 rounded-xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-orbitron text-slate-400 uppercase">
                  <Thermometer className="w-3.5 h-3.5 text-rose-400" />
                  <span>{isEn ? 'Surface Temp' : 'Température'}</span>
                </div>
                <div className="text-xl font-bold mt-1.5 text-rose-400">
                  {weather.tempC} °C
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Min {weather.tempMin24hC} °C · Max {weather.tempMax24hC} °C
                </div>
              </div>

              <div
                className={`p-3.5 rounded-xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-orbitron text-slate-400 uppercase">
                  <Gauge className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isEn ? 'Pressure' : 'Pression Atm.'}</span>
                </div>
                <div className="text-sm sm:text-base font-bold mt-1.5">
                  {isEn ? weather.pressureLabelEn : weather.pressureLabelFr}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {isEn
                    ? `Cloud / Dust Opacity ${weather.aerosolOpacityPct}%`
                    : `Opacité nuages/poussière ${weather.aerosolOpacityPct}%`}
                </div>
              </div>

              <div
                className={`p-3.5 rounded-xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-orbitron text-slate-400 uppercase">
                  <Wind className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isEn ? 'Wind Speed' : 'Vitesse Vents'}</span>
                </div>
                <div className="text-xl font-bold mt-1.5 text-cyan-400">
                  {weather.windKmh.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km/h
                </div>
                <div className="text-[11px] text-slate-400 mt-1 truncate">
                  {weather.windGustKmh > 0
                    ? `${isEn ? 'Gusts' : 'Rafales'} ${weather.windGustKmh} km/h`
                    : isEn
                    ? 'Airless vacuum'
                    : 'Vide spatial'}
                </div>
              </div>

              <div
                className={`p-3.5 rounded-xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-orbitron text-slate-400 uppercase">
                  <Sun className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isEn ? 'Solar Flux' : 'Irradiance'}</span>
                </div>
                <div className="text-xl font-bold mt-1.5 text-emerald-400">
                  {weather.solarRadiationWm2.toLocaleString(isEn ? 'en-US' : 'fr-FR')} W/m²
                </div>
                <div className="text-[11px] text-slate-400 mt-1 truncate">
                  {isEn ? weather.windPatternEn : weather.windPatternFr}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Recharts Historical Trend Line Chart Mode */
          <div className="pt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono text-slate-400">
                {isEn
                  ? '12-Hour Simulated Meteorological Trend (Temperature & Wind)'
                  : 'Évolution Météorologique sur 12h (Température & Vents)'}
              </span>

              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                {(
                  [
                    { id: 'both', labelFr: 'Temp + Vents', labelEn: 'Temp + Wind' },
                    { id: 'temp', labelFr: 'Température', labelEn: 'Temperature' },
                    { id: 'wind', labelFr: 'Vents', labelEn: 'Wind' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setTrendSeries(s.id);
                    }}
                    className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                      trendSeries === s.id
                        ? isLight
                          ? 'bg-amber-50 border-amber-400 text-amber-800 font-bold'
                          : 'bg-amber-950/70 border-amber-400 text-amber-300 font-bold'
                        : isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-600'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {isEn ? s.labelEn : s.labelFr}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart
                  data={weather.history}
                  margin={{ top: 10, right: 16, left: 0, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isLight ? '#e2e8f0' : '#1e293b'}
                  />
                  <XAxis
                    dataKey="timeLabel"
                    stroke={isLight ? '#64748b' : '#94a3b8'}
                    tick={{ fontSize: 11 }}
                  />
                  {(trendSeries === 'both' || trendSeries === 'temp') && (
                    <YAxis
                      yAxisId="temp"
                      stroke="#fb7185"
                      tick={{ fontSize: 11 }}
                      unit="°C"
                    />
                  )}
                  {(trendSeries === 'both' || trendSeries === 'wind') && (
                    <YAxis
                      yAxisId="wind"
                      orientation={trendSeries === 'both' ? 'right' : 'left'}
                      stroke="#38bdf8"
                      tick={{ fontSize: 11 }}
                      unit=" km/h"
                    />
                  )}
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isLight ? '#ffffff' : '#0f172a',
                      borderColor: isLight ? '#cbd5e1' : '#334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />

                  {(trendSeries === 'both' || trendSeries === 'temp') && (
                    <Line
                      yAxisId="temp"
                      type="monotone"
                      dataKey="tempC"
                      name={isEn ? 'Temperature (°C)' : 'Température (°C)'}
                      stroke="#fb7185"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                  )}

                  {(trendSeries === 'both' || trendSeries === 'wind') && (
                    <Line
                      yAxisId="wind"
                      type="monotone"
                      dataKey="windKmh"
                      name={isEn ? 'Wind Speed (km/h)' : 'Vitesse des vents (km/h)'}
                      stroke="#38bdf8"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )
      ) : null}
    </section>
  );
};
