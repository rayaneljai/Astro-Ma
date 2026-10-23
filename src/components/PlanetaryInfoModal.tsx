import React, { useState } from 'react';
import { 
  ArrowLeft, 
  ExternalLink, 
  Compass, 
  Thermometer, 
  Clock, 
  Calendar, 
  Orbit, 
  Moon as MoonIcon, 
  Wind, 
  Sparkles,
  Maximize2
} from 'lucide-react';
import { PLANETS_DATA } from '../data/solarSystemData';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import { PlanetaryInfographicView } from './PlanetaryInfographicView';

interface PlanetaryInfoModalProps {
  onBack: () => void;
  onExploreSurface?: (planetId: string) => void;
}

export const PlanetaryInfoModal: React.FC<PlanetaryInfoModalProps> = ({
  onBack,
  onExploreSurface,
}) => {
  const { language, t, effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [selectedPlanetId, setSelectedPlanetId] = useState<string>('mercury');
  const [showFullImage, setShowFullImage] = useState<boolean>(false);

  const currentPlanet = PLANETS_DATA.find((p) => p.id === selectedPlanetId) || PLANETS_DATA[0];

  const planetDisplayName = isEn ? currentPlanet.name : currentPlanet.frenchName;
  const planetTypeLabel = isEn 
    ? (currentPlanet.type === 'tellurique' ? t('typeTerrestrial') : currentPlanet.type === 'gazeuse' ? t('typeGasGiant') : t('typeIceGiant'))
    : (currentPlanet.type === 'tellurique' ? 'Planète tellurique (rocheuse)' : currentPlanet.type === 'gazeuse' ? 'Géante gazeuse' : 'Géante de glaces');
  
  const distanceStr = isEn 
    ? (currentPlanet.distanceFromEarthStrEn || currentPlanet.distanceFromEarthStr.replace('De', 'From').replace('à', 'to').replace('millions de km', 'million km').replace('milliards de km', 'billion km').replace('milliard de km', 'billion km').replace('Notre berceau spatial', 'Our home cradle'))
    : currentPlanet.distanceFromEarthStr;

  const surfaceDesc = isEn
    ? (currentPlanet.surfaceFeaturesEn || currentPlanet.surfaceFeatures)
    : currentPlanet.surfaceFeatures;

  const yearStr = isEn
    ? (currentPlanet.yearDurationEn || currentPlanet.yearDuration.replace('jours terrestres', 'Earth days').replace('années terrestres', 'Earth years').replace('jours', 'days'))
    : currentPlanet.yearDuration;

  const dayStr = isEn
    ? (currentPlanet.dayDurationEn || currentPlanet.dayDuration.replace('jours terrestres', 'Earth days').replace('heures', 'hours').replace('minutes', 'minutes').replace('secondes', 'seconds'))
    : currentPlanet.dayDuration;

  const sizeRatioStr = isEn
    ? (currentPlanet.diameterRatioEn || currentPlanet.diameterRatio.replace('de la taille de la Terre', 'size of Earth').replace('fois la taille de la Terre', 'times size of Earth').replace('fois plus petite que la Terre', 'times smaller than Earth').replace('Taille de référence', 'Reference size'))
    : currentPlanet.diameterRatio;

  const highlightsList = isEn && currentPlanet.highlightsEn
    ? currentPlanet.highlightsEn
    : currentPlanet.highlights;

  const csaUrl = isEn
    ? (currentPlanet.ascUrlEn || currentPlanet.ascUrl.replace('/fra/', '/eng/').replace('/systeme-solaire/', '/astronomy/solar-system/'))
    : currentPlanet.ascUrl;

  return (
    <div className="w-full flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      
      {/* Top Bar with back to menu */}
      <div className={`flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b ${
        isLight ? 'border-slate-300' : 'border-red-900/40'
      }`}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md ${
              isLight 
                ? 'bg-white/90 border-slate-300 text-slate-800 hover:border-red-500 hover:text-red-600'
                : 'bg-slate-900/80 border-slate-700/80 hover:border-red-400 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-red-400 group-hover:-translate-x-1 transition-transform" />
            <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">{t('backToMenu')}</span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <span className="text-xs font-bold tracking-widest text-red-400 uppercase font-orbitron">{t('infoSectionTag')}</span>
            <h2 className={`text-lg sm:text-xl font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {t('infoTitle')}
            </h2>
          </div>
        </div>

        {/* Agence Spatiale Canadienne attribution tag */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs ${
          isLight ? 'bg-red-50 border-red-300 text-red-800' : 'bg-red-950/50 border-red-500/30 text-red-200'
        }`}>
          <Sparkles className="w-3.5 h-3.5 text-red-400" />
          <span>{t('infoCsaBadge')}</span>
        </div>
      </div>

      {/* Educational definition of a planet */}
      <div className={`mb-6 p-5 sm:p-6 rounded-2xl border shadow-xl backdrop-blur-md ${
        isLight
          ? 'bg-gradient-to-r from-red-50 via-white to-red-50 border-red-200'
          : 'bg-gradient-to-r from-red-950/70 via-slate-900/90 to-red-950/70 border-red-500/40'
      }`}>
        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-red-950 border border-red-400/50 flex items-center justify-center text-red-300 shrink-0 mt-0.5">
            <Orbit className="w-5 h-5" />
          </div>
          <div>
            <h3 className={`text-xs font-bold uppercase tracking-widest font-orbitron mb-2 ${
              isLight ? 'text-red-700' : 'text-red-300'
            }`}>
              {t('planetDefTitle')}
            </h3>
            <p className={`text-xs sm:text-sm leading-relaxed font-normal ${
              isLight ? 'text-slate-700' : 'text-slate-200'
            }`}>
              {t('planetDefText')}
            </p>
          </div>
        </div>
      </div>

      {/* Planetary selector bar (horizontal scrollable pills) */}
      <div className="flex items-center gap-2 pb-3 mb-6 overflow-x-auto no-scrollbar">
        {PLANETS_DATA.map((planet) => {
          const isSelected = planet.id === selectedPlanetId;
          const label = isEn ? planet.name : planet.frenchName;
          return (
            <button
              key={planet.id}
              onClick={() => {
                soundEngine.playClickSound();
                setSelectedPlanetId(planet.id);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-orbitron text-xs font-semibold tracking-wider uppercase whitespace-nowrap transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-red-600 text-white border-red-400 glow-red shadow-lg scale-105'
                  : isLight
                    ? 'bg-white text-slate-700 border-slate-300 hover:border-red-400 hover:bg-red-50'
                    : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:border-red-500/50 hover:bg-slate-800/80'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: planet.colors.primary }}
              />
              {label}
            </button>
          );
        })}
      </div>

      {/* Main Sheet Layout: Left infographic + Right scientific details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Official Infographic Poster from CSA (Localized dynamically in EN or FR) */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          <PlanetaryInfographicView 
            planet={currentPlanet} 
            language={language}
            onExpandLightbox={() => setShowFullImage(true)}
          />

          <p className="text-[11px] text-slate-400 italic text-center">
            {t('sourceCsa')}
          </p>
        </div>

        {/* Right Column: Key facts, metrics, and "En savoir plus" link */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          
          {/* Card: Header of planet */}
          <div className={`p-6 rounded-2xl border backdrop-blur-md shadow-xl ${
            isLight
              ? 'bg-white/95 border-red-200'
              : 'bg-slate-900/80 border-red-500/30'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase font-orbitron tracking-widest text-red-500 font-bold">
                {planetTypeLabel}
              </span>
              <span className={`text-xs font-orbitron ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                {t('distanceFromEarth')} {distanceStr}
              </span>
            </div>

            <h3 className={`text-3xl font-black font-orbitron tracking-wide ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {planetDisplayName}
            </h3>
            <p className={`text-sm mt-2 leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              {surfaceDesc}
            </p>

            {onExploreSurface && (
              <div className={`mt-4 pt-3 border-t flex items-center justify-between ${
                isLight ? 'border-slate-200' : 'border-slate-800'
              }`}>
                <span className={`text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{t('wantToExplore')}</span>
                <button
                  onClick={() => {
                    soundEngine.playWarpSound();
                    onExploreSurface(currentPlanet.id);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600/80 hover:bg-blue-500 border border-blue-400 text-white text-xs font-orbitron font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-md glow-blue"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>{t('view360Surface')}</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className={`p-3.5 rounded-xl border backdrop-blur-sm ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
            }`}>
              <div className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                <Calendar className="w-3.5 h-3.5 text-red-400" />
                <span>{t('metricRevolution')}</span>
              </div>
              <div className={`text-sm font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>{yearStr}</div>
            </div>

            <div className={`p-3.5 rounded-xl border backdrop-blur-sm ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
            }`}>
              <div className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                <Clock className="w-3.5 h-3.5 text-red-400" />
                <span>{t('metricRotation')}</span>
              </div>
              <div className={`text-sm font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>{dayStr}</div>
            </div>

            <div className={`p-3.5 rounded-xl border backdrop-blur-sm ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
            }`}>
              <div className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                <Thermometer className="w-3.5 h-3.5 text-red-400" />
                <span>{t('metricTemperature')}</span>
              </div>
              <div className={`text-sm font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>{currentPlanet.avgTemp}</div>
            </div>

            <div className={`p-3.5 rounded-xl border backdrop-blur-sm ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
            }`}>
              <div className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                <MoonIcon className="w-3.5 h-3.5 text-red-400" />
                <span>{t('metricMoons')}</span>
              </div>
              <div className={`text-sm font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {currentPlanet.moonsCount} {t('metricMoonsCount')}
              </div>
            </div>

            <div className={`p-3.5 rounded-xl border backdrop-blur-sm ${
              isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
            }`}>
              <div className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                <Orbit className="w-3.5 h-3.5 text-red-400" />
                <span>{t('metricSizeRatio')}</span>
              </div>
              <div className={`text-sm font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>{sizeRatioStr}</div>
            </div>

            {currentPlanet.windSpeed && (
              <div className={`p-3.5 rounded-xl border backdrop-blur-sm ${
                isLight ? 'bg-white border-slate-200' : 'bg-slate-900/60 border-slate-800'
              }`}>
                <div className={`flex items-center gap-1.5 text-xs font-orbitron mb-1 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  <Wind className="w-3.5 h-3.5 text-red-400" />
                  <span>{t('metricWinds')}</span>
                </div>
                <div className={`text-sm font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {isEn ? (currentPlanet.windSpeedEn || currentPlanet.windSpeed) : currentPlanet.windSpeed}
                </div>
              </div>
            )}
          </div>

          {/* Highlights & Facts */}
          <div className={`p-5 rounded-2xl border backdrop-blur-md ${
            isLight ? 'bg-white/95 border-slate-200' : 'bg-slate-900/70 border-slate-800'
          }`}>
            <h4 className="text-xs font-bold text-red-400 uppercase tracking-widest font-orbitron mb-3">
              {t('keyHighlights')}
            </h4>
            <ul className="space-y-2">
              {highlightsList.map((hl, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span className={isLight ? 'text-slate-700' : 'text-slate-300'}>{hl}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* "En savoir plus" button redirecting to Canadian Space Agency official site in a new tab */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-red-950/80 via-slate-900/90 to-red-950/80 border-2 border-red-500/70 shadow-xl glow-red flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xs font-orbitron font-semibold text-red-300 uppercase tracking-wider">
                {t('officialResources')}
              </div>
              <div className="text-sm font-bold text-white mt-0.5">
                {t('consultOfficialDossier')} {planetDisplayName} {t('onCsaWebsite')}
              </div>
            </div>

            <a
              href={csaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => soundEngine.playClickSound()}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-orbitron font-bold text-xs uppercase tracking-widest transition-all cursor-pointer shadow-lg hover:scale-105 shrink-0 glow-red"
            >
              <span>{t('learnMore')}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

        </div>

      </div>

      {/* Fullscreen Infographic Lightbox Modal */}
      {showFullImage && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4"
          onClick={() => setShowFullImage(false)}
        >
          <div 
            className="relative max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowFullImage(false)}
              className="self-end mb-2 px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-orbitron uppercase tracking-wider hover:bg-red-500 transition-colors cursor-pointer"
            >
              {t('closeLightbox')}
            </button>
            <div className="w-full">
              <PlanetaryInfographicView 
                planet={currentPlanet} 
                language={language}
                isLightbox={true}
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
