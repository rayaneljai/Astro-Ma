import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  ArrowLeft,
  ArrowLeftRight,
  Compass,
  Maximize2,
  Orbit,
  Scale,
  Thermometer,
  BarChart3,
  FileDown,
  Check,
} from 'lucide-react';
import { PLANETS_DATA } from '../data/solarSystemData';
import {
  COMPARISON_PRESET_PAIRS,
  PLANET_ONLY_PHYSICS,
  PlanetaryPhysicsProfile,
  formatEarthDuration,
  formatRotationHours,
  getPhysicsProfileById,
} from '../data/planetaryComparisonData';
import { GravityAttractionD3Chart } from './GravityAttractionD3Chart';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';
import { exportComparativeSheetPdf } from '../utils/pdfExporter';

interface PlanetaryComparisonModalProps {
  onBack: () => void;
  onExplorePlanet?: (planetId: string) => void;
}

interface ComparisonAxisMetric {
  id: string;
  labelFr: string;
  labelEn: string;
  getValue: (p: PlanetaryPhysicsProfile) => number;
  formatValue: (p: PlanetaryPhysicsProfile, isEn: boolean) => string;
}

const RADAR_BAR_METRICS: ComparisonAxisMetric[] = [
  {
    id: 'diameter',
    labelFr: 'Diamètre',
    labelEn: 'Diameter',
    getValue: (p) => p.diameterKm,
    formatValue: (p, isEn) =>
      `${p.diameterKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km`,
  },
  {
    id: 'mass',
    labelFr: 'Masse',
    labelEn: 'Mass',
    getValue: (p) => p.massEarth,
    formatValue: (p, isEn) =>
      `${p.massEarth.toLocaleString(isEn ? 'en-US' : 'fr-FR', { maximumFractionDigits: 3 })} M⊕`,
  },
  {
    id: 'distance',
    labelFr: 'Distance Soleil',
    labelEn: 'Sun Distance',
    getValue: (p) => p.distanceAu || 0,
    formatValue: (p, isEn) =>
      `${(p.distanceAu || 0).toLocaleString(isEn ? 'en-US' : 'fr-FR', { maximumFractionDigits: 2 })} UA`,
  },
  {
    id: 'gravity',
    labelFr: 'Gravité',
    labelEn: 'Gravity',
    getValue: (p) => p.gravityMs2,
    formatValue: (p) => `${p.gravityMs2.toFixed(2)} m/s²`,
  },
  {
    id: 'escape',
    labelFr: 'Vit. Libération',
    labelEn: 'Escape Vel.',
    getValue: (p) => p.escapeVelocityKms,
    formatValue: (p) => `${p.escapeVelocityKms.toFixed(2)} km/s`,
  },
  {
    id: 'year',
    labelFr: 'Année Orbitale',
    labelEn: 'Orbital Year',
    getValue: (p) => p.orbitalPeriodDays,
    formatValue: (p, isEn) => formatEarthDuration(p.orbitalPeriodDays, isEn),
  },
  {
    id: 'moons',
    labelFr: 'Lunes',
    labelEn: 'Moons',
    getValue: (p) => p.moonsCount,
    formatValue: (p) => `${p.moonsCount}`,
  },
];

export const PlanetaryComparisonModal: React.FC<PlanetaryComparisonModalProps> = ({
  onBack,
  onExplorePlanet,
}) => {
  const { effectiveTheme, language } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const [planetAId, setPlanetAId] = useState<string>('earth');
  const [planetBId, setPlanetBId] = useState<string>('mars');
  const [scaleMode, setScaleMode] = useState<'linear' | 'sqrt'>('linear');
  const [hoveredMetricId, setHoveredMetricId] = useState<string | null>(null);
  const [gravityFocusedId, setGravityFocusedId] = useState<string>('mars');
  const [includeSolarMatrixPdf, setIncludeSolarMatrixPdf] = useState<boolean>(true);
  const [pdfFeedback, setPdfFeedback] = useState<string | null>(null);

  const sizeSvgRef = useRef<SVGSVGElement | null>(null);
  const orbitSvgRef = useRef<SVGSVGElement | null>(null);
  const multiChartSvgRef = useRef<SVGSVGElement | null>(null);
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const [chartWidth, setChartWidth] = useState<number>(560);

  const planetAData = useMemo(
    () => PLANETS_DATA.find((p) => p.id === planetAId) || PLANETS_DATA[2],
    [planetAId]
  );
  const planetBData = useMemo(
    () => PLANETS_DATA.find((p) => p.id === planetBId) || PLANETS_DATA[3],
    [planetBId]
  );

  const physicsA = useMemo(() => getPhysicsProfileById(planetAId), [planetAId]);
  const physicsB = useMemo(() => getPhysicsProfileById(planetBId), [planetBId]);

  useEffect(() => {
    const el = chartContainerRef.current;
    if (!el) return;
    const sync = () => {
      if (el.clientWidth > 200) setChartWidth(el.clientWidth);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleSwapPlanets = () => {
    soundEngine.playWarpSound();
    const prevA = planetAId;
    setPlanetAId(planetBId);
    setPlanetBId(prevA);
  };

  // D3 Chart 1: Side-by-Side Diameter Sphere Scale Comparison
  useEffect(() => {
    const svgEl = sizeSvgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = 520;
    const height = 230;
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const maxDiam = Math.max(physicsA.diameterKm, physicsB.diameterKm);
    const maxRadius = 72;

    const radiusScale =
      scaleMode === 'linear'
        ? d3.scaleLinear().domain([0, maxDiam]).range([0, maxRadius])
        : d3.scaleSqrt().domain([0, maxDiam]).range([0, maxRadius]);

    const rA = Math.max(9, radiusScale(physicsA.diameterKm));
    const rB = Math.max(9, radiusScale(physicsB.diameterKm));

    const defs = svg.append('defs');

    // Radial gradients for subtle 3D sphere shading
    [
      { id: 'gradPlanetA', color: physicsA.color, glow: physicsA.glowColor },
      { id: 'gradPlanetB', color: physicsB.color, glow: physicsB.glowColor },
    ].forEach((cfg) => {
      const grad = defs
        .append('radialGradient')
        .attr('id', cfg.id)
        .attr('cx', '35%')
        .attr('cy', '30%')
        .attr('r', '70%');
      grad.append('stop').attr('offset', '0%').attr('stop-color', cfg.glow);
      grad.append('stop').attr('offset', '65%').attr('stop-color', cfg.color);
      grad.append('stop').attr('offset', '100%').attr('stop-color', isLight ? '#334155' : '#020617');
    });

    // Reference baseline
    svg
      .append('line')
      .attr('x1', 28)
      .attr('x2', width - 28)
      .attr('y1', 176)
      .attr('y2', 176)
      .attr('stroke', isLight ? '#cbd5e1' : '#1e293b')
      .attr('stroke-dasharray', '4 4');

    const drawSphere = (
      cx: number,
      r: number,
      gradId: string,
      profile: PlanetaryPhysicsProfile,
      tag: string
    ) => {
      const cy = 104;
      const g = svg.append('g');

      // Earth scale reference ghost circle if neither is Earth or if linear scale
      const rEarth = Math.max(5, radiusScale(12742));
      if (profile.id !== 'earth') {
        g.append('circle')
          .attr('cx', cx)
          .attr('cy', cy)
          .attr('r', rEarth)
          .attr('fill', 'none')
          .attr('stroke', '#38bdf8')
          .attr('stroke-opacity', 0.35)
          .attr('stroke-dasharray', '3 3');
      }

      // Saturn decorative ring when Saturn is shown
      if (profile.id === 'saturn') {
        g.append('ellipse')
          .attr('cx', cx)
          .attr('cy', cy)
          .attr('rx', r * 1.48)
          .attr('ry', r * 0.32)
          .attr('fill', 'none')
          .attr('stroke', '#fde047')
          .attr('stroke-opacity', 0.65)
          .attr('stroke-width', 3)
          .attr('transform', `rotate(-14 ${cx} ${cy})`);
      }

      g.append('circle')
        .attr('cx', cx)
        .attr('cy', cy)
        .attr('r', r)
        .attr('fill', `url(#${gradId})`)
        .attr('stroke', profile.glowColor)
        .attr('stroke-width', 1.5);

      // Diameter caliper arrow
      g.append('line')
        .attr('x1', cx - r)
        .attr('x2', cx + r)
        .attr('y1', 184)
        .attr('y2', 184)
        .attr('stroke', profile.color)
        .attr('stroke-width', 1.5);

      g.append('text')
        .attr('x', cx)
        .attr('y', 22)
        .attr('text-anchor', 'middle')
        .attr('fill', isLight ? '#475569' : '#94a3b8')
        .attr('font-size', '10px')
        .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
        .text(tag);

      g.append('text')
        .attr('x', cx)
        .attr('y', 202)
        .attr('text-anchor', 'middle')
        .attr('fill', isLight ? '#0f172a' : '#f8fafc')
        .attr('font-size', '12px')
        .attr('font-weight', '700')
        .text(isEn ? profile.nameEn : profile.nameFr);

      g.append('text')
        .attr('x', cx)
        .attr('y', 218)
        .attr('text-anchor', 'middle')
        .attr('fill', profile.color)
        .attr('font-size', '11px')
        .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
        .attr('font-weight', '700')
        .text(
          `${profile.diameterKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km (${profile.diameterEarthRatio.toFixed(2)}× ⊕)`
        );
    };

    drawSphere(140, rA, 'gradPlanetA', physicsA, isEn ? 'PLANET A' : 'PLANÈTE A');
    drawSphere(380, rB, 'gradPlanetB', physicsB, isEn ? 'PLANET B' : 'PLANÈTE B');

    // Center ratio badge text
    const diamRatio = physicsA.diameterKm / physicsB.diameterKm;
    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', 100)
      .attr('text-anchor', 'middle')
      .attr('fill', isLight ? '#64748b' : '#94a3b8')
      .attr('font-size', '10px')
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .text(isEn ? 'RATIO A / B' : 'RAPPORT A / B');

    svg
      .append('text')
      .attr('x', width / 2)
      .attr('y', 117)
      .attr('text-anchor', 'middle')
      .attr('fill', isLight ? '#0284c7' : '#38bdf8')
      .attr('font-size', '14px')
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .attr('font-weight', '700')
      .text(`${diamRatio.toFixed(2)}×`);
  }, [physicsA, physicsB, scaleMode, isLight, isEn]);

  // D3 Chart 2: Heliocentric Distance Axis (Logarithmic 0.3 AU → 32 AU)
  useEffect(() => {
    const svgEl = orbitSvgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = 520;
    const height = 112;
    const padL = 34;
    const padR = 26;
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const xScale = d3.scaleLog().domain([0.3, 34]).range([padL, width - padR]);

    // Sun glowing origin
    svg.append('circle').attr('cx', 16).attr('cy', 56).attr('r', 10).attr('fill', '#f59e0b');
    svg
      .append('text')
      .attr('x', 16)
      .attr('y', 82)
      .attr('text-anchor', 'middle')
      .attr('fill', '#f59e0b')
      .attr('font-size', '9px')
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
      .text(isEn ? 'Sun' : 'Soleil');

    // Axis line
    svg
      .append('line')
      .attr('x1', padL)
      .attr('x2', width - padR)
      .attr('y1', 56)
      .attr('y2', 56)
      .attr('stroke', isLight ? '#cbd5e1' : '#334155')
      .attr('stroke-width', 2);

    // Reference AU ticks
    [0.5, 1, 2, 5, 10, 20, 30].forEach((au) => {
      const x = xScale(au);
      svg
        .append('line')
        .attr('x1', x)
        .attr('x2', x)
        .attr('y1', 52)
        .attr('y2', 60)
        .attr('stroke', isLight ? '#94a3b8' : '#475569');
      svg
        .append('text')
        .attr('x', x)
        .attr('y', 102)
        .attr('text-anchor', 'middle')
        .attr('fill', isLight ? '#64748b' : '#64748b')
        .attr('font-size', '9px')
        .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
        .text(`${au} UA`);
    });

    // Plot all 8 planets softly, highlight A & B
    PLANET_ONLY_PHYSICS.forEach((p) => {
      if (!p.distanceAu) return;
      const x = xScale(p.distanceAu);
      const isA = p.id === physicsA.id;
      const isB = p.id === physicsB.id;

      svg
        .append('circle')
        .attr('cx', x)
        .attr('cy', 56)
        .attr('r', isA || isB ? 7.5 : 3.8)
        .attr('fill', p.color)
        .attr('fill-opacity', isA || isB ? 1 : 0.45)
        .attr('stroke', isA ? '#38bdf8' : isB ? '#fb923c' : 'none')
        .attr('stroke-width', isA || isB ? 2.5 : 0);

      if (isA) {
        svg
          .append('text')
          .attr('x', x)
          .attr('y', 24)
          .attr('text-anchor', 'middle')
          .attr('fill', isLight ? '#0369a1' : '#7dd3fc')
          .attr('font-size', '10px')
          .attr('font-weight', '700')
          .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
          .text(`A: ${p.distanceAu.toFixed(2)} UA`);
        svg
          .append('line')
          .attr('x1', x)
          .attr('x2', x)
          .attr('y1', 29)
          .attr('y2', 46)
          .attr('stroke', '#38bdf8')
          .attr('stroke-width', 1.2);
      }

      if (isB && !isA) {
        svg
          .append('text')
          .attr('x', x)
          .attr('y', 82)
          .attr('text-anchor', 'middle')
          .attr('fill', isLight ? '#c2410c' : '#fdba74')
          .attr('font-size', '10px')
          .attr('font-weight', '700')
          .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace')
          .text(`B: ${p.distanceAu.toFixed(2)} UA`);
        svg
          .append('line')
          .attr('x1', x)
          .attr('x2', x)
          .attr('y1', 66)
          .attr('y2', 73)
          .attr('stroke', '#fb923c')
          .attr('stroke-width', 1.2);
      }
    });
  }, [physicsA, physicsB, isLight, isEn]);

  // D3 Chart 3: Multi-Metric Comparative Grouped Horizontal Bars (Normalized 0–100% of Solar System Max)
  useEffect(() => {
    const svgEl = multiChartSvgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const margin = {
      top: 14,
      right: chartWidth < 460 ? 18 : 24,
      bottom: 28,
      left: chartWidth < 460 ? 94 : 118,
    };
    const rowHeight = 44;
    const innerHeight = RADAR_BAR_METRICS.length * rowHeight;
    const totalHeight = innerHeight + margin.top + margin.bottom;
    const innerWidth = Math.max(150, chartWidth - margin.left - margin.right);

    svg
      .attr('viewBox', `0 0 ${chartWidth} ${totalHeight}`)
      .attr('width', chartWidth)
      .attr('height', totalHeight);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const yScale = d3
      .scaleBand<string>()
      .domain(RADAR_BAR_METRICS.map((m) => m.id))
      .range([0, innerHeight])
      .padding(0.24);

    const xScale = d3.scaleLinear().domain([0, 100]).range([0, innerWidth]);

    // Gridlines at 25%, 50%, 75%, 100%
    [25, 50, 75, 100].forEach((pct) => {
      g.append('line')
        .attr('x1', xScale(pct))
        .attr('x2', xScale(pct))
        .attr('y1', 0)
        .attr('y2', innerHeight)
        .attr('stroke', isLight ? '#e2e8f0' : '#1e293b')
        .attr('stroke-dasharray', '3 3');
    });

    const rows = g
      .selectAll('.metric-row')
      .data(RADAR_BAR_METRICS)
      .enter()
      .append('g')
      .attr('class', 'metric-row')
      .style('cursor', 'pointer')
      .on('mouseenter', (_, d) => setHoveredMetricId(d.id))
      .on('mouseleave', () => setHoveredMetricId(null));

    rows
      .append('rect')
      .attr('x', -margin.left + 2)
      .attr('y', (d) => (yScale(d.id) || 0) - 2)
      .attr('width', innerWidth + margin.left + margin.right - 4)
      .attr('height', yScale.bandwidth() + 4)
      .attr('rx', 8)
      .attr('fill', (d) =>
        hoveredMetricId === d.id
          ? isLight
            ? 'rgba(148,163,184,0.14)'
            : 'rgba(148,163,184,0.08)'
          : 'transparent'
      );

    // Criterion labels
    rows
      .append('text')
      .attr('x', -10)
      .attr('y', (d) => (yScale(d.id) || 0) + yScale.bandwidth() / 2 + 4)
      .attr('text-anchor', 'end')
      .attr('fill', isLight ? '#1e293b' : '#cbd5e1')
      .attr('font-size', '11.5px')
      .attr('font-weight', '600')
      .text((d) => (isEn ? d.labelEn : d.labelFr));

    rows.each(function (metric) {
      const rowG = d3.select(this);
      const yTop = yScale(metric.id) || 0;
      const bandH = yScale.bandwidth();
      const subBarH = Math.max(8, (bandH - 4) / 2);

      const valA = metric.getValue(physicsA);
      const valB = metric.getValue(physicsB);
      const systemMax = d3.max(PLANET_ONLY_PHYSICS, (p) => metric.getValue(p)) || 1;

      const pctA = systemMax > 0 ? Math.max(3, (valA / systemMax) * 100) : 0;
      const pctB = systemMax > 0 ? Math.max(3, (valB / systemMax) * 100) : 0;

      // Track A
      rowG
        .append('rect')
        .attr('x', 0)
        .attr('y', yTop)
        .attr('width', innerWidth)
        .attr('height', subBarH)
        .attr('rx', 4)
        .attr('fill', isLight ? '#f1f5f9' : '#0f172a');

      // Bar A
      rowG
        .append('rect')
        .attr('x', 0)
        .attr('y', yTop)
        .attr('width', xScale(pctA))
        .attr('height', subBarH)
        .attr('rx', 4)
        .attr('fill', '#38bdf8');

      // Track B
      rowG
        .append('rect')
        .attr('x', 0)
        .attr('y', yTop + subBarH + 4)
        .attr('width', innerWidth)
        .attr('height', subBarH)
        .attr('rx', 4)
        .attr('fill', isLight ? '#f1f5f9' : '#0f172a');

      // Bar B
      rowG
        .append('rect')
        .attr('x', 0)
        .attr('y', yTop + subBarH + 4)
        .attr('width', xScale(pctB))
        .attr('height', subBarH)
        .attr('rx', 4)
        .attr('fill', '#f97316');
    });

    // Bottom axis
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(4)
      .tickFormat((d) => `${d}%`);

    const xAxisG = g.append('g').attr('transform', `translate(0,${innerHeight + 4})`).call(xAxis);
    xAxisG.selectAll('path, line').attr('stroke', isLight ? '#94a3b8' : '#334155');
    xAxisG
      .selectAll('text')
      .attr('fill', isLight ? '#64748b' : '#94a3b8')
      .attr('font-size', '10px')
      .attr('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace');
  }, [physicsA, physicsB, chartWidth, isLight, isEn, hoveredMetricId]);

  const hoveredMetric = useMemo(
    () =>
      RADAR_BAR_METRICS.find((m) => m.id === hoveredMetricId) || RADAR_BAR_METRICS[0],
    [hoveredMetricId]
  );

  // Side-by-side structured technical specs
  const specRows = useMemo(() => {
    const ratioStr = (a: number, b: number, unit = '×') => {
      if (b === 0 && a === 0) return '1,00×';
      if (b === 0) return '—';
      const r = a / b;
      return `${r.toLocaleString(isEn ? 'en-US' : 'fr-FR', { maximumFractionDigits: 2 })}${unit}`;
    };

    return [
      {
        labelFr: 'Diamètre équatorial',
        labelEn: 'Equatorial Diameter',
        valA: `${physicsA.diameterKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km`,
        valB: `${physicsB.diameterKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km`,
        delta: `A = ${ratioStr(physicsA.diameterKm, physicsB.diameterKm)} B`,
      },
      {
        labelFr: 'Masse (Terre = 1)',
        labelEn: 'Mass (Earth = 1)',
        valA: `${physicsA.massKgLabel} (${physicsA.massEarth}×)`,
        valB: `${physicsB.massKgLabel} (${physicsB.massEarth}×)`,
        delta: `A = ${ratioStr(physicsA.massEarth, physicsB.massEarth)} B`,
      },
      {
        labelFr: 'Distance du Soleil',
        labelEn: 'Distance from Sun',
        valA: `${(physicsA.distanceMillionKm || 0).toLocaleString(isEn ? 'en-US' : 'fr-FR')} M km (${(physicsA.distanceAu || 0).toFixed(2)} UA)`,
        valB: `${(physicsB.distanceMillionKm || 0).toLocaleString(isEn ? 'en-US' : 'fr-FR')} M km (${(physicsB.distanceAu || 0).toFixed(2)} UA)`,
        delta: `A = ${ratioStr(physicsA.distanceAu || 0, physicsB.distanceAu || 0)} B`,
      },
      {
        labelFr: 'Gravité de surface',
        labelEn: 'Surface Gravity',
        valA: `${physicsA.gravityMs2.toFixed(2)} m/s² (${physicsA.gravityEarthRatio.toFixed(2)} g)`,
        valB: `${physicsB.gravityMs2.toFixed(2)} m/s² (${physicsB.gravityEarthRatio.toFixed(2)} g)`,
        delta: `A = ${ratioStr(physicsA.gravityMs2, physicsB.gravityMs2)} B`,
      },
      {
        labelFr: 'Vitesse de libération',
        labelEn: 'Escape Velocity',
        valA: `${physicsA.escapeVelocityKms.toFixed(2)} km/s`,
        valB: `${physicsB.escapeVelocityKms.toFixed(2)} km/s`,
        delta: `A = ${ratioStr(physicsA.escapeVelocityKms, physicsB.escapeVelocityKms)} B`,
      },
      {
        labelFr: 'Période orbitale (Année)',
        labelEn: 'Orbital Period (Year)',
        valA: formatEarthDuration(physicsA.orbitalPeriodDays, isEn),
        valB: formatEarthDuration(physicsB.orbitalPeriodDays, isEn),
        delta: `A = ${ratioStr(physicsA.orbitalPeriodDays, physicsB.orbitalPeriodDays)} B`,
      },
      {
        labelFr: 'Rotation sur soi (Jour)',
        labelEn: 'Sidereal Day',
        valA: formatRotationHours(physicsA.rotationPeriodHours, isEn),
        valB: formatRotationHours(physicsB.rotationPeriodHours, isEn),
        delta:
          (physicsA.rotationPeriodHours < 0) !== (physicsB.rotationPeriodHours < 0)
            ? isEn
              ? 'Opposite spin'
              : 'Sens opposé'
            : isEn
            ? 'Same spin'
            : 'Même sens',
      },
      {
        labelFr: 'Température moyenne',
        labelEn: 'Mean Temperature',
        valA: `${physicsA.avgTempC} °C`,
        valB: `${physicsB.avgTempC} °C`,
        delta: `Δ ${Math.abs(physicsA.avgTempC - physicsB.avgTempC)} °C`,
      },
      {
        labelFr: 'Densité & Inclinaison',
        labelEn: 'Density & Axial Tilt',
        valA: `${physicsA.densityGcm3.toFixed(2)} g/cm³ · ${physicsA.axialTiltDeg}°`,
        valB: `${physicsB.densityGcm3.toFixed(2)} g/cm³ · ${physicsB.axialTiltDeg}°`,
        delta: `Δ ${(physicsA.densityGcm3 - physicsB.densityGcm3).toFixed(2)} g/cm³`,
      },
      {
        labelFr: 'Satellites & Anneaux',
        labelEn: 'Moons & Rings',
        valA: `${physicsA.moonsCount} ${isEn ? 'moons' : 'lunes'} · ${physicsA.ringsCount} ${isEn ? 'rings' : 'anneaux'}`,
        valB: `${physicsB.moonsCount} ${isEn ? 'moons' : 'lunes'} · ${physicsB.ringsCount} ${isEn ? 'rings' : 'anneaux'}`,
        delta: `${physicsA.moonsCount} vs ${physicsB.moonsCount}`,
      },
    ];
  }, [physicsA, physicsB, isEn]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16 z-20">
      {/* Sticky Top Header */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 backdrop-blur-md ${
          isLight
            ? 'bg-white/95 border-slate-200 shadow-sm'
            : 'bg-slate-900/80 border-slate-800'
        }`}
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-orbitron font-bold cursor-pointer transition-colors shrink-0 ${
              isLight
                ? 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
                : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-cyan-400'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isEn ? 'Menu' : 'Retour'}</span>
          </button>

          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-cyan-500">
              <span>{isEn ? 'Astrophysics Comparator' : 'Comparateur Astrophysique'}</span>
              <span aria-hidden="true">·</span>
              <span>D3.js</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black font-orbitron mt-0.5">
              {isEn ? 'Planetary Comparison & Gravity Lab' : 'Comparaison Planétaire & Gravité'}
            </h1>
          </div>
        </div>

        {/* Preset Pairs & PDF Export Tool */}
        <div className="flex flex-wrap items-center gap-2">
          {COMPARISON_PRESET_PAIRS.map((pair) => {
            const active = planetAId === pair.planetA && planetBId === pair.planetB;
            return (
              <button
                key={pair.id}
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setPlanetAId(pair.planetA);
                  setPlanetBId(pair.planetB);
                  setGravityFocusedId(pair.planetB);
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-orbitron font-semibold transition-colors cursor-pointer ${
                  active
                    ? isLight
                      ? 'bg-cyan-50 border-cyan-500 text-cyan-900'
                      : 'bg-cyan-950/75 border-cyan-400 text-cyan-200'
                    : isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                    : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {isEn ? pair.labelEn : pair.labelFr}
              </button>
            );
          })}

          <div className={`h-5 w-px mx-1 hidden sm:block ${isLight ? 'bg-slate-200' : 'bg-slate-800'}`} />

          <label
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-mono cursor-pointer select-none ${
              isLight
                ? 'bg-slate-50 border-slate-200 text-slate-700'
                : 'bg-slate-950/70 border-slate-800 text-slate-300'
            }`}
            title={
              isEn
                ? 'Include full 8-planet reference table in exported PDF'
                : 'Inclure le tableau comparatif complet des 8 planètes dans le PDF'
            }
          >
            <input
              type="checkbox"
              checked={includeSolarMatrixPdf}
              onChange={(e) => setIncludeSolarMatrixPdf(e.target.checked)}
              className="accent-cyan-500 cursor-pointer"
            />
            <span>{isEn ? '+8 Planets' : '+8 Planètes'}</span>
          </label>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              const fname = exportComparativeSheetPdf({
                physicsA,
                physicsB,
                isEn,
                includeFullSolarSystemTable: includeSolarMatrixPdf,
              });
              setPdfFeedback(fname);
              setTimeout(() => setPdfFeedback(null), 3200);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-orbitron font-bold cursor-pointer transition-colors shadow-sm whitespace-nowrap"
          >
            {pdfFeedback ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{isEn ? 'PDF Downloaded' : 'PDF téléchargé'}</span>
              </>
            ) : (
              <>
                <FileDown className="w-3.5 h-3.5" />
                <span>{isEn ? 'Export PDF Sheet' : 'Exporter Fiche PDF'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dual Planet Selector Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-stretch mb-6">
        {/* Planet A Card */}
        <div
          className={`lg:col-span-5 rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
            isLight
              ? 'bg-white border-sky-400/80 shadow-sm'
              : 'bg-slate-900/85 border-sky-500/60'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={planetAData.image}
                alt={planetAData.frenchName}
                className="w-14 h-14 rounded-full object-cover border-2 border-sky-400 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[11px] font-mono uppercase tracking-wider text-sky-500 font-bold">
                  {isEn ? 'Planet A' : 'Planète A'} · {isEn ? physicsA.typeEn : physicsA.typeFr}
                </div>
                <select
                  aria-label={isEn ? 'Select Planet A' : 'Sélectionner la Planète A'}
                  value={planetAId}
                  onChange={(e) => {
                    soundEngine.playClickSound();
                    setPlanetAId(e.target.value);
                    setGravityFocusedId(e.target.value);
                  }}
                  className={`mt-1 w-full rounded-xl border px-3 py-1.5 text-sm font-orbitron font-bold cursor-pointer ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900'
                      : 'bg-slate-950 border-slate-700 text-white'
                  }`}
                >
                  {PLANETS_DATA.map((p) => (
                    <option key={p.id} value={p.id}>
                      {isEn ? p.name : p.frenchName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {onExplorePlanet && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playWarpSound();
                  onExplorePlanet(planetAData.id);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-orbitron font-bold cursor-pointer shrink-0"
              >
                <Compass className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isEn ? 'Surface 360°' : 'Surface 360°'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800 font-mono tabular-nums text-xs">
            <div>
              <div className="text-[10px] text-slate-400">{isEn ? 'Diameter' : 'Diamètre'}</div>
              <div className="font-bold">
                {physicsA.diameterKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">{isEn ? 'Gravity' : 'Gravité'}</div>
              <div className="font-bold text-sky-500">{physicsA.gravityMs2.toFixed(2)} m/s²</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">{isEn ? 'Sun Dist.' : 'Dist. Soleil'}</div>
              <div className="font-bold">{(physicsA.distanceAu || 0).toFixed(2)} UA</div>
            </div>
          </div>
        </div>

        {/* Center Swap Button */}
        <div className="lg:col-span-1 flex items-center justify-center">
          <button
            type="button"
            onClick={handleSwapPlanets}
            title={isEn ? 'Swap planets A and B' : 'Permuter Planète A et Planète B'}
            className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer ${
              isLight
                ? 'bg-white border-slate-300 text-slate-700 hover:border-cyan-500'
                : 'bg-slate-900 border-slate-700 text-cyan-300 hover:border-cyan-400'
            }`}
          >
            <ArrowLeftRight className="w-5 h-5" />
          </button>
        </div>

        {/* Planet B Card */}
        <div
          className={`lg:col-span-5 rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
            isLight
              ? 'bg-white border-orange-400/80 shadow-sm'
              : 'bg-slate-900/85 border-orange-500/60'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={planetBData.image}
                alt={planetBData.frenchName}
                className="w-14 h-14 rounded-full object-cover border-2 border-orange-400 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[11px] font-mono uppercase tracking-wider text-orange-500 font-bold">
                  {isEn ? 'Planet B' : 'Planète B'} · {isEn ? physicsB.typeEn : physicsB.typeFr}
                </div>
                <select
                  aria-label={isEn ? 'Select Planet B' : 'Sélectionner la Planète B'}
                  value={planetBId}
                  onChange={(e) => {
                    soundEngine.playClickSound();
                    setPlanetBId(e.target.value);
                    setGravityFocusedId(e.target.value);
                  }}
                  className={`mt-1 w-full rounded-xl border px-3 py-1.5 text-sm font-orbitron font-bold cursor-pointer ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900'
                      : 'bg-slate-950 border-slate-700 text-white'
                  }`}
                >
                  {PLANETS_DATA.map((p) => (
                    <option key={p.id} value={p.id}>
                      {isEn ? p.name : p.frenchName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {onExplorePlanet && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playWarpSound();
                  onExplorePlanet(planetBData.id);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-orbitron font-bold cursor-pointer shrink-0"
              >
                <Compass className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isEn ? 'Surface 360°' : 'Surface 360°'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800 font-mono tabular-nums text-xs">
            <div>
              <div className="text-[10px] text-slate-400">{isEn ? 'Diameter' : 'Diamètre'}</div>
              <div className="font-bold">
                {physicsB.diameterKm.toLocaleString(isEn ? 'en-US' : 'fr-FR')} km
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">{isEn ? 'Gravity' : 'Gravité'}</div>
              <div className="font-bold text-orange-500">{physicsB.gravityMs2.toFixed(2)} m/s²</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">{isEn ? 'Sun Dist.' : 'Dist. Soleil'}</div>
              <div className="font-bold">{(physicsB.distanceAu || 0).toFixed(2)} UA</div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual D3 Charts Row: Scale + Multi-Metric Normalized Bar Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-6">
        {/* Left: D3 Proportional Diameter & Sun Distance Strip */}
        <div
          className={`xl:col-span-6 rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 ${
            isLight
              ? 'bg-white/95 border-slate-200 shadow-sm'
              : 'bg-slate-900/75 border-slate-800'
          }`}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Maximize2 className="w-4 h-4 text-cyan-500" />
                <h2 className="text-sm sm:text-base font-bold font-orbitron">
                  {isEn ? 'Visual Scale & Sun Distance (D3)' : 'Échelle de Taille & Distance Solaire (D3)'}
                </h2>
              </div>

              <div
                className={`inline-flex rounded-lg p-0.5 border text-[11px] font-mono ${
                  isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-950 border-slate-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setScaleMode('linear')}
                  className={`px-2 py-1 rounded-md cursor-pointer ${
                    scaleMode === 'linear'
                      ? isLight
                        ? 'bg-white text-cyan-700 font-bold'
                        : 'bg-cyan-950 text-cyan-300 font-bold'
                      : 'text-slate-400'
                  }`}
                >
                  {isEn ? 'True Scale' : 'Échelle réelle'}
                </button>
                <button
                  type="button"
                  onClick={() => setScaleMode('sqrt')}
                  className={`px-2 py-1 rounded-md cursor-pointer ${
                    scaleMode === 'sqrt'
                      ? isLight
                        ? 'bg-white text-cyan-700 font-bold'
                        : 'bg-cyan-950 text-cyan-300 font-bold'
                      : 'text-slate-400'
                  }`}
                >
                  {isEn ? 'Readable Sqrt' : 'Lisible (√)'}
                </button>
              </div>
            </div>

            <svg ref={sizeSvgRef} className="w-full block select-none" />
            <div className="text-[11px] font-mono text-slate-400 text-center mt-1">
              {isEn
                ? 'Dashed blue circle shows Earth diameter (12,742 km) as visual benchmark'
                : 'Cercle bleu pointillé : repère du diamètre terrestre (12 742 km)'}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-orbitron font-bold mb-1">
              <Orbit className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {isEn ? 'Heliocentric Orbit Scale (Logarithmic AU)' : 'Position Héliocentrique (Échelle Log UA)'}
              </span>
            </div>
            <svg ref={orbitSvgRef} className="w-full block select-none" />
          </div>
        </div>

        {/* Right: D3 Multi-Metric Grouped Comparative Chart */}
        <div
          className={`xl:col-span-6 rounded-2xl border p-4 sm:p-5 flex flex-col justify-between ${
            isLight
              ? 'bg-white/95 border-slate-200 shadow-sm'
              : 'bg-slate-900/75 border-slate-800'
          }`}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-orange-400" />
                <h2 className="text-sm sm:text-base font-bold font-orbitron">
                  {isEn ? 'Multi-Metric Comparison (% of Solar Max)' : 'Profil Comparatif Multi-Critères (% Max Solaire)'}
                </h2>
              </div>

              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span className="flex items-center gap-1.5 text-sky-500 font-bold">
                  <span className="w-2.5 h-2.5 rounded-xs bg-sky-400 inline-block" />
                  {isEn ? physicsA.nameEn : physicsA.nameFr}
                </span>
                <span className="flex items-center gap-1.5 text-orange-500 font-bold">
                  <span className="w-2.5 h-2.5 rounded-xs bg-orange-500 inline-block" />
                  {isEn ? physicsB.nameEn : physicsB.nameFr}
                </span>
              </div>
            </div>

            <div ref={chartContainerRef} className="w-full overflow-hidden">
              <svg ref={multiChartSvgRef} className="w-full block select-none" />
            </div>
          </div>

          {/* Interactive Readout of Hovered / Active Metric */}
          <div
            className={`mt-3 rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-xs ${
              isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/75 border-slate-800'
            }`}
          >
            <div>
              <span className="text-slate-400 uppercase text-[10px] block">
                {isEn ? 'Inspected Criterion' : 'Critère inspecté'}
              </span>
              <span className="font-bold">
                {isEn ? hoveredMetric.labelEn : hoveredMetric.labelFr}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              <span className="text-sky-500 font-bold">
                {isEn ? physicsA.nameEn : physicsA.nameFr}: {hoveredMetric.formatValue(physicsA, isEn)}
              </span>
              <span className="text-orange-500 font-bold">
                {isEn ? physicsB.nameEn : physicsB.nameFr}: {hoveredMetric.formatValue(physicsB, isEn)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Technical Data Table */}
      <div
        className={`rounded-2xl border overflow-hidden mb-6 ${
          isLight
            ? 'bg-white/95 border-slate-200 shadow-sm'
            : 'bg-slate-900/75 border-slate-800'
        }`}
      >
        <div className="p-4 sm:p-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm sm:text-base font-bold font-orbitron">
              {isEn ? 'Side-by-Side Technical Specifications' : 'Données Techniques Côte à Côte'}
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            {isEn ? physicsA.atmosphereEn : physicsA.atmosphereFr} · {isEn ? physicsB.atmosphereEn : physicsB.atmosphereFr}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr
                className={`border-b font-orbitron text-[11px] uppercase tracking-wider ${
                  isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-slate-950/80 border-slate-800 text-slate-400'
                }`}
              >
                <th className="py-3 px-4">{isEn ? 'Specification' : 'Paramètre'}</th>
                <th className="py-3 px-4 text-sky-500">{isEn ? physicsA.nameEn : physicsA.nameFr}</th>
                <th className="py-3 px-4 text-orange-500">{isEn ? physicsB.nameEn : physicsB.nameFr}</th>
                <th className="py-3 px-4">{isEn ? 'Ratio / Delta' : 'Écart / Ratio'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 font-mono tabular-nums">
              {specRows.map((row) => (
                <tr
                  key={row.labelFr}
                  className={
                    isLight ? 'hover:bg-slate-50/90' : 'hover:bg-slate-800/40'
                  }
                >
                  <td className="py-3 px-4 font-sans font-semibold">
                    {isEn ? row.labelEn : row.labelFr}
                  </td>
                  <td className="py-3 px-4 font-semibold">{row.valA}</td>
                  <td className="py-3 px-4 font-semibold">{row.valB}</td>
                  <td className="py-3 px-4 text-cyan-500 font-bold">{row.delta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dedicated D3 Gravitational Attraction & Weight Simulator */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400 px-1">
          <Scale className="w-3.5 h-3.5 text-cyan-500" />
          <span>
            {isEn
              ? `Highlighted in chart: ${physicsA.nameEn} (blue) & ${physicsB.nameEn} (orange)`
              : `Astres comparés mis en évidence : ${physicsA.nameFr} (bleu) & ${physicsB.nameFr} (orange)`}
          </span>
        </div>
        <GravityAttractionD3Chart
          isLight={isLight}
          isEn={isEn}
          selectedPlanetId={gravityFocusedId}
          secondaryPlanetId={gravityFocusedId === planetAId ? planetBId : planetAId}
          onSelectPlanet={(id) => setGravityFocusedId(id)}
        />
      </div>
    </div>
  );
};
