import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Scale, ArrowDownToLine, Play, RotateCcw, Sparkles } from 'lucide-react';
import {
  PLANETARY_PHYSICS_DATA,
  GRAVITY_REFERENCE_OBJECTS,
  EARTH_GRAVITY_MS2,
  getPhysicsProfileById,
} from '../data/planetaryComparisonData';
import { soundEngine } from '../utils/audio';

interface GravityAttractionD3ChartProps {
  isLight: boolean;
  isEn: boolean;
  /** Primary focused body id (e.g. from PlanetaryInfoModal or Planet A) */
  selectedPlanetId?: string;
  /** Optional secondary body id to highlight alongside primary (e.g. Planet B in Comparison mode) */
  secondaryPlanetId?: string;
  /** Optional callback when user clicks a planet bar in the D3 chart */
  onSelectPlanet?: (id: string) => void;
  /** Compact mode when embedded inside PlanetaryInfoModal */
  compact?: boolean;
}

export const GravityAttractionD3Chart: React.FC<GravityAttractionD3ChartProps> = ({
  isLight,
  isEn,
  selectedPlanetId = 'mars',
  secondaryPlanetId,
  onSelectPlanet,
  compact = false,
}) => {
  const [massKg, setMassKg] = useState<number>(75);
  const [activePresetId, setActivePresetId] = useState<string>('astronaut-75kg');
  const [internalSelectedId, setInternalSelectedId] = useState<string>(selectedPlanetId);
  const [hoveredBodyId, setHoveredBodyId] = useState<string | null>(null);
  const [metricMode, setMetricMode] = useState<'weight-kgf' | 'force-n' | 'gravity-g'>('weight-kgf');

  // Drop simulation state (10 m vertical drop comparison: Earth vs focused body)
  const [dropState, setDropState] = useState<{
    running: boolean;
    elapsedSec: number;
    earthY: number;
    targetY: number;
    earthDoneSec: number | null;
    targetDoneSec: number | null;
  }>({
    running: false,
    elapsedSec: 0,
    earthY: 0,
    targetY: 0,
    earthDoneSec: null,
    targetDoneSec: null,
  });

  const barContainerRef = useRef<HTMLDivElement | null>(null);
  const barSvgRef = useRef<SVGSVGElement | null>(null);
  const dropSvgRef = useRef<SVGSVGElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(680);

  // Sync external selectedPlanetId prop updates
  useEffect(() => {
    if (selectedPlanetId) {
      setInternalSelectedId(selectedPlanetId);
      setDropState({
        running: false,
        elapsedSec: 0,
        earthY: 0,
        targetY: 0,
        earthDoneSec: null,
        targetDoneSec: null,
      });
    }
  }, [selectedPlanetId]);

  const activeBodyId = internalSelectedId;
  const activeBody = useMemo(() => getPhysicsProfileById(activeBodyId), [activeBodyId]);
  const secondaryBody = useMemo(
    () => (secondaryPlanetId ? getPhysicsProfileById(secondaryPlanetId) : null),
    [secondaryPlanetId]
  );
  const inspectedBody = useMemo(
    () => (hoveredBodyId ? getPhysicsProfileById(hoveredBodyId) : activeBody),
    [hoveredBodyId, activeBody]
  );

  // Observe container resize for fluid responsive D3 SVG
  useEffect(() => {
    const el = barContainerRef.current;
    if (!el) return;
    const updateWidth = () => {
      const nextW = el.clientWidth;
      if (nextW > 180) setContainerWidth(nextW);
    };
    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Computed rows sorted from strongest gravity to weakest for crystal clear D3 comparison
  const gravityRows = useMemo(() => {
    return [...PLANETARY_PHYSICS_DATA]
      .map((body) => {
        const forceNewtons = massKg * body.gravityMs2;
        const apparentWeightKgf = massKg * body.gravityEarthRatio;
        const dropTime10m = Math.sqrt((2 * 10) / body.gravityMs2);
        const jumpHeightMeters = 0.5 / body.gravityEarthRatio;
        return {
          body,
          forceNewtons,
          apparentWeightKgf,
          dropTime10m,
          jumpHeightMeters,
        };
      })
      .sort((a, b) => b.body.gravityMs2 - a.body.gravityMs2);
  }, [massKg]);

  const handleSelectBody = (id: string) => {
    soundEngine.playClickSound();
    setInternalSelectedId(id);
    if (onSelectPlanet) {
      onSelectPlanet(id);
    }
    setDropState({
      running: false,
      elapsedSec: 0,
      earthY: 0,
      targetY: 0,
      earthDoneSec: null,
      targetDoneSec: null,
    });
  };

  // Render Main Interactive D3 Horizontal Gravity & Weight Bar Chart
  useEffect(() => {
    const svgEl = barSvgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const margin = {
      top: 26,
      right: containerWidth < 460 ? 64 : 112,
      bottom: 34,
      left: containerWidth < 460 ? 74 : 96,
    };
    const rowHeight = compact ? 32 : 36;
    const innerHeight = gravityRows.length * rowHeight;
    const totalHeight = innerHeight + margin.top + margin.bottom;
    const innerWidth = Math.max(160, containerWidth - margin.left - margin.right);

    svg
      .attr('viewBox', `0 0 ${containerWidth} ${totalHeight}`)
      .attr('width', containerWidth)
      .attr('height', totalHeight);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const getMetricValue = (r: (typeof gravityRows)[number]) => {
      if (metricMode === 'force-n') return r.forceNewtons;
      if (metricMode === 'gravity-g') return r.body.gravityMs2;
      return r.apparentWeightKgf;
    };

    const maxVal = d3.max(gravityRows, getMetricValue) || 1;
    const xScale = d3.scaleLinear().domain([0, maxVal * 1.08]).range([0, innerWidth]).nice();

    const yScale = d3
      .scaleBand<string>()
      .domain(gravityRows.map((r) => r.body.id))
      .range([0, innerHeight])
      .padding(0.28);

    // Subtle vertical grid lines
    const xTicks = xScale.ticks(5);
    g.selectAll('.grid-line')
      .data(xTicks)
      .enter()
      .append('line')
      .attr('x1', (d) => xScale(d))
      .attr('x2', (d) => xScale(d))
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', isLight ? '#e2e8f0' : '#1e293b')
      .attr('stroke-width', 1);

    // Earth 1.0g Reference Hairline
    const earthValue =
      metricMode === 'force-n'
        ? massKg * EARTH_GRAVITY_MS2
        : metricMode === 'gravity-g'
        ? EARTH_GRAVITY_MS2
        : massKg;
    const earthX = xScale(earthValue);

    g.append('line')
      .attr('x1', earthX)
      .attr('x2', earthX)
      .attr('y1', -6)
      .attr('y2', innerHeight + 4)
      .attr('stroke', isLight ? '#0284c7' : '#38bdf8')
      .attr('stroke-width', 1.4)
      .attr('stroke-dasharray', '4 3');

    g.append('text')
      .attr('x', earthX)
      .attr('y', -11)
      .attr('text-anchor', 'middle')
      .attr('fill', isLight ? '#0369a1' : '#7dd3fc')
      .attr('font-size', '10px')
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-weight', '700')
      .text(isEn ? 'Earth Ref (1.0g)' : 'Réf. Terre (1,0g)');

    // Bottom X Axis
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(5)
      .tickFormat((d) => {
        const num = Number(d);
        if (metricMode === 'force-n') return `${Math.round(num)} N`;
        if (metricMode === 'gravity-g') return `${num.toFixed(1)} m/s²`;
        return `${num.toFixed(0)} kgf`;
      });

    const xAxisGroup = g
      .append('g')
      .attr('transform', `translate(0,${innerHeight + 4})`)
      .call(xAxis);

    xAxisGroup.selectAll('path, line').attr('stroke', isLight ? '#94a3b8' : '#334155');
    xAxisGroup
      .selectAll('text')
      .attr('fill', isLight ? '#475569' : '#94a3b8')
      .attr('font-size', '10px')
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace');

    // Interactive Row Groups
    const rows = g
      .selectAll('.gravity-row')
      .data(gravityRows, (d) => (d as (typeof gravityRows)[number]).body.id)
      .enter()
      .append('g')
      .attr('class', 'gravity-row')
      .style('cursor', 'pointer')
      .on('mouseenter', (_, d) => setHoveredBodyId(d.body.id))
      .on('mouseleave', () => setHoveredBodyId(null))
      .on('click', (_, d) => handleSelectBody(d.body.id));

    // Invisible full-width hit target for effortless clicking/hovering even on Pluton/Moon
    rows
      .append('rect')
      .attr('x', -margin.left + 4)
      .attr('y', (d) => (yScale(d.body.id) || 0) - 3)
      .attr('width', innerWidth + margin.left + margin.right - 8)
      .attr('height', yScale.bandwidth() + 6)
      .attr('rx', 8)
      .attr('fill', (d) => {
        const isPrimary = d.body.id === activeBodyId;
        const isSecondary = d.body.id === secondaryPlanetId;
        const isHover = d.body.id === hoveredBodyId;
        if (isPrimary) return isLight ? 'rgba(14,165,233,0.12)' : 'rgba(56,189,248,0.14)';
        if (isSecondary) return isLight ? 'rgba(249,115,22,0.12)' : 'rgba(249,115,22,0.14)';
        if (isHover) return isLight ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.08)';
        return 'transparent';
      })
      .attr('stroke', (d) => {
        if (d.body.id === activeBodyId) return isLight ? '#0284c7' : '#38bdf8';
        if (d.body.id === secondaryPlanetId) return isLight ? '#ea580c' : '#fb923c';
        return 'transparent';
      })
      .attr('stroke-width', 1);

    // Body Name Label on Left
    rows
      .append('text')
      .attr('x', -10)
      .attr('y', (d) => (yScale(d.body.id) || 0) + yScale.bandwidth() / 2 + 4)
      .attr('text-anchor', 'end')
      .attr('fill', (d) => {
        if (d.body.id === activeBodyId) return isLight ? '#0369a1' : '#7dd3fc';
        if (d.body.id === secondaryPlanetId) return isLight ? '#c2410c' : '#fdba74';
        return isLight ? '#1e293b' : '#cbd5e1';
      })
      .attr('font-size', containerWidth < 460 ? '11px' : '12px')
      .attr('font-weight', (d) =>
        d.body.id === activeBodyId || d.body.id === secondaryPlanetId ? '700' : '500'
      )
      .text((d) => (isEn ? d.body.nameEn : d.body.nameFr));

    // Background track
    rows
      .append('rect')
      .attr('x', 0)
      .attr('y', (d) => yScale(d.body.id) || 0)
      .attr('width', innerWidth)
      .attr('height', yScale.bandwidth())
      .attr('rx', 6)
      .attr('fill', isLight ? '#f1f5f9' : '#0f172a');

    // Data Bar with smooth width
    rows
      .append('rect')
      .attr('x', 0)
      .attr('y', (d) => yScale(d.body.id) || 0)
      .attr('width', (d) => Math.max(4, xScale(getMetricValue(d))))
      .attr('height', yScale.bandwidth())
      .attr('rx', 6)
      .attr('fill', (d) => d.body.color)
      .attr('fill-opacity', (d) => {
        if (d.body.id === activeBodyId || d.body.id === secondaryPlanetId) return 0.96;
        if (hoveredBodyId && d.body.id !== hoveredBodyId) return 0.6;
        return 0.82;
      });

    // Proportional orb cap at bar end
    rows
      .append('circle')
      .attr('cx', (d) => Math.max(4, xScale(getMetricValue(d))))
      .attr('cy', (d) => (yScale(d.body.id) || 0) + yScale.bandwidth() / 2)
      .attr('r', 4.5)
      .attr('fill', (d) => d.body.glowColor)
      .attr('stroke', isLight ? '#ffffff' : '#020617')
      .attr('stroke-width', 1.5);

    // Numeric Value Readout on Right
    rows
      .append('text')
      .attr('x', (d) => Math.max(4, xScale(getMetricValue(d))) + 10)
      .attr('y', (d) => (yScale(d.body.id) || 0) + yScale.bandwidth() / 2 + 4)
      .attr('fill', isLight ? '#0f172a' : '#e2e8f0')
      .attr('font-size', '11px')
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-weight', '600')
      .text((d) => {
        const val = getMetricValue(d);
        if (metricMode === 'force-n') {
          return `${val.toLocaleString(isEn ? 'en-US' : 'fr-FR', { maximumFractionDigits: 0 })} N`;
        }
        if (metricMode === 'gravity-g') {
          return `${val.toFixed(2)} m/s² (${d.body.gravityEarthRatio.toFixed(2)}g)`;
        }
        return `${val.toLocaleString(isEn ? 'en-US' : 'fr-FR', { maximumFractionDigits: 1 })} kgf`;
      });
  }, [
    gravityRows,
    containerWidth,
    isLight,
    isEn,
    metricMode,
    activeBodyId,
    secondaryPlanetId,
    hoveredBodyId,
    massKg,
    compact,
  ]);

  // Physics Free-Fall Drop Simulator Animation (10 m drop)
  useEffect(() => {
    if (!dropState.running) return;

    let rafId = 0;
    const startTs = performance.now();
    const gEarth = EARTH_GRAVITY_MS2;
    const gTarget = activeBody.gravityMs2;
    const dropMeters = 10;

    const earthTotalSec = Math.sqrt((2 * dropMeters) / gEarth);
    const targetTotalSec = Math.sqrt((2 * dropMeters) / gTarget);
    const maxSec = Math.max(earthTotalSec, targetTotalSec);

    const step = (now: number) => {
      const elapsedSec = (now - startTs) / 1000;
      const earthY = Math.min(dropMeters, 0.5 * gEarth * elapsedSec * elapsedSec);
      const targetY = Math.min(dropMeters, 0.5 * gTarget * elapsedSec * elapsedSec);

      const earthDoneSec = elapsedSec >= earthTotalSec ? earthTotalSec : null;
      const targetDoneSec = elapsedSec >= targetTotalSec ? targetTotalSec : null;
      const stillRunning = elapsedSec < maxSec + 0.05;

      setDropState({
        running: stillRunning,
        elapsedSec: Math.min(elapsedSec, maxSec),
        earthY,
        targetY,
        earthDoneSec,
        targetDoneSec,
      });

      if (stillRunning) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [dropState.running, activeBody.gravityMs2]);

  // Render D3 Free-Fall Drop Tower SVG
  useEffect(() => {
    const svgEl = dropSvgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = 280;
    const height = 220;
    const topPad = 24;
    const bottomPad = 24;

    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const yScale = d3.scaleLinear().domain([0, 10]).range([topPad, height - bottomPad]);

    // Depth ruler ticks (0m, 2m, 4m, 6m, 8m, 10m)
    const ticks = [0, 2, 4, 6, 8, 10];
    svg
      .selectAll('.drop-grid')
      .data(ticks)
      .enter()
      .append('line')
      .attr('x1', 42)
      .attr('x2', width - 16)
      .attr('y1', (d) => yScale(d))
      .attr('y2', (d) => yScale(d))
      .attr('stroke', isLight ? '#e2e8f0' : '#1e293b')
      .attr('stroke-dasharray', (d) => (d === 10 ? 'none' : '3 3'))
      .attr('stroke-width', (d) => (d === 10 ? 1.8 : 1));

    svg
      .selectAll('.drop-label')
      .data(ticks)
      .enter()
      .append('text')
      .attr('x', 34)
      .attr('y', (d) => yScale(d) + 3)
      .attr('text-anchor', 'end')
      .attr('fill', isLight ? '#64748b' : '#94a3b8')
      .attr('font-size', '9.5px')
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .text((d) => `${d} m`);

    // Column 1: Earth Drop Lane
    const earthCx = 104;
    svg
      .append('text')
      .attr('x', earthCx)
      .attr('y', 14)
      .attr('text-anchor', 'middle')
      .attr('fill', isLight ? '#0284c7' : '#38bdf8')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .text(isEn ? 'Earth (1.0g)' : 'Terre (1,0g)');

    svg
      .append('line')
      .attr('x1', earthCx)
      .attr('x2', earthCx)
      .attr('y1', topPad)
      .attr('y2', yScale(dropState.earthY))
      .attr('stroke', '#38bdf8')
      .attr('stroke-opacity', 0.4)
      .attr('stroke-width', 2);

    svg
      .append('circle')
      .attr('cx', earthCx)
      .attr('cy', yScale(dropState.earthY))
      .attr('r', 10)
      .attr('fill', '#0284c7')
      .attr('stroke', '#7dd3fc')
      .attr('stroke-width', 2);

    // Column 2: Selected Body Drop Lane
    const targetCx = 204;
    svg
      .append('text')
      .attr('x', targetCx)
      .attr('y', 14)
      .attr('text-anchor', 'middle')
      .attr('fill', activeBody.color)
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .text(
        `${isEn ? activeBody.nameEn : activeBody.nameFr} (${activeBody.gravityEarthRatio.toFixed(2)}g)`
      );

    svg
      .append('line')
      .attr('x1', targetCx)
      .attr('x2', targetCx)
      .attr('y1', topPad)
      .attr('y2', yScale(dropState.targetY))
      .attr('stroke', activeBody.color)
      .attr('stroke-opacity', 0.45)
      .attr('stroke-width', 2);

    svg
      .append('circle')
      .attr('cx', targetCx)
      .attr('cy', yScale(dropState.targetY))
      .attr('r', 10)
      .attr('fill', activeBody.color)
      .attr('stroke', activeBody.glowColor)
      .attr('stroke-width', 2);
  }, [dropState, activeBody, isLight, isEn]);

  const inspectedWeightKgf = massKg * inspectedBody.gravityEarthRatio;
  const inspectedForceN = massKg * inspectedBody.gravityMs2;
  const inspectedDropSec = Math.sqrt((2 * 10) / inspectedBody.gravityMs2);
  const inspectedJumpM = 0.5 / inspectedBody.gravityEarthRatio;

  const startDropTest = () => {
    soundEngine.playWarpSound();
    setDropState({
      running: true,
      elapsedSec: 0,
      earthY: 0,
      targetY: 0,
      earthDoneSec: null,
      targetDoneSec: null,
    });
  };

  const resetDropTest = () => {
    soundEngine.playClickSound();
    setDropState({
      running: false,
      elapsedSec: 0,
      earthY: 0,
      targetY: 0,
      earthDoneSec: null,
      targetDoneSec: null,
    });
  };

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
        isLight
          ? 'bg-white/95 border-slate-200 text-slate-900 shadow-sm'
          : 'bg-slate-900/75 border-slate-800 text-slate-100'
      }`}
    >
      {/* Header + Metric Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-cyan-500" />
            <h3 className="text-sm sm:text-base font-bold font-orbitron">
              {isEn
                ? 'D3 Gravitational Attraction & Weight Simulator'
                : 'Attraction Gravitationnelle & Poids des Objets (D3.js)'}
            </h3>
          </div>
          <p className={`text-xs mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
            {isEn
              ? 'Select a standard mass or adjust the slider to see how weight (P = m · g) and free-fall speed change across the Solar System.'
              : 'Sélectionnez un objet étalon ou ajustez sa masse : observez instantanément comment son poids (P = m · g) et sa chute libre varient sur chaque astre.'}
          </p>
        </div>

        {/* Metric Toggle */}
        <div
          className={`inline-flex rounded-xl p-1 border self-start ${
            isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-950 border-slate-800'
          }`}
        >
          {(
            [
              { id: 'weight-kgf', labelFr: 'Poids (kgf)', labelEn: 'Weight (kgf)' },
              { id: 'force-n', labelFr: 'Force (Newtons)', labelEn: 'Force (N)' },
              { id: 'gravity-g', labelFr: 'Gravité (m/s²)', labelEn: 'Gravity (m/s²)' },
            ] as const
          ).map((tab) => {
            const active = metricMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setMetricMode(tab.id);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                  active
                    ? isLight
                      ? 'bg-white text-cyan-700 shadow-xs border border-cyan-200'
                      : 'bg-cyan-950/90 text-cyan-300 border border-cyan-500/40'
                    : isLight
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isEn ? tab.labelEn : tab.labelFr}
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls: Standard Object Presets + Fine Mass Slider */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 py-4 border-b border-slate-200/80 dark:border-slate-800">
        <div className="xl:col-span-7 flex flex-wrap gap-2">
          {GRAVITY_REFERENCE_OBJECTS.map((obj) => {
            const isSelected = activePresetId === obj.id && massKg === obj.massKg;
            return (
              <button
                key={obj.id}
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setActivePresetId(obj.id);
                  setMassKg(obj.massKg);
                }}
                className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? isLight
                      ? 'bg-cyan-50 border-cyan-500 text-cyan-900'
                      : 'bg-cyan-950/60 border-cyan-400 text-cyan-200'
                    : isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold font-mono tabular-nums">
                  {isEn ? obj.labelEn : obj.labelFr}
                </div>
                <div className={`text-[10px] mt-0.5 ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {isEn ? obj.subtitleEn : obj.subtitleFr}
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Earth Mass Slider */}
        <div
          className={`xl:col-span-5 rounded-xl border p-3 flex flex-col justify-center ${
            isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold">
              {isEn ? 'Object Earth Mass (m)' : 'Masse de l’objet sur Terre (m)'}
            </span>
            <span className="font-mono font-bold tabular-nums text-cyan-500">
              {massKg.toLocaleString(isEn ? 'en-US' : 'fr-FR')} kg
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={1200}
            step={1}
            value={massKg}
            aria-label={isEn ? 'Earth mass in kilograms' : 'Masse terrestre en kilogrammes'}
            onChange={(e) => {
              setActivePresetId('custom');
              setMassKg(Number(e.target.value));
            }}
            className="w-full accent-cyan-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono tabular-nums text-slate-400 mt-1">
            <span>1 kg</span>
            <span>75 kg</span>
            <span>500 kg</span>
            <span>1 200 kg</span>
          </div>
        </div>
      </div>

      {/* Main Content: D3 Gravity Chart (Left) + Telemetry Readout & D3 Drop Lab (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 pt-4">
        {/* Left: D3 Interactive Horizontal Scale Chart */}
        <div className="xl:col-span-7 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 mb-2">
            <span>
              {isEn
                ? 'Click any celestial body bar to inspect & test drop physics'
                : 'Cliquez sur une barre pour analyser la gravité et tester la chute libre'}
            </span>
            {secondaryBody && (
              <span className="text-orange-400 font-semibold">
                {isEn ? activeBody.nameEn : activeBody.nameFr} ·{' '}
                {isEn ? secondaryBody.nameEn : secondaryBody.nameFr}
              </span>
            )}
          </div>
          <div ref={barContainerRef} className="w-full overflow-hidden">
            <svg ref={barSvgRef} className="w-full block select-none" />
          </div>
        </div>

        {/* Right: Focused Body Physics HUD + Interactive 10m Drop Tower */}
        <div className="xl:col-span-5 flex flex-col gap-4">
          {/* Active/Hovered Body Telemetry Card */}
          <div
            className={`rounded-xl border p-4 ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/75 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: inspectedBody.color }}
                />
                <span className="text-sm font-bold font-orbitron">
                  {isEn ? inspectedBody.nameEn : inspectedBody.nameFr}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  · {isEn ? inspectedBody.typeEn : inspectedBody.typeFr}
                </span>
              </div>
              <span className="text-xs font-mono font-bold tabular-nums text-cyan-500">
                {inspectedBody.gravityEarthRatio.toFixed(2)} g
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-3 font-mono tabular-nums">
              <div
                className={`p-2.5 rounded-lg border ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="text-[10px] uppercase text-slate-400">
                  {isEn ? 'Apparent Weight' : 'Poids sur place'}
                </div>
                <div className="text-base font-bold text-cyan-500 mt-0.5">
                  {inspectedWeightKgf.toLocaleString(isEn ? 'en-US' : 'fr-FR', {
                    maximumFractionDigits: 1,
                  })}{' '}
                  kgf
                </div>
              </div>

              <div
                className={`p-2.5 rounded-lg border ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="text-[10px] uppercase text-slate-400">
                  {isEn ? 'Gravitational Force' : 'Force (P = m·g)'}
                </div>
                <div className="text-base font-bold mt-0.5">
                  {inspectedForceN.toLocaleString(isEn ? 'en-US' : 'fr-FR', {
                    maximumFractionDigits: 0,
                  })}{' '}
                  N
                </div>
              </div>

              <div
                className={`p-2.5 rounded-lg border ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="text-[10px] uppercase text-slate-400">
                  {isEn ? '10 m Free-Fall Time' : 'Chute de 10 m'}
                </div>
                <div className="text-sm font-bold mt-0.5">
                  {inspectedDropSec.toFixed(2)} s
                </div>
              </div>

              <div
                className={`p-2.5 rounded-lg border ${
                  isLight ? 'bg-white border-slate-200' : 'bg-slate-900/70 border-slate-800'
                }`}
              >
                <div className="text-[10px] uppercase text-slate-400">
                  {isEn ? '0.5m Earth Jump =' : 'Saut (0,5m Terre) ='}
                </div>
                <div className="text-sm font-bold text-emerald-500 mt-0.5">
                  {inspectedJumpM.toFixed(2)} m
                </div>
              </div>
            </div>

            <p className={`text-xs mt-3 leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              <Sparkles className="w-3.5 h-3.5 inline mr-1.5 text-amber-400" />
              {isEn ? inspectedBody.gravityNoteEn : inspectedBody.gravityNoteFr}
            </p>
          </div>

          {/* Interactive 10m D3 Free-Fall Simulator */}
          <div
            className={`rounded-xl border p-4 ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/75 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold font-orbitron">
                <ArrowDownToLine className="w-4 h-4 text-amber-400" />
                <span>
                  {isEn
                    ? `10 m Drop: Earth vs ${activeBody.nameEn}`
                    : `Chute 10 m : Terre vs ${activeBody.nameFr}`}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={startDropTest}
                  disabled={dropState.running}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-[11px] font-orbitron font-bold cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  <span>{isEn ? 'Drop' : 'Lâcher'}</span>
                </button>
                <button
                  type="button"
                  onClick={resetDropTest}
                  title={isEn ? 'Reset drop test' : 'Réinitialiser'}
                  className={`p-1.5 rounded-lg border cursor-pointer ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <svg ref={dropSvgRef} className="w-full h-48 block" />

            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <span>
                {isEn ? 'Earth:' : 'Terre :'}{' '}
                <strong className="text-sky-500">
                  {dropState.earthDoneSec
                    ? `${dropState.earthDoneSec.toFixed(2)} s`
                    : `${Math.sqrt(20 / EARTH_GRAVITY_MS2).toFixed(2)} s théor.`}
                </strong>
              </span>
              <span>
                {isEn ? activeBody.nameEn : activeBody.nameFr} :{' '}
                <strong style={{ color: activeBody.color }}>
                  {dropState.targetDoneSec
                    ? `${dropState.targetDoneSec.toFixed(2)} s`
                    : `${Math.sqrt(20 / activeBody.gravityMs2).toFixed(2)} s théor.`}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
