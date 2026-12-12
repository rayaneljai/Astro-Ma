import React, { useCallback, useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Activity,
  Flame,
  RefreshCw,
  ShieldAlert,
  Sun,
  Wind,
} from 'lucide-react';
import {
  fetchLiveSpaceWeather,
  LiveSpaceWeatherReport,
} from '../services/spaceWeatherService';
import { soundEngine } from '../utils/audio';

interface SolarWeatherForecastWidgetProps {
  isLight: boolean;
  isEn?: boolean;
}

export const SolarWeatherForecastWidget: React.FC<SolarWeatherForecastWidgetProps> = ({
  isLight,
  isEn = false,
}) => {
  const [report, setReport] = useState<LiveSpaceWeatherReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [chartMetric, setChartMetric] = useState<'kp' | 'flare'>('kp');

  const loadWeather = useCallback(async (force = false) => {
    setLoading(true);
    try {
      const next = await fetchLiveSpaceWeather(force);
      setReport(next);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWeather(false);
  }, [loadWeather]);

  const statusTone =
    report?.statusLevel === 'severe'
      ? 'text-rose-400 border-rose-500/45 bg-rose-950/30'
      : report?.statusLevel === 'strong'
        ? 'text-amber-400 border-amber-500/45 bg-amber-950/25'
        : report?.statusLevel === 'moderate'
          ? 'text-yellow-400 border-yellow-500/40 bg-yellow-950/20'
          : 'text-emerald-400 border-emerald-500/35 bg-emerald-950/20';

  return (
    <section
      aria-label={isEn ? 'Solar Weather Forecast' : 'Prévisions Météo Solaire'}
      className={`mb-6 rounded-2xl border p-4 sm:p-5 transition-colors ${
        isLight
          ? 'bg-white border-slate-200 text-slate-900 shadow-sm'
          : 'bg-[#0b101d] border-slate-800 text-slate-100'
      }`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-amber-400">
            <Sun className="w-3.5 h-3.5" />
            <span>{isEn ? 'Solar Weather Forecast' : 'Prévisions Météo Solaire (Direct)'}</span>
            {report && (
              <span className="text-slate-500">· {report.sourceLabel}</span>
            )}
          </div>
          <h3 className="text-sm sm:text-base font-bold font-orbitron mt-0.5">
            {isEn
              ? 'Real-Time Solar Flares & Geomagnetic Storm Levels'
              : 'Éruptions Solaires & Orages Géomagnétiques (Indice Kp)'}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`inline-flex rounded-xl p-1 border ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-950 border-slate-800'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setChartMetric('kp');
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold cursor-pointer ${
                chartMetric === 'kp'
                  ? 'bg-amber-500 text-slate-950'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
              }`}
            >
              {isEn ? 'Kp Storm Trend' : 'Indice Kp'}
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setChartMetric('flare');
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold cursor-pointer ${
                chartMetric === 'flare'
                  ? 'bg-cyan-500 text-slate-950'
                  : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-white'
              }`}
            >
              {isEn ? 'X-Ray Flares' : 'Éruptions X'}
            </button>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              soundEngine.playClickSound();
              void loadWeather(true);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-mono font-semibold cursor-pointer ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-500'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? '...' : isEn ? 'Refresh' : 'Actualiser'}</span>
          </button>
        </div>
      </div>

      {/* Main Content Split: Live Telemetry Cards + Trend Line Chart */}
      {report ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4 items-center">
          {/* Left Metrics */}
          <div className="lg:col-span-5 space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div
                className={`p-3 rounded-xl border font-mono tabular-nums ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 uppercase">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isEn ? 'Solar Flare Class' : 'Classe Éruption X'}</span>
                </div>
                <div className="text-xl font-bold text-amber-400 mt-1">
                  {report.xrayClass}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Radio {report.radioBlackoutScale} · Tempête {report.solarStormScale}
                </div>
              </div>

              <div
                className={`p-3 rounded-xl border font-mono tabular-nums ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 uppercase">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isEn ? 'Geomagnetic Kp' : 'Orage Géomagnétique'}</span>
                </div>
                <div className="text-xl font-bold text-cyan-400 mt-1">
                  Kp {report.kpIndex.toFixed(1)}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  Échelle NOAA {report.geomagneticScale}
                </div>
              </div>

              <div
                className={`p-3 rounded-xl border font-mono tabular-nums ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 uppercase">
                  <Wind className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{isEn ? 'Solar Wind' : 'Vent Solaire'}</span>
                </div>
                <div className="text-base font-bold mt-1">
                  {report.solarWindSpeedKms} km/s
                </div>
              </div>

              <div
                className={`p-3 rounded-xl border font-mono tabular-nums ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 uppercase">
                  <Sun className="w-3.5 h-3.5 text-yellow-400" />
                  <span>{isEn ? '1 AU UV Baseline' : 'Indice UV Orbital (1 UA)'}</span>
                </div>
                <div className="text-base font-bold text-yellow-400 mt-1">
                  UV {report.solarUvBaselineIndex}
                </div>
              </div>
            </div>

            <div className={`p-3 rounded-xl border text-xs ${isLight ? 'bg-amber-50 border-amber-200 text-slate-800' : statusTone}`}>
              <div className="flex items-center gap-1.5 font-orbitron font-bold uppercase text-[11px] mb-1">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>{isEn ? report.statusLabelEn : report.statusLabelFr}</span>
              </div>
              <p className={`leading-relaxed text-[11px] ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>
                {isEn ? report.forecastSummaryEn : report.forecastSummaryFr}
              </p>
            </div>
          </div>

          {/* Right Line Chart Trend */}
          <div className="lg:col-span-7">
            <div
              className={`rounded-xl border p-3.5 ${
                isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
                <span>
                  {chartMetric === 'kp'
                    ? isEn
                      ? 'Geomagnetic Storm Level (Kp 0–9)'
                      : 'Tendance de l’activité géomagnétique (Kp 0–9)'
                    : isEn
                      ? 'Solar X-Ray Flare Intensity Score (0–100)'
                      : 'Intensité des éruptions solaires X (indice normalisé)'}
                </span>
                <span>UTC</span>
              </div>
              <div className="h-[195px] w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <LineChart
                    data={report.trendSeries}
                    margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={isLight ? '#e2e8f0' : '#1e293b'}
                    />
                    <XAxis
                      dataKey="timeLabel"
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      stroke="#475569"
                    />
                    <YAxis
                      domain={chartMetric === 'kp' ? [0, 9] : [0, 100]}
                      tick={{ fontSize: 10, fill: '#94a3b8' }}
                      stroke="#475569"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isLight ? '#ffffff' : '#090d16',
                        borderColor: isLight ? '#cbd5e1' : '#334155',
                        borderRadius: '0.75rem',
                        fontSize: '11px',
                      }}
                    />
                    {chartMetric === 'kp' ? (
                      <Line
                        type="monotone"
                        dataKey="kpIndex"
                        name={isEn ? 'Kp Index' : 'Indice Kp'}
                        stroke="#f59e0b"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: '#f59e0b' }}
                        activeDot={{ r: 5 }}
                      />
                    ) : (
                      <Line
                        type="monotone"
                        dataKey="flareIntensityScore"
                        name={isEn ? 'Flare Intensity' : 'Éruption X'}
                        stroke="#06b6d4"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: '#06b6d4' }}
                        activeDot={{ r: 5 }}
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-8 text-center text-xs font-mono text-slate-400">
          {isEn ? 'Fetching live NOAA SWPC solar telemetry...' : 'Synchronisation avec la télémétrie solaire NOAA SWPC...'}
        </div>
      )}
    </section>
  );
};
