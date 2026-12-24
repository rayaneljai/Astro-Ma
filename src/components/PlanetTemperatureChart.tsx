import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { transition as ensureD3Transition, interrupt as ensureD3Interrupt } from 'd3-transition';
import { Thermometer, Layers, Activity } from 'lucide-react';
import { PLANETS_DATA, PlanetData } from '../data/solarSystemData';
import { soundEngine } from '../utils/audio';

interface ThermalSample {
  index: number;
  phaseLabelFr: string;
  phaseLabelEn: string;
  tempC: number;
  noteFr: string;
  noteEn: string;
}

interface PlanetThermalProfile {
  planetId: string;
  minC: number;
  avgC: number;
  maxC: number;
  amplitudeLabelFr: string;
  amplitudeLabelEn: string;
  samples: ThermalSample[];
}

const PLANET_THERMAL_PROFILES: Record<string, PlanetThermalProfile> = {
  mercury: {
    planetId: 'mercury',
    minC: -180,
    avgC: 178,
    maxC: 430,
    amplitudeLabelFr: 'Écart extrême de 610 °C (sans atmosphère)',
    amplitudeLabelEn: 'Extreme 610 °C swing (airless surface)',
    samples: [
      { index: 0, phaseLabelFr: 'Minuit', phaseLabelEn: 'Midnight', tempC: -180, noteFr: 'Sol basaltique glacé en absence d’atmosphère', noteEn: 'Frozen basaltic crust with zero atmosphere' },
      { index: 1, phaseLabelFr: '03h', phaseLabelEn: '03:00', tempC: -155, noteFr: 'Refroidissement radiatif maximal', noteEn: 'Deep radiative cooling before sunrise' },
      { index: 2, phaseLabelFr: 'Aube', phaseLabelEn: 'Dawn', tempC: 15, noteFr: 'Choc thermique brutal au lever solaire', noteEn: 'Rapid thermal shock at sunrise terminator' },
      { index: 3, phaseLabelFr: '09h', phaseLabelEn: '09:00', tempC: 265, noteFr: 'Irradiation ×7 par rapport à la Terre', noteEn: 'Solar irradiance 7× stronger than Earth' },
      { index: 4, phaseLabelFr: 'Midi', phaseLabelEn: 'Noon', tempC: 430, noteFr: 'Pic équatorial au périhélie (plomb fondu)', noteEn: 'Equatorial peak at perihelion (melts lead)' },
      { index: 5, phaseLabelFr: '15h', phaseLabelEn: '15:00', tempC: 370, noteFr: 'Rayonnement infrarouge intense de la roche', noteEn: 'Intense silicate infrared emission' },
      { index: 6, phaseLabelFr: 'Crépusc.', phaseLabelEn: 'Dusk', tempC: 45, noteFr: 'Chute vertigineuse au passage de l’ombre', noteEn: 'Plummeting temperature across dusk terminator' },
      { index: 7, phaseLabelFr: '21h', phaseLabelEn: '21:00', tempC: -140, noteFr: 'Aucune inertie thermique pour retenir la chaleur', noteEn: 'No greenhouse blanket to retain heat' },
      { index: 8, phaseLabelFr: 'Minuit', phaseLabelEn: 'Midnight', tempC: -180, noteFr: 'Nuit longue de 88 jours terrestres', noteEn: '88 Earth-day frigid lunar-like night' },
    ],
  },
  venus: {
    planetId: 'venus',
    minC: 455,
    avgC: 465,
    maxC: 475,
    amplitudeLabelFr: 'Isotherme à ±10 °C (effet de serre 92 bar CO₂)',
    amplitudeLabelEn: 'Isothermal ±10 °C (92-bar CO₂ runaway greenhouse)',
    samples: [
      { index: 0, phaseLabelFr: 'Minuit', phaseLabelEn: 'Midnight', tempC: 461, noteFr: 'Chaleur piégée sous 20 km d’acide sulfurique', noteEn: 'Heat trapped beneath dense sulfuric cloud decks' },
      { index: 1, phaseLabelFr: '03h', phaseLabelEn: '03:00', tempC: 459, noteFr: 'Super-rotation atmosphérique uniformisante', noteEn: 'Atmospheric super-rotation equalizes nightside' },
      { index: 2, phaseLabelFr: 'Aube', phaseLabelEn: 'Dawn', tempC: 462, noteFr: 'Lumière solaire filtrée à 90% par les nuages', noteEn: 'Clouds block ~90% of direct sunlight' },
      { index: 3, phaseLabelFr: '09h', phaseLabelEn: '09:00', tempC: 467, noteFr: 'Pressions écrasantes (900 m sous océan)', noteEn: 'Crushing pressure (equal to 900 m ocean depth)' },
      { index: 4, phaseLabelFr: 'Midi', phaseLabelEn: 'Noon', tempC: 472, noteFr: 'Maximum équatorial constant jour/nuit', noteEn: 'Constant equatorial peak day and night' },
      { index: 5, phaseLabelFr: '15h', phaseLabelEn: '15:00', tempC: 471, noteFr: 'Assez chaud pour fondre plomb, zinc et étain', noteEn: 'Hot enough to melt lead, zinc, and tin' },
      { index: 6, phaseLabelFr: 'Crépusc.', phaseLabelEn: 'Dusk', tempC: 466, noteFr: 'Quasi aucune baisse au coucher du Soleil', noteEn: 'Negligible cooling across sunset' },
      { index: 7, phaseLabelFr: '21h', phaseLabelEn: '21:00', tempC: 463, noteFr: 'Couverture de CO₂ à 96,5%', noteEn: '96.5% CO₂ thermal blanket' },
      { index: 8, phaseLabelFr: 'Minuit', phaseLabelEn: 'Midnight', tempC: 461, noteFr: 'Plus chaude que Mercure malgré 2× plus loin', noteEn: 'Hotter than Mercury despite twice the distance' },
    ],
  },
  earth: {
    planetId: 'earth',
    minC: -89,
    avgC: 15,
    maxC: 57,
    amplitudeLabelFr: 'Cycle tempéré (~15 °C moy. · océans & N₂/O₂)',
    amplitudeLabelEn: 'Temperate cycle (~15 °C avg · oceans & N₂/O₂)',
    samples: [
      { index: 0, phaseLabelFr: 'Minuit', phaseLabelEn: 'Midnight', tempC: 8, noteFr: 'Inertie océanique et vapeur d’eau modératrices', noteEn: 'Ocean thermal inertia & water vapor buffer' },
      { index: 1, phaseLabelFr: '03h', phaseLabelEn: '03:00', tempC: 4, noteFr: 'Minimum nocturne habituel des latitudes tempérées', noteEn: 'Typical nocturnal minimum in temperate zones' },
      { index: 2, phaseLabelFr: 'Aube', phaseLabelEn: 'Dawn', tempC: 6, noteFr: 'Point de rosée matinal et brumes côtières', noteEn: 'Morning dew point & coastal condensation' },
      { index: 3, phaseLabelFr: '09h', phaseLabelEn: '09:00', tempC: 16, noteFr: 'Convection atmosphérique croissante', noteEn: 'Rising solar convective warming' },
      { index: 4, phaseLabelFr: 'Midi', phaseLabelEn: 'Noon', tempC: 25, noteFr: 'Moyenne diurne (extrêmes enregistrés jusqu’à +57 °C)', noteEn: 'Daytime peak (global desert record +57 °C)' },
      { index: 5, phaseLabelFr: '15h', phaseLabelEn: '15:00', tempC: 27, noteFr: 'Décalage thermique maximal de l’après-midi', noteEn: 'Afternoon thermal lag peak' },
      { index: 6, phaseLabelFr: 'Crépusc.', phaseLabelEn: 'Dusk', tempC: 19, noteFr: 'Restitution lente par la troposphère', noteEn: 'Gradual tropospheric heat release' },
      { index: 7, phaseLabelFr: '21h', phaseLabelEn: '21:00', tempC: 12, noteFr: 'Équilibre radiatif compatible avec l’eau liquide', noteEn: 'Radiative balance sustaining liquid oceans' },
      { index: 8, phaseLabelFr: 'Minuit', phaseLabelEn: 'Midnight', tempC: 8, noteFr: 'Extrême polaire enregistré jusqu’à -89 °C', noteEn: 'Polar minimum extreme recorded down to -89 °C' },
    ],
  },
  mars: {
    planetId: 'mars',
    minC: -110,
    avgC: -55,
    maxC: 20,
    amplitudeLabelFr: 'Forte oscillation de 130 °C (atmosphère 0,006 bar)',
    amplitudeLabelEn: 'Sharp 130 °C swing (thin 0.006-bar CO₂ air)',
    samples: [
      { index: 0, phaseLabelFr: 'Minuit', phaseLabelEn: 'Midnight', tempC: -102, noteFr: 'Chute nocturne rapide sur le régolithe sec', noteEn: 'Rapid night cooling on dry iron-oxide regolith' },
      { index: 1, phaseLabelFr: '03h', phaseLabelEn: '03:00', tempC: -110, noteFr: 'Condensation de givre de CO₂ au sol', noteEn: 'CO₂ dry-ice frost condenses before dawn' },
      { index: 2, phaseLabelFr: 'Aube', phaseLabelEn: 'Dawn', tempC: -88, noteFr: 'Sublimation du givre aux premiers rayons', noteEn: 'Morning frost sublimates into thin haze' },
      { index: 3, phaseLabelFr: '09h', phaseLabelEn: '09:00', tempC: -28, noteFr: 'Réchauffement rapide des roches sombres', noteEn: 'Sunlit basaltic sand warms swiftly' },
      { index: 4, phaseLabelFr: 'Midi', phaseLabelEn: 'Noon', tempC: 12, noteFr: 'Été équatorial agréable aux pieds (+20 °C max)', noteEn: 'Equatorial summer noon (+20 °C max at ground)' },
      { index: 5, phaseLabelFr: '15h', phaseLabelEn: '15:00', tempC: 4, noteFr: 'Froid glacial dès 1,5 m d’altitude au-dessus du sol', noteEn: 'Air stays freezing just 1.5 m above the soil' },
      { index: 6, phaseLabelFr: 'Crépusc.', phaseLabelEn: 'Dusk', tempC: -56, noteFr: 'Poussière rouge diffusant un crépuscule bleuté', noteEn: 'Blue-tinted twilight dust scatters fading warmth' },
      { index: 7, phaseLabelFr: '21h', phaseLabelEn: '21:00', tempC: -89, noteFr: 'Pression 160× plus faible que la Terre', noteEn: 'Pressure 160× thinner than Earth sea level' },
      { index: 8, phaseLabelFr: 'Minuit', phaseLabelEn: 'Midnight', tempC: -102, noteFr: 'Pôles descendant sous -140 °C en hiver', noteEn: 'Winter poles drop below -140 °C' },
    ],
  },
  jupiter: {
    planetId: 'jupiter',
    minC: -163,
    avgC: -145,
    maxC: -108,
    amplitudeLabelFr: 'Gradient vertical nuageux (~37 °C · chaleur interne)',
    amplitudeLabelEn: 'Cloud-deck profile (~37 °C span · internal heat)',
    samples: [
      { index: 0, phaseLabelFr: '0.1 bar', phaseLabelEn: '0.1 bar', tempC: -163, noteFr: 'Tropopause supérieure glaciale en haute altitude', noteEn: 'Frigid upper tropopause haze deck' },
      { index: 1, phaseLabelFr: '0.3 bar', phaseLabelEn: '0.3 bar', tempC: -156, noteFr: 'Cirrus blancs de cristaux d’ammoniac pur', noteEn: 'Bright white ammonia-crystal cirrus clouds' },
      { index: 2, phaseLabelFr: '0.6 bar', phaseLabelEn: '0.6 bar', tempC: -149, noteFr: 'Zones ascendantes et bandes ocre convectives', noteEn: 'Rising convective zones & ochre belts' },
      { index: 3, phaseLabelFr: '1.0 bar', phaseLabelEn: '1.0 bar', tempC: -145, noteFr: 'Niveau de référence nuageux (-145 °C moyen)', noteEn: 'Reference 1-bar cloud tops (-145 °C avg)' },
      { index: 4, phaseLabelFr: '2.0 bar', phaseLabelEn: '2.0 bar', tempC: -131, noteFr: 'Strate d’hydrosulfure d’ammonium brun-rouge', noteEn: 'Ammonium hydrosulfide ochre cloud deck' },
      { index: 5, phaseLabelFr: '3.5 bar', phaseLabelEn: '3.5 bar', tempC: -119, noteFr: 'Éclairs géants dans les nuages d’eau profonde', noteEn: 'Giant lightning storms in deep water clouds' },
      { index: 6, phaseLabelFr: '5.0 bar', phaseLabelEn: '5.0 bar', tempC: -108, noteFr: 'Flux thermique interne rayonnant plus que le Soleil', noteEn: 'Internal Kelvin-Helmholtz heat outshines Sun' },
    ],
  },
  saturn: {
    planetId: 'saturn',
    minC: -191,
    avgC: -178,
    maxC: -139,
    amplitudeLabelFr: 'Strates d’ammoniac & ombre des anneaux (~52 °C)',
    amplitudeLabelEn: 'Ammonia decks & ring-shadow cooling (~52 °C)',
    samples: [
      { index: 0, phaseLabelFr: '0.1 bar', phaseLabelEn: '0.1 bar', tempC: -191, noteFr: 'Haute stratosphère refroidie sous l’ombre des anneaux', noteEn: 'Upper stratosphere chilled beneath ring shadows' },
      { index: 1, phaseLabelFr: '0.4 bar', phaseLabelEn: '0.4 bar', tempC: -185, noteFr: 'Brumes dorées d’hydrocarbures et d’ammoniac', noteEn: 'Pale golden hydrocarbon & ammonia haze' },
      { index: 2, phaseLabelFr: '1.0 bar', phaseLabelEn: '1.0 bar', tempC: -178, noteFr: 'Sommet des nuages de référence (-178 °C)', noteEn: 'Reference 1-bar cloud surface (-178 °C)' },
      { index: 3, phaseLabelFr: '2.2 bar', phaseLabelEn: '2.2 bar', tempC: -164, noteFr: 'Vortex hexagonal polaire à 300 km/h', noteEn: 'Polar hexagonal jet-stream cloud band' },
      { index: 4, phaseLabelFr: '3.8 bar', phaseLabelEn: '3.8 bar', tempC: -151, noteFr: 'Strates denses d’hydrosulfure sous pression', noteEn: 'Dense ammonium hydrosulfide cloud layers' },
      { index: 5, phaseLabelFr: '5.0 bar', phaseLabelEn: '5.0 bar', tempC: -139, noteFr: 'Chaleur interne générée par pluie d’hélium', noteEn: 'Internal heat released by helium rain' },
    ],
  },
  uranus: {
    planetId: 'uranus',
    minC: -224,
    avgC: -197,
    maxC: -182,
    amplitudeLabelFr: 'Record de froid planétaire (-224 °C tropopause)',
    amplitudeLabelEn: 'Coldest planetary atmosphere (-224 °C tropopause)',
    samples: [
      { index: 0, phaseLabelFr: '0.1 bar', phaseLabelEn: '0.1 bar', tempC: -224, noteFr: 'Tropopause la plus glaciale du Système solaire', noteEn: 'Coldest planetary tropopause in the Solar System' },
      { index: 1, phaseLabelFr: '0.4 bar', phaseLabelEn: '0.4 bar', tempC: -211, noteFr: 'Brume uniforme de cristaux de méthane cyan', noteEn: 'Featureless pale cyan methane-crystal haze' },
      { index: 2, phaseLabelFr: '1.0 bar', phaseLabelEn: '1.0 bar', tempC: -197, noteFr: 'Niveau de référence nuageux (-197 °C)', noteEn: 'Reference 1-bar cloud deck (-197 °C)' },
      { index: 3, phaseLabelFr: '2.0 bar', phaseLabelEn: '2.0 bar', tempC: -191, noteFr: 'Vents zonaux glacials à 900 km/h', noteEn: 'Icy zonal winds racing up to 900 km/h' },
      { index: 4, phaseLabelFr: '4.0 bar', phaseLabelEn: '4.0 bar', tempC: -182, noteFr: 'Faible flux thermique interne comparé à Neptune', noteEn: 'Surprisingly low internal heat flux vs Neptune' },
    ],
  },
  neptune: {
    planetId: 'neptune',
    minC: -218,
    avgC: -201,
    maxC: -185,
    amplitudeLabelFr: 'Glace profonde & vents supersoniques (-218 à -185 °C)',
    amplitudeLabelEn: 'Deep ice clouds & supersonic winds (-218 to -185 °C)',
    samples: [
      { index: 0, phaseLabelFr: '0.1 bar', phaseLabelEn: '0.1 bar', tempC: -218, noteFr: 'Cirrus blancs de méthane à très haute altitude', noteEn: 'High-altitude white methane cirrus clouds' },
      { index: 1, phaseLabelFr: '0.5 bar', phaseLabelEn: '0.5 bar', tempC: -209, noteFr: 'Stratosphère active malgré 4,5 milliards de km', noteEn: 'Active atmosphere 4.5 billion km from the Sun' },
      { index: 2, phaseLabelFr: '1.0 bar', phaseLabelEn: '1.0 bar', tempC: -201, noteFr: 'Niveau de référence azur (-201 °C)', noteEn: 'Reference 1-bar cobalt azure deck (-201 °C)' },
      { index: 3, phaseLabelFr: '2.5 bar', phaseLabelEn: '2.5 bar', tempC: -193, noteFr: 'Bourrasques records dépassant 2 000 km/h', noteEn: 'Record supersonic gales above 2,000 km/h' },
      { index: 4, phaseLabelFr: '4.5 bar', phaseLabelEn: '4.5 bar', tempC: -185, noteFr: 'Émet 2,6× plus d’énergie qu’elle n’en reçoit du Soleil', noteEn: 'Radiates 2.6× more energy than received from Sun' },
    ],
  },
};

interface PlanetTemperatureChartProps {
  planet: PlanetData;
  isLight: boolean;
  isEn: boolean;
  onSelectPlanet?: (planetId: string) => void;
}

type ChartMode = 'profile' | 'comparison';
type TempUnit = 'C' | 'K';

// Ensure d3-transition stays bundled under aggressive tree-shaking (Vite 8 / Rolldown)
// because the `d3` umbrella package declares "sideEffects": false.
const D3_TRANSITION_AVAILABLE =
  typeof ensureD3Transition === 'function' && typeof ensureD3Interrupt === 'function';

function isTransitionableSelection<
  GElement extends d3.BaseType,
  Datum,
  PElement extends d3.BaseType,
  PDatum
>(
  selection: d3.Selection<GElement, Datum, PElement, PDatum> | null | undefined
): selection is d3.Selection<GElement, Datum, PElement, PDatum> {
  return (
    Boolean(selection) &&
    typeof selection?.empty === 'function' &&
    !selection.empty() &&
    typeof (selection as unknown as { transition?: unknown }).transition === 'function'
  );
}

function prefersReducedMotion(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('reduced-motion');
}

function applySafeAttrTransition<
  GElement extends d3.BaseType,
  Datum,
  PElement extends d3.BaseType,
  PDatum
>(
  selection: d3.Selection<GElement, Datum, PElement, PDatum> | null | undefined,
  durationMs: number,
  targetAttrName: string,
  targetValue:
    | string
    | number
    | boolean
    | null
    | d3.ValueFn<GElement, Datum, string | number | boolean | null>,
  easeFn?: (normalizedTime: number) => number
): void {
  if (!selection || typeof selection.empty !== 'function' || selection.empty()) {
    return;
  }

  if (D3_TRANSITION_AVAILABLE && !prefersReducedMotion() && isTransitionableSelection(selection)) {
    const tr = selection.transition().duration(durationMs);
    if (easeFn && typeof tr.ease === 'function') {
      tr.ease(easeFn);
    }
    tr.attr(targetAttrName, targetValue as d3.ValueFn<GElement, Datum, string | number | boolean | null>);
    return;
  }

  selection.attr(
    targetAttrName,
    targetValue as d3.ValueFn<GElement, Datum, string | number | boolean | null>
  );
}

export const PlanetTemperatureChart: React.FC<PlanetTemperatureChartProps> = ({
  planet,
  isLight,
  isEn,
  onSelectPlanet,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [chartMode, setChartMode] = useState<ChartMode>('profile');
  const [unit, setUnit] = useState<TempUnit>('C');
  const [chartWidth, setChartWidth] = useState<number>(540);
  const [hoverInfo, setHoverInfo] = useState<{
    label: string;
    valueDisplay: string;
    deltaDisplay: string;
    note: string;
    color: string;
  } | null>(null);

  const profile = PLANET_THERMAL_PROFILES[planet.id] || PLANET_THERMAL_PROFILES.earth;
  const isGasOrIceGiant = planet.type === 'gazeuse' || planet.type === 'glace';

  const formatTemp = useMemo(
    () => (tempC: number) =>
      unit === 'C'
        ? `${tempC > 0 ? '+' : ''}${Math.round(tempC)} °C`
        : `${Math.round(tempC + 273.15)} K`,
    [unit]
  );

  // Track responsive container width
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => {
      const w = Math.max(280, Math.floor(el.clientWidth));
      setChartWidth(w);
    };
    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => updateWidth());
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Reset hover readout when switching planet or mode
  useEffect(() => {
    setHoverInfo(null);
  }, [planet.id, chartMode, unit]);

  // Render D3 interactive visualization
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const height = chartMode === 'profile' ? 236 : 244;
    const margin =
      chartMode === 'profile'
        ? { top: 20, right: 20, bottom: 34, left: 52 }
        : { top: 14, right: 26, bottom: 30, left: 78 };

    const innerW = Math.max(180, chartWidth - margin.left - margin.right);
    const innerH = Math.max(110, height - margin.top - margin.bottom);

    svg.attr('viewBox', `0 0 ${chartWidth} ${height}`).attr('height', height);

    const gridColor = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(148, 163, 184, 0.14)';
    const axisTextColor = isLight ? '#475569' : '#94a3b8';
    const axisLineColor = isLight ? '#cbd5e1' : '#334155';
    const accentColor = planet.colors.primary;

    const toDisplayVal = (c: number) => (unit === 'C' ? c : Math.round((c + 273.15) * 10) / 10);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    if (chartMode === 'profile') {
      const data = profile.samples;
      const values = data.map((d) => toDisplayVal(d.tempC));
      const rawMin = Math.min(...values, toDisplayVal(profile.minC));
      const rawMax = Math.max(...values, toDisplayVal(profile.maxC));
      const pad = Math.max(12, Math.round((rawMax - rawMin) * 0.18));

      const x = d3
        .scaleLinear()
        .domain([0, data.length - 1])
        .range([0, innerW]);

      const y = d3
        .scaleLinear()
        .domain([rawMin - pad, rawMax + pad])
        .nice()
        .range([innerH, 0]);

      // Horizontal dashed grid lines
      g.append('g')
        .attr('class', 'd3-grid')
        .call(
          d3
            .axisLeft(y)
            .ticks(5)
            .tickSize(-innerW)
            .tickFormat(() => '')
        )
        .call((axisG) => {
          axisG.select('.domain').remove();
          axisG
            .selectAll('line')
            .attr('stroke', gridColor)
            .attr('stroke-dasharray', '3 3');
        });

      // Zero Celsius freezing line when visible in range
      const zeroDisplay = toDisplayVal(0);
      if (zeroDisplay > y.domain()[0] && zeroDisplay < y.domain()[1]) {
        const yZero = y(zeroDisplay);
        g.append('line')
          .attr('x1', 0)
          .attr('x2', innerW)
          .attr('y1', yZero)
          .attr('y2', yZero)
          .attr('stroke', isLight ? '#0284c7' : '#38bdf8')
          .attr('stroke-opacity', 0.45)
          .attr('stroke-dasharray', '5 4');

        g.append('text')
          .attr('x', innerW - 4)
          .attr('y', yZero - 5)
          .attr('text-anchor', 'end')
          .attr('fill', isLight ? '#0284c7' : '#7dd3fc')
          .attr('font-size', '10px')
          .attr('font-family', 'monospace')
          .text(unit === 'C' ? '0 °C (H₂O)' : '273 K (H₂O)');
      }

      // Planetary Average reference line
      const avgY = y(toDisplayVal(profile.avgC));
      g.append('line')
        .attr('x1', 0)
        .attr('x2', innerW)
        .attr('y1', avgY)
        .attr('y2', avgY)
        .attr('stroke', accentColor)
        .attr('stroke-opacity', 0.5)
        .attr('stroke-width', 1.2)
        .attr('stroke-dasharray', '2 3');

      g.append('text')
        .attr('x', 4)
        .attr('y', avgY - 5)
        .attr('fill', accentColor)
        .attr('font-size', '10px')
        .attr('font-family', 'monospace')
        .text(`${isEn ? 'Avg' : 'Moy'}: ${formatTemp(profile.avgC)}`);

      // Gradient fill under curve
      const gradId = `tempAreaGrad-${planet.id}`;
      const defs = svg.append('defs');
      const grad = defs
        .append('linearGradient')
        .attr('id', gradId)
        .attr('x1', '0%')
        .attr('y1', '0%')
        .attr('x2', '0%')
        .attr('y2', '100%');
      grad.append('stop').attr('offset', '0%').attr('stop-color', accentColor).attr('stop-opacity', 0.38);
      grad.append('stop').attr('offset', '100%').attr('stop-color', accentColor).attr('stop-opacity', 0.02);

      // Area & smooth curve generators
      const areaGen = d3
        .area<ThermalSample>()
        .x((d) => x(d.index))
        .y0(innerH)
        .y1((d) => y(toDisplayVal(d.tempC)))
        .curve(d3.curveCatmullRom.alpha(0.55));

      const lineGen = d3
        .line<ThermalSample>()
        .x((d) => x(d.index))
        .y((d) => y(toDisplayVal(d.tempC)))
        .curve(d3.curveCatmullRom.alpha(0.55));

      const areaPath = g
        .append('path')
        .datum(data)
        .attr('fill', `url(#${gradId})`)
        .attr('d', areaGen)
        .attr('opacity', 0);
      applySafeAttrTransition(areaPath, 420, 'opacity', 1);

      const linePath = g
        .append('path')
        .datum(data)
        .attr('fill', 'none')
        .attr('stroke', accentColor)
        .attr('stroke-width', 2.6)
        .attr('stroke-linecap', 'round')
        .attr('d', lineGen);

      let totalLength = 0;
      try {
        totalLength = linePath.node()?.getTotalLength() || 0;
      } catch {
        totalLength = 0;
      }
      if (totalLength > 0) {
        const dashPath = linePath
          .attr('stroke-dasharray', `${totalLength} ${totalLength}`)
          .attr('stroke-dashoffset', totalLength);
        applySafeAttrTransition(dashPath, 550, 'stroke-dashoffset', 0, d3.easeCubicOut);
      }

      // Data node dots
      g.selectAll('.temp-dot')
        .data(data)
        .enter()
        .append('circle')
        .attr('class', 'temp-dot')
        .attr('cx', (d) => x(d.index))
        .attr('cy', (d) => y(toDisplayVal(d.tempC)))
        .attr('r', 3.4)
        .attr('fill', isLight ? '#ffffff' : '#0f172a')
        .attr('stroke', accentColor)
        .attr('stroke-width', 2);

      // Axes
      const xAxis = d3
        .axisBottom(x)
        .ticks(data.length - 1)
        .tickValues(data.map((d) => d.index))
        .tickFormat((val) => {
          const item = data[Math.round(Number(val))];
          if (!item) return '';
          if (innerW < 360 && item.index % 2 === 1) return '';
          return isEn ? item.phaseLabelEn : item.phaseLabelFr;
        });

      g.append('g')
        .attr('transform', `translate(0,${innerH})`)
        .call(xAxis)
        .call((ax) => {
          ax.select('.domain').attr('stroke', axisLineColor);
          ax.selectAll('line').attr('stroke', axisLineColor);
          ax.selectAll('text')
            .attr('fill', axisTextColor)
            .attr('font-size', '10px')
            .attr('font-family', 'monospace');
        });

      const yAxis = d3
        .axisLeft(y)
        .ticks(5)
        .tickFormat((val) => `${Math.round(Number(val))}${unit === 'C' ? '°' : 'K'}`);

      g.append('g')
        .call(yAxis)
        .call((ax) => {
          ax.select('.domain').attr('stroke', axisLineColor);
          ax.selectAll('line').attr('stroke', axisLineColor);
          ax.selectAll('text')
            .attr('fill', axisTextColor)
            .attr('font-size', '10px')
            .attr('font-family', 'monospace');
        });

      // Interactive Crosshair & Bisector Overlay
      const focusLine = g
        .append('line')
        .attr('y1', 0)
        .attr('y2', innerH)
        .attr('stroke', isLight ? '#0f172a' : '#f8fafc')
        .attr('stroke-opacity', 0.45)
        .attr('stroke-dasharray', '3 3')
        .style('opacity', 0);

      const focusHalo = g
        .append('circle')
        .attr('r', 7)
        .attr('fill', accentColor)
        .attr('fill-opacity', 0.25)
        .style('opacity', 0);

      const focusDot = g
        .append('circle')
        .attr('r', 4.5)
        .attr('fill', accentColor)
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 1.8)
        .style('opacity', 0);

      const bisect = d3.bisector<ThermalSample, number>((d) => d.index).center;

      g.append('rect')
        .attr('width', innerW)
        .attr('height', innerH)
        .attr('fill', 'transparent')
        .attr('class', 'cursor-crosshair')
        .on('pointermove pointerdown', (event: PointerEvent) => {
          const [mx] = d3.pointer(event);
          const xIdx = x.invert(mx);
          const idx = Math.max(0, Math.min(data.length - 1, bisect(data, xIdx)));
          const sample = data[idx];
          const cx = x(sample.index);
          const cy = y(toDisplayVal(sample.tempC));

          focusLine.attr('x1', cx).attr('x2', cx).style('opacity', 1);
          focusHalo.attr('cx', cx).attr('cy', cy).style('opacity', 1);
          focusDot.attr('cx', cx).attr('cy', cy).style('opacity', 1);

          const diff = Math.round(sample.tempC - profile.avgC);
          setHoverInfo({
            label: isEn ? sample.phaseLabelEn : sample.phaseLabelFr,
            valueDisplay: formatTemp(sample.tempC),
            deltaDisplay:
              diff === 0
                ? isEn
                  ? 'Equal to average'
                  : 'Égal à la moyenne'
                : `${diff > 0 ? '+' : ''}${diff} ${unit === 'C' ? '°C' : 'K'} ${
                    isEn ? 'vs avg' : 'vs moy.'
                  }`,
            note: isEn ? sample.noteEn : sample.noteFr,
            color: accentColor,
          });
        })
        .on('pointerleave', () => {
          focusLine.style('opacity', 0);
          focusHalo.style('opacity', 0);
          focusDot.style('opacity', 0);
          setHoverInfo(null);
        });
    } else {
      // COMPARISON VIEW: D3 Solar System Min/Avg/Max Range Span across all 8 planets
      const rows = PLANETS_DATA.map((p) => {
        const prof = PLANET_THERMAL_PROFILES[p.id];
        return {
          planet: p,
          label: isEn ? p.name : p.frenchName,
          min: toDisplayVal(prof.minC),
          avg: toDisplayVal(prof.avgC),
          max: toDisplayVal(prof.maxC),
          rawMinC: prof.minC,
          rawAvgC: prof.avgC,
          rawMaxC: prof.maxC,
          color: p.colors.primary,
        };
      });

      const globalMin = d3.min(rows, (r) => r.min) ?? -230;
      const globalMax = d3.max(rows, (r) => r.max) ?? 480;

      const x = d3
        .scaleLinear()
        .domain([globalMin - 20, globalMax + 25])
        .nice()
        .range([0, innerW]);

      const y = d3
        .scaleBand<string>()
        .domain(rows.map((r) => r.planet.id))
        .range([0, innerH])
        .padding(0.28);

      g.append('g')
        .call(
          d3
            .axisTop(x)
            .ticks(6)
            .tickSize(-innerH)
            .tickFormat(() => '')
        )
        .call((ax) => {
          ax.select('.domain').remove();
          ax.selectAll('line').attr('stroke', gridColor).attr('stroke-dasharray', '3 3');
        });

      const zeroX = x(toDisplayVal(0));
      g.append('line')
        .attr('x1', zeroX)
        .attr('x2', zeroX)
        .attr('y1', 0)
        .attr('y2', innerH)
        .attr('stroke', isLight ? '#0284c7' : '#38bdf8')
        .attr('stroke-opacity', 0.4)
        .attr('stroke-dasharray', '4 3');

      const rowGroups = g
        .selectAll('.planet-row')
        .data(rows)
        .enter()
        .append('g')
        .attr('class', 'planet-row cursor-pointer')
        .on('mouseenter', (_, r) => {
          setHoverInfo({
            label: r.label,
            valueDisplay: `${formatTemp(r.rawMinC)} → ${formatTemp(r.rawMaxC)}`,
            deltaDisplay: `${isEn ? 'Avg' : 'Moy'}: ${formatTemp(r.rawAvgC)}`,
            note: isEn
              ? PLANET_THERMAL_PROFILES[r.planet.id].amplitudeLabelEn
              : PLANET_THERMAL_PROFILES[r.planet.id].amplitudeLabelFr,
            color: r.color,
          });
        })
        .on('mouseleave', () => setHoverInfo(null))
        .on('click', (_, r) => {
          if (onSelectPlanet && r.planet.id !== planet.id) {
            soundEngine.playClickSound();
            onSelectPlanet(r.planet.id);
          }
        });

      // Full-row invisible hover hit zone
      rowGroups
        .append('rect')
        .attr('x', -margin.left + 4)
        .attr('y', (r) => (y(r.planet.id) ?? 0) - 3)
        .attr('width', innerW + margin.left)
        .attr('height', y.bandwidth() + 6)
        .attr('rx', 6)
        .attr('fill', (r) =>
          r.planet.id === planet.id
            ? isLight
              ? 'rgba(239, 68, 68, 0.08)'
              : 'rgba(239, 68, 68, 0.14)'
            : 'transparent'
        );

      // Min -> Max thermal span bar
      const rangeBars = rowGroups
        .append('rect')
        .attr('x', (r) => x(r.min))
        .attr('y', (r) => (y(r.planet.id) ?? 0) + y.bandwidth() * 0.25)
        .attr('height', Math.max(6, y.bandwidth() * 0.5))
        .attr('rx', 4)
        .attr('fill', (r) => r.color)
        .attr('fill-opacity', (r) => (r.planet.id === planet.id ? 0.85 : 0.42))
        .attr('stroke', (r) => (r.planet.id === planet.id ? '#ffffff' : r.color))
        .attr('stroke-width', (r) => (r.planet.id === planet.id ? 1.2 : 0.6))
        .attr('width', 0);
      applySafeAttrTransition(rangeBars, 450, 'width', (r) =>
        Math.max(6, x(r.max) - x(r.min))
      );

      // Average temperature marker diamond
      rowGroups
        .append('circle')
        .attr('cx', (r) => x(r.avg))
        .attr('cy', (r) => (y(r.planet.id) ?? 0) + y.bandwidth() / 2)
        .attr('r', (r) => (r.planet.id === planet.id ? 4.8 : 3.5))
        .attr('fill', '#ffffff')
        .attr('stroke', (r) => r.color)
        .attr('stroke-width', 2);

      // Planet Y Labels
      const yAxis = d3.axisLeft(y).tickFormat((id) => {
        const found = rows.find((r) => r.planet.id === id);
        return found ? found.label : id;
      });
      g.append('g')
        .call(yAxis)
        .call((ax) => {
          ax.select('.domain').remove();
          ax.selectAll('line').remove();
          ax.selectAll('text')
            .attr('fill', (id) =>
              id === planet.id ? (isLight ? '#b91c1c' : '#fca5a5') : axisTextColor
            )
            .attr('font-weight', (id) => (id === planet.id ? '700' : '500'))
            .attr('font-size', '11px')
            .attr('font-family', 'sans-serif');
        });

      const xAxis = d3
        .axisBottom(x)
        .ticks(6)
        .tickFormat((val) => `${Math.round(Number(val))}${unit === 'C' ? '°' : 'K'}`);

      g.append('g')
        .attr('transform', `translate(0,${innerH})`)
        .call(xAxis)
        .call((ax) => {
          ax.select('.domain').attr('stroke', axisLineColor);
          ax.selectAll('line').attr('stroke', axisLineColor);
          ax.selectAll('text')
            .attr('fill', axisTextColor)
            .attr('font-size', '10px')
            .attr('font-family', 'monospace');
        });
    }
  }, [chartMode, chartWidth, formatTemp, isEn, isLight, onSelectPlanet, planet.colors.primary, planet.id, profile, unit]);

  const planetName = isEn ? planet.name : planet.frenchName;

  return (
    <div
      className={`p-5 rounded-2xl border backdrop-blur-md shadow-lg ${
        isLight ? 'bg-white/95 border-slate-200' : 'bg-slate-900/75 border-slate-800'
      }`}
    >
      {/* Chart Header + Segmented Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-red-400" />
            <h4 className="text-xs font-bold uppercase tracking-widest font-orbitron text-red-400">
              {isEn ? `Thermal Profile · ${planetName}` : `Variation Thermique · ${planetName}`}
            </h4>
          </div>
          <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            {isEn ? profile.amplitudeLabelEn : profile.amplitudeLabelFr}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode Switcher */}
          <div
            className={`inline-flex items-center p-0.5 rounded-lg border ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-950/90 border-slate-800'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setChartMode('profile');
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-orbitron font-semibold transition-colors cursor-pointer ${
                chartMode === 'profile'
                  ? 'bg-red-600 text-white shadow-sm'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Activity className="w-3 h-3" />
              <span>
                {isGasOrIceGiant
                  ? isEn
                    ? 'Depth'
                    : 'Strates'
                  : isEn
                  ? 'Day/Night'
                  : 'Jour/Nuit'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setChartMode('comparison');
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-orbitron font-semibold transition-colors cursor-pointer ${
                chartMode === 'comparison'
                  ? 'bg-red-600 text-white shadow-sm'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>{isEn ? 'All Planets' : 'Comparatif'}</span>
            </button>
          </div>

          {/* °C / Kelvin Switch */}
          <div
            className={`inline-flex items-center p-0.5 rounded-lg border font-mono text-[11px] ${
              isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-950/90 border-slate-800'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setUnit('C');
              }}
              className={`px-2 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                unit === 'C'
                  ? isLight
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              °C
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setUnit('K');
              }}
              className={`px-2 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                unit === 'K'
                  ? isLight
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              K
            </button>
          </div>
        </div>
      </div>

      {/* Min / Avg / Max Tabular Readout + Live Crosshair Telemetry */}
      <div
        className={`mb-2.5 px-3 py-2 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/80 border-slate-800/90'
        }`}
      >
        {hoverInfo ? (
          <div className="flex flex-wrap items-center justify-between w-full gap-2">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: hoverInfo.color }}
              />
              <span className={`font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                {hoverInfo.label}: {hoverInfo.valueDisplay}
              </span>
              <span className={isLight ? 'text-slate-500' : 'text-slate-400'}>
                ({hoverInfo.deltaDisplay})
              </span>
            </div>
            <span className={`text-[11px] font-sans ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              {hoverInfo.note}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between w-full gap-3">
            <div className="flex items-center gap-4">
              <span>
                <span className="text-slate-400 mr-1">MIN</span>
                <strong className="text-cyan-400">{formatTemp(profile.minC)}</strong>
              </span>
              <span>
                <span className="text-slate-400 mr-1">{isEn ? 'AVG' : 'MOY'}</span>
                <strong className={isLight ? 'text-slate-900' : 'text-white'}>
                  {formatTemp(profile.avgC)}
                </strong>
              </span>
              <span>
                <span className="text-slate-400 mr-1">MAX</span>
                <strong className="text-amber-400">{formatTemp(profile.maxC)}</strong>
              </span>
            </div>
            <span className="text-[11px] font-sans text-slate-400">
              {chartMode === 'profile'
                ? isEn
                  ? 'Hover graph to inspect values'
                  : 'Survolez la courbe pour explorer'
                : isEn
                ? 'Click a planet row to switch'
                : 'Cliquez une planète pour basculer'}
            </span>
          </div>
        )}
      </div>

      {/* Responsive D3 SVG Canvas */}
      <div ref={containerRef} className="w-full overflow-hidden">
        <svg ref={svgRef} className="w-full block overflow-visible" />
      </div>
    </div>
  );
};
