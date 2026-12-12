import React from 'react';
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
  onExpandLightbox,
  isLightbox = false
}) => {
  return (
    <div className="flex flex-col gap-2 w-full">
      {/* Main Infographic Poster Rendering - Official Canadian Space Agency Poster in French */}
      <div className="relative rounded-2xl overflow-hidden border-2 shadow-2xl bg-black border-red-500/50 glow-red">
        <div className="relative group">
          <img
            src={planet.image}
            alt={`Infographie officielle ASC de ${planet.frenchName}`}
            className={`w-full h-auto object-contain ${
              isLightbox ? 'max-h-[85vh]' : 'cursor-zoom-in group-hover:scale-[1.01] transition-transform duration-200'
            }`}
            onClick={onExpandLightbox}
          />
          {!isLightbox && onExpandLightbox && (
            <button
              onClick={onExpandLightbox}
              className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/85 border border-slate-700 text-xs text-slate-200 hover:text-white backdrop-blur-md cursor-pointer opacity-90 hover:opacity-100 transition-opacity"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Agrandir l'infographie</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
