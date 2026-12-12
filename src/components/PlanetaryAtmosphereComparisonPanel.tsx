import React, { useState, useEffect } from 'react';
import { Wind, Gauge, ShieldCheck, ArrowLeftRight } from 'lucide-react';
import { PLANETS_DATA, PlanetData } from '../data/solarSystemData';
import {
  PLANET_ATMOSPHERIC_PROFILES,
  PlanetAtmosphereProfile,
} from '../data/planetaryAtmosphereCsaData';
import { soundEngine } from '../utils/audio';

interface PlanetaryAtmosphereComparisonPanelProps {
  planet: PlanetData;
  isLight: boolean;
  isEn: boolean;
  onSelectPlanet: (planetId: string) => void;
}

export const PlanetaryAtmosphereComparisonPanel: React.FC<
  PlanetaryAtmosphereComparisonPanelProps
> = ({ planet, isLight, isEn, onSelectPlanet }) => {
  const [comparePlanetId, setComparePlanetId] = useState<string>(
    planet.id === 'earth' ? 'mars' : 'earth'
  );

  useEffect(() => {
    if (comparePlanetId === planet.id) {
      setComparePlanetId(planet.id === 'earth' ? 'mars' : 'earth');
    }
  }, [planet.id, comparePlanetId]);

  const activeAtmo: PlanetAtmosphereProfile =
    PLANET_ATMOSPHERIC_PROFILES[planet.id] || PLANET_ATMOSPHERIC_PROFILES.earth;
  const compareAtmo: PlanetAtmosphereProfile =
    PLANET_ATMOSPHERIC_PROFILES[comparePlanetId] || PLANET_ATMOSPHERIC_PROFILES.earth;
  const comparePlanet =
    PLANETS_DATA.find((p) => p.id === comparePlanetId) || PLANETS_DATA[2];

  const activeName = isEn ? planet.name : planet.frenchName;
  const compareName = isEn ? comparePlanet.name : comparePlanet.frenchName;

  const renderStackedBar = (profile: PlanetAtmosphereProfile) => (
    <div className="w-full h-4 rounded-lg overflow-hidden flex border border-black/15">
      {profile.gases.map((gas) => (
        <div
          key={gas.formula}
          style={{
            width: `${Math.max(gas.percent, 2.5)}%`,
            backgroundColor: gas.color,
          }}
          title={`${gas.formula}: ${gas.percent}%`}
          className="h-full transition-all duration-300"
        />
      ))}
    </div>
  );

  return (
    <div
      className={`p-5 rounded-2xl border shadow-xl ${
        isLight
          ? 'bg-white border-sky-200'
          : 'bg-slate-900/80 border-sky-500/30'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
              isLight
                ? 'bg-sky-100 border-sky-300 text-sky-700'
                : 'bg-sky-950/80 border-sky-500/40 text-sky-300'
            }`}
          >
            <Wind className="w-4 h-4" />
          </div>
          <div>
            <h4
              className={`text-xs font-orbitron font-bold uppercase tracking-wider ${
                isLight ? 'text-sky-800' : 'text-sky-300'
              }`}
            >
              {isEn
                ? 'Comparative Atmospheric Composition'
                : 'Composition Atmosphérique Comparée'}
            </h4>
            <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {isEn ? activeAtmo.regimeEn : activeAtmo.regimeFr}
            </p>
          </div>
        </div>

        {/* Comparison Target Selector */}
        <div className="flex items-center gap-2">
          <ArrowLeftRight className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <label className={`text-[11px] font-orbitron ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            {isEn ? 'Compare:' : 'Comparer à :'}
          </label>
          <select
            value={comparePlanetId}
            onChange={(e) => {
              soundEngine.playClickSound();
              setComparePlanetId(e.target.value);
            }}
            aria-label={isEn ? 'Compare atmosphere with' : 'Comparer atmosphère avec'}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-orbitron cursor-pointer ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-800'
                : 'bg-slate-950 border-slate-700 text-slate-200'
            }`}
          >
            {PLANETS_DATA.filter((p) => p.id !== planet.id).map((p) => (
              <option key={p.id} value={p.id}>
                {isEn ? p.name : p.frenchName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Selected Planet Breakdown vs Reference Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mb-5">
        {/* Active Planet Card */}
        <div
          className={`p-3.5 rounded-xl border ${
            isLight
              ? 'bg-sky-50/70 border-sky-200'
              : 'bg-slate-950/75 border-sky-500/35'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-orbitron text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: planet.colors.primary }}
              />
              <span className={isLight ? 'text-slate-900' : 'text-white'}>
                {activeName}
              </span>
            </span>
            <span
              className={`text-[11px] font-mono tabular-nums px-2 py-0.5 rounded ${
                isLight ? 'bg-white text-sky-800 border border-sky-200' : 'bg-sky-950 text-sky-300 border border-sky-700/50'
              }`}
            >
              {activeAtmo.surfacePressureBar}
            </span>
          </div>

          {renderStackedBar(activeAtmo)}

          <div className="mt-2.5 space-y-1.5">
            {activeAtmo.gases.map((gas) => (
              <div
                key={gas.formula}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: gas.color }}
                  />
                  <span className="font-mono font-bold text-[11px]">
                    {gas.formula}
                  </span>
                  <span className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    {isEn ? gas.nameEn : gas.nameFr}
                  </span>
                </div>
                <span className={`font-mono tabular-nums font-bold text-[11px] ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                  {gas.percent}%
                </span>
              </div>
            ))}
          </div>

          <div
            className={`mt-3 pt-2.5 border-t grid grid-cols-2 gap-2 text-[11px] ${
              isLight ? 'border-sky-200 text-slate-600' : 'border-slate-800 text-slate-400'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="truncate" title={isEn ? activeAtmo.pressureScaleNoteEn : activeAtmo.pressureScaleNoteFr}>
                {isEn ? activeAtmo.pressureScaleNoteEn : activeAtmo.pressureScaleNoteFr}
              </span>
            </div>
            <div className="flex items-center justify-end gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="font-mono tabular-nums">
                {isEn ? 'Shield' : 'Écran'}: {activeAtmo.shieldingScore}/100
              </span>
            </div>
          </div>
        </div>

        {/* Comparison Planet Card */}
        <div
          className={`p-3.5 rounded-xl border ${
            isLight
              ? 'bg-slate-50 border-slate-200'
              : 'bg-slate-950/60 border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-orbitron text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: comparePlanet.colors.primary }}
              />
              <span className={isLight ? 'text-slate-900' : 'text-slate-200'}>
                {compareName}
              </span>
            </span>
            <span
              className={`text-[11px] font-mono tabular-nums px-2 py-0.5 rounded ${
                isLight ? 'bg-white text-slate-700 border border-slate-300' : 'bg-slate-900 text-slate-300 border border-slate-700'
              }`}
            >
              {compareAtmo.surfacePressureBar}
            </span>
          </div>

          {renderStackedBar(compareAtmo)}

          <div className="mt-2.5 space-y-1.5">
            {compareAtmo.gases.map((gas) => (
              <div
                key={gas.formula}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: gas.color }}
                  />
                  <span className="font-mono font-bold text-[11px]">
                    {gas.formula}
                  </span>
                  <span className={`text-[11px] ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                    {isEn ? gas.nameEn : gas.nameFr}
                  </span>
                </div>
                <span className={`font-mono tabular-nums font-bold text-[11px] ${isLight ? 'text-slate-800' : 'text-slate-200'}`}>
                  {gas.percent}%
                </span>
              </div>
            ))}
          </div>

          <p
            className={`mt-3 pt-2.5 border-t text-[11px] leading-relaxed ${
              isLight ? 'border-slate-200 text-slate-600' : 'border-slate-800 text-slate-400'
            }`}
          >
            {isEn ? activeAtmo.greenhouseNoteEn : activeAtmo.greenhouseNoteFr}
          </p>
        </div>
      </div>

      {/* All 8 Planets Quick Atmospheric Spectrum Matrix */}
      <div>
        <div
          className={`text-[11px] font-orbitron font-bold uppercase tracking-wider mb-2 ${
            isLight ? 'text-slate-600' : 'text-slate-400'
          }`}
        >
          {isEn
            ? 'Solar System Atmospheric Matrix (click planet to inspect)'
            : 'Panorama atmosphérique du Système solaire (cliquer pour ouvrir)'}
        </div>
        <div className="space-y-1.5">
          {PLANETS_DATA.map((p) => {
            const prof = PLANET_ATMOSPHERIC_PROFILES[p.id];
            if (!prof) return null;
            const isSelected = p.id === planet.id;
            const topGas = prof.gases[0];
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  onSelectPlanet(p.id);
                }}
                className={`w-full grid grid-cols-12 items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? isLight
                      ? 'bg-sky-100 border-sky-400'
                      : 'bg-sky-950/70 border-sky-400/70'
                    : isLight
                    ? 'bg-slate-50 border-slate-200 hover:border-sky-300'
                    : 'bg-slate-950/50 border-slate-800/80 hover:border-sky-500/40'
                }`}
              >
                <div className="col-span-3 flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: p.colors.primary }}
                  />
                  <span
                    className={`text-[11px] font-orbitron font-bold truncate ${
                      isLight ? 'text-slate-800' : 'text-slate-100'
                    }`}
                  >
                    {isEn ? p.name : p.frenchName}
                  </span>
                </div>
                <div className="col-span-5">
                  <div className="w-full h-2.5 rounded overflow-hidden flex">
                    {prof.gases.map((g) => (
                      <div
                        key={g.formula}
                        style={{
                          width: `${Math.max(g.percent, 2.5)}%`,
                          backgroundColor: g.color,
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div
                  className={`col-span-4 text-right font-mono tabular-nums text-[10px] truncate ${
                    isLight ? 'text-slate-600' : 'text-slate-300'
                  }`}
                >
                  {topGas.formula} {topGas.percent}% · {prof.surfacePressureBar.split(' ')[0]}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
