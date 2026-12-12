import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Pause,
  Play,
  RotateCcw,
  Target,
  Zap,
} from 'lucide-react';
import {
  GRAVITATIONAL_CONSTANT,
  JumpTrajectoryPoint,
  LUNAR_JUMP_BODIES,
  LunarBodyPhysics,
  formatPhysicsDistance,
  formatPhysicsDuration,
  getBodyEscapeVelocity,
  getBodySurfaceGravity,
  simulateNewtonianLunarJump,
} from '../utils/spaceJumpPhysics';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';

interface SpaceJumpCalculatorPanelProps {
  isLight: boolean;
}

function interpolateTrajectoryAtTime(
  points: JumpTrajectoryPoint[],
  targetT: number
): JumpTrajectoryPoint {
  if (points.length === 0) {
    return {
      t: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      speed: 0,
      altitude: 0,
      groundArcDist: 0,
      localGravity: 0,
    };
  }
  if (targetT <= points[0].t) return points[0];
  const last = points[points.length - 1];
  if (targetT >= last.t) return last;

  let lo = 0;
  let hi = points.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid].t <= targetT) lo = mid;
    else hi = mid;
  }

  const a = points[lo];
  const b = points[hi];
  const span = Math.max(1e-6, b.t - a.t);
  const f = Math.max(0, Math.min(1, (targetT - a.t) / span));

  return {
    t: a.t + (b.t - a.t) * f,
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    vx: a.vx + (b.vx - a.vx) * f,
    vy: a.vy + (b.vy - a.vy) * f,
    speed: a.speed + (b.speed - a.speed) * f,
    altitude: a.altitude + (b.altitude - a.altitude) * f,
    groundArcDist: a.groundArcDist + (b.groundArcDist - a.groundArcDist) * f,
    localGravity: a.localGravity + (b.localGravity - a.localGravity) * f,
  };
}

export const SpaceJumpCalculatorPanel: React.FC<SpaceJumpCalculatorPanelProps> = ({
  isLight,
}) => {
  const { language } = useSettings();
  const isEn = language === 'en';

  const [selectedMoonId, setSelectedMoonId] = useState<string>('moon');
  const [initialVelocity, setInitialVelocity] = useState<number>(6.5);
  const [launchAngleDeg, setLaunchAngleDeg] = useState<number>(45);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(0); // 0 = Auto (completes in ~4.5s)
  const [simElapsedSec, setSimElapsedSec] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedMoon: LunarBodyPhysics = useMemo(() => {
    return (
      LUNAR_JUMP_BODIES.find((m) => m.id === selectedMoonId) ||
      LUNAR_JUMP_BODIES[0]
    );
  }, [selectedMoonId]);

  const simulation = useMemo(() => {
    return simulateNewtonianLunarJump(
      selectedMoon,
      initialVelocity,
      launchAngleDeg
    );
  }, [selectedMoon, initialVelocity, launchAngleDeg]);

  // Restart playback cleanly whenever physics parameters change
  useEffect(() => {
    setSimElapsedSec(0);
    setIsPlaying(true);
  }, [selectedMoonId, initialVelocity, launchAngleDeg]);

  // Real-time trajectory playback loop
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastMs = performance.now();

    const tick = (now: number) => {
      const realDt = Math.min(0.08, (now - lastMs) / 1000);
      lastMs = now;

      const totalT = Math.max(0.2, simulation.flightTimeSec);
      const effectiveRate =
        speedMultiplier === 0 ? Math.max(1, totalT / 4.5) : speedMultiplier;

      setSimElapsedSec((prev) => {
        const next = prev + realDt * effectiveRate;
        if (next >= totalT) {
          setIsPlaying(false);
          return totalT;
        }
        return next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speedMultiplier, simulation.flightTimeSec]);

  const currentSample = useMemo(() => {
    return interpolateTrajectoryAtTime(simulation.points, simElapsedSec);
  }, [simulation.points, simElapsedSec]);

  // Render live trajectory canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const displayW = canvas.clientWidth || 760;
    const displayH = canvas.clientHeight || 390;
    if (canvas.width !== Math.floor(displayW * dpr) || canvas.height !== Math.floor(displayH * dpr)) {
      canvas.width = Math.floor(displayW * dpr);
      canvas.height = Math.floor(displayH * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, displayW, displayH);

    // 1. Space backdrop gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, displayH);
    if (isLight) {
      bgGrad.addColorStop(0, '#0f172a');
      bgGrad.addColorStop(1, '#1e293b');
    } else {
      bgGrad.addColorStop(0, '#030712');
      bgGrad.addColorStop(1, '#0b1224');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, displayW, displayH);

    // Subtle deterministic background stars
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 197 + 31) % 997) / 997 * displayW;
      const sy = ((i * 313 + 71) % 991) / 991 * (displayH * 0.72);
      const alpha = 0.25 + ((i * 29) % 10) * 0.06;
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
      ctx.fillRect(sx, sy, i % 4 === 0 ? 1.8 : 1.1, i % 4 === 0 ? 1.8 : 1.1);
    }

    const R = selectedMoon.radiusM;
    const pts = simulation.points;
    const useCurvatureView =
      simulation.outcome !== 'landed' ||
      simulation.groundRangeM > R * 0.28 ||
      simulation.maxAltitudeM > R * 0.14;

    if (useCurvatureView) {
      // --- GLOBAL / ORBITAL CURVATURE PROJECTION ---
      let maxExtent = R * 1.18;
      for (const p of pts) {
        const rDist = Math.hypot(p.x, p.y);
        if (rDist > maxExtent) maxExtent = rDist;
      }
      const pad = 34;
      const scale = Math.min(displayW - pad * 2, displayH - pad * 2) / (maxExtent * 2.15);
      const cx = displayW * 0.5;
      const cy = displayH * 0.53;

      const toScreen = (wx: number, wy: number): [number, number] => [
        cx + wx * scale,
        cy - wy * scale,
      ];

      // Faint gravity ring reference
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, R * scale * 1.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moon sphere
      const rPx = Math.max(12, R * scale);
      const moonGrad = ctx.createRadialGradient(
        cx - rPx * 0.25,
        cy - rPx * 0.25,
        rPx * 0.1,
        cx,
        cy,
        rPx
      );
      moonGrad.addColorStop(0, selectedMoon.color);
      moonGrad.addColorStop(1, selectedMoon.surfaceTint);

      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Predicted dotted path
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const [sx, sy] = toScreen(p.x, p.y);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Active traveled path up to current sample
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (pts[i].t > currentSample.t) break;
        const [sx, sy] = toScreen(pts[i].x, pts[i].y);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      const [curSx, curSy] = toScreen(currentSample.x, currentSample.y);
      ctx.lineTo(curSx, curSy);
      ctx.stroke();

      // Landing marker if landed
      if (simulation.outcome === 'landed' && pts.length > 1) {
        const endPt = pts[pts.length - 1];
        const [ex, ey] = toScreen(endPt.x, endPt.y);
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Astronaut / jumper glowing marker
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(curSx, curSy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      // --- LOCAL BALLISTIC HORIZON PROJECTION ---
      const padLeft = 58;
      const padRight = 36;
      const padTop = 36;
      const groundY = displayH - 54;

      const maxD = Math.max(1, simulation.groundRangeM);
      const maxH = Math.max(0.5, simulation.maxAltitudeM);
      const usableW = displayW - padLeft - padRight;
      const usableH = groundY - padTop;

      // Keep geometric proportions natural while ensuring shallow/steep jumps fit comfortably
      const scaleX = usableW / (maxD * 1.12);
      const scaleY = usableH / (maxH * 1.24);
      const uniformScale = Math.min(scaleX, scaleY);
      const useUniform = maxH / maxD > 0.12 && maxH / maxD < 6.5;
      const sxFactor = useUniform ? uniformScale : scaleX;
      const syFactor = useUniform ? uniformScale : scaleY;

      const toScreen = (groundArcM: number, altM: number): [number, number] => [
        padLeft + groundArcM * sxFactor,
        groundY - altM * syFactor,
      ];

      // Subtle altitude grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1;
      ctx.font = '10px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.78)';
      for (let g = 1; g <= 3; g++) {
        const altVal = (maxH * g) / 3;
        const gy = groundY - altVal * syFactor;
        if (gy > 20) {
          ctx.beginPath();
          ctx.moveTo(padLeft, gy);
          ctx.lineTo(displayW - padRight, gy);
          ctx.stroke();
          ctx.fillText(formatPhysicsDistance(altVal, isEn), 8, gy + 3);
        }
      }

      // Moon curved terrain horizon strip
      const surfGrad = ctx.createLinearGradient(0, groundY, 0, displayH);
      surfGrad.addColorStop(0, selectedMoon.surfaceTint);
      surfGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = surfGrad;
      ctx.beginPath();
      ctx.moveTo(0, displayH);
      ctx.lineTo(0, groundY + 4);
      ctx.quadraticCurveTo(displayW * 0.5, groundY - 6, displayW, groundY + 4);
      ctx.lineTo(displayW, displayH);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = selectedMoon.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY + 4);
      ctx.quadraticCurveTo(displayW * 0.5, groundY - 6, displayW, groundY + 4);
      ctx.stroke();

      // Predicted dotted arc
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const [sx, sy] = toScreen(p.groundArcDist, p.altitude);
        if (idx === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Launch angle vector arrow at origin
      const angleRad = (launchAngleDeg * Math.PI) / 180;
      const [ox, oy] = toScreen(0, 0);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(angleRad) * 44, oy - Math.sin(angleRad) * 44);
      ctx.stroke();

      // Traveled solid glowing trail
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (pts[i].t > currentSample.t) break;
        const [sx, sy] = toScreen(pts[i].groundArcDist, pts[i].altitude);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      const [curSx, curSy] = toScreen(
        currentSample.groundArcDist,
        currentSample.altitude
      );
      ctx.lineTo(curSx, curSy);
      ctx.stroke();

      // Landing marker beacon
      if (simulation.outcome === 'landed') {
        const [lx, ly] = toScreen(simulation.groundRangeM, 0);
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 10px ui-monospace, SFMono-Regular, monospace';
        ctx.fillStyle = '#6ee7b7';
        ctx.fillText(
          formatPhysicsDistance(simulation.groundRangeM, isEn),
          Math.min(displayW - 75, lx - 14),
          ly + 16
        );
      }

      // Live vertical drop line & astronaut marker
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(curSx, curSy);
      ctx.lineTo(curSx, groundY);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(curSx, curSy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Top-left Canvas Live HUD Stamp
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.fillRect(12, 12, 232, 48);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(12, 12, 232, 48);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(
      `t = ${formatPhysicsDuration(currentSample.t)}  ·  v = ${currentSample.speed.toFixed(1)} m/s`,
      20,
      30
    );
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '10px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(
      `h = ${formatPhysicsDistance(currentSample.altitude, isEn)}  ·  g(h) = ${currentSample.localGravity.toFixed(3)} m/s²`,
      20,
      48
    );

    ctx.restore();
  }, [simulation, currentSample, selectedMoon, launchAngleDeg, isLight, isEn]);

  const outcomeLabel = useMemo(() => {
    if (simulation.outcome === 'escaped') {
      return isEn
        ? 'Escape Velocity Exceeded — Hyperbolic Escape'
        : 'Vitesse de libération dépassée — Échappement spatial';
    }
    if (simulation.outcome === 'orbit') {
      return isEn
        ? 'Orbital Trajectory Achieved — Closed Orbit'
        : 'Trajectoire orbitale atteinte — Mise en orbite';
    }
    return isEn
      ? 'Ballistic Landing Trajectory Confirmed'
      : 'Trajectoire d’atterrissage balistique calculée';
  }, [simulation.outcome, isEn]);

  const outcomeColorClass =
    simulation.outcome === 'escaped'
      ? 'text-rose-400 border-rose-500/40 bg-rose-950/30'
      : simulation.outcome === 'orbit'
        ? 'text-amber-300 border-amber-500/40 bg-amber-950/30'
        : 'text-emerald-300 border-emerald-500/40 bg-emerald-950/30';

  const vEsc = getBodyEscapeVelocity(selectedMoon);
  const g0 = getBodySurfaceGravity(selectedMoon);
  const maxSliderVelocity = Math.max(40, Math.min(3500, Math.round(vEsc * 1.25)));

  const rangeVsEarthRatio =
    simulation.earthRangeM > 0.01
      ? simulation.groundRangeM / simulation.earthRangeM
      : 1;

  return (
    <div className="space-y-5">
      {/* TOP BAR: MOON SELECTOR STRIP */}
      <div
        className={`p-4 rounded-2xl border ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3
              className={`text-sm sm:text-base font-orbitron font-bold ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {isEn
                ? 'Select Target Moon (Newtonian Gravity Model)'
                : 'Sélection de la Lune Cible (Gravitation Universelle de Newton)'}
            </h3>
            <p className="text-xs text-slate-400 font-mono tabular-nums">
              F = G · M · m / r² · G = {GRAVITATIONAL_CONSTANT.toExponential(4)} m³·kg⁻¹·s⁻²
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-cyan-400">
            M = {selectedMoon.massKg.toExponential(3)} kg · R ={' '}
            {(selectedMoon.radiusM / 1000).toLocaleString(isEn ? 'en-US' : 'fr-FR')} km
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {LUNAR_JUMP_BODIES.map((moon) => {
            const active = moon.id === selectedMoonId;
            const mg = getBodySurfaceGravity(moon);
            return (
              <button
                key={moon.id}
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setSelectedMoonId(moon.id);
                  const moonEsc = getBodyEscapeVelocity(moon);
                  if (initialVelocity > moonEsc * 1.35) {
                    setInitialVelocity(Math.max(1.5, Math.round(moonEsc * 0.45 * 10) / 10));
                  }
                }}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? isLight
                      ? 'bg-cyan-50 border-cyan-500 text-slate-900 shadow-xs'
                      : 'bg-cyan-950/60 border-cyan-400 text-white'
                    : isLight
                      ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-cyan-400'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: moon.color }}
                  />
                  <span className="text-xs font-orbitron font-bold truncate">
                    {isEn ? moon.nameEn : moon.nameFr}
                  </span>
                </div>
                <div className="text-[10px] font-mono tabular-nums text-slate-400">
                  {isEn ? moon.parentEn : moon.parentFr} · {mg.toFixed(mg < 0.1 ? 3 : 2)} m/s²
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN GRID: PARAMETERS (LEFT) + REAL-TIME VISUALIZER (RIGHT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT CONTROLS */}
        <div
          className={`lg:col-span-4 p-4 sm:p-5 rounded-2xl border space-y-5 ${
            isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
          }`}
        >
          <div>
            <div className="text-xs font-orbitron font-bold text-cyan-400 mb-1">
              {isEn ? selectedMoon.nameEn : selectedMoon.nameFr}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {isEn ? selectedMoon.taglineEn : selectedMoon.taglineFr}
            </p>
          </div>

          {/* Initial Velocity Input + Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-orbitron font-semibold">
                {isEn ? 'Initial Velocity (v₀)' : 'Vitesse initiale (v₀)'}
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={0.5}
                  max={4000}
                  step={0.5}
                  value={initialVelocity}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (!Number.isNaN(val)) {
                      setInitialVelocity(Math.max(0.5, Math.min(4000, val)));
                    }
                  }}
                  className={`w-20 px-2 py-1 rounded-lg border text-xs font-mono tabular-nums text-right outline-none ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900'
                      : 'bg-slate-900 border-slate-700 text-cyan-300'
                  }`}
                />
                <span className="text-[11px] font-mono text-slate-400">m/s</span>
              </div>
            </div>

            <input
              type="range"
              min={0.5}
              max={maxSliderVelocity}
              step={maxSliderVelocity > 100 ? 1 : 0.2}
              value={Math.min(maxSliderVelocity, initialVelocity)}
              onChange={(e) => setInitialVelocity(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />

            <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400">
              <span>0,5 m/s</span>
              <span>
                v_esc = {vEsc.toFixed(vEsc < 30 ? 2 : 0)} m/s
              </span>
            </div>

            {/* Quick Velocity Presets */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { label: isEn ? 'Human Leap (3 m/s)' : 'Saut humain (3 m/s)', v: 3 },
                { label: isEn ? 'EVA Boost (10 m/s)' : 'Propulseur (10 m/s)', v: 10 },
                {
                  label: isEn ? '50% Escape' : '50% Libération',
                  v: Math.max(1, Math.round(vEsc * 0.5 * 10) / 10),
                },
                {
                  label: isEn ? '105% Escape' : '105% Libération',
                  v: Math.max(1, Math.round(vEsc * 1.05 * 10) / 10),
                },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setInitialVelocity(preset.v);
                  }}
                  className={`px-2 py-1 rounded-lg border text-[10px] font-mono cursor-pointer transition-colors ${
                    Math.abs(initialVelocity - preset.v) < 0.15
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                      : isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-cyan-400'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Launch Angle Input + Slider */}
          <div className="space-y-2 pt-2 border-t border-slate-800/40">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-orbitron font-semibold">
                {isEn ? 'Launch Angle (θ)' : 'Angle de lancement (θ)'}
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={5}
                  max={90}
                  step={1}
                  value={launchAngleDeg}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    if (!Number.isNaN(val)) {
                      setLaunchAngleDeg(Math.max(5, Math.min(90, val)));
                    }
                  }}
                  className={`w-16 px-2 py-1 rounded-lg border text-xs font-mono tabular-nums text-right outline-none ${
                    isLight
                      ? 'bg-slate-50 border-slate-300 text-slate-900'
                      : 'bg-slate-900 border-slate-700 text-amber-300'
                  }`}
                />
                <span className="text-[11px] font-mono text-slate-400">°</span>
              </div>
            </div>

            <input
              type="range"
              min={5}
              max={90}
              step={1}
              value={launchAngleDeg}
              onChange={(e) => setLaunchAngleDeg(parseFloat(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />

            <div className="flex items-center gap-1.5 pt-1">
              {[15, 30, 45, 65, 85].map((ang) => (
                <button
                  key={ang}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setLaunchAngleDeg(ang);
                  }}
                  className={`flex-1 py-1 rounded-lg border text-[10px] font-mono cursor-pointer transition-colors ${
                    launchAngleDeg === ang
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold'
                      : isLight
                        ? 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-400'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {ang}°
                </button>
              ))}
            </div>
          </div>

          {/* Newton Reference Values */}
          <div
            className={`p-3 rounded-xl border text-xs space-y-1.5 font-mono tabular-nums ${
              isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-950/60 border-slate-800 text-slate-300'
            }`}
          >
            <div className="flex justify-between">
              <span className="text-slate-400">{isEn ? 'Surface g₀' : 'Gravité g₀'}</span>
              <strong>{g0.toFixed(g0 < 0.1 ? 4 : 3)} m/s²</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{isEn ? 'Circular v_orb' : 'Vitesse orbitale'}</span>
              <strong>{simulation.circularOrbitVelocity.toFixed(1)} m/s</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">{isEn ? 'Escape v_esc' : 'Vitesse libération'}</span>
              <strong>{vEsc.toFixed(1)} m/s</strong>
            </div>
          </div>
        </div>

        {/* RIGHT REAL-TIME VISUALIZER & RESULTS */}
        <div className="lg:col-span-8 space-y-4">
          {/* Status & Playback Controls */}
          <div
            className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
            }`}
          >
            <div className={`px-3 py-1.5 rounded-xl border text-xs font-orbitron font-semibold ${outcomeColorClass}`}>
              {outcomeLabel}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  if (simElapsedSec >= simulation.flightTimeSec - 0.01) {
                    setSimElapsedSec(0);
                    setIsPlaying(true);
                  } else {
                    setIsPlaying((prev) => !prev);
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-xs cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : simElapsedSec >= simulation.flightTimeSec - 0.01 ? (isEn ? 'Replay' : 'Rejouer') : (isEn ? 'Play' : 'Lire')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setSimElapsedSec(0);
                  setIsPlaying(true);
                }}
                className={`p-1.5 rounded-lg border cursor-pointer ${
                  isLight ? 'border-slate-300 text-slate-700 hover:bg-slate-100' : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
                title={isEn ? 'Restart trajectory' : 'Relancer le saut'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <div
                className={`flex items-center rounded-lg border p-0.5 text-[10px] font-mono ${
                  isLight ? 'bg-slate-100 border-slate-200' : 'bg-slate-900 border-slate-800'
                }`}
              >
                {[
                  { val: 0, label: 'Auto' },
                  { val: 1, label: '1x' },
                  { val: 5, label: '5x' },
                  { val: 25, label: '25x' },
                ].map((spd) => (
                  <button
                    key={spd.label}
                    type="button"
                    onClick={() => setSpeedMultiplier(spd.val)}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      speedMultiplier === spd.val
                        ? 'bg-cyan-500 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {spd.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Real-Time Canvas */}
          <div className="rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
            <canvas
              ref={canvasRef}
              className="w-full h-[320px] sm:h-[370px] block"
            />
            {/* Time Scrubber */}
            <div
              className={`px-4 py-2.5 border-t flex items-center gap-3 text-xs font-mono tabular-nums ${
                isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              <span className="shrink-0 text-[11px]">
                {formatPhysicsDuration(currentSample.t)}
              </span>
              <input
                type="range"
                min={0}
                max={Math.max(0.1, simulation.flightTimeSec)}
                step={Math.max(0.01, simulation.flightTimeSec / 250)}
                value={Math.min(simulation.flightTimeSec, simElapsedSec)}
                onChange={(e) => {
                  setIsPlaying(false);
                  setSimElapsedSec(parseFloat(e.target.value));
                }}
                className="flex-1 accent-cyan-400 cursor-pointer"
              />
              <span className="shrink-0 text-[11px] text-slate-400">
                {formatPhysicsDuration(simulation.flightTimeSec)}
              </span>
            </div>
          </div>

          {/* 4 Trajectory Telemetry Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div
              className={`p-3.5 rounded-xl border ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
              }`}
            >
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isEn ? 'Ground Arc Range' : 'Portée au sol'}</span>
              </div>
              <div className="text-lg font-orbitron font-black text-emerald-400 font-mono tabular-nums mt-1">
                {simulation.outcome === 'escaped'
                  ? '∞'
                  : formatPhysicsDistance(simulation.groundRangeM, isEn)}
              </div>
              <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                {simulation.outcome === 'landed'
                  ? `${rangeVsEarthRatio.toFixed(1)}× vs Terre`
                  : isEn
                    ? 'Non-ballistic arc'
                    : 'Trajectoire ouverte'}
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
              }`}
            >
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isEn ? 'Max Altitude (Apogee)' : 'Altitude max (Apogée)'}</span>
              </div>
              <div className="text-lg font-orbitron font-black text-cyan-400 font-mono tabular-nums mt-1">
                {formatPhysicsDistance(simulation.maxAltitudeM, isEn)}
              </div>
              <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                Δg : −{simulation.maxGravityDropPct.toFixed(2)}% (1/r²)
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
              }`}
            >
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>{isEn ? 'Flight Duration' : 'Durée du vol'}</span>
              </div>
              <div className="text-lg font-orbitron font-black text-amber-400 font-mono tabular-nums mt-1">
                {formatPhysicsDuration(simulation.flightTimeSec)}
              </div>
              <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                {isEn ? 'Earth equiv' : 'Équiv. Terre'} :{' '}
                {formatPhysicsDistance(simulation.earthMaxHeightM, isEn)}
              </div>
            </div>

            <div
              className={`p-3.5 rounded-xl border ${
                isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
              }`}
            >
              <div className="text-[11px] text-slate-400">
                {simulation.outcome === 'landed'
                  ? isEn
                    ? 'Landing Velocity'
                    : 'Vitesse d’atterrissage'
                  : isEn
                    ? 'Current Velocity'
                    : 'Vitesse finale'}
              </div>
              <div className="text-lg font-orbitron font-black text-purple-400 font-mono tabular-nums mt-1">
                {simulation.landingSpeedMs.toFixed(1)} m/s
              </div>
              <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                {Math.round((initialVelocity / vEsc) * 100)}% v_esc
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
