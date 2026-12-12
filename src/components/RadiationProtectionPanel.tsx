import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  RefreshCw,
  Shield,
  ShieldAlert,
  Sun,
  Zap,
} from 'lucide-react';
import {
  computeSurfaceRadiationProfile,
  fetchLiveSpaceWeather,
  getActiveSurfacePlanet,
  LiveSpaceWeatherReport,
  RADIATION_BODY_MODELS,
  setActiveSurfacePlanet,
} from '../services/spaceWeatherService';
import { soundEngine } from '../utils/audio';

interface RadiationProtectionPanelProps {
  isLight: boolean;
  isEn: boolean;
}

export const RadiationProtectionPanel: React.FC<RadiationProtectionPanelProps> = ({
  isLight,
  isEn,
}) => {
  const [selectedSurfaceId, setSelectedSurfaceId] = useState<string>(() =>
    getActiveSurfacePlanet()
  );
  const [weather, setWeather] = useState<LiveSpaceWeatherReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadSpaceWeather = useCallback(async (force = false) => {
    setLoading(true);
    try {
      const report = await fetchLiveSpaceWeather(force);
      setWeather(report);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSpaceWeather(false);
  }, [loadSpaceWeather]);

  // Listen in real time if user focuses another body in SolarSystem3D or SurfaceExploration3D
  useEffect(() => {
    const syncSurface = (evt: Event) => {
      const bodyId = (evt as CustomEvent<{ bodyId?: string }>).detail?.bodyId;
      if (bodyId && RADIATION_BODY_MODELS[bodyId]) {
        setSelectedSurfaceId(bodyId);
      } else {
        setSelectedSurfaceId(getActiveSurfacePlanet());
      }
    };
    window.addEventListener('astroma:surface-selected', syncSurface);
    return () => window.removeEventListener('astroma:surface-selected', syncSurface);
  }, []);

  const surfaceProfile = weather
    ? computeSurfaceRadiationProfile(selectedSurfaceId, weather)
    : null;

  const uvGaugeRatio = surfaceProfile
    ? Math.min(100, Math.round((surfaceProfile.surfaceUvIndex / 40) * 100))
    : 0;

  const riskTone =
    surfaceProfile?.riskLevel === 'extreme'
      ? 'text-rose-400 border-rose-500/50 bg-rose-950/30'
      : surfaceProfile?.riskLevel === 'high'
        ? 'text-amber-400 border-amber-500/45 bg-amber-950/25'
        : surfaceProfile?.riskLevel === 'moderate'
          ? 'text-yellow-400 border-yellow-500/40 bg-yellow-950/20'
          : 'text-emerald-400 border-emerald-500/40 bg-emerald-950/20';

  return (
    <section
      aria-label={isEn ? 'Radiation Protection & Surface UV Index' : 'Protection contre les radiations'}
      className="space-y-5"
    >
      {/* Surface Selection & Telemetry Header */}
      <div
        className={`p-5 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
          isLight ? 'bg-white border-amber-200 shadow-sm' : 'bg-slate-950/90 border-yellow-500/35'
        }`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
            <Shield className="w-4 h-4" />
            <span>
              {isEn
                ? 'Active 3D Surface Radiation Dosimetry'
                : 'Dosimétrie Radiative · Surface Active 3D'}
            </span>
          </div>
          <h3 className={`text-lg sm:text-xl font-orbitron font-bold mt-1 ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {isEn
              ? 'Protection Against Solar UV & Cosmic Radiation'
              : 'Protection contre les Radiations & Indice UV de Surface'}
          </h3>
          <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            {isEn
              ? 'Synced dynamically with the planetary surface selected in the 3D simulation and live NOAA SWPC solar weather.'
              : 'Synchronisé dynamiquement avec la surface sélectionnée dans la simulation 3D et la météo spatiale NOAA en direct.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={RADIATION_BODY_MODELS[selectedSurfaceId] ? selectedSurfaceId : 'mars'}
            onChange={(e) => {
              soundEngine.playClickSound();
              const next = e.target.value;
              setSelectedSurfaceId(next);
              setActiveSurfacePlanet(next);
            }}
            aria-label={isEn ? 'Select simulated planetary surface' : 'Surface sélectionnée'}
            className={`px-3 py-2 rounded-xl border text-xs font-orbitron font-semibold cursor-pointer ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-900'
                : 'bg-slate-900 border-slate-700 text-slate-100'
            }`}
          >
            {Object.entries(RADIATION_BODY_MODELS).map(([id, model]) => (
              <option key={id} value={id}>
                {isEn ? model.nameEn : model.nameFr} ({model.distanceAu} UA)
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              soundEngine.playClickSound();
              void loadSpaceWeather(true);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-mono cursor-pointer ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-amber-500'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isEn ? 'Sync API' : 'Actualiser API'}</span>
          </button>
        </div>
      </div>

      {/* Main Telemetry Grid */}
      {weather && surfaceProfile ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Primary UV Index Hero Card */}
          <div
            className={`lg:col-span-5 p-6 rounded-2xl border space-y-4 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-slate-400">
                {isEn ? surfaceProfile.bodyNameEn : surfaceProfile.bodyNameFr} · {surfaceProfile.distanceAu} UA
              </span>
              <span className="text-xs font-mono text-amber-400">
                {weather.sourceLabel} · {weather.xrayClass}
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <div className="text-4xl sm:text-5xl font-black font-orbitron tabular-nums text-yellow-400">
                UV {surfaceProfile.surfaceUvIndex}
              </div>
              <div className="text-sm font-orbitron font-bold uppercase text-amber-400">
                ({isEn ? surfaceProfile.uvCategoryEn : surfaceProfile.uvCategoryFr})
              </div>
            </div>

            {/* UV Gauge Meter */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>0 (Protection totale)</span>
                <span>40+ (Sans bouclier / Mercure)</span>
              </div>
              <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${uvGaugeRatio}%`,
                    background:
                      surfaceProfile.surfaceUvIndex >= 11
                        ? 'linear-gradient(90deg, #f59e0b, #ef4444, #d946ef)'
                        : surfaceProfile.surfaceUvIndex >= 6
                          ? 'linear-gradient(90deg, #eab308, #f97316)'
                          : 'linear-gradient(90deg, #10b981, #eab308)',
                  }}
                />
              </div>
            </div>

            {/* Secondary Radiative Stats */}
            <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs font-mono tabular-nums">
              <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <div className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-yellow-400" />
                  <span>{isEn ? 'Solar Irradiance' : 'Flux Solaire'}</span>
                </div>
                <div className="text-sm font-bold mt-1">{surfaceProfile.solarIrradianceWm2} W/m²</div>
              </div>

              <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <div className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-rose-400" />
                  <span>{isEn ? 'Ionizing Dose' : 'Dose Ionisante'}</span>
                </div>
                <div className="text-sm font-bold text-rose-400 mt-1">
                  {surfaceProfile.ionizingDoseMsvPerDay} mSv/j
                </div>
              </div>
            </div>
          </div>

          {/* Shielding Breakdown & EVA Suit Protocol */}
          <div className="lg:col-span-7 space-y-4">
            <div
              className={`p-5 rounded-2xl border space-y-4 ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
              }`}
            >
              <h4 className={`text-sm font-orbitron font-bold flex items-center gap-2 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>
                  {isEn
                    ? 'Planetary Natural Shielding & Solar Storm Modifiers'
                    : 'Boucliers Naturels de Surface & Météo Spatiale En Direct'}
                </span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono tabular-nums">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">
                      {isEn ? 'Atmospheric / Ozone Absorption' : 'Atténuation Atmosphérique (UV)'}
                    </span>
                    <span className="font-bold text-cyan-400">{surfaceProfile.atmosphereShieldingPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-cyan-400 rounded-full transition-all"
                      style={{ width: `${surfaceProfile.atmosphereShieldingPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-400">
                      {isEn ? 'Magnetospheric Deflection' : 'Déflexion Magnétosphérique'}
                    </span>
                    <span className="font-bold text-emerald-400">{surfaceProfile.magnetosphereShieldingPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 rounded-full transition-all"
                      style={{ width: `${surfaceProfile.magnetosphereShieldingPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                {isEn ? surfaceProfile.shieldingSummaryEn : surfaceProfile.shieldingSummaryFr}
              </p>

              <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px] pt-2 border-t border-slate-800/40">
                <div>
                  <div className="text-slate-400">Kp Live</div>
                  <div className="font-bold text-cyan-400">Kp {weather.kpIndex} ({weather.geomagneticScale})</div>
                </div>
                <div>
                  <div className="text-slate-400">{isEn ? 'X-Ray Flare' : 'Éruption X'}</div>
                  <div className="font-bold text-amber-400">{weather.xrayClass}</div>
                </div>
                <div>
                  <div className="text-slate-400">{isEn ? 'Solar Wind' : 'Vent Solaire'}</div>
                  <div className="font-bold">{weather.solarWindSpeedKms} km/s</div>
                </div>
              </div>
            </div>

            {/* Suit Shielding Protocol Banner */}
            <div className={`p-5 rounded-2xl border ${isLight ? 'bg-amber-50 border-amber-300 text-slate-900' : riskTone}`}>
              <div className="flex items-center gap-2 font-orbitron font-bold text-xs uppercase tracking-wider mb-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>
                  {isEn
                    ? 'Astronaut EVA Suit & Radiation Shielding Protocol'
                    : 'Protocole Scaphandre EVA & Protection Radiologique'}
                </span>
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-800' : 'text-slate-100'}`}>
                {isEn ? surfaceProfile.suitRecommendationEn : surfaceProfile.suitRecommendationFr}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-10 text-center text-xs font-mono text-slate-400">
          {isEn ? 'Calculating live radiation profile...' : 'Calcul du profil radiatif de surface en cours...'}
        </div>
      )}
    </section>
  );
};
