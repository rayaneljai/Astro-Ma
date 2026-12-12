import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  EyeOff,
  X,
  Sparkles,
  Download,
  Share2,
  ScanLine,
  Compass,
  MapPin,
  Video,
  VideoOff,
  Star,
  Crosshair,
  Zap,
  Lock,
  Check,
  Layers,
  Radio,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { soundEngine } from '../utils/audio';
import { SharePhotoModal } from './SharePhotoModal';
import { SharedObservationRoomDrawer } from './SharedObservationRoomDrawer';
import {
  AR_CONSTELLATIONS,
  AR_STARS,
  ArRenderFilter,
  OBSERVER_LOCATION_PRESETS,
  ProjectedStar,
  getAgeCategoryColor,
  getDistanceCategoryColor,
  projectStarsToViewport,
} from '../data/arConstellationsData';
import {
  ArPhotonProgress,
  MAX_PHOTON_MILESTONE,
  TELESCOPE_SKINS,
  TelescopeSkin,
  getNextLockedSkin,
  getSkinById,
  getUnlockedSkins,
  loadArPhotonProgress,
  saveArPhotonProgress,
} from '../data/arPhotonCaptureData';

interface PhotonOrb {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  basePoints: number;
  constellationId: string;
  starName: string;
  bornAt: number;
}

interface PhotonBurst {
  x: number;
  y: number;
  text: string;
  color: string;
  startedAt: number;
}

function drawHexagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const px = cx + r * Math.cos(angle);
    const py = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
}

function drawTelescopeReticle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  skin: TelescopeSkin,
  aligned: boolean,
  nowMs: number
) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const baseRadius = Math.min(w, h) * 0.13;
  const r = Math.max(64, Math.min(110, baseRadius));

  ctx.save();
  ctx.strokeStyle = skin.primaryColor;
  ctx.fillStyle = skin.primaryColor;
  ctx.globalAlpha = aligned ? 0.92 : 0.62;

  if (skin.reticleStyle === 'apo-classic') {
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.stroke();

    // 4 cardinal optical ticks
    const tick = 16;
    ctx.beginPath();
    ctx.moveTo(cx - r - tick, cy);
    ctx.lineTo(cx - r + 10, cy);
    ctx.moveTo(cx + r - 10, cy);
    ctx.lineTo(cx + r + tick, cy);
    ctx.moveTo(cx, cy - r - tick);
    ctx.lineTo(cx, cy - r + 10);
    ctx.moveTo(cx, cy + r - 10);
    ctx.lineTo(cx, cy + r + tick);
    ctx.stroke();
  } else if (skin.reticleStyle === 'hubble-spider') {
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Secondary mirror hub
    ctx.strokeStyle = skin.secondaryColor;
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.stroke();

    // 4-point diffraction spider vanes
    for (let i = 0; i < 4; i++) {
      const ang = (Math.PI / 4) + (Math.PI / 2) * i;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 20, cy + Math.sin(ang) * 20);
      ctx.lineTo(cx + Math.cos(ang) * (r + 22), cy + Math.sin(ang) * (r + 22));
      ctx.stroke();
    }

    // Orbital frame corners
    const box = r + 30;
    const arm = 18;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - box, cy - box + arm);
    ctx.lineTo(cx - box, cy - box);
    ctx.lineTo(cx - box + arm, cy - box);
    ctx.moveTo(cx + box - arm, cy - box);
    ctx.lineTo(cx + box, cy - box);
    ctx.lineTo(cx + box, cy - box + arm);
    ctx.moveTo(cx - box, cy + box - arm);
    ctx.lineTo(cx - box, cy + box);
    ctx.lineTo(cx - box + arm, cy + box);
    ctx.moveTo(cx + box - arm, cy + box);
    ctx.lineTo(cx + box, cy + box);
    ctx.lineTo(cx + box, cy + box - arm);
    ctx.stroke();
  } else if (skin.reticleStyle === 'jwst-hex') {
    // Central gold hexagon + 6 outer honeycomb cells
    ctx.lineWidth = 1.8;
    drawHexagon(ctx, cx, cy, 24);
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = skin.secondaryColor;
    const ringDist = 42;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      drawHexagon(ctx, cx + Math.cos(a) * ringDist, cy + Math.sin(a) * ringDist, 21);
    }
    ctx.strokeStyle = skin.primaryColor;
    ctx.lineWidth = 2;
    drawHexagon(ctx, cx, cy, r + 14);
  } else if (skin.reticleStyle === 'elt-adaptive') {
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = skin.secondaryColor;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.66, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 12 primary mirror angular ticks
    ctx.strokeStyle = skin.primaryColor;
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      const inner = r + 3;
      const outer = i % 3 === 0 ? r + 20 : r + 14;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
      ctx.stroke();
    }

    // Center adaptive star crosshair
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy);
    ctx.lineTo(cx + 12, cy);
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx, cy + 12);
    ctx.stroke();
  } else if (skin.reticleStyle === 'chronos-quantum') {
    const phase = (nowMs * 0.0007) % (Math.PI * 2);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 8, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating harmonic arc segments
    ctx.strokeStyle = skin.secondaryColor;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) {
      const start = phase + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.72, start, start + Math.PI * 0.42);
      ctx.stroke();
    }

    ctx.strokeStyle = skin.primaryColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const a = (Math.PI / 2) * i - phase * 0.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22);
      ctx.lineTo(cx + Math.cos(a) * (r + 16), cy + Math.sin(a) * (r + 16));
      ctx.stroke();
    }
  }

  // Center precision dot
  ctx.fillStyle = skin.primaryColor;
  ctx.beginPath();
  ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

const TelescopeSkinPreviewSvg: React.FC<{ skin: TelescopeSkin }> = ({ skin }) => (
  <svg viewBox="0 0 64 64" className="w-11 h-11 shrink-0" fill="none">
    <rect
      x="3"
      y="3"
      width="58"
      height="58"
      rx="12"
      fill="#020617"
      stroke={skin.primaryColor}
      strokeOpacity="0.45"
      strokeWidth="1.5"
    />
    {skin.reticleStyle === 'apo-classic' && (
      <>
        <circle cx="32" cy="32" r="18" stroke={skin.primaryColor} strokeWidth="1.8" />
        <circle cx="32" cy="32" r="5" stroke={skin.secondaryColor} strokeWidth="1.5" />
        <path
          d="M32 8v8M32 48v8M8 32h8M48 32h8"
          stroke={skin.primaryColor}
          strokeWidth="1.6"
        />
      </>
    )}
    {skin.reticleStyle === 'hubble-spider' && (
      <>
        <circle cx="32" cy="32" r="17" stroke={skin.primaryColor} strokeWidth="1.8" />
        <circle cx="32" cy="32" r="6" stroke={skin.secondaryColor} strokeWidth="1.5" />
        <path
          d="M15 15l12 12M37 37l12 12M49 15L37 27M27 37L15 49"
          stroke={skin.secondaryColor}
          strokeWidth="1.6"
        />
      </>
    )}
    {skin.reticleStyle === 'jwst-hex' && (
      <>
        <polygon
          points="32,12 49,22 49,42 32,52 15,42 15,22"
          stroke={skin.primaryColor}
          strokeWidth="1.8"
        />
        <polygon
          points="32,21 41,26.5 41,37.5 32,43 23,37.5 23,26.5"
          stroke={skin.secondaryColor}
          strokeWidth="1.5"
        />
        <circle cx="32" cy="32" r="2.5" fill={skin.primaryColor} />
      </>
    )}
    {skin.reticleStyle === 'elt-adaptive' && (
      <>
        <circle cx="32" cy="32" r="19" stroke={skin.primaryColor} strokeWidth="1.8" />
        <circle
          cx="32"
          cy="32"
          r="12"
          stroke={skin.secondaryColor}
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <path
          d="M32 10v6M32 48v6M10 32h6M48 32h6M26 32h12M32 26v12"
          stroke={skin.primaryColor}
          strokeWidth="1.5"
        />
      </>
    )}
    {skin.reticleStyle === 'chronos-quantum' && (
      <>
        <circle cx="32" cy="32" r="19" stroke={skin.primaryColor} strokeWidth="1.8" />
        <circle
          cx="32"
          cy="32"
          r="13"
          stroke={skin.secondaryColor}
          strokeWidth="1.8"
          strokeDasharray="10 6"
        />
        <circle cx="32" cy="32" r="5" stroke={skin.primaryColor} strokeWidth="1.5" />
        <path
          d="M32 13v8M32 43v8M13 32h8M43 32h8"
          stroke={skin.primaryColor}
          strokeWidth="1.4"
        />
      </>
    )}
  </svg>
);

export const AstrophotographyHud: React.FC = () => {
  const { astrophotographyMode, setAstrophotographyMode, language } = useSettings();
  const isEn = language === 'en';

  const [isCompletelyHidden, setIsCompletelyHidden] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isIdle, setIsIdle] = useState(false);
  const [isLaserScanEnabled, setIsLaserScanEnabled] = useState(true);

  // AR Constellations Mode state
  const [isArMode, setIsArMode] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStatusMsg, setCameraStatusMsg] = useState<string>('');
  const [gyroActive, setGyroActive] = useState(false);
  const [camAzimuth, setCamAzimuth] = useState<number>(18); // Looking near North/Polaris
  const [camAltitude, setCamAltitude] = useState<number>(42);
  const [observerLat, setObserverLat] = useState<number>(48.8566);
  const [observerLng, setObserverLng] = useState<number>(2.3522);
  const [observerLabel, setObserverLabel] = useState<string>('Paris, France');
  const [selectedArStar, setSelectedArStar] = useState<ProjectedStar | null>(null);

  // AR Photon Capture & Telescope Skins state
  const [photonCaptureActive, setPhotonCaptureActive] = useState<boolean>(true);
  const [targetConstellationMode, setTargetConstellationMode] = useState<string>('auto');
  const [photonProgress, setPhotonProgress] = useState<ArPhotonProgress>(() =>
    loadArPhotonProgress()
  );
  const [isSkinsDrawerOpen, setIsSkinsDrawerOpen] = useState<boolean>(false);
  const [arRenderFilter, setArRenderFilter] = useState<ArRenderFilter>('spectral');
  const [isSharedViewOpen, setIsSharedViewOpen] = useState<boolean>(false);
  const [resolvedTargetInfo, setResolvedTargetInfo] = useState<{
    constellationId: string | null;
    aligned: boolean;
    visibleStars: number;
  }>({ constellationId: 'ursa-minor', aligned: false, visibleStars: 0 });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const arCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const projectedStarsRef = useRef<Map<string, ProjectedStar>>(new Map());
  const arDragRef = useRef<{ dragging: boolean; x: number; y: number; downX: number; downY: number }>({
    dragging: false,
    x: 0,
    y: 0,
    downX: 0,
    downY: 0,
  });

  // 60fps canvas animation refs for photon capture & equipped telescope skin
  const photonOrbsRef = useRef<PhotonOrb[]>([]);
  const photonBurstsRef = useRef<PhotonBurst[]>([]);
  const lastOrbSpawnRef = useRef<number>(0);
  const nextOrbIdRef = useRef<number>(1);
  const photonCaptureActiveRef = useRef<boolean>(photonCaptureActive);
  const targetConstellationModeRef = useRef<string>(targetConstellationMode);
  const arRenderFilterRef = useRef<ArRenderFilter>(arRenderFilter);
  const equippedSkinRef = useRef<TelescopeSkin>(getSkinById(photonProgress.equippedSkinId));
  const resolvedTargetRef = useRef<{
    constellationId: string | null;
    aligned: boolean;
    visibleStars: number;
  }>(resolvedTargetInfo);

  useEffect(() => {
    photonCaptureActiveRef.current = photonCaptureActive;
  }, [photonCaptureActive]);

  useEffect(() => {
    targetConstellationModeRef.current = targetConstellationMode;
  }, [targetConstellationMode]);

  useEffect(() => {
    arRenderFilterRef.current = arRenderFilter;
  }, [arRenderFilter]);

  useEffect(() => {
    equippedSkinRef.current = getSkinById(photonProgress.equippedSkinId);
  }, [photonProgress.equippedSkinId]);

  // Photo sharing modal state
  const [capturedPhoto, setCapturedPhoto] = useState<{
    url: string;
    fileName: string;
    title: string;
  } | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const triggerToast = useCallback((msg: string, durationMs = 3200) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), durationMs);
  }, []);

  const awardPhotons = useCallback(
    (
      baseAmount: number,
      constellationId: string,
      burstX: number,
      burstY: number,
      burstColor: string
    ) => {
      const currentSkin = equippedSkinRef.current;
      const gained = Math.max(1, Math.round(baseAmount * currentSkin.photonMultiplier));

      photonBurstsRef.current.push({
        x: burstX,
        y: burstY,
        text: `+${gained}`,
        color: burstColor,
        startedAt: performance.now(),
      });

      setPhotonProgress((prev) => {
        const nextTotal = prev.totalPhotons + gained;
        const newlyUnlocked = TELESCOPE_SKINS.filter(
          (skin) =>
            prev.totalPhotons < skin.requiredPhotons &&
            nextTotal >= skin.requiredPhotons
        );

        const nextState: ArPhotonProgress = {
          totalPhotons: nextTotal,
          equippedSkinId: prev.equippedSkinId,
          capturesCount: prev.capturesCount + 1,
          constellationPhotons: {
            ...prev.constellationPhotons,
            [constellationId]:
              (prev.constellationPhotons[constellationId] || 0) + gained,
          },
        };
        saveArPhotonProgress(nextState);

        if (newlyUnlocked.length > 0) {
          soundEngine.playVoiceSuccess();
          const unlockedSkin = newlyUnlocked[newlyUnlocked.length - 1];
          triggerToast(
            isEn
              ? `New Telescope Skin Unlocked: ${unlockedSkin.nameEn}!`
              : `Nouveau skin de télescope débloqué : ${unlockedSkin.nameFr} !`,
            4500
          );
        } else {
          soundEngine.playClickSound();
        }
        return nextState;
      });
    },
    [isEn, triggerToast]
  );

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCameraStream = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraActive(false);
      setCameraStatusMsg(
        isEn
          ? 'Camera API unavailable — Interactive night sky calibration active.'
          : 'Caméra indisponible — Simulation céleste AR calibrée active.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
      setCameraStatusMsg('');
    } catch {
      setCameraActive(false);
      setCameraStatusMsg(
        isEn
          ? 'Camera access denied/not found — Drag screen or use Azimuth/Elevation sliders.'
          : 'Caméra non autorisée ou absente — Glissez l’écran ou ajustez Azimut / Élévation.'
      );
    }
  }, [isEn]);

  // Welcome toast when entering Astrophotography mode
  useEffect(() => {
    if (astrophotographyMode) {
      setIsCompletelyHidden(false);
      setToastMessage(
        isEn
          ? 'Astrophotography Mode Active: UI hidden, calibrated laser scan active. Press [H] or [Esc] to toggle.'
          : 'Mode Astrophotographie Actif : Interface masquée, scan laser calibré actif. Touche [H] ou [Échap].'
      );
      setShowToast(true);
      const timer = setTimeout(() => setShowToast(false), 4000);
      return () => clearTimeout(timer);
    } else {
      setIsArMode(false);
      setIsSkinsDrawerOpen(false);
      setIsSharedViewOpen(false);
      stopCameraStream();
    }
  }, [astrophotographyMode, isEn, stopCameraStream]);

  // Manage camera & device orientation lifecycle in AR mode
  useEffect(() => {
    if (!isArMode) {
      stopCameraStream();
      setGyroActive(false);
      return;
    }

    startCameraStream();

    const handleOrientation = (evt: DeviceOrientationEvent) => {
      if (evt.alpha !== null && evt.beta !== null) {
        setGyroActive(true);
        const webkitHeading = (
          evt as DeviceOrientationEvent & { webkitCompassHeading?: number }
        ).webkitCompassHeading;
        const az =
          typeof webkitHeading === 'number'
            ? webkitHeading
            : (360 - evt.alpha) % 360;
        const alt = Math.max(-15, Math.min(89, evt.beta - 75));
        setCamAzimuth(Math.round((az + 360) % 360));
        setCamAltitude(Math.round(alt));
      }
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
      stopCameraStream();
    };
  }, [isArMode, startCameraStream, stopCameraStream]);

  // Real-time AR Constellation + Photon Collector + Telescope Skin canvas projection renderer
  useEffect(() => {
    if (!isArMode) return;
    let rafId = 0;

    const renderOverlay = () => {
      const nowMs = performance.now();
      const canvas = arCanvasRef.current;
      if (canvas) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, w, h);

          // If camera stream isn't active, draw deep atmospheric night-sky backdrop
          if (!cameraActive) {
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            grad.addColorStop(0, '#020617');
            grad.addColorStop(0.55, '#07142b');
            grad.addColorStop(1, '#0c1c36');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
            for (let i = 0; i < 95; i++) {
              const px = ((Math.sin(i * 91.7 + camAzimuth * 0.03) + 1) * 0.5) * w;
              const py = ((Math.cos(i * 47.3 + camAltitude * 0.02) + 1) * 0.5) * h * 0.85;
              ctx.fillRect(px, py, (i % 2) + 1, (i % 2) + 1);
            }
          }

          const projected = projectStarsToViewport(
            AR_STARS,
            new Date(),
            observerLat,
            observerLng,
            camAzimuth,
            camAltitude,
            w,
            h,
            68
          );
          projectedStarsRef.current = projected;

          // Compute constellation centroids in FOV to auto-target or highlight active target
          const centerX = w * 0.5;
          const centerY = h * 0.5;
          const constellationCentroids = new Map<
            string,
            { x: number; y: number; visibleStars: number; distToCenter: number }
          >();

          for (const constellation of AR_CONSTELLATIONS) {
            let sumX = 0;
            let sumY = 0;
            let count = 0;
            projected.forEach((star) => {
              if (star.constellationId === constellation.id && star.visibleInFov) {
                sumX += star.screenX;
                sumY += star.screenY;
                count++;
              }
            });
            if (count > 0) {
              const cx = sumX / count;
              const cy = sumY / count;
              const distToCenter = Math.hypot(cx - centerX, cy - centerY);
              constellationCentroids.set(constellation.id, {
                x: cx,
                y: cy,
                visibleStars: count,
                distToCenter,
              });
            }
          }

          let activeTargetId: string | null =
            targetConstellationModeRef.current === 'auto'
              ? null
              : targetConstellationModeRef.current;

          if (targetConstellationModeRef.current === 'auto') {
            let bestDist = Infinity;
            constellationCentroids.forEach((info, cid) => {
              if (info.distToCenter < bestDist) {
                bestDist = info.distToCenter;
                activeTargetId = cid;
              }
            });
            if (!activeTargetId) {
              activeTargetId = 'ursa-minor';
            }
          }

          const targetInfo = activeTargetId
            ? constellationCentroids.get(activeTargetId)
            : undefined;
          const isAligned = Boolean(
            targetInfo && targetInfo.distToCenter <= Math.min(w, h) * 0.34
          );
          const visibleStarsCount = targetInfo?.visibleStars ?? 0;

          if (
            resolvedTargetRef.current.constellationId !== activeTargetId ||
            resolvedTargetRef.current.aligned !== isAligned ||
            resolvedTargetRef.current.visibleStars !== visibleStarsCount
          ) {
            const nextResolved = {
              constellationId: activeTargetId,
              aligned: isAligned,
              visibleStars: visibleStarsCount,
            };
            resolvedTargetRef.current = nextResolved;
            setResolvedTargetInfo(nextResolved);
          }

          // Draw constellation stick lines (brighter for targeted constellation)
          for (const constellation of AR_CONSTELLATIONS) {
            const isTarget =
              photonCaptureActiveRef.current && constellation.id === activeTargetId;
            ctx.save();
            ctx.strokeStyle = constellation.color;
            ctx.globalAlpha = isTarget ? 0.95 : 0.58;
            ctx.lineWidth = isTarget ? 2.4 : 1.5;
            ctx.setLineDash(isTarget ? [] : [5, 4]);

            let labelX = 0;
            let labelY = 0;
            let labelCount = 0;

            for (const [s1Id, s2Id] of constellation.edges) {
              const p1 = projected.get(s1Id);
              const p2 = projected.get(s2Id);
              if (!p1 || !p2) continue;
              if (!p1.visibleInFov && !p2.visibleInFov) continue;

              ctx.beginPath();
              ctx.moveTo(p1.screenX, p1.screenY);
              ctx.lineTo(p2.screenX, p2.screenY);
              ctx.stroke();

              if (p1.visibleInFov) {
                labelX += p1.screenX;
                labelY += p1.screenY;
                labelCount++;
              }
              if (p2.visibleInFov) {
                labelX += p2.screenX;
                labelY += p2.screenY;
                labelCount++;
              }
            }

            if (labelCount > 0) {
              ctx.setLineDash([]);
              ctx.globalAlpha = isTarget ? 1 : 0.88;
              ctx.font = isTarget
                ? '700 13px Orbitron, sans-serif'
                : '700 12px Orbitron, sans-serif';
              ctx.fillStyle = constellation.color;
              const label = (isEn ? constellation.nameEn : constellation.nameFr).toUpperCase();
              ctx.fillText(label, labelX / labelCount + 10, labelY / labelCount - 12);
            }
            ctx.restore();
          }

          // Draw individual stars with magnitude glow, AR render filter colors & live educational telemetry
          const targetStarsInFov: ProjectedStar[] = [];
          const activeFilter = arRenderFilterRef.current;

          projected.forEach((star) => {
            if (!star.visibleInFov) return;
            const isTargetStar =
              photonCaptureActiveRef.current && star.constellationId === activeTargetId;
            if (isTargetStar) targetStarsInFov.push(star);

            const radius = Math.max(2.6, 6.2 - star.magnitude * 0.85);
            const displayColor =
              activeFilter === 'stellar-age'
                ? getAgeCategoryColor(star.ageMyr)
                : activeFilter === 'cosmic-distance'
                ? getDistanceCategoryColor(star.distanceValueLy)
                : star.color;

            ctx.save();
            const halo = ctx.createRadialGradient(
              star.screenX,
              star.screenY,
              0.5,
              star.screenX,
              star.screenY,
              radius * (isTargetStar ? 4 : 3.2)
            );
            halo.addColorStop(0, displayColor);
            halo.addColorStop(0.45, `${displayColor}88`);
            halo.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(
              star.screenX,
              star.screenY,
              radius * (isTargetStar ? 4 : 3.2),
              0,
              Math.PI * 2
            );
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(star.screenX, star.screenY, radius * 0.72, 0, Math.PI * 2);
            ctx.fill();

            // Educational ring indicator when Age or Distance filter is active
            if (activeFilter !== 'spectral') {
              const extraRadius =
                activeFilter === 'cosmic-distance'
                  ? Math.min(18, 5 + Math.log10(Math.max(10, star.distanceValueLy)) * 3.8)
                  : 7;
              ctx.strokeStyle = displayColor;
              ctx.lineWidth = 1.4;
              ctx.globalAlpha = 0.82;
              ctx.beginPath();
              ctx.arc(star.screenX, star.screenY, radius + extraRadius, 0, Math.PI * 2);
              ctx.stroke();
              ctx.globalAlpha = 1;
            }

            if (selectedArStar?.id === star.id) {
              ctx.strokeStyle = '#22d3ee';
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(star.screenX, star.screenY, radius + 9, 0, Math.PI * 2);
              ctx.stroke();
            }

            if (
              star.magnitude <= 2.7 ||
              selectedArStar?.id === star.id ||
              isTargetStar ||
              activeFilter !== 'spectral'
            ) {
              ctx.font = '600 11px Inter, sans-serif';
              ctx.fillStyle = '#f8fafc';
              const metricTag =
                activeFilter === 'stellar-age'
                  ? ` · ${isEn ? star.ageLabelEn : star.ageLabelFr}`
                  : activeFilter === 'cosmic-distance'
                  ? ` · ${star.distanceLy}`
                  : '';
              ctx.fillText(
                `${star.name}${metricTag}`,
                star.screenX + radius + 7,
                star.screenY + 4
              );
              if (activeFilter !== 'spectral' && metricTag) {
                ctx.fillStyle = displayColor;
                ctx.fillRect(star.screenX + radius + 4, star.screenY - 5, 2, 10);
              }
            }
            ctx.restore();
          });

          // Photon Capture Particles + Equipped Telescope Reticle
          if (photonCaptureActiveRef.current) {
            drawTelescopeReticle(
              ctx,
              w,
              h,
              equippedSkinRef.current,
              isAligned,
              nowMs
            );

            // Spawn incoming photon orbs from targeted constellation stars in FOV
            if (
              targetStarsInFov.length > 0 &&
              nowMs - lastOrbSpawnRef.current > 750 &&
              photonOrbsRef.current.length < 9
            ) {
              lastOrbSpawnRef.current = nowMs;
              const sourceStar =
                targetStarsInFov[
                  Math.floor(Math.random() * targetStarsInFov.length)
                ];
              const dx = centerX - sourceStar.screenX;
              const dy = centerY - sourceStar.screenY;
              const dist = Math.max(40, Math.hypot(dx, dy));
              const speed = 0.65 + Math.random() * 0.55;
              const targetConst = AR_CONSTELLATIONS.find(
                (c) => c.id === sourceStar.constellationId
              );
              photonOrbsRef.current.push({
                id: nextOrbIdRef.current++,
                x: sourceStar.screenX + (Math.random() - 0.5) * 16,
                y: sourceStar.screenY + (Math.random() - 0.5) * 16,
                vx: (dx / dist) * speed + (Math.random() - 0.5) * 0.25,
                vy: (dy / dist) * speed + (Math.random() - 0.5) * 0.25,
                radius: 7 + Math.random() * 3.5,
                color: targetConst?.color || equippedSkinRef.current.primaryColor,
                basePoints: sourceStar.magnitude < 1.5 ? 16 : 12,
                constellationId: sourceStar.constellationId,
                starName: sourceStar.name,
                bornAt: nowMs,
              });
            }

            // Update and render drifting photon orbs
            const aliveOrbs: PhotonOrb[] = [];
            for (const orb of photonOrbsRef.current) {
              if (nowMs - orb.bornAt > 9000) continue;
              orb.x += orb.vx;
              orb.y += orb.vy;
              if (orb.x < -40 || orb.x > w + 40 || orb.y < -40 || orb.y > h + 40) {
                continue;
              }
              aliveOrbs.push(orb);

              const pulse = 1 + 0.14 * Math.sin(nowMs * 0.008 + orb.id);
              ctx.save();
              const glow = ctx.createRadialGradient(
                orb.x,
                orb.y,
                1,
                orb.x,
                orb.y,
                orb.radius * 2.6 * pulse
              );
              glow.addColorStop(0, '#ffffff');
              glow.addColorStop(0.35, orb.color);
              glow.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = glow;
              ctx.beginPath();
              ctx.arc(orb.x, orb.y, orb.radius * 2.6 * pulse, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.2;
              ctx.globalAlpha = 0.85;
              ctx.beginPath();
              ctx.arc(orb.x, orb.y, orb.radius * 0.9 * pulse, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
            photonOrbsRef.current = aliveOrbs;
          }

          // Render capture burst feedback ripples & +Photons labels
          const activeBursts: PhotonBurst[] = [];
          for (const burst of photonBurstsRef.current) {
            const elapsed = nowMs - burst.startedAt;
            if (elapsed > 900) continue;
            activeBursts.push(burst);
            const progress = elapsed / 900;
            const alpha = 1 - progress;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = burst.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(burst.x, burst.y, 12 + progress * 44, 0, Math.PI * 2);
            ctx.stroke();

            ctx.font = '700 14px Orbitron, sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText(burst.text, burst.x, burst.y - 16 - progress * 28);
            ctx.restore();
          }
          photonBurstsRef.current = activeBursts;

          // Horizon / Compass Reticle Bar
          const cardinals = [
            { az: 0, label: 'N' },
            { az: 45, label: 'NE' },
            { az: 90, label: 'E' },
            { az: 135, label: 'SE' },
            { az: 180, label: 'S' },
            { az: 225, label: isEn ? 'SW' : 'SO' },
            { az: 270, label: isEn ? 'W' : 'O' },
            { az: 315, label: isEn ? 'NW' : 'NO' },
          ];
          const pxPerDeg = w / 68;
          ctx.save();
          ctx.font = '700 11px Orbitron, sans-serif';
          ctx.textAlign = 'center';
          cardinals.forEach((c) => {
            let diff = c.az - camAzimuth;
            if (diff > 180) diff -= 360;
            if (diff < -180) diff += 360;
            if (Math.abs(diff) <= 36) {
              const cx = w * 0.5 + diff * pxPerDeg;
              ctx.fillStyle = c.label === 'N' ? '#22d3ee' : 'rgba(226,232,240,0.8)';
              ctx.fillText(c.label, cx, 78);
              ctx.fillRect(cx - 1, 82, 2, 6);
            }
          });
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(renderOverlay);
    };

    rafId = requestAnimationFrame(renderOverlay);
    return () => cancelAnimationFrame(rafId);
  }, [
    isArMode,
    cameraActive,
    camAzimuth,
    camAltitude,
    observerLat,
    observerLng,
    selectedArStar,
    isEn,
  ]);

  // Auto-dim HUD on idle
  useEffect(() => {
    if (!astrophotographyMode || isCompletelyHidden || isArMode) return;

    let idleTimer: ReturnType<typeof setTimeout>;
    const handleActivity = () => {
      setIsIdle(false);
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => setIsIdle(true), 3500);
    };

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('touchstart', handleActivity);
    idleTimer = setTimeout(() => setIsIdle(true), 3500);

    return () => {
      clearTimeout(idleTimer);
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
    };
  }, [astrophotographyMode, isCompletelyHidden, isArMode]);

  // Keyboard shortcut listener to toggle pure 100% hide
  useEffect(() => {
    if (!astrophotographyMode) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'h' || e.key === 'H') {
        if (isCompletelyHidden) {
          setIsCompletelyHidden(false);
          setToastMessage(
            isEn ? 'Capture controls restored.' : 'Contrôles de capture réaffichés.'
          );
          setShowToast(true);
          setTimeout(() => setShowToast(false), 2500);
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [astrophotographyMode, isCompletelyHidden, isEn]);

  const captureLiveFrameDataUrl = useCallback((): string | null => {
    try {
      const maxWidth = 840;
      const out = document.createElement('canvas');

      if (isArMode && arCanvasRef.current) {
        const srcW = arCanvasRef.current.width || window.innerWidth;
        const srcH = arCanvasRef.current.height || window.innerHeight;
        const scale = Math.min(1, maxWidth / Math.max(1, srcW));
        out.width = Math.round(srcW * scale);
        out.height = Math.round(srcH * scale);
        const ctx = out.getContext('2d');
        if (ctx) {
          if (cameraActive && videoRef.current && videoRef.current.readyState >= 2) {
            ctx.drawImage(videoRef.current, 0, 0, out.width, out.height);
          }
          ctx.drawImage(arCanvasRef.current, 0, 0, out.width, out.height);
          return out.toDataURL('image/jpeg', 0.76);
        }
      }

      const canvases = document.querySelectorAll('canvas');
      let targetCanvas: HTMLCanvasElement | null = null;
      let maxArea = 0;
      canvases.forEach((c) => {
        if (c === arCanvasRef.current) return;
        const rect = c.getBoundingClientRect();
        const area = rect.width * rect.height;
        if (area > maxArea && rect.width > 180 && rect.height > 140) {
          maxArea = area;
          targetCanvas = c;
        }
      });

      if (targetCanvas) {
        const srcCanvas = targetCanvas as HTMLCanvasElement;
        const scale = Math.min(1, maxWidth / Math.max(1, srcCanvas.width));
        out.width = Math.max(320, Math.round(srcCanvas.width * scale));
        out.height = Math.max(180, Math.round(srcCanvas.height * scale));
        const ctx = out.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#030712';
          ctx.fillRect(0, 0, out.width, out.height);
          ctx.drawImage(srcCanvas, 0, 0, out.width, out.height);
          return out.toDataURL('image/jpeg', 0.76);
        }
      }

      // Clean fallback sky frame when no WebGL canvas is mounted
      out.width = 640;
      out.height = 360;
      const ctx = out.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#030712';
        ctx.fillRect(0, 0, 640, 360);
        ctx.fillStyle = '#e2e8f0';
        for (let i = 0; i < 60; i++) {
          const sx = ((Math.sin(i * 73.1) + 1) * 0.5) * 640;
          const sy = ((Math.cos(i * 41.7) + 1) * 0.5) * 360;
          ctx.fillRect(sx, sy, (i % 2) + 1, (i % 2) + 1);
        }
        ctx.font = '700 16px Orbitron, sans-serif';
        ctx.fillStyle = '#22d3ee';
        ctx.fillText('ASTRO-MA LIVE OBSERVATORY', 24, 42);
        return out.toDataURL('image/jpeg', 0.78);
      }
      return null;
    } catch {
      return null;
    }
  }, [isArMode, cameraActive]);

  if (!astrophotographyMode) return null;

  const handleRequestGeolocation = () => {
    soundEngine.playClickSound();
    if (!navigator.geolocation) {
      triggerToast(
        isEn
          ? 'Geolocation not supported by this browser.'
          : 'Géolocalisation non prise en charge par ce navigateur.',
        3000
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setObserverLat(Number(pos.coords.latitude.toFixed(4)));
        setObserverLng(Number(pos.coords.longitude.toFixed(4)));
        setObserverLabel(
          `${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°`
        );
        triggerToast(
          isEn
            ? 'GPS sky calibration locked to your coordinates.'
            : 'Calibrage GPS du ciel verrouillé sur votre position.',
          2800
        );
      },
      () => {
        triggerToast(
          isEn
            ? 'GPS permission declined — select a preset observatory below.'
            : 'Position GPS refusée — sélectionnez un site d’observation.',
          3000
        );
      }
    );
  };

  const handleArPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    arDragRef.current = {
      dragging: true,
      x: e.clientX,
      y: e.clientY,
      downX: e.clientX,
      downY: e.clientY,
    };
  };

  const handleArPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!arDragRef.current.dragging) return;
    const dx = e.clientX - arDragRef.current.x;
    const dy = e.clientY - arDragRef.current.y;
    arDragRef.current.x = e.clientX;
    arDragRef.current.y = e.clientY;
    setCamAzimuth((prev) => (prev - dx * 0.22 + 360) % 360);
    setCamAltitude((prev) => Math.max(0, Math.min(89, prev + dy * 0.18)));
  };

  const handleArPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasClick =
      Math.abs(e.clientX - arDragRef.current.downX) < 6 &&
      Math.abs(e.clientY - arDragRef.current.downY) < 6;
    arDragRef.current.dragging = false;
    if (!wasClick) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // 1) Check if user clicked/tapped a drifting photon orb in Photon Capture mode
    if (photonCaptureActive) {
      let hitOrbIdx = -1;
      let bestOrbDist = 36;
      photonOrbsRef.current.forEach((orb, idx) => {
        const d = Math.hypot(orb.x - clickX, orb.y - clickY);
        if (d < bestOrbDist) {
          bestOrbDist = d;
          hitOrbIdx = idx;
        }
      });

      if (hitOrbIdx !== -1) {
        const [capturedOrb] = photonOrbsRef.current.splice(hitOrbIdx, 1);
        awardPhotons(
          capturedOrb.basePoints,
          capturedOrb.constellationId,
          capturedOrb.x,
          capturedOrb.y,
          capturedOrb.color
        );
        return;
      }
    }

    // 2) Otherwise check if user clicked a star
    let closest: ProjectedStar | null = null;
    let closestDist = 28;
    projectedStarsRef.current.forEach((star) => {
      if (!star.visibleInFov) return;
      const d = Math.hypot(star.screenX - clickX, star.screenY - clickY);
      if (d < closestDist) {
        closestDist = d;
        closest = star;
      }
    });
    if (closest) {
      const matchedStar: ProjectedStar = closest;
      soundEngine.playClickSound();
      setSelectedArStar(matchedStar);
      if (photonCaptureActive && targetConstellationMode !== 'auto') {
        setTargetConstellationMode(matchedStar.constellationId);
      }
    } else {
      setSelectedArStar(null);
    }
  };

  const handleManualPhotonCapture = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const targetId = resolvedTargetInfo.constellationId || 'ursa-minor';
    const targetConst = AR_CONSTELLATIONS.find((c) => c.id === targetId);
    const baseGain = resolvedTargetInfo.aligned
      ? 22
      : resolvedTargetInfo.visibleStars > 0
      ? 14
      : 8;

    awardPhotons(
      baseGain,
      targetId,
      w * 0.5 + (Math.random() - 0.5) * 32,
      h * 0.5 + (Math.random() - 0.5) * 32,
      targetConst?.color || equippedSkin.primaryColor
    );
  };

  const handleEquipSkin = (skin: TelescopeSkin) => {
    if (photonProgress.totalPhotons < skin.requiredPhotons) return;
    soundEngine.playWarpSound();
    setPhotonProgress((prev) => {
      const next: ArPhotonProgress = {
        ...prev,
        equippedSkinId: skin.id,
      };
      saveArPhotonProgress(next);
      return next;
    });
    triggerToast(
      isEn
        ? `Telescope Skin Equipped: ${skin.nameEn}`
        : `Skin équipé : ${skin.nameFr}`,
      2600
    );
  };


  const handleCaptureScreenshot = () => {
    soundEngine.playVoiceSuccess();

    try {
      if (isArMode && arCanvasRef.current) {
        const w = arCanvasRef.current.width;
        const h = arCanvasRef.current.height;
        const composite = document.createElement('canvas');
        composite.width = w;
        composite.height = h;
        const cCtx = composite.getContext('2d');
        if (cCtx) {
          if (cameraActive && videoRef.current && videoRef.current.readyState >= 2) {
            cCtx.drawImage(videoRef.current, 0, 0, w, h);
          }
          cCtx.drawImage(arCanvasRef.current, 0, 0, w, h);
          const dataUrl = composite.toDataURL('image/png');
          const nowStr = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
          const fileName = `astroma-ar-constellations-${nowStr}.png`;
          const link = document.createElement('a');
          link.download = fileName;
          link.href = dataUrl;
          link.click();
          setCapturedPhoto({
            url: dataUrl,
            fileName,
            title: 'Observation Constellations AR — Astro-Ma',
          });
          setIsShareModalOpen(true);
          triggerToast(
            isEn
              ? 'AR constellation composite downloaded!'
              : 'Capture AR Constellations téléchargée !',
            3000
          );
          return;
        }
      }

      // Standard WebGL / scene capture (excludes HTML laser scan overlay automatically)
      const canvases = document.querySelectorAll('canvas');
      let targetCanvas: HTMLCanvasElement | null = null;
      let maxArea = 0;
      canvases.forEach((c) => {
        if (c === arCanvasRef.current) return;
        const rect = c.getBoundingClientRect();
        const area = rect.width * rect.height;
        if (area > maxArea && rect.width > 200 && rect.height > 200) {
          maxArea = area;
          targetCanvas = c;
        }
      });

      if (targetCanvas) {
        const dataUrl = (targetCanvas as HTMLCanvasElement).toDataURL('image/png');
        const nowStr = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
        const fileName = `astroma-capture-celeste-${nowStr}.png`;

        const link = document.createElement('a');
        link.download = fileName;
        link.href = dataUrl;
        link.click();

        setCapturedPhoto({
          url: dataUrl,
          fileName,
          title: 'Observation Céleste Astrophotographie',
        });
        setIsShareModalOpen(true);
        triggerToast(
          isEn
            ? 'High-res capture downloaded! Share options ready.'
            : 'Capture haute résolution téléchargée ! Fenêtre de partage ouverte.',
          3000
        );
      } else {
        triggerToast(
          isEn
            ? 'Tip: Use your system screenshot shortcut!'
            : 'Conseil : Utilisez la touche capture d’écran de votre appareil !',
          4000
        );
      }
    } catch (err) {
      console.warn('Screenshot capture fallback:', err);
      triggerToast(
        isEn
          ? 'Use system screenshot shortcut to save.'
          : 'Utilisez la touche capture d’écran de votre système.',
        3500
      );
    }
  };

  const equippedSkin = getSkinById(photonProgress.equippedSkinId);
  const unlockedSkins = getUnlockedSkins(photonProgress.totalPhotons);
  const nextLockedSkin = getNextLockedSkin(photonProgress.totalPhotons);
  const globalGaugePercent = Math.min(
    100,
    Math.round((photonProgress.totalPhotons / MAX_PHOTON_MILESTONE) * 100)
  );
  const activeConstellation = AR_CONSTELLATIONS.find(
    (c) => c.id === resolvedTargetInfo.constellationId
  );
  const previewGain = Math.round(
    (resolvedTargetInfo.aligned ? 22 : resolvedTargetInfo.visibleStars > 0 ? 14 : 8) *
      equippedSkin.photonMultiplier
  );

  return (
    <>
      {/* Subtle Optical Laser Scan Animation Overlay (pointer-events-none, excluded from PNG capture) */}
      {isLaserScanEnabled && !isCompletelyHidden && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[99990] pointer-events-none overflow-hidden"
        >
          {/* Sweeping optical calibration laser line */}
          <div className="astroma-laser-line w-full h-16 relative">
            <div className="w-full h-[1.5px] bg-gradient-to-r from-transparent via-cyan-400/75 to-transparent shadow-[0_0_16px_rgba(34,211,238,0.65)]" />
            <div className="w-full h-14 bg-gradient-to-b from-cyan-400/12 to-transparent" />
          </div>

          {/* Calibrated optical viewfinder corners */}
          <div className="absolute top-4 left-4 w-7 h-7 border-t-2 border-l-2 border-cyan-400/45 rounded-tl-sm" />
          <div className="absolute top-4 right-4 w-7 h-7 border-t-2 border-r-2 border-cyan-400/45 rounded-tr-sm" />
          <div className="absolute bottom-4 left-4 w-7 h-7 border-b-2 border-l-2 border-cyan-400/45 rounded-bl-sm" />
          <div className="absolute bottom-4 right-4 w-7 h-7 border-b-2 border-r-2 border-cyan-400/45 rounded-br-sm" />
        </div>
      )}

      {/* AR CONSTELLATION VIEWFINDER OVERLAY */}
      {isArMode && (
        <div className="fixed inset-0 z-[99992] bg-slate-950 select-none overflow-hidden">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`absolute inset-0 w-full h-full object-cover ${
              cameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />

          <canvas
            ref={arCanvasRef}
            onPointerDown={handleArPointerDown}
            onPointerMove={handleArPointerMove}
            onPointerUp={handleArPointerUp}
            className="absolute inset-0 w-full h-full cursor-crosshair active:cursor-grabbing touch-none"
          />

          {/* Top AR Telemetry Bar */}
          <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-950/85 border border-cyan-500/40 backdrop-blur-md text-xs text-white shadow-xl">
              <Compass className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="font-orbitron font-bold text-cyan-300 whitespace-nowrap">
                {isEn ? 'AR CONSTELLATIONS' : 'MODE AR CONSTELLATIONS'}
              </span>
              <span className="text-slate-400">·</span>
              <span className="font-mono tabular-nums text-[11px] text-slate-200 whitespace-nowrap">
                Az {Math.round(camAzimuth)}° · Alt {Math.round(camAltitude)}°
              </span>
              {gyroActive && (
                <>
                  <span className="text-slate-400">·</span>
                  <span className="text-emerald-400 font-orbitron text-[10px]">GYRO ON</span>
                </>
              )}
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  soundEngine.playClickSound();
                  setPhotonCaptureActive((prev) => !prev);
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-bold cursor-pointer shadow-lg transition-colors whitespace-nowrap ${
                  photonCaptureActive
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : 'bg-slate-950/85 border-slate-700 text-slate-200 hover:border-amber-400'
                }`}
                title={
                  isEn
                    ? 'Toggle AR Photon Capture collector'
                    : 'Activer/désactiver la capture de photons AR'
                }
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{isEn ? 'Photon Capture' : 'Capture Photons'}</span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClickSound();
                  setIsSkinsDrawerOpen((prev) => !prev);
                  setIsSharedViewOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-bold cursor-pointer shadow-lg transition-colors whitespace-nowrap ${
                  isSkinsDrawerOpen
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-slate-950/85 border-cyan-500/40 text-cyan-200 hover:border-cyan-300'
                }`}
                title={
                  isEn
                    ? 'View & equip unlockable Telescope Skins'
                    : 'Voir et équiper les skins de télescopes'
                }
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="tabular-nums">
                  {isEn
                    ? `Telescopes (${unlockedSkins.length}/${TELESCOPE_SKINS.length})`
                    : `Télescopes (${unlockedSkins.length}/${TELESCOPE_SKINS.length})`}
                </span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClickSound();
                  setIsSharedViewOpen((prev) => !prev);
                  setIsSkinsDrawerOpen(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-bold cursor-pointer shadow-lg transition-colors whitespace-nowrap ${
                  isSharedViewOpen
                    ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                    : 'bg-slate-950/85 border-emerald-500/40 text-emerald-200 hover:border-emerald-300'
                }`}
                title={
                  isEn
                    ? 'Open Virtual Observation Room (Live Shared View)'
                    : 'Ouvrir la salle d’observation virtuelle (Vue Partagée)'
                }
              >
                <Radio className="w-3.5 h-3.5" />
                <span>{isEn ? 'Shared View' : 'Vue Partagée'}</span>
              </button>

              <button
                onClick={handleRequestGeolocation}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-cyan-500/40 text-cyan-200 text-xs font-orbitron cursor-pointer shadow-lg whitespace-nowrap"
                title={isEn ? 'Calibrate GPS coordinates' : 'Calibrer via GPS'}
              >
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">{observerLabel}</span>
              </button>

              <select
                value=""
                onChange={(e) => {
                  const preset = OBSERVER_LOCATION_PRESETS.find((p) => p.id === e.target.value);
                  if (preset) {
                    setObserverLat(preset.lat);
                    setObserverLng(preset.lng);
                    setObserverLabel(preset.name);
                  }
                }}
                aria-label={isEn ? 'Choose observatory location' : 'Choisir un site'}
                className="px-2.5 py-2 rounded-xl bg-slate-950/85 border border-slate-700 text-xs text-slate-200 font-inter cursor-pointer"
              >
                <option value="">{isEn ? 'Preset Sites...' : 'Sites célestes...'}</option>
                {OBSERVER_LOCATION_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <button
                onClick={() => {
                  soundEngine.playClickSound();
                  if (cameraActive) stopCameraStream();
                  else startCameraStream();
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950/85 border border-slate-700 hover:border-cyan-400 text-slate-200 text-xs font-orbitron cursor-pointer whitespace-nowrap"
              >
                {cameraActive ? (
                  <Video className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <VideoOff className="w-3.5 h-3.5 text-amber-400" />
                )}
                <span className="hidden md:inline">
                  {cameraActive
                    ? isEn
                      ? 'Cam Live'
                      : 'Caméra Active'
                    : isEn
                    ? 'Retry Cam'
                    : 'Activer Caméra'}
                </span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClickSound();
                  setIsArMode(false);
                  setIsSkinsDrawerOpen(false);
                  stopCameraStream();
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/85 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-xs font-orbitron cursor-pointer whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                <span>{isEn ? 'Exit AR' : 'Fermer AR'}</span>
              </button>
            </div>
          </div>

          {cameraStatusMsg && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-xl bg-slate-950/80 border border-amber-500/40 text-amber-200 text-[11px] font-inter text-center max-w-md pointer-events-none">
              {cameraStatusMsg}
            </div>
          )}

          {/* Left Photon Collector & Global Progression Gauge Panel */}
          {photonCaptureActive && (
            <div className="absolute top-24 left-4 z-10 w-[calc(100%-2rem)] sm:w-80 p-3.5 rounded-2xl bg-slate-950/90 border border-slate-700/80 backdrop-blur-md text-white shadow-2xl space-y-3">
              {/* Target Constellation & Optical Skin Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-slate-400 truncate">
                    {isEn ? equippedSkin.nameEn : equippedSkin.nameFr}
                  </div>
                  <div className="text-xs font-orbitron font-bold text-white flex items-center gap-1.5 truncate">
                    <Crosshair className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">
                      {activeConstellation
                        ? isEn
                          ? activeConstellation.nameEn
                          : activeConstellation.nameFr
                        : isEn
                        ? 'Scanning Sky'
                        : 'Balayage du ciel'}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-mono shrink-0 ${
                    resolvedTargetInfo.aligned
                      ? 'text-emerald-400'
                      : resolvedTargetInfo.visibleStars > 0
                      ? 'text-amber-300'
                      : 'text-slate-400'
                  }`}
                >
                  {resolvedTargetInfo.aligned
                    ? isEn
                      ? '● Aligned'
                      : '● Alignée'
                    : resolvedTargetInfo.visibleStars > 0
                    ? isEn
                      ? '▲ In View'
                      : '▲ Visible'
                    : isEn
                    ? '○ Sweep'
                    : '○ Viser'}
                </span>
              </div>

              {/* Constellation Target Selector */}
              <div className="flex items-center gap-2">
                <select
                  value={targetConstellationMode}
                  onChange={(e) => {
                    soundEngine.playClickSound();
                    setTargetConstellationMode(e.target.value);
                  }}
                  aria-label={
                    isEn ? 'Target Constellation' : 'Constellation ciblée'
                  }
                  className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 cursor-pointer"
                >
                  <option value="auto">
                    {isEn
                      ? 'Auto-target closest constellation'
                      : 'Auto-ciblage (visée centrale)'}
                  </option>
                  {AR_CONSTELLATIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isEn ? c.nameEn : c.nameFr}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] font-mono tabular-nums text-cyan-300 shrink-0">
                  ×{equippedSkin.photonMultiplier}
                </span>
              </div>

              {/* Global Photon Progression Gauge */}
              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-300 font-medium">
                    {isEn ? 'Global Photon Gauge' : 'Jauge Globale de Photons'}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-amber-300">
                    {photonProgress.totalPhotons} / {MAX_PHOTON_MILESTONE}
                  </span>
                </div>

                {/* Progress bar with milestone ticks */}
                <div className="relative h-2.5 w-full rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
                  <div
                    className="h-full transition-all duration-200 rounded-full"
                    style={{
                      width: `${globalGaugePercent}%`,
                      background: `linear-gradient(90deg, ${equippedSkin.primaryColor}, #fbbf24)`,
                    }}
                  />
                  {TELESCOPE_SKINS.slice(1, -1).map((skin) => (
                    <div
                      key={skin.id}
                      className="absolute top-0 bottom-0 w-px bg-white/40"
                      style={{
                        left: `${(skin.requiredPhotons / MAX_PHOTON_MILESTONE) * 100}%`,
                      }}
                      title={`${isEn ? skin.nameEn : skin.nameFr} (${skin.requiredPhotons})`}
                    />
                  ))}
                </div>

                <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                  {nextLockedSkin
                    ? isEn
                      ? `Next: ${nextLockedSkin.nameEn} (${nextLockedSkin.requiredPhotons - photonProgress.totalPhotons} left)`
                      : `Prochain : ${nextLockedSkin.nameFr} (-${nextLockedSkin.requiredPhotons - photonProgress.totalPhotons} ph)`
                    : isEn
                    ? 'All telescope skins unlocked!'
                    : 'Tous les skins de télescopes débloqués !'}
                </div>
              </div>

              {/* Action Button + Interactive hint */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleManualPhotonCapture}
                  className="flex-1 flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-orbitron font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>
                    {isEn
                      ? `Capture Photons (+${previewGain})`
                      : `Capturer Photons (+${previewGain})`}
                  </span>
                </button>
              </div>

              <p className="text-[11px] text-slate-400 leading-snug">
                {isEn
                  ? 'Tap drifting starlight orbs in the sky or press Capture to fill the global gauge.'
                  : 'Touchez les photons lumineux sur le ciel ou appuyez sur Capturer pour alimenter la jauge.'}
              </p>
            </div>
          )}

          {/* Telescope Skins Wardrobe Drawer */}
          {isSkinsDrawerOpen && (
            <div className="absolute top-24 right-4 z-20 w-[calc(100%-2rem)] sm:w-96 max-h-[68vh] overflow-y-auto p-4 rounded-2xl bg-slate-950/95 border border-cyan-500/40 backdrop-blur-xl text-white shadow-2xl space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
                <div>
                  <h3 className="font-orbitron font-bold text-sm text-white">
                    {isEn ? 'Exclusive Telescope Skins' : 'Skins de Télescopes Exclusifs'}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {photonProgress.totalPhotons} {isEn ? 'photons captured' : 'photons capturés'} ·{' '}
                    {unlockedSkins.length}/{TELESCOPE_SKINS.length}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSkinsDrawerOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
                  aria-label={isEn ? 'Close skins drawer' : 'Fermer'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {TELESCOPE_SKINS.map((skin) => {
                  const unlocked = photonProgress.totalPhotons >= skin.requiredPhotons;
                  const equipped = photonProgress.equippedSkinId === skin.id;
                  const remaining = Math.max(
                    0,
                    skin.requiredPhotons - photonProgress.totalPhotons
                  );
                  return (
                    <div
                      key={skin.id}
                      className={`p-3 rounded-xl border transition-colors ${
                        equipped
                          ? 'bg-slate-900/95 border-cyan-400/70'
                          : unlocked
                          ? 'bg-slate-900/70 border-slate-700 hover:border-slate-500'
                          : 'bg-slate-950/80 border-slate-800/80 opacity-80'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <TelescopeSkinPreviewSvg skin={skin} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-orbitron font-bold text-white truncate">
                              {isEn ? skin.nameEn : skin.nameFr}
                            </h4>
                            <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                              {skin.requiredPhotons} ph
                            </span>
                          </div>
                          <div
                            className="text-[11px] font-mono mt-0.5"
                            style={{ color: skin.primaryColor }}
                          >
                            {isEn ? skin.subtitleEn : skin.subtitleFr}
                          </div>
                          <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                            {isEn ? skin.descriptionEn : skin.descriptionFr}
                          </p>

                          <div className="mt-2.5 flex items-center justify-between">
                            {equipped ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-orbitron font-bold text-emerald-400">
                                <Check className="w-3.5 h-3.5" />
                                {isEn ? 'Equipped' : 'Équipé'}
                              </span>
                            ) : unlocked ? (
                              <button
                                type="button"
                                onClick={() => handleEquipSkin(skin)}
                                className="px-3 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-orbitron font-bold text-[11px] cursor-pointer transition-colors"
                              >
                                {isEn ? 'Equip Skin' : 'Équiper'}
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                                <Lock className="w-3 h-3" />
                                {isEn
                                  ? `${remaining} photons needed`
                                  : `${remaining} photons requis`}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Per-constellation photon ledger */}
              {Object.keys(photonProgress.constellationPhotons).length > 0 && (
                <div className="pt-3 border-t border-slate-800 space-y-1.5">
                  <div className="text-[11px] font-orbitron uppercase text-slate-400">
                    {isEn ? 'Harvest by Constellation' : 'Récolte par Constellation'}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.entries(photonProgress.constellationPhotons).map(
                      ([cid, count]) => {
                        const c = AR_CONSTELLATIONS.find((k) => k.id === cid);
                        if (!c) return null;
                        return (
                          <div
                            key={cid}
                            className="flex items-center justify-between px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px]"
                          >
                            <span className="truncate text-slate-200">
                              {isEn ? c.nameEn : c.nameFr}
                            </span>
                            <span className="font-mono tabular-nums text-amber-300 ml-1">
                              {count}
                            </span>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Selected AR Star Telemetry Popover (with Age, Stage & Light Travel Time) */}
          {selectedArStar && !isSkinsDrawerOpen && !isSharedViewOpen && (
            <div className="absolute top-24 right-4 z-10 w-80 p-4 rounded-2xl bg-slate-950/92 border border-cyan-400/60 text-white shadow-2xl space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-300 shrink-0" />
                  <div>
                    <h4 className="font-orbitron font-bold text-sm text-white">
                      {selectedArStar.name}
                    </h4>
                    <span className="text-[11px] text-cyan-300 font-mono tabular-nums">
                      Mag {selectedArStar.magnitude.toFixed(2)} · {selectedArStar.spectral} ·{' '}
                      {selectedArStar.distanceLy}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedArStar(null)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] p-2.5 rounded-xl bg-slate-900/90 border border-slate-800">
                <div>
                  <div className="text-slate-400 font-mono">
                    {isEn ? 'Stellar Age' : 'Âge Stellaire'}
                  </div>
                  <div className="font-mono tabular-nums font-bold text-emerald-300">
                    {isEn ? selectedArStar.ageLabelEn : selectedArStar.ageLabelFr}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 font-mono">
                    {isEn ? 'Light Travel' : 'Distance'}
                  </div>
                  <div className="font-mono tabular-nums font-bold text-cyan-300">
                    {selectedArStar.distanceLy}
                  </div>
                </div>
                <div className="col-span-2 pt-1 border-t border-slate-800 text-slate-200">
                  {isEn ? selectedArStar.stageEn : selectedArStar.stageFr} · Az{' '}
                  {selectedArStar.azDeg.toFixed(1)}° / Alt {selectedArStar.altDeg.toFixed(1)}°
                </div>
              </div>

              {(() => {
                const c = AR_CONSTELLATIONS.find(
                  (k) => k.id === selectedArStar.constellationId
                );
                if (!c) return null;
                return (
                  <p className="text-xs text-slate-200 leading-relaxed border-t border-slate-800 pt-2">
                    <strong className="text-cyan-300 font-orbitron">
                      {isEn ? c.nameEn : c.nameFr} :
                    </strong>{' '}
                    {isEn ? c.mythEn : c.mythFr}
                  </p>
                );
              })()}
            </div>
          )}

          {/* AR Educational Render Filter Selector & Color Legend + Manual Aim Sliders */}
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 max-w-[calc(100%-2rem)]">
            {arRenderFilter !== 'spectral' && (
              <div className="flex flex-wrap items-center justify-center gap-3 px-3.5 py-1.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-[11px] font-mono text-slate-200 shadow-lg">
                {arRenderFilter === 'stellar-age' ? (
                  <>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8] inline-block" />
                      {isEn ? '< 150 Myr (Young)' : '< 150 Ma (Jeune)'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#34d399] inline-block" />
                      {isEn ? '150 Myr – 2 Gyr' : '150 Ma – 2 Ga'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#fb923c] inline-block" />
                      {isEn ? '> 2 Gyr (Evolved)' : '> 2 Ga (Évoluée)'}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#34d399] inline-block" />
                      {isEn ? '< 100 ly (Nearby)' : '< 100 al (Proche)'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8] inline-block" />
                      {isEn ? '100 – 500 ly' : '100 – 500 al'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#a78bfa] inline-block" />
                      {isEn ? '> 500 ly (Deep Sky)' : '> 500 al (Lointaine)'}
                    </span>
                  </>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 px-3.5 py-2 rounded-2xl bg-slate-950/88 border border-slate-700/80 text-xs text-slate-200 shadow-xl">
              {/* AR Educational Render Filter Segmented Switch */}
              <div className="flex items-center gap-1 p-0.5 rounded-xl bg-slate-900 border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setArRenderFilter('spectral');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-orbitron cursor-pointer transition-colors whitespace-nowrap ${
                    arRenderFilter === 'spectral'
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isEn ? 'Spectrum' : 'Spectre'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setArRenderFilter('stellar-age');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-orbitron cursor-pointer transition-colors whitespace-nowrap ${
                    arRenderFilter === 'stellar-age'
                      ? 'bg-emerald-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isEn ? 'Star Age' : 'Âge Étoiles'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setArRenderFilter('cosmic-distance');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-orbitron cursor-pointer transition-colors whitespace-nowrap ${
                    arRenderFilter === 'cosmic-distance'
                      ? 'bg-violet-400 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isEn ? 'Distance (ly)' : 'Distance (al)'}
                </button>
              </div>

              <span className="hidden sm:inline text-slate-600">|</span>

              <label className="flex items-center gap-2">
                <span className="font-orbitron text-[10px] text-cyan-300 whitespace-nowrap">
                  {isEn ? 'Azimuth' : 'Azimut'}
                </span>
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={Math.round(camAzimuth)}
                  onChange={(e) => setCamAzimuth(Number(e.target.value))}
                  className="w-20 sm:w-28 accent-cyan-400 cursor-pointer"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="font-orbitron text-[10px] text-cyan-300 whitespace-nowrap">
                  {isEn ? 'Elevation' : 'Élévation'}
                </span>
                <input
                  type="range"
                  min={0}
                  max={89}
                  value={Math.round(camAltitude)}
                  onChange={(e) => setCamAltitude(Number(e.target.value))}
                  className="w-20 sm:w-24 accent-cyan-400 cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Floating Astrophotography Toast Notification */}
      {showToast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[999999] px-4 py-2.5 rounded-2xl bg-black/85 border border-cyan-400 text-cyan-200 text-xs font-orbitron shadow-2xl backdrop-blur-md flex items-center gap-2 max-w-md text-center">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Pure 100% hidden corner restore button */}
      {isCompletelyHidden ? (
        <div
          onClick={() => {
            soundEngine.playClickSound();
            setIsCompletelyHidden(false);
          }}
          className="fixed bottom-3 right-3 z-[99999] p-2.5 rounded-full bg-black/40 hover:bg-black/80 border border-slate-800 hover:border-cyan-400 text-slate-400 hover:text-white backdrop-blur-md transition-all cursor-pointer opacity-30 hover:opacity-100"
          title={
            isEn
              ? 'Restore capture controls (or press H / Esc)'
              : 'Réafficher les contrôles de capture (ou appuyez sur H / Échap)'
          }
        >
          <Camera className="w-4 h-4 text-cyan-400" />
        </div>
      ) : (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[99999] transition-all duration-300 ${
            isIdle && !isArMode
              ? 'opacity-45 hover:opacity-100 scale-95 hover:scale-100'
              : 'opacity-100 scale-100'
          }`}
        >
          <div className="flex items-center gap-1.5 sm:gap-2 p-2 rounded-2xl bg-[#030612]/92 border border-cyan-500/40 shadow-2xl backdrop-blur-xl text-white">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-950/80 border border-cyan-400/40 text-[11px] font-orbitron font-bold text-cyan-300 uppercase tracking-wider whitespace-nowrap">
              <Camera className="w-3.5 h-3.5 text-cyan-400" />
              <span>Astrophotographie</span>
            </div>

            {/* Laser Scan Toggle */}
            <button
              onClick={() => {
                soundEngine.playClickSound();
                setIsLaserScanEnabled((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-orbitron transition-all cursor-pointer whitespace-nowrap ${
                isLaserScanEnabled
                  ? 'bg-cyan-950/90 border-cyan-400/60 text-cyan-200'
                  : 'bg-slate-900/80 border-slate-700 text-slate-400'
              }`}
              title={
                isEn
                  ? 'Toggle subtle optical laser scan overlay'
                  : 'Activer/désactiver le scan laser optique'
              }
            >
              <ScanLine className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Scan Laser</span>
            </button>

            {/* AR Constellations Mode Toggle */}
            <button
              onClick={() => {
                soundEngine.playWarpSound();
                setIsArMode((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-orbitron font-bold transition-all cursor-pointer whitespace-nowrap ${
                isArMode
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-md'
                  : 'bg-indigo-950/85 hover:bg-indigo-900 border-indigo-400/50 text-indigo-200'
              }`}
              title={
                isEn
                  ? 'Open Real-Time AR Constellations Camera Overlay'
                  : 'Superposer les constellations en Réalité Augmentée (Caméra)'
              }
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{isEn ? 'AR Sky' : 'Mode AR'}</span>
            </button>

            {/* Shared Observation Room Toggle (available in both 3D & AR modes) */}
            <button
              onClick={() => {
                soundEngine.playClickSound();
                setIsSharedViewOpen((prev) => !prev);
                setIsSkinsDrawerOpen(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-orbitron font-bold transition-all cursor-pointer whitespace-nowrap ${
                isSharedViewOpen
                  ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-md'
                  : 'bg-emerald-950/75 hover:bg-emerald-900 border-emerald-500/45 text-emerald-200'
              }`}
              title={
                isEn
                  ? 'Open Shared View (Live Community Observation Room)'
                  : 'Mode Vue Partagée : diffuser vos captures en direct dans la salle virtuelle'
              }
            >
              <Radio className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isEn ? 'Shared View' : 'Vue Partagée'}
              </span>
            </button>

            {/* Quick Capture Button */}
            <button
              onClick={handleCaptureScreenshot}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-orbitron font-bold transition-all cursor-pointer shadow-md glow-cyan whitespace-nowrap"
              title={
                isEn
                  ? 'Download high-res PNG capture and share'
                  : 'Télécharger une capture PNG haute résolution et partager'
              }
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isEn ? 'Capture' : 'Prendre Photo'}
              </span>
            </button>

            {capturedPhoto && (
              <button
                onClick={() => {
                  soundEngine.playClickSound();
                  setIsShareModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-950/90 hover:bg-indigo-900/90 border border-indigo-500/50 text-indigo-200 text-xs font-orbitron font-semibold transition-all cursor-pointer shadow-md whitespace-nowrap"
                title={
                  isEn
                    ? 'Share last photo on X, Facebook or Email'
                    : 'Partager la photo sur X, Facebook ou par Email'
                }
              >
                <Share2 className="w-3.5 h-3.5 text-indigo-400" />
                <span className="hidden sm:inline">{isEn ? 'Share' : 'Partager'}</span>
              </button>
            )}

            {!isArMode && (
              <button
                onClick={() => {
                  soundEngine.playClickSound();
                  setIsCompletelyHidden(true);
                  triggerToast(
                    isEn
                      ? '100% pure view active. Press [Esc] to restore.'
                      : 'Plein écran 100% pur actif. Appuyez sur [Échap] pour réafficher.',
                    3500
                  );
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-orbitron transition-all cursor-pointer whitespace-nowrap"
                title={
                  isEn
                    ? 'Hide all HUD controls completely'
                    : 'Masquer complètement tous les contrôles'
                }
              >
                <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden lg:inline">
                  {isEn ? 'Hide All' : 'Masquer Tout'}
                </span>
              </button>
            )}

            <button
              onClick={() => {
                soundEngine.playClickSound();
                setIsArMode(false);
                setIsSkinsDrawerOpen(false);
                setIsSharedViewOpen(false);
                stopCameraStream();
                setAstrophotographyMode(false);
              }}
              className="p-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 border border-rose-500/40 text-rose-300 hover:text-white transition-all cursor-pointer"
              title={
                isEn
                  ? 'Exit Astrophotography Mode'
                  : 'Quitter le Mode Astrophotographie'
              }
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Real-Time Shared Observation Room Drawer (Mode Vue Partagée) */}
      <SharedObservationRoomDrawer
        isOpen={isSharedViewOpen}
        isEn={isEn}
        onClose={() => setIsSharedViewOpen(false)}
        observerLocation={observerLabel}
        currentTargetName={
          isArMode
            ? activeConstellation
              ? isEn
                ? activeConstellation.nameEn
                : activeConstellation.nameFr
              : isEn
              ? 'AR Sky Sector'
              : 'Secteur AR'
            : isEn
            ? '3D Observatory View'
            : 'Vue Observatoire 3D'
        }
        currentArFilter={isArMode ? arRenderFilter : '3d-scene'}
        currentAzimuth={Math.round(camAzimuth)}
        currentAltitude={Math.round(camAltitude)}
        onCaptureLiveFrame={captureLiveFrameDataUrl}
        onNotifyToast={(msg) => triggerToast(msg, 3200)}
      />

      {capturedPhoto && (
        <SharePhotoModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          imageUrl={capturedPhoto.url}
          imageFileName={capturedPhoto.fileName}
          sceneTitle={capturedPhoto.title}
        />
      )}
    </>
  );
};
