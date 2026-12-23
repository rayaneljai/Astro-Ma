import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  Camera,
  CameraOff,
  Compass,
  MapPin,
  Navigation,
  Sparkles,
  Crosshair,
  Sliders,
  Clock,
  Eye,
  X,
  CheckCircle2,
  RotateCcw,
  Orbit,
} from 'lucide-react';
import {
  AR_CONSTELLATIONS,
  AR_STARS,
  ArConstellation,
  ArRenderFilter,
  ProjectedStar,
  ProjectedSolarBody,
  getAgeCategoryColor,
  getDistanceCategoryColor,
  getLocalSiderealTimeHours,
  projectHorizontalToViewport,
  projectSolarSystemBodies,
  projectStarsToViewport,
} from '../data/arConstellationsData';
import { POPULAR_LOCATIONS } from '../data/nightSkyData';
import {
  SavedUserGeolocation,
  getEffectiveGeolocation,
  recordObservedConstellation,
  saveUserGeolocation,
} from '../data/geoMissionsEngine';
import { soundEngine } from '../utils/audio';

interface ArConstellationsModalProps {
  onBack: () => void;
  onOpenArOrbits?: () => void;
}

interface CentroidMarker {
  constellation: ArConstellation;
  x: number;
  y: number;
  altDeg: number;
  azDeg: number;
  visibleStars: number;
}

const COMPASS_TARGETS: Array<{ label: string; az: number; alt: number }> = [
  { label: 'N', az: 0, alt: 32 },
  { label: 'NE', az: 45, alt: 32 },
  { label: 'E', az: 90, alt: 32 },
  { label: 'SE', az: 135, alt: 32 },
  { label: 'S', az: 180, alt: 32 },
  { label: 'SO', az: 225, alt: 32 },
  { label: 'O', az: 270, alt: 32 },
  { label: 'NO', az: 315, alt: 32 },
  { label: 'Zénith', az: 180, alt: 82 },
];

export const ArConstellationsModal: React.FC<ArConstellationsModalProps> = ({
  onBack,
  onOpenArOrbits,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Camera state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraModePreferred, setCameraModePreferred] = useState(true);
  const [cameraStatusText, setCameraStatusText] = useState(
    'Initialisation du flux caméra...'
  );

  // Observer geolocation state (synced with shared geoMissionsEngine)
  const [location, setLocation] = useState<SavedUserGeolocation>(() =>
    getEffectiveGeolocation()
  );
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatusText, setGpsStatusText] = useState<string | null>(null);

  // Camera pointing orientation (Azimuth 0-360, Altitude -15..+89) & FOV
  const [camAzimuth, setCamAzimuth] = useState<number>(180);
  const [camAltitude, setCamAltitude] = useState<number>(38);
  const [fovDeg, setFovDeg] = useState<number>(68);
  const [gyroEnabled, setGyroEnabled] = useState<boolean>(false);
  const [gyroSupported, setGyroSupported] = useState<boolean>(false);
  const [showHorizonGrid, setShowHorizonGrid] = useState<boolean>(true);
  const [showSolarBodies, setShowSolarBodies] = useState<boolean>(true);
  const [renderFilter, setRenderFilter] = useState<ArRenderFilter>('spectral');
  const [timeOffsetHours, setTimeOffsetHours] = useState<number>(0);

  // Selection & mission tracking
  const [selectedConstellationId, setSelectedConstellationId] = useState<
    string | null
  >(null);
  const [observedCountToast, setObservedCountToast] = useState<string | null>(
    null
  );
  const [controlsOpen, setControlsOpen] = useState<boolean>(false);

  // Live telemetry updated at ~4Hz for UI readouts without heavy React re-renders
  const [visibleConstellationsSummary, setVisibleConstellationsSummary] =
    useState<
      Array<{
        id: string;
        nameFr: string;
        color: string;
        altDeg: number;
        azDeg: number;
      }>
    >([]);

  // Refs synced to RAF loop
  const pointingRef = useRef({ az: 180, alt: 38, fov: 68 });
  const locationRef = useRef(location);
  const cameraActiveRef = useRef(cameraActive);
  const showHorizonGridRef = useRef(showHorizonGrid);
  const showSolarBodiesRef = useRef(showSolarBodies);
  const renderFilterRef = useRef(renderFilter);
  const timeOffsetRef = useRef(timeOffsetHours);
  const selectedIdRef = useRef(selectedConstellationId);
  const centroidsRef = useRef<CentroidMarker[]>([]);

  // Pointer drag state for desktop / touch sky panning
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startAz: number;
    startAlt: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startAz: 180,
    startAlt: 38,
    moved: false,
  });

  useEffect(() => {
    pointingRef.current = { az: camAzimuth, alt: camAltitude, fov: fovDeg };
  }, [camAzimuth, camAltitude, fovDeg]);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  useEffect(() => {
    cameraActiveRef.current = cameraActive;
  }, [cameraActive]);

  useEffect(() => {
    showHorizonGridRef.current = showHorizonGrid;
  }, [showHorizonGrid]);

  useEffect(() => {
    showSolarBodiesRef.current = showSolarBodies;
  }, [showSolarBodies]);

  useEffect(() => {
    renderFilterRef.current = renderFilter;
  }, [renderFilter]);

  useEffect(() => {
    timeOffsetRef.current = timeOffsetHours;
  }, [timeOffsetHours]);

  useEffect(() => {
    selectedIdRef.current = selectedConstellationId;
  }, [selectedConstellationId]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraActive(false);
      setCameraStatusText(
        'Caméra navigateur non supportée — Mode ciel nocturne AR actif (glissez pour explorer).'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
      setCameraStatusText('Flux caméra en direct actif');
    } catch {
      setCameraActive(false);
      setCameraStatusText(
        'Accès caméra indisponible — Simulation céleste AR active (glissez la vue).'
      );
    }
  }, []);

  // Start camera on mount if preferred, cleanup on unmount
  useEffect(() => {
    if (cameraModePreferred) {
      void startCamera();
    } else {
      stopCamera();
      setCameraStatusText('Fond ciel nocturne AR sélectionné');
    }
    return () => {
      stopCamera();
    };
  }, [cameraModePreferred, startCamera, stopCamera]);

  // Attempt browser geolocation gently on mount if user hasn't set custom GPS yet
  const handleRequestGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatusText('API Géolocalisation absente sur ce navigateur.');
      return;
    }
    setGpsLoading(true);
    setGpsStatusText(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc: SavedUserGeolocation = {
          id: 'gps-custom',
          name: 'Position GPS Actuelle',
          country: 'Direct',
          latitude: Number(pos.coords.latitude.toFixed(4)),
          longitude: Number(pos.coords.longitude.toFixed(4)),
          elevationM: Math.round(pos.coords.altitude ?? 100),
          accuracyM: Math.round(pos.coords.accuracy),
          source: 'gps',
          updatedAt: Date.now(),
        };
        setLocation(nextLoc);
        saveUserGeolocation(nextLoc);
        setGpsLoading(false);
        setGpsStatusText(
          `GPS calibré : ${nextLoc.latitude.toFixed(2)}°, ${nextLoc.longitude.toFixed(2)}°`
        );
      },
      () => {
        setGpsLoading(false);
        setGpsStatusText(
          `GPS non autorisé — Station active : ${locationRef.current.name}`
        );
      },
      { enableHighAccuracy: false, timeout: 6500 }
    );
  }, []);

  useEffect(() => {
    if (location.id !== 'gps-custom' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nextLoc: SavedUserGeolocation = {
            id: 'gps-custom',
            name: 'Position GPS Actuelle',
            country: 'Direct',
            latitude: Number(pos.coords.latitude.toFixed(4)),
            longitude: Number(pos.coords.longitude.toFixed(4)),
            elevationM: Math.round(pos.coords.altitude ?? 100),
            accuracyM: Math.round(pos.coords.accuracy),
            source: 'gps',
            updatedAt: Date.now(),
          };
          setLocation(nextLoc);
          saveUserGeolocation(nextLoc);
        },
        () => {
          // Keep effective preset silently
        },
        { enableHighAccuracy: false, timeout: 4500 }
      );
    }
  }, []);

  // Device orientation listener (Android & iOS after permission)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('DeviceOrientationEvent' in window) {
      setGyroSupported(true);
    }

    const handleOrientation = (evt: DeviceOrientationEvent) => {
      if (evt.alpha === null || evt.beta === null) return;
      if (!gyroEnabled) return;
      const webkitHeading = (
        evt as DeviceOrientationEvent & { webkitCompassHeading?: number }
      ).webkitCompassHeading;
      const az =
        typeof webkitHeading === 'number'
          ? webkitHeading
          : (360 - evt.alpha) % 360;
      const alt = Math.max(-15, Math.min(89, evt.beta - 75));
      setCamAzimuth(Math.round(((az % 360) + 360) % 360));
      setCamAltitude(Math.round(alt));
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [gyroEnabled]);

  const handleToggleGyroscope = async () => {
    soundEngine.playClickSound();
    if (gyroEnabled) {
      setGyroEnabled(false);
      return;
    }
    const devOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (devOrient && typeof devOrient.requestPermission === 'function') {
      try {
        const res = await devOrient.requestPermission();
        if (res === 'granted') {
          setGyroEnabled(true);
        } else {
          setGpsStatusText('Permission gyroscope refusée — utilisez le glissement manuel.');
        }
      } catch {
        setGpsStatusText('Capteur gyroscope indisponible sur cet appareil.');
      }
    } else {
      setGyroEnabled(true);
    }
  };

  // Select constellation + log contextual geo-mission progress
  const handleSelectConstellation = useCallback((constellationId: string) => {
    soundEngine.playClickSound();
    setSelectedConstellationId(constellationId);
    recordObservedConstellation(constellationId);
    const c = AR_CONSTELLATIONS.find((item) => item.id === constellationId);
    if (c) {
      setObservedCountToast(`Constellation identifiée : ${c.nameFr}`);
      setTimeout(() => setObservedCountToast(null), 2600);
    }
  }, []);

  // Point camera toward a constellation using its current horizontal position
  const handleAimAtConstellation = useCallback((constellationId: string) => {
    const loc = locationRef.current;
    const now = new Date(Date.now() + timeOffsetRef.current * 3600000);
    const projected = projectStarsToViewport(
      AR_STARS.filter((s) => s.constellationId === constellationId),
      now,
      loc.latitude,
      loc.longitude,
      pointingRef.current.az,
      pointingRef.current.alt,
      window.innerWidth,
      window.innerHeight,
      pointingRef.current.fov,
      loc.elevationM
    );
    let sumAlt = 0;
    let sumSin = 0;
    let sumCos = 0;
    let count = 0;
    projected.forEach((star) => {
      sumAlt += star.altDeg;
      const rad = (star.azDeg * Math.PI) / 180;
      sumSin += Math.sin(rad);
      sumCos += Math.cos(rad);
      count++;
    });
    if (count > 0) {
      const avgAz =
        ((Math.atan2(sumSin / count, sumCos / count) * 180) / Math.PI + 360) %
        360;
      const avgAlt = Math.max(-12, Math.min(86, sumAlt / count));
      setCamAzimuth(Math.round(avgAz));
      setCamAltitude(Math.round(avgAlt));
    }
    handleSelectConstellation(constellationId);
  }, [handleSelectConstellation]);

  // Real-time Astronomy-Engine AR Overlay Canvas Renderer
  useEffect(() => {
    let rafId = 0;
    let lastSummaryUpdate = 0;

    const renderFrame = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const w = canvas.clientWidth || window.innerWidth;
        const h = canvas.clientHeight || window.innerHeight;
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, w, h);

          const { az: camAz, alt: camAlt, fov } = pointingRef.current;
          const loc = locationRef.current;
          const calcDate = new Date(Date.now() + timeOffsetRef.current * 3600000);

          // Simulated deep-night sky backdrop only when physical camera feed isn't active
          if (!cameraActiveRef.current) {
            const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
            skyGrad.addColorStop(0, '#020617');
            skyGrad.addColorStop(0.55, '#071329');
            skyGrad.addColorStop(1, '#0b1c36');
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = 'rgba(226, 232, 240, 0.32)';
            for (let i = 0; i < 90; i++) {
              const px =
                ((Math.sin(i * 91.7 + camAz * 0.025) + 1) * 0.5) * w;
              const py =
                ((Math.cos(i * 47.3 + camAlt * 0.025) + 1) * 0.5) * h * 0.9;
              ctx.fillRect(px, py, (i % 2) + 1, (i % 2) + 1);
            }
          }

          // Horizon line (Alt = 0°) and Cardinal Points
          if (showHorizonGridRef.current) {
            ctx.save();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
            ctx.lineWidth = 1.25;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            let started = false;
            for (let azStep = 0; azStep <= 360; azStep += 6) {
              const pt = projectHorizontalToViewport(
                azStep,
                0,
                camAz,
                camAlt,
                w,
                h,
                fov
              );
              if (pt.inFront && pt.screenX >= -200 && pt.screenX <= w + 200) {
                if (!started) {
                  ctx.moveTo(pt.screenX, pt.screenY);
                  started = true;
                } else {
                  ctx.lineTo(pt.screenX, pt.screenY);
                }
              } else {
                started = false;
              }
            }
            ctx.stroke();
            ctx.setLineDash([]);

            // Altitude guide arc (+30° and +60°)
            for (const guideAlt of [30, 60]) {
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
              ctx.lineWidth = 1;
              ctx.beginPath();
              let arcStarted = false;
              for (let azStep = 0; azStep <= 360; azStep += 8) {
                const pt = projectHorizontalToViewport(
                  azStep,
                  guideAlt,
                  camAz,
                  camAlt,
                  w,
                  h,
                  fov
                );
                if (pt.inFront && pt.screenX >= -200 && pt.screenX <= w + 200) {
                  if (!arcStarted) {
                    ctx.moveTo(pt.screenX, pt.screenY);
                    arcStarted = true;
                  } else {
                    ctx.lineTo(pt.screenX, pt.screenY);
                  }
                } else {
                  arcStarted = false;
                }
              }
              ctx.stroke();
            }

            // Cardinal compass markers on horizon
            const cardinals = [
              { label: 'NORD', az: 0, color: '#f87171' },
              { label: 'NE', az: 45, color: '#94a3b8' },
              { label: 'EST', az: 90, color: '#38bdf8' },
              { label: 'SE', az: 135, color: '#94a3b8' },
              { label: 'SUD', az: 180, color: '#fbbf24' },
              { label: 'SO', az: 225, color: '#94a3b8' },
              { label: 'OUEST', az: 270, color: '#38bdf8' },
              { label: 'NO', az: 315, color: '#94a3b8' },
            ];
            ctx.font = '700 11px Orbitron, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            for (const card of cardinals) {
              const pt = projectHorizontalToViewport(
                card.az,
                1.5,
                camAz,
                camAlt,
                w,
                h,
                fov
              );
              if (pt.visibleInFov) {
                ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
                ctx.fillRect(pt.screenX - 24, pt.screenY - 10, 48, 20);
                ctx.strokeStyle = card.color;
                ctx.lineWidth = 1;
                ctx.strokeRect(pt.screenX - 24, pt.screenY - 10, 48, 20);
                ctx.fillStyle = card.color;
                ctx.fillText(card.label, pt.screenX, pt.screenY);
              }
            }
            ctx.restore();
          }

          // Project all constellation stars via astronomy-engine
          const projectedStars: Map<string, ProjectedStar> = projectStarsToViewport(
            AR_STARS,
            calcDate,
            loc.latitude,
            loc.longitude,
            camAz,
            camAlt,
            w,
            h,
            fov,
            loc.elevationM
          );

          const nextCentroids: CentroidMarker[] = [];
          const nextSummary: Array<{
            id: string;
            nameFr: string;
            color: string;
            altDeg: number;
            azDeg: number;
          }> = [];

          // Draw constellation stick figures and superimposed name badges
          for (const constellation of AR_CONSTELLATIONS) {
            const isSelected = selectedIdRef.current === constellation.id;

            // Compute average Alt/Az for the constellation even if edges aren't in FOV
            let sumAlt = 0;
            let sumSin = 0;
            let sumCos = 0;
            let totalStars = 0;
            let sumX = 0;
            let sumY = 0;
            let visibleCount = 0;

            projectedStars.forEach((star) => {
              if (star.constellationId !== constellation.id) return;
              sumAlt += star.altDeg;
              const rad = (star.azDeg * Math.PI) / 180;
              sumSin += Math.sin(rad);
              sumCos += Math.cos(rad);
              totalStars++;
              if (star.visibleInFov && star.aboveHorizon) {
                sumX += star.screenX;
                sumY += star.screenY;
                visibleCount++;
              }
            });

            if (totalStars === 0) continue;
            const avgAlt = sumAlt / totalStars;
            const avgAz =
              ((Math.atan2(sumSin / totalStars, sumCos / totalStars) * 180) /
                Math.PI +
                360) %
              360;

            if (avgAlt > 0) {
              nextSummary.push({
                id: constellation.id,
                nameFr: constellation.nameFr,
                color: constellation.color,
                altDeg: Math.round(avgAlt),
                azDeg: Math.round(avgAz),
              });
            }

            // Draw stick lines
            ctx.save();
            ctx.strokeStyle = constellation.color;
            ctx.globalAlpha = isSelected ? 0.96 : 0.72;
            ctx.lineWidth = isSelected ? 2.6 : 1.6;
            ctx.setLineDash(isSelected ? [] : [5, 4]);

            for (const [s1Id, s2Id] of constellation.edges) {
              const p1 = projectedStars.get(s1Id);
              const p2 = projectedStars.get(s2Id);
              if (!p1 || !p2) continue;
              if (!p1.visibleInFov && !p2.visibleInFov) continue;
              if (!p1.aboveHorizon && !p2.aboveHorizon) continue;

              ctx.beginPath();
              ctx.moveTo(p1.screenX, p1.screenY);
              ctx.lineTo(p2.screenX, p2.screenY);
              ctx.stroke();
            }
            ctx.restore();

            // Draw superimposed constellation name label on camera view
            if (visibleCount > 0) {
              const cx = sumX / visibleCount;
              const cy = sumY / visibleCount;
              nextCentroids.push({
                constellation,
                x: cx,
                y: cy,
                altDeg: avgAlt,
                azDeg: avgAz,
                visibleStars: visibleCount,
              });

              ctx.save();
              const label = constellation.nameFr.toUpperCase();
              const sub = `ALT ${Math.round(avgAlt)}° · AZ ${Math.round(avgAz)}°`;
              ctx.font = isSelected
                ? '800 13px Orbitron, sans-serif'
                : '700 12px Orbitron, sans-serif';
              const titleWidth = ctx.measureText(label).width;
              ctx.font = '600 10px monospace';
              const subWidth = ctx.measureText(sub).width;
              const boxW = Math.max(titleWidth, subWidth) + 22;
              const boxH = 38;
              const bx = cx - boxW / 2;
              const by = cy - boxH - 12;

              // Crisp dark glass label backing for camera contrast
              ctx.fillStyle = isSelected
                ? 'rgba(8, 47, 73, 0.88)'
                : 'rgba(2, 6, 23, 0.78)';
              ctx.strokeStyle = constellation.color;
              ctx.lineWidth = isSelected ? 1.8 : 1.1;
              ctx.beginPath();
              ctx.roundRect(bx, by, boxW, boxH, 8);
              ctx.fill();
              ctx.stroke();

              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.font = isSelected
                ? '800 13px Orbitron, sans-serif'
                : '700 12px Orbitron, sans-serif';
              ctx.fillStyle = constellation.color;
              ctx.fillText(label, cx, by + 13);

              ctx.font = '600 10px monospace';
              ctx.fillStyle = '#cbd5e1';
              ctx.fillText(sub, cx, by + 28);
              ctx.restore();
            }
          }

          centroidsRef.current = nextCentroids;

          // Draw projected stars
          const activeFilter = renderFilterRef.current;
          projectedStars.forEach((star) => {
            if (!star.visibleInFov || !star.aboveHorizon) return;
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
              radius * 3.4
            );
            halo.addColorStop(0, displayColor);
            halo.addColorStop(0.45, `${displayColor}88`);
            halo.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(star.screenX, star.screenY, radius * 3.4, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(star.screenX, star.screenY, radius * 0.72, 0, Math.PI * 2);
            ctx.fill();

            // Label bright stars (mag < 2.1)
            if (star.magnitude < 2.1) {
              ctx.font = '600 10px Inter, sans-serif';
              ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
              ctx.fillText(star.name, star.screenX + 8, star.screenY + 3);
            }
            ctx.restore();
          });

          // Draw real-time Moon, Sun & bright planets computed by astronomy-engine
          if (showSolarBodiesRef.current) {
            const solarBodies: ProjectedSolarBody[] = projectSolarSystemBodies(
              calcDate,
              loc.latitude,
              loc.longitude,
              camAz,
              camAlt,
              w,
              h,
              fov,
              loc.elevationM
            );
            for (const body of solarBodies) {
              if (!body.visibleInFov || !body.aboveHorizon) continue;
              ctx.save();
              ctx.strokeStyle = body.color;
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.arc(body.screenX, body.screenY, 10, 0, Math.PI * 2);
              ctx.stroke();

              ctx.fillStyle = body.color;
              ctx.beginPath();
              ctx.arc(body.screenX, body.screenY, 4.5, 0, Math.PI * 2);
              ctx.fill();

              ctx.font = '700 11px Orbitron, sans-serif';
              ctx.fillStyle = body.color;
              ctx.fillText(
                `${body.symbol} ${body.nameFr.toUpperCase()}`,
                body.screenX + 14,
                body.screenY - 2
              );
              ctx.font = '600 10px monospace';
              ctx.fillStyle = '#cbd5e1';
              ctx.fillText(
                `mag ${body.magnitude.toFixed(1)} · +${Math.round(body.altDeg)}°`,
                body.screenX + 14,
                body.screenY + 11
              );
              ctx.restore();
            }
          }

          // Center reticle crosshair
          ctx.save();
          const cx = w * 0.5;
          const cy = h * 0.5;
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, 18, 0, Math.PI * 2);
          ctx.moveTo(cx - 26, cy);
          ctx.lineTo(cx - 10, cy);
          ctx.moveTo(cx + 10, cy);
          ctx.lineTo(cx + 26, cy);
          ctx.moveTo(cx, cy - 26);
          ctx.lineTo(cx, cy - 10);
          ctx.moveTo(cx, cy + 10);
          ctx.lineTo(cx, cy + 26);
          ctx.stroke();
          ctx.restore();

          const nowPerf = performance.now();
          if (nowPerf - lastSummaryUpdate > 400) {
            lastSummaryUpdate = nowPerf;
            setVisibleConstellationsSummary(
              nextSummary.sort((a, b) => b.altDeg - a.altDeg)
            );
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Pointer drag + tap-to-identify handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startAz: camAzimuth,
      startAlt: camAltitude,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    if (Math.hypot(dx, dy) > 6) {
      dragStateRef.current.moved = true;
      if (gyroEnabled) setGyroEnabled(false);
    }
    const degPerPx = fovDeg / Math.max(400, window.innerWidth);
    const nextAz = (((dragStateRef.current.startAz - dx * degPerPx) % 360) + 360) % 360;
    const nextAlt = Math.max(
      -15,
      Math.min(89, dragStateRef.current.startAlt + dy * degPerPx)
    );
    setCamAzimuth(Math.round(nextAz));
    setCamAltitude(Math.round(nextAlt));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasTap = dragStateRef.current.active && !dragStateRef.current.moved;
    dragStateRef.current.active = false;
    if (wasTap && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const tapX = e.clientX - rect.left;
      const tapY = e.clientY - rect.top;
      let best: CentroidMarker | null = null;
      let bestDist = 72;
      for (const marker of centroidsRef.current) {
        const d = Math.hypot(marker.x - tapX, marker.y - tapY);
        if (d < bestDist) {
          bestDist = d;
          best = marker;
        }
      }
      if (best) {
        handleSelectConstellation(best.constellation.id);
      }
    }
  };

  const selectedConstellation = useMemo(
    () => AR_CONSTELLATIONS.find((c) => c.id === selectedConstellationId) || null,
    [selectedConstellationId]
  );

  const selectedConstellationStars = useMemo(() => {
    if (!selectedConstellation) return [];
    return AR_STARS.filter((s) => s.constellationId === selectedConstellation.id).sort(
      (a, b) => a.magnitude - b.magnitude
    );
  }, [selectedConstellation]);

  const lstFormatted = useMemo(() => {
    const calcDate = new Date(Date.now() + timeOffsetHours * 3600000);
    const lstH = getLocalSiderealTimeHours(calcDate, location.longitude);
    const hrs = Math.floor(lstH);
    const mins = Math.floor((lstH - hrs) * 60);
    return `${String(hrs).padStart(2, '0')}h${String(mins).padStart(2, '0')}`;
  }, [location.longitude, timeOffsetHours]);

  return (
    <div className="fixed inset-0 z-40 bg-[#020617] text-slate-100 overflow-hidden select-none">
      {/* Live Device Camera Video Backdrop */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
          cameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Interactive AR Astronomical Projection Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none"
      />

      {/* Top HUD Bar */}
      <div className="absolute top-0 inset-x-0 z-20 p-3 sm:p-4 pointer-events-none">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Back + Title + Telemetry */}
          <div className="flex flex-wrap items-center gap-2.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                stopCamera();
                onBack();
              }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-700 hover:border-cyan-400 text-slate-200 hover:text-white backdrop-blur-md text-xs font-orbitron font-semibold uppercase tracking-wider cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-cyan-400" />
              <span>Menu</span>
            </button>

            <div className="px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-800 backdrop-blur-md">
              <div className="text-[10px] font-orbitron font-bold uppercase tracking-widest text-cyan-400">
                Réalité Augmentée Constellations
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-300 flex flex-wrap items-center gap-2 mt-0.5">
                <span>
                  AZ {camAzimuth}° · ALT {camAltitude >= 0 ? `+${camAltitude}` : camAltitude}°
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>TSL {lstFormatted}</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-emerald-400">
                  {location.latitude.toFixed(2)}°, {location.longitude.toFixed(2)}°
                </span>
              </div>
            </div>
          </div>

          {/* Right: Camera, GPS, Gyroscope & Settings Controls */}
          <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
            {onOpenArOrbits && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  onOpenArOrbits();
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-950/85 border border-emerald-500/60 hover:border-emerald-300 text-emerald-200 text-xs font-orbitron font-semibold backdrop-blur-md cursor-pointer"
                title="Superposer les orbites des planètes sur la caméra"
              >
                <Orbit className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Orbites RA</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setCameraModePreferred((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-semibold backdrop-blur-md cursor-pointer ${
                cameraActive
                  ? 'bg-emerald-950/85 border-emerald-500/60 text-emerald-300'
                  : 'bg-slate-950/85 border-slate-700 text-slate-200 hover:border-cyan-400'
              }`}
              title="Basculer entre la caméra réelle et le fond céleste simulé"
            >
              {cameraActive ? (
                <>
                  <Camera className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Caméra Active</span>
                </>
              ) : (
                <>
                  <CameraOff className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{cameraModePreferred ? 'Réessayer Caméra' : 'Activer Caméra'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                handleRequestGps();
              }}
              disabled={gpsLoading}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950/85 border border-slate-700 hover:border-cyan-400 text-slate-200 text-xs font-orbitron font-semibold backdrop-blur-md cursor-pointer"
              title="Calibrer avec votre position GPS actuelle"
            >
              <Navigation className="w-3.5 h-3.5 text-cyan-400" />
              <span>{gpsLoading ? 'GPS...' : 'GPS'}</span>
            </button>

            {gyroSupported && (
              <button
                type="button"
                onClick={() => {
                  void handleToggleGyroscope();
                }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-semibold backdrop-blur-md cursor-pointer ${
                  gyroEnabled
                    ? 'bg-cyan-600 border-cyan-400 text-white'
                    : 'bg-slate-950/85 border-slate-700 text-slate-200 hover:border-cyan-400'
                }`}
                title="Suivre l’orientation physique de votre appareil"
              >
                <Compass className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {gyroEnabled ? 'Capteur Actif' : 'Capteur Orientation'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setControlsOpen((prev) => !prev);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-orbitron font-semibold backdrop-blur-md cursor-pointer ${
                controlsOpen
                  ? 'bg-cyan-600 border-cyan-400 text-white'
                  : 'bg-slate-950/85 border-slate-700 text-slate-200 hover:border-cyan-400'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Calibrage</span>
            </button>
          </div>
        </div>

        {/* Subtle status strip */}
        <div className="max-w-7xl mx-auto mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-300">
          <div className="px-2.5 py-1 rounded-lg bg-slate-950/70 border border-slate-800/80 backdrop-blur-sm">
            {gpsStatusText || cameraStatusText}
          </div>
          {observedCountToast && (
            <div className="px-3 py-1 rounded-lg bg-emerald-950/90 border border-emerald-500/60 text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{observedCountToast}</span>
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Calibration Drawer */}
      {controlsOpen && (
        <div className="absolute top-28 right-3 sm:right-4 z-30 w-[calc(100%-1.5rem)] sm:w-88 p-4 rounded-2xl bg-slate-950/92 border border-slate-700 backdrop-blur-xl shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-orbitron font-bold uppercase tracking-wider text-cyan-400">
              Paramètres Optiques &amp; Position
            </div>
            <button
              type="button"
              onClick={() => setControlsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              aria-label="Fermer le calibrage"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Observing Location Preset */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>Lieu d’observation ({location.name})</span>
            </label>
            <select
              value={
                POPULAR_LOCATIONS.some((l) => l.id === location.id)
                  ? location.id
                  : 'custom'
              }
              onChange={(e) => {
                const found = POPULAR_LOCATIONS.find((l) => l.id === e.target.value);
                if (found) {
                  soundEngine.playClickSound();
                  const nextLoc: SavedUserGeolocation = {
                    ...found,
                    source: 'preset',
                    updatedAt: Date.now(),
                  };
                  setLocation(nextLoc);
                  saveUserGeolocation(nextLoc);
                }
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white outline-none"
            >
              {!POPULAR_LOCATIONS.some((l) => l.id === location.id) && (
                <option value="custom">
                  {location.name} ({location.latitude.toFixed(2)}°,{' '}
                  {location.longitude.toFixed(2)}°)
                </option>
              )}
              {POPULAR_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name} ({loc.country})
                </option>
              ))}
            </select>
          </div>

          {/* Manual Azimuth / Altitude / FOV Sliders */}
          <div className="space-y-2.5 text-xs font-mono tabular-nums">
            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Azimut Caméra</span>
                <span className="text-cyan-400">{camAzimuth}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={359}
                value={camAzimuth}
                onChange={(e) => {
                  setGyroEnabled(false);
                  setCamAzimuth(Number(e.target.value));
                }}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Élévation (Altitude)</span>
                <span className="text-cyan-400">{camAltitude}°</span>
              </div>
              <input
                type="range"
                min={-15}
                max={89}
                value={camAltitude}
                onChange={(e) => {
                  setGyroEnabled(false);
                  setCamAltitude(Number(e.target.value));
                }}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1">
                <span>Champ de vision (FOV)</span>
                <span className="text-cyan-400">{fovDeg}°</span>
              </div>
              <input
                type="range"
                min={45}
                max={95}
                value={fovDeg}
                onChange={(e) => setFovDeg(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Spectral / Age / Distance Filter */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono text-slate-400">
              Coloration stellaire
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'spectral', label: 'Spectre' },
                  { id: 'stellar-age', label: 'Âge' },
                  { id: 'cosmic-distance', label: 'Distance' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setRenderFilter(f.id);
                  }}
                  className={`py-1.5 rounded-lg border text-[11px] font-orbitron cursor-pointer ${
                    renderFilter === f.id
                      ? 'bg-cyan-600 border-cyan-400 text-white font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time Offset Preview (useful during daylight hours) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>Décalage horaire ciel</span>
              </span>
              {timeOffsetHours !== 0 && (
                <button
                  type="button"
                  onClick={() => setTimeOffsetHours(0)}
                  className="text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Direct
                </button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[0, 3, 6, 12].map((hrs) => (
                <button
                  key={hrs}
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setTimeOffsetHours(hrs);
                  }}
                  className={`py-1.5 rounded-lg border text-[11px] font-mono cursor-pointer ${
                    timeOffsetHours === hrs
                      ? 'bg-cyan-600 border-cyan-400 text-white font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {hrs === 0 ? 'Direct' : `+${hrs}h`}
                </button>
              ))}
            </div>
          </div>

          {/* Overlay layers toggles */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setShowHorizonGrid((p) => !p)}
              className={`flex-1 py-1.5 rounded-lg border cursor-pointer ${
                showHorizonGrid
                  ? 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300'
                  : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
            >
              Grille Horizon
            </button>
            <button
              type="button"
              onClick={() => setShowSolarBodies((p) => !p)}
              className={`flex-1 py-1.5 rounded-lg border cursor-pointer ${
                showSolarBodies
                  ? 'bg-amber-950/70 border-amber-500/60 text-amber-300'
                  : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
            >
              Planètes &amp; Lune
            </button>
          </div>
        </div>
      )}

      {/* Selected Constellation Info Drawer */}
      {selectedConstellation && (
        <div className="absolute bottom-28 left-3 sm:left-4 z-30 w-[calc(100%-1.5rem)] sm:w-96 p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/50 backdrop-blur-xl shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[10px] font-orbitron uppercase tracking-widest text-cyan-400">
                {selectedConstellation.seasonFr}
              </div>
              <h3 className="text-lg font-black font-orbitron text-white">
                {selectedConstellation.nameFr}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedConstellationId(null)}
              className="p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Fermer la fiche"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed mt-2">
            {selectedConstellation.mythFr}
          </p>

          <div className="mt-3 pt-2.5 border-t border-slate-800 space-y-1.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>Étoiles principales</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {selectedConstellationStars.slice(0, 4).map((star) => (
                <div
                  key={star.id}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-[11px]"
                >
                  <div className="font-semibold text-white truncate">
                    {star.name}
                  </div>
                  <div className="font-mono tabular-nums text-[10px] text-slate-400">
                    mag {star.magnitude.toFixed(2)} · {star.distanceLy}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Compass Quick-Aim + Visible Constellations Strip */}
      <div className="absolute bottom-0 inset-x-0 z-20 p-3 sm:p-4 pointer-events-none">
        <div className="max-w-7xl mx-auto flex flex-col gap-2 pointer-events-auto">
          {/* Visible constellations above horizon */}
          {visibleConstellationsSummary.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-300 bg-slate-950/80 border border-slate-800 px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0 flex items-center gap-1.5">
                <Eye className="w-3 h-3 text-cyan-400" />
                <span>Au-dessus de l’horizon :</span>
              </span>
              {visibleConstellationsSummary.map((item) => {
                const isSelected = selectedConstellationId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleAimAtConstellation(item.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-orbitron whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-md transition-colors ${
                      isSelected
                        ? 'bg-cyan-600/90 border-cyan-300 text-white font-bold'
                        : 'bg-slate-950/80 border-slate-800 text-slate-200 hover:border-cyan-400'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.nameFr}</span>
                    <span className="font-mono tabular-nums text-[10px] opacity-80">
                      +{item.altDeg}°
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Cardinal Compass Bar */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-slate-950/85 border border-slate-800 backdrop-blur-md overflow-x-auto">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 whitespace-nowrap shrink-0">
              <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Pointer vers :</span>
            </div>
            <div className="flex items-center gap-1">
              {COMPASS_TARGETS.map((dir) => {
                const isNear =
                  Math.abs(((camAzimuth - dir.az + 540) % 360) - 180) < 18 &&
                  (dir.alt < 70 ? camAltitude < 65 : camAltitude >= 65);
                return (
                  <button
                    key={dir.label}
                    type="button"
                    onClick={() => {
                      soundEngine.playClickSound();
                      setGyroEnabled(false);
                      setCamAzimuth(dir.az);
                      setCamAltitude(dir.alt);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-orbitron font-bold cursor-pointer transition-colors ${
                      isNear
                        ? 'bg-cyan-600 text-white'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {dir.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
