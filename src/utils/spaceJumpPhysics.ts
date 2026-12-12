/**
 * Newtonian Universal Gravitation Ballistic & Orbital Jump Simulator
 * F = G * M * m / r^2   |   a(r) = -(G * M / |r|^3) * r
 */

export const GRAVITATIONAL_CONSTANT = 6.6743e-11; // m^3 kg^-1 s^-2
export const EARTH_SURFACE_GRAVITY = 9.80665; // m/s^2

export interface LunarBodyPhysics {
  id: string;
  nameFr: string;
  nameEn: string;
  parentFr: string;
  parentEn: string;
  massKg: number;
  radiusM: number;
  color: string;
  surfaceTint: string;
  taglineFr: string;
  taglineEn: string;
}

export const LUNAR_JUMP_BODIES: LunarBodyPhysics[] = [
  {
    id: 'moon',
    nameFr: 'La Lune',
    nameEn: 'The Moon',
    parentFr: 'Terre',
    parentEn: 'Earth',
    massKg: 7.342e22,
    radiusM: 1_737_400,
    color: '#cbd5e1',
    surfaceTint: '#64748b',
    taglineFr: 'Gravité modérée (0,165 g) · Sauts Apollo classiques',
    taglineEn: 'Moderate gravity (0.165 g) · Classic Apollo bounds',
  },
  {
    id: 'phobos',
    nameFr: 'Phobos',
    nameEn: 'Phobos',
    parentFr: 'Mars',
    parentEn: 'Mars',
    massKg: 1.0659e16,
    radiusM: 11_267,
    color: '#a8a29e',
    surfaceTint: '#78716c',
    taglineFr: 'Micro-gravité extrême · Un saut rapide peut libérer en orbite',
    taglineEn: 'Extreme micro-gravity · A brisk leap nears escape velocity',
  },
  {
    id: 'enceladus',
    nameFr: 'Encelade',
    nameEn: 'Enceladus',
    parentFr: 'Saturne',
    parentEn: 'Saturn',
    massKg: 1.0802e20,
    radiusM: 252_100,
    color: '#e0f2fe',
    surfaceTint: '#7dd3fc',
    taglineFr: 'Lune glacée à très faible gravité (0,011 g) · Geysers polaires',
    taglineEn: 'Low-gravity icy moon (0.011 g) · Polar cryo-plumes',
  },
  {
    id: 'triton',
    nameFr: 'Triton',
    nameEn: 'Triton',
    parentFr: 'Neptune',
    parentEn: 'Neptune',
    massKg: 2.139e22,
    radiusM: 1_353_400,
    color: '#bae6fd',
    surfaceTint: '#38bdf8',
    taglineFr: 'Croûte d’azote glacé (0,079 g) · Longues paraboles fluides',
    taglineEn: 'Frozen nitrogen crust (0.079 g) · Long soaring arcs',
  },
  {
    id: 'europa',
    nameFr: 'Europe',
    nameEn: 'Europa',
    parentFr: 'Jupiter',
    parentEn: 'Jupiter',
    massKg: 4.7998e22,
    radiusM: 1_560_800,
    color: '#93c5fd',
    surfaceTint: '#60a5fa',
    taglineFr: 'Banquise lisse fracturée (0,134 g)',
    taglineEn: 'Fractured icy shell (0.134 g)',
  },
  {
    id: 'titan',
    nameFr: 'Titan',
    nameEn: 'Titan',
    parentFr: 'Saturne',
    parentEn: 'Saturn',
    massKg: 1.3452e23,
    radiusM: 2_574_730,
    color: '#f59e0b',
    surfaceTint: '#d97706',
    taglineFr: 'Plus grande lune de Saturne (0,138 g) · Horizon orangé',
    taglineEn: 'Largest Saturnian moon (0.138 g) · Amber horizon',
  },
  {
    id: 'ganymede',
    nameFr: 'Ganymède',
    nameEn: 'Ganymede',
    parentFr: 'Jupiter',
    parentEn: 'Jupiter',
    massKg: 1.4819e23,
    radiusM: 2_634_100,
    color: '#e2e8f0',
    surfaceTint: '#94a3b8',
    taglineFr: 'Plus grande lune du Système solaire (0,146 g)',
    taglineEn: 'Largest moon in the Solar System (0.146 g)',
  },
  {
    id: 'io',
    nameFr: 'Io',
    nameEn: 'Io',
    parentFr: 'Jupiter',
    parentEn: 'Jupiter',
    massKg: 8.9319e22,
    radiusM: 1_821_600,
    color: '#facc15',
    surfaceTint: '#ca8a04',
    taglineFr: 'Plus forte gravité lunaire (0,183 g) · Plaines volcaniques',
    taglineEn: 'Highest lunar gravity (0.183 g) · Volcanic plains',
  },
];

export interface JumpTrajectoryPoint {
  t: number; // seconds
  x: number; // meters (body center at 0,0)
  y: number; // meters
  vx: number; // m/s
  vy: number; // m/s
  speed: number; // m/s
  altitude: number; // meters above spherical surface
  groundArcDist: number; // meters along curved surface
  localGravity: number; // m/s^2 at current r
}

export type JumpOutcome = 'landed' | 'orbit' | 'escaped';

export interface SpaceJumpSimulationResult {
  body: LunarBodyPhysics;
  mu: number; // G * M
  surfaceGravity: number; // m/s^2
  escapeVelocity: number; // m/s
  circularOrbitVelocity: number; // m/s
  initialVelocity: number; // m/s
  launchAngleDeg: number;
  outcome: JumpOutcome;
  points: JumpTrajectoryPoint[];
  flightTimeSec: number;
  maxAltitudeM: number;
  groundRangeM: number;
  landingSpeedMs: number;
  maxGravityDropPct: number;
  earthMaxHeightM: number;
  earthRangeM: number;
}

export function getBodySurfaceGravity(body: LunarBodyPhysics): number {
  return (GRAVITATIONAL_CONSTANT * body.massKg) / (body.radiusM * body.radiusM);
}

export function getBodyEscapeVelocity(body: LunarBodyPhysics): number {
  return Math.sqrt((2 * GRAVITATIONAL_CONSTANT * body.massKg) / body.radiusM);
}

export function getBodyCircularVelocity(body: LunarBodyPhysics): number {
  return Math.sqrt((GRAVITATIONAL_CONSTANT * body.massKg) / body.radiusM);
}

/**
 * Integrates 2D central Newtonian gravitation using 4th-order Runge-Kutta (RK4).
 * Launch origin sits on the northern surface pole: (0, R).
 * Angle thetaDeg = 90° -> straight up (+y), 0° -> horizontal tangent (+x).
 */
export function simulateNewtonianLunarJump(
  body: LunarBodyPhysics,
  initialVelocity: number,
  launchAngleDeg: number
): SpaceJumpSimulationResult {
  const mu = GRAVITATIONAL_CONSTANT * body.massKg;
  const R = body.radiusM;
  const g0 = mu / (R * R);
  const vEsc = Math.sqrt((2 * mu) / R);
  const vCirc = Math.sqrt(mu / R);

  const safeV0 = Math.max(0.1, initialVelocity);
  const clampedAngle = Math.max(1, Math.min(90, launchAngleDeg));
  const rad = (clampedAngle * Math.PI) / 180;

  let x = 0;
  let y = R;
  let vx = safeV0 * Math.cos(rad);
  let vy = safeV0 * Math.sin(rad);

  // Estimate characteristic ballistic duration for adaptive time step
  const approxFlatFlight = Math.max(1, (2 * Math.max(0.5, vy)) / Math.max(1e-5, g0));
  const orbitalPeriod = (2 * Math.PI * R) / Math.max(0.1, vCirc);
  const maxSimTime = Math.min(
    Math.max(approxFlatFlight * 3.5, orbitalPeriod * 1.15),
    14400
  );

  // Aim for ~260–420 clean steps
  let dt = Math.max(0.02, Math.min(5, maxSimTime / 320));
  if (approxFlatFlight < 30) {
    dt = Math.max(0.015, approxFlatFlight / 200);
  }

  const accel = (px: number, py: number): [number, number] => {
    const r2 = px * px + py * py;
    const r = Math.sqrt(r2);
    const factor = -mu / (r2 * r);
    return [factor * px, factor * py];
  };

  const points: JumpTrajectoryPoint[] = [
    {
      t: 0,
      x,
      y,
      vx,
      vy,
      speed: safeV0,
      altitude: 0,
      groundArcDist: 0,
      localGravity: g0,
    },
  ];

  let t = 0;
  let maxAltitudeM = 0;
  let minLocalGravity = g0;
  let outcome: JumpOutcome = safeV0 >= vEsc ? 'escaped' : 'orbit';
  let unwrappedAngle = 0;
  let prevTheta = Math.atan2(x, y); // clockwise angle from North pole (0, R)

  const maxSteps = 1800;
  for (let step = 0; step < maxSteps; step++) {
    // RK4 integration
    const [ax1, ay1] = accel(x, y);
    const k1x = vx;
    const k1y = vy;
    const k1vx = ax1;
    const k1vy = ay1;

    const x2 = x + 0.5 * dt * k1x;
    const y2 = y + 0.5 * dt * k1y;
    const [ax2, ay2] = accel(x2, y2);
    const k2x = vx + 0.5 * dt * k1vx;
    const k2y = vy + 0.5 * dt * k1vy;
    const k2vx = ax2;
    const k2vy = ay2;

    const x3 = x + 0.5 * dt * k2x;
    const y3 = y + 0.5 * dt * k2y;
    const [ax3, ay3] = accel(x3, y3);
    const k3x = vx + 0.5 * dt * k2vx;
    const k3y = vy + 0.5 * dt * k2vy;
    const k3vx = ax3;
    const k3vy = ay3;

    const x4 = x + dt * k3x;
    const y4 = y + dt * k3y;
    const [ax4, ay4] = accel(x4, y4);
    const k4x = vx + dt * k3vx;
    const k4y = vy + dt * k3vy;
    const k4vx = ax4;
    const k4vy = ay4;

    const nextX = x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    const nextY = y + (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    const nextVx = vx + (dt / 6) * (k1vx + 2 * k2vx + 2 * k3vx + k4vx);
    const nextVy = vy + (dt / 6) * (k1vy + 2 * k2vy + 2 * k3vy + k4vy);
    const nextT = t + dt;

    const nextR = Math.hypot(nextX, nextY);
    const nextAlt = nextR - R;

    // Track angular progress around surface
    const currTheta = Math.atan2(nextX, nextY);
    let dTheta = currTheta - prevTheta;
    if (dTheta < -Math.PI) dTheta += Math.PI * 2;
    if (dTheta > Math.PI) dTheta -= Math.PI * 2;
    unwrappedAngle += dTheta;
    prevTheta = currTheta;

    // Check touchdown after leaving surface
    if (step > 1 && nextR <= R) {
      const prevR = Math.hypot(x, y);
      const frac = Math.max(0, Math.min(1, (prevR - R) / Math.max(1e-6, prevR - nextR)));
      const hitT = t + dt * frac;
      const hitX = x + (nextX - x) * frac;
      const hitY = y + (nextY - y) * frac;
      const hitR = Math.max(1, Math.hypot(hitX, hitY));
      const clampedHitX = (hitX / hitR) * R;
      const clampedHitY = (hitY / hitR) * R;
      const hitVx = vx + (nextVx - vx) * frac;
      const hitVy = vy + (nextVy - vy) * frac;
      const hitSpeed = Math.hypot(hitVx, hitVy);

      points.push({
        t: hitT,
        x: clampedHitX,
        y: clampedHitY,
        vx: hitVx,
        vy: hitVy,
        speed: hitSpeed,
        altitude: 0,
        groundArcDist: Math.abs(unwrappedAngle) * R,
        localGravity: g0,
      });

      outcome = 'landed';
      t = hitT;
      break;
    }

    x = nextX;
    y = nextY;
    vx = nextVx;
    vy = nextVy;
    t = nextT;

    if (nextAlt > maxAltitudeM) maxAltitudeM = nextAlt;
    const localG = mu / (nextR * nextR);
    if (localG < minLocalGravity) minLocalGravity = localG;

    points.push({
      t,
      x,
      y,
      vx,
      vy,
      speed: Math.hypot(vx, vy),
      altitude: Math.max(0, nextAlt),
      groundArcDist: Math.abs(unwrappedAngle) * R,
      localGravity: localG,
    });

    // Stop escape simulation once cleanly far away
    if (safeV0 >= vEsc && nextR > R * 4.2 && step > 90) {
      outcome = 'escaped';
      break;
    }

    // Stop stable orbit after full revolution
    if (Math.abs(unwrappedAngle) >= Math.PI * 2 && step > 30) {
      outcome = 'orbit';
      break;
    }

    if (t >= maxSimTime) break;
  }

  // Downsample gently if points exceed 360 so UI rendering stays ultra-smooth
  let sampled = points;
  if (points.length > 360) {
    const stepSize = Math.ceil(points.length / 360);
    sampled = points.filter((_, idx) => idx === 0 || idx === points.length - 1 || idx % stepSize === 0);
  }

  const lastPt = sampled[sampled.length - 1];
  const vyEarth = safeV0 * Math.sin(rad);
  const vxEarth = safeV0 * Math.cos(rad);
  const earthFlightTime = (2 * vyEarth) / EARTH_SURFACE_GRAVITY;

  return {
    body,
    mu,
    surfaceGravity: g0,
    escapeVelocity: vEsc,
    circularOrbitVelocity: vCirc,
    initialVelocity: safeV0,
    launchAngleDeg: clampedAngle,
    outcome,
    points: sampled,
    flightTimeSec: lastPt.t,
    maxAltitudeM,
    groundRangeM: lastPt.groundArcDist,
    landingSpeedMs: lastPt.speed,
    maxGravityDropPct: Math.max(0, ((g0 - minLocalGravity) / g0) * 100),
    earthMaxHeightM: (vyEarth * vyEarth) / (2 * EARTH_SURFACE_GRAVITY),
    earthRangeM: vxEarth * earthFlightTime,
  };
}

export function formatPhysicsDistance(meters: number, isEn: boolean = false): string {
  if (!Number.isFinite(meters)) return '—';
  if (meters >= 1000) {
    return `${(meters / 1000).toLocaleString(isEn ? 'en-US' : 'fr-FR', {
      maximumFractionDigits: meters >= 10000 ? 1 : 2,
    })} km`;
  }
  return `${meters.toLocaleString(isEn ? 'en-US' : 'fr-FR', {
    maximumFractionDigits: meters >= 10 ? 1 : 2,
  })} m`;
}

export function formatPhysicsDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return '—';
  if (seconds < 60) {
    return `${seconds.toFixed(2)} s`;
  }
  if (seconds < 3600) {
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    return `${m} min ${s.toString().padStart(2, '0')} s`;
  }
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h} h ${m.toString().padStart(2, '0')} min`;
}
