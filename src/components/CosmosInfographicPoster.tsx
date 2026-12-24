import React, { useEffect, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { CosmosInfographicEntry } from '../data/cosmosInfographicsData';
import { Language } from '../utils/i18n';

interface CosmosInfographicPosterProps {
  entry: CosmosInfographicEntry;
  language?: Language;
  onExpandLightbox?: () => void;
  isLightbox?: boolean;
}

export const CosmosInfographicPoster: React.FC<CosmosInfographicPosterProps> = ({
  entry,
  language = 'fr',
  onExpandLightbox,
  isLightbox = false,
}) => {
  const isEn = language === 'en';
  const v = entry.visualConfig;
  const displayName = isEn ? entry.nameEn : entry.name;
  const subtitle = isEn ? entry.subtitleEn : entry.subtitle;
  const classification = isEn ? entry.classificationEn : entry.classification;
  const sizeSummary = isEn ? entry.sizeSummaryEn : entry.sizeSummary;
  const distanceSummary = isEn ? entry.distanceLabelEn : entry.distanceLabel;
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setImgFailed(false);
  }, [entry.posterImage]);

  const renderCelestialIllustration = () => {
    const uid = entry.id.replace(/[^a-zA-Z0-9]/g, '');

    if (v.type === 'comet') {
      return (
        <svg viewBox="0 0 600 360" className="w-full h-full select-none">
          <defs>
            <radialGradient id={`coma-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="28%" stopColor={v.primaryHex} stopOpacity="0.85" />
              <stop offset="70%" stopColor={v.glowHex} stopOpacity="0.22" />
              <stop offset="100%" stopColor={v.glowHex} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`ion-${uid}`} x1="0%" y1="50%" x2="100%" y2="25%">
              <stop offset="0%" stopColor={v.primaryHex} stopOpacity="0.8" />
              <stop offset="55%" stopColor={v.glowHex} stopOpacity="0.3" />
              <stop offset="100%" stopColor={v.glowHex} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`dust-${uid}`} x1="0%" y1="50%" x2="100%" y2="75%">
              <stop offset="0%" stopColor={v.secondaryHex} stopOpacity="0.7" />
              <stop offset="60%" stopColor={v.secondaryHex} stopOpacity="0.2" />
              <stop offset="100%" stopColor={v.secondaryHex} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Background starfield */}
          {[
            [45, 50], [115, 290], [220, 42], [320, 310], [430, 58],
            [520, 120], [560, 295], [170, 110], [490, 220], [80, 175],
            [260, 260], [390, 130], [540, 45], [30, 310],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? 1.8 : 1.1} fill="#e2e8f0" opacity={0.6 + (i % 3) * 0.15} />
          ))}

          {/* Distant Sun direction indicator */}
          <circle cx="38" cy="278" r="24" fill="#fbbf24" opacity="0.18" />
          <circle cx="38" cy="278" r="10" fill="#fef08a" opacity="0.9" />
          <path d="M56 266 L138 220" stroke="#fbbf24" strokeDasharray="4 4" strokeWidth="1.2" opacity="0.6" />
          <text x="20" y="322" fill="#fcd34d" fontSize="9.5" fontFamily="Orbitron, monospace">
            {isEn ? 'SOLAR WIND' : 'VENT SOLAIRE →'}
          </text>

          {/* Curved Dust Tail */}
          <path
            d="M190 212 C280 185, 420 140, 575 148 L568 212 C420 205, 280 220, 192 224 Z"
            fill={`url(#dust-${uid})`}
          />

          {/* Straight Ion / Plasma Tail */}
          <path
            d="M188 206 L585 45 L588 88 L195 215 Z"
            fill={`url(#ion-${uid})`}
          />

          {/* Coma */}
          <circle cx="185" cy="212" r="78" fill={`url(#coma-${uid})`} />

          {/* Solid rocky-icy nucleus */}
          <ellipse cx="185" cy="212" rx="16" ry="10" transform="rotate(-22 185 212)" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
          <circle cx="179" cy="209" r="3" fill="#e2e8f0" opacity="0.7" />
          <circle cx="191" cy="214" r="2.2" fill="#94a3b8" opacity="0.8" />

          {/* Anatomy Callouts */}
          <g fill="#e2e8f0" fontSize="10" fontFamily="Orbitron, sans-serif">
            <line x1="185" y1="224" x2="185" y2="290" stroke="#94a3b8" strokeWidth="1" />
            <text x="148" y="305">{isEn ? 'ICY NUCLEUS' : 'NOYAU GLACÉ'}</text>

            <line x1="228" y1="158" x2="262" y2="112" stroke="#38bdf8" strokeWidth="1" />
            <text x="215" y="102" fill="#7dd3fc">{isEn ? 'COMA (HALO)' : 'CHEVELURE (COMA)'}</text>

            <text x="415" y="64" fill="#bae6fd">{isEn ? 'ION PLASMA TAIL' : 'QUEUE IONIQUE (PLASMA)'}</text>
            <text x="405" y="216" fill="#fef08a">{isEn ? 'CURVED DUST TAIL' : 'QUEUE DE POUSSIÈRE'}</text>
          </g>
        </svg>
      );
    }

    if (v.type === 'galaxy') {
      const arms = v.galaxyType === 'sombrero' ? 1 : 4;
      return (
        <svg viewBox="0 0 600 360" className="w-full h-full select-none">
          <defs>
            <radialGradient id={`gcore-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="25%" stopColor={v.secondaryHex} stopOpacity="0.95" />
              <stop offset="65%" stopColor={v.primaryHex} stopOpacity="0.4" />
              <stop offset="100%" stopColor={v.primaryHex} stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`gbulge-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fffbeb" stopOpacity="1" />
              <stop offset="45%" stopColor={v.secondaryHex} stopOpacity="0.7" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Background deep cosmos stars */}
          {[
            [40, 40], [110, 80], [540, 50], [520, 300], [65, 290],
            [470, 260], [180, 320], [410, 42], [295, 28], [555, 165],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={1.4} fill="#cbd5e1" opacity="0.65" />
          ))}

          {v.galaxyType === 'sombrero' ? (
            <g transform="translate(300, 180) rotate(-10)">
              <ellipse cx="0" cy="0" rx="220" ry="92" fill={`url(#gbulge-${uid})`} opacity="0.88" />
              <ellipse cx="0" cy="8" rx="235" ry="30" fill="none" stroke="#1e1b18" strokeWidth="14" opacity="0.9" />
              <ellipse cx="0" cy="8" rx="235" ry="30" fill="none" stroke={v.primaryHex} strokeWidth="2.5" opacity="0.65" />
              <circle cx="0" cy="0" r="36" fill={`url(#gcore-${uid})`} />
            </g>
          ) : v.galaxyType === 'irregular' ? (
            <g transform="translate(300, 180)">
              <ellipse cx="-25" cy="-5" rx="150" ry="75" transform="rotate(-18)" fill={`url(#gcore-${uid})`} opacity="0.75" />
              <ellipse cx="40" cy="18" rx="110" ry="55" transform="rotate(14)" fill={`url(#gbulge-${uid})`} opacity="0.55" />
              {/* Starburst knots like Tarantula Nebula */}
              <circle cx="72" cy="-22" r="24" fill="#ec4899" opacity="0.55" />
              <circle cx="72" cy="-22" r="9" fill="#fdf2f8" opacity="0.95" />
              <circle cx="-65" cy="24" r="14" fill="#38bdf8" opacity="0.55" />
            </g>
          ) : (
            <g transform="translate(300, 180) scale(1, 0.56) rotate(-15)">
              <circle cx="0" cy="0" r="210" fill={`url(#gcore-${uid})`} opacity="0.55" />
              {Array.from({ length: arms }).map((_, aIdx) => {
                const rot = (aIdx * 360) / arms;
                return (
                  <g key={aIdx} transform={`rotate(${rot})`}>
                    <path
                      d="M 10 0 C 60 -55, 135 -45, 195 35 C 215 65, 225 105, 210 140"
                      fill="none"
                      stroke={v.primaryHex}
                      strokeWidth="22"
                      strokeLinecap="round"
                      opacity="0.34"
                    />
                    <path
                      d="M 12 0 C 62 -52, 132 -40, 190 38"
                      fill="none"
                      stroke={v.secondaryHex}
                      strokeWidth="6"
                      strokeLinecap="round"
                      opacity="0.65"
                    />
                  </g>
                );
              })}
              {v.galaxyType === 'barred' && (
                <rect x="-56" y="-12" width="112" height="24" rx="12" fill={v.secondaryHex} opacity="0.88" />
              )}
              <circle cx="0" cy="0" r="46" fill={`url(#gbulge-${uid})`} />
              <circle cx="0" cy="0" r="6" fill="#090d16" stroke="#fde68a" strokeWidth="1.5" />
            </g>
          )}

          {/* Callouts */}
          <g fill="#e2e8f0" fontSize="9.5" fontFamily="Orbitron, sans-serif">
            <line x1="300" y1="180" x2="300" y2="54" stroke="#fde68a" strokeWidth="1" strokeDasharray="3 3" />
            <text x="215" y="44" fill="#fde68a">
              {isEn ? 'GALACTIC BULGE & BLACK HOLE' : 'BULBE CENTRAL & TROU NOIR'}
            </text>
            <text x="24" y="330" fill="#93c5fd">
              {isEn ? `STRUCTURE: ${classification.toUpperCase()}` : `MORPHOLOGIE : ${classification.toUpperCase()}`}
            </text>
          </g>
        </svg>
      );
    }

    if (v.type === 'star') {
      const scale = Math.max(0.55, Math.min(1.45, v.starRadiusScale || 1));
      const starR = 72 * scale;
      return (
        <svg viewBox="0 0 600 360" className="w-full h-full select-none">
          <defs>
            <radialGradient id={`starcore-${uid}`} cx="38%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor={v.secondaryHex} />
              <stop offset="80%" stopColor={v.primaryHex} />
              <stop offset="100%" stopColor={v.glowHex} />
            </radialGradient>
            <radialGradient id={`starglow-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={v.primaryHex} stopOpacity="0.85" />
              <stop offset="50%" stopColor={v.glowHex} stopOpacity="0.28" />
              <stop offset="100%" stopColor={v.glowHex} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Outer Corona */}
          <circle cx="240" cy="175" r={starR * 1.9} fill={`url(#starglow-${uid})`} />

          {/* Solar prominences */}
          <path
            d={`M ${240 + starR * 0.85} ${175 - starR * 0.35} Q ${240 + starR * 1.32} 175 ${240 + starR * 0.85} ${175 + starR * 0.35}`}
            fill="none"
            stroke={v.glowHex}
            strokeWidth="3.5"
            opacity="0.7"
          />

          {/* Main Photosphere */}
          <circle cx="240" cy="175" r={starR} fill={`url(#starcore-${uid})`} />

          {/* Sun comparison inset */}
          <g transform="translate(495, 175)">
            <circle cx="0" cy="0" r="22" fill="#fbbf24" opacity="0.85" stroke="#fef08a" strokeWidth="1" />
            <text x="-44" y="42" fill="#fde68a" fontSize="9.5" fontFamily="Orbitron, sans-serif">
              {isEn ? 'OUR SUN (G2V)' : 'NOTRE SOLEIL'}
            </text>
          </g>

          {/* Morgan-Keenan Spectral Class Strip */}
          <g transform="translate(40, 305)">
            <text x="0" y="-8" fill="#94a3b8" fontSize="9" fontFamily="Orbitron, monospace">
              {isEn ? 'SPECTRAL CLASSIFICATION (O → M)' : 'SPECTRE STELLAIRE (O BLEUE → M ROUGE)'}
            </text>
            {[
              { c: 'O', hex: '#3b82f6' },
              { c: 'B', hex: '#60a5fa' },
              { c: 'A', hex: '#e0f2fe' },
              { c: 'F', hex: '#fef9c3' },
              { c: 'G', hex: '#fbbf24' },
              { c: 'K', hex: '#f97316' },
              { c: 'M', hex: '#ef4444' },
            ].map((sp, i) => {
              const active = v.spectralClass?.startsWith(sp.c);
              return (
                <g key={sp.c} transform={`translate(${i * 74}, 0)`}>
                  <rect
                    x="0"
                    y="0"
                    width="68"
                    height="18"
                    rx="4"
                    fill={sp.hex}
                    opacity={active ? 1 : 0.32}
                    stroke={active ? '#ffffff' : 'none'}
                    strokeWidth="2"
                  />
                  <text
                    x="34"
                    y="13"
                    textAnchor="middle"
                    fill={sp.c === 'A' || sp.c === 'F' || sp.c === 'G' ? '#0f172a' : '#ffffff'}
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="Orbitron, sans-serif"
                  >
                    {sp.c}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      );
    }

    // Dwarf planet OR Moon infographic globe + interior / orbit diagram
    const rx = v.isEllipsoid ? 115 : 88;
    const ry = v.isEllipsoid ? 64 : 88;
    return (
      <svg viewBox="0 0 600 360" className="w-full h-full select-none">
        <defs>
          <radialGradient id={`body-${uid}`} cx="35%" cy="32%" r="70%">
            <stop offset="0%" stopColor={v.secondaryHex} />
            <stop offset="65%" stopColor={v.primaryHex} />
            <stop offset="100%" stopColor="#090d16" />
          </radialGradient>
          <radialGradient id={`bglow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={v.glowHex} stopOpacity="0.4" />
            <stop offset="100%" stopColor={v.glowHex} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Stars */}
        {[
          [40, 50], [95, 290], [520, 48], [545, 270], [450, 100], [120, 95], [340, 45],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="1.4" fill="#cbd5e1" opacity="0.6" />
        ))}

        {/* Halo */}
        <circle cx="210" cy="175" r="135" fill={`url(#bglow-${uid})`} />

        {/* Back Half of Ring (e.g. Haumea) */}
        {v.hasRing && (
          <ellipse
            cx="210"
            cy="175"
            rx="155"
            ry="38"
            transform="rotate(-14 210 175)"
            fill="none"
            stroke={v.secondaryHex}
            strokeWidth="8"
            opacity="0.45"
          />
        )}

        {/* Main Celestial Globe */}
        <ellipse cx="210" cy="175" rx={rx} ry={ry} fill={`url(#body-${uid})`} stroke={v.glowHex} strokeWidth="1.5" />

        {/* Pluto Tombaugh Regio Heart */}
        {v.hasHeartGlacier && (
          <path
            d="M 218 165 C 218 152, 236 150, 238 163 C 242 150, 260 152, 258 166 C 256 184, 238 198, 238 202 C 238 198, 218 184, 218 165 Z"
            fill="#fff1f2"
            opacity="0.88"
          />
        )}

        {/* Europa / Enceladus icy fractures & subsurface ocean glow */}
        {v.hasOcean && (
          <g stroke="#ef4444" strokeWidth="1.4" fill="none" opacity="0.55">
            <path d="M 145 150 Q 210 175 275 142" />
            <path d="M 150 205 Q 205 180 268 215" />
            <path d="M 175 110 Q 210 175 190 250" />
          </g>
        )}

        {/* Io volcanic calderas */}
        {v.hasVolcanoes && (
          <g>
            <circle cx="185" cy="150" r="6" fill="#ef4444" opacity="0.9" />
            <circle cx="185" cy="150" r="12" fill="#f97316" opacity="0.35" />
            <circle cx="242" cy="195" r="5" fill="#fbbf24" opacity="0.9" />
            <circle cx="210" cy="215" r="4" fill="#ef4444" opacity="0.8" />
          </g>
        )}

        {/* Surface Craters */}
        {Array.from({ length: Math.min(10, Math.floor((v.craterDensity || 8) / 2)) }).map((_, idx) => {
          const cx = 155 + ((idx * 37) % 105);
          const cy = 125 + ((idx * 29) % 95);
          const cr = 4 + (idx % 4) * 3;
          return (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={cr}
              fill="rgba(15,23,42,0.28)"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1"
            />
          );
        })}

        {/* Front Arc of Ring */}
        {v.hasRing && (
          <path
            d="M 59 208 A 155 38 -14 0 0 361 142"
            fill="none"
            stroke={v.secondaryHex}
            strokeWidth="7"
            opacity="0.85"
          />
        )}

        {/* Right Side: Structural Cutaway Legend or Metric Scale */}
        <g transform="translate(385, 78)">
          <rect x="0" y="0" width="185" height="205" rx="12" fill="rgba(15, 23, 42, 0.85)" stroke={v.glowHex} strokeOpacity="0.45" />
          <text x="14" y="24" fill={v.secondaryHex} fontSize="10" fontWeight="bold" fontFamily="Orbitron, sans-serif">
            {isEn ? 'SCIENTIFIC PROFILE' : 'FICHE STRUCTURALE'}
          </text>
          <line x1="14" y1="32" x2="171" y2="32" stroke="#334155" />

          {entry.internalLayers ? (
            entry.internalLayers.map((layer, idx) => (
              <g key={idx} transform={`translate(14, ${50 + idx * 44})`}>
                <circle cx="8" cy="8" r="6" fill={layer.color} stroke="#ffffff" strokeOpacity="0.4" />
                <text x="22" y="11" fill="#f1f5f9" fontSize="9.5" fontFamily="Inter, sans-serif">
                  {(isEn ? layer.nameEn : layer.name).slice(0, 24)}
                </text>
              </g>
            ))
          ) : (
            entry.metrics.slice(0, 4).map((m, idx) => (
              <g key={idx} transform={`translate(14, ${48 + idx * 38})`}>
                <text x="0" y="10" fill="#94a3b8" fontSize="8.5" fontFamily="Orbitron, sans-serif">
                  {(isEn ? m.labelEn : m.label).toUpperCase()}
                </text>
                <text x="0" y="24" fill="#f8fafc" fontSize="10.5" fontWeight="bold" fontFamily="Orbitron, sans-serif">
                  {(isEn && m.valueEn ? m.valueEn : m.value).slice(0, 22)}
                </text>
              </g>
            ))
          )}
        </g>
      </svg>
    );
  };

  if (entry.posterImage && !imgFailed) {
    return (
      <div className="flex flex-col gap-2 w-full">
        <div
          className="relative rounded-2xl overflow-hidden border-2 shadow-2xl bg-black"
          style={{ borderColor: `${entry.accentColor}88` }}
        >
          <div className="relative group">
            <img
              src={entry.posterImage}
              alt={isEn ? `${displayName} infographic` : `Infographie de ${displayName}`}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className={`w-full h-auto object-contain ${
                isLightbox
                  ? 'max-h-[85vh] mx-auto'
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
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      <div
        className={`relative rounded-2xl overflow-hidden border-2 shadow-2xl bg-gradient-to-br from-[#060919] via-[#0a1026] to-[#040711] ${
          isLightbox ? 'max-h-[85vh]' : ''
        }`}
        style={{ borderColor: `${entry.accentColor}88` }}
      >
        {/* Top Scientific Poster Header */}
        <div
          className="px-5 py-3.5 border-b border-slate-800/80 flex items-center justify-between gap-3"
          style={{ background: `linear-gradient(90deg, ${entry.accentColor}20, transparent)` }}
        >
          <div>
            <div
              className="text-[10px] font-orbitron font-bold uppercase tracking-widest"
              style={{ color: entry.accentColor }}
            >
              {classification}
            </div>
            <h3 className="text-xl sm:text-2xl font-black font-orbitron text-white tracking-wide">
              {displayName}
            </h3>
            <p className="text-[11px] text-slate-300 mt-0.5">{subtitle}</p>
          </div>
          <div className="text-right hidden sm:block">
            <div className="text-[10px] font-orbitron text-slate-400 uppercase">
              {isEn ? 'SCALE' : 'DIMENSIONS'}
            </div>
            <div className="text-xs font-orbitron font-bold text-white">{sizeSummary}</div>
          </div>
        </div>

        {/* Center Bespoke Scientific Schematic Canvas */}
        <div
          className={`relative w-full ${isLightbox ? 'h-[420px]' : 'h-[280px] sm:h-[320px]'} ${
            !isLightbox && onExpandLightbox ? 'cursor-zoom-in' : ''
          }`}
          onClick={!isLightbox ? onExpandLightbox : undefined}
        >
          {renderCelestialIllustration()}

          {!isLightbox && onExpandLightbox && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onExpandLightbox();
              }}
              className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/85 border border-slate-700 text-xs text-slate-200 hover:text-white cursor-pointer opacity-90 hover:opacity-100 transition-opacity"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{isEn ? 'Expand infographic' : "Agrandir l'infographie"}</span>
            </button>
          )}
        </div>

        {/* Bottom Telemetry Strip */}
        <div className="px-5 py-3 bg-slate-950/90 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
          {entry.metrics.slice(0, 4).map((m, idx) => (
            <div key={idx}>
              <div className="text-[9px] font-orbitron uppercase text-slate-400">
                {isEn ? m.labelEn : m.label}
              </div>
              <div className="font-bold font-orbitron text-white truncate">
                {isEn && m.valueEn ? m.valueEn : m.value}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Strip */}
        <div className="px-5 py-2 bg-black/60 border-t border-slate-900 flex items-center justify-between text-[10px] font-orbitron text-slate-400">
          <span>{distanceSummary}</span>
          <span>ASTRO-MA • ATLAS COSMIQUE</span>
        </div>
      </div>
    </div>
  );
};
