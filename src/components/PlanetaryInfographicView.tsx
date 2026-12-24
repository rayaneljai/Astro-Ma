import React, { useEffect, useState } from 'react';
import { PlanetData } from '../data/solarSystemData';
import { Language } from '../utils/i18n';
import { Maximize2 } from 'lucide-react';

interface PlanetaryInfographicViewProps {
  planet: PlanetData;
  language?: Language;
  onExpandLightbox?: () => void;
  isLightbox?: boolean;
}

export const PlanetaryInfographicView: React.FC<PlanetaryInfographicViewProps> = ({
  planet,
  language = 'fr',
  onExpandLightbox,
  isLightbox = false,
}) => {
  const isEn = language === 'en';
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setImgFailed(false);
  }, [planet.image]);

  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Main Infographic Poster Rendering - Official Canadian Space Agency Poster in French */}
      <div className="relative rounded-2xl overflow-hidden border-2 shadow-2xl bg-black border-red-500/50 glow-red">
        {!imgFailed && planet.image ? (
          <div className="relative group">
            <img
              src={planet.image}
              alt={`Infographie officielle ASC de ${planet.frenchName}`}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className={`w-full h-auto object-contain ${
                isLightbox
                  ? 'max-h-[85vh]'
                  : 'cursor-zoom-in group-hover:scale-[1.01] transition-transform duration-200'
              }`}
              onClick={onExpandLightbox}
            />
            {!isLightbox && onExpandLightbox && (
              <button
                type="button"
                onClick={onExpandLightbox}
                className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/85 border border-slate-700 text-xs text-slate-200 hover:text-white backdrop-blur-md cursor-pointer opacity-90 hover:opacity-100 transition-opacity"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{isEn ? 'Expand infographic' : "Agrandir l'infographie"}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="p-6 text-center space-y-3 bg-gradient-to-br from-[#060919] via-[#0c132b] to-[#040711]">
            <div
              className="w-28 h-28 rounded-full mx-auto border-2 border-white/20 shadow-2xl"
              style={{
                background: `radial-gradient(circle at 35% 32%, ${planet.colors.glow || planet.colors.secondary}, ${planet.colors.primary} 62%, #050814)`,
              }}
            />
            <h3 className="text-xl font-black font-orbitron text-white">
              {isEn ? planet.name : planet.frenchName}
            </h3>
            <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
              {isEn ? planet.surfaceFeaturesEn || planet.surfaceFeatures : planet.surfaceFeatures}
            </p>
            <div className="text-[11px] font-mono text-amber-300/90">
              {isEn
                ? 'Connect to the internet or cache posters for offline viewing.'
                : 'Connectez-vous ou mettez les affiches en cache pour consulter cette image hors-ligne.'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
