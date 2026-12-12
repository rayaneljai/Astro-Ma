import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  ArrowLeft, 
  Compass, 
  Clock, 
  MapPin, 
  Sparkles, 
  Moon as MoonIcon, 
  Sun, 
  Search, 
  Play, 
  Pause, 
  Crosshair,
  Navigation,
  Bell,
  BellRing,
  Calendar,
  X,
  Camera,
  Star
} from 'lucide-react';
import { resolveStarMetadata, StarProfileMetadata } from '../data/starCatalogMeta';
import { 
  CONSTELLATIONS_CATALOG, 
  POPULAR_LOCATIONS, 
  ConstellationData, 
  ObservingLocation, 
  calculateAltAz, 
  calculateLocalSiderealTime, 
  calculateMoonPhaseData, 
  calculateSunAltitude, 
  getActiveMeteorShowers 
} from '../data/nightSkyData';
import {
  AstronomicalEventCategory,
  GeolocationSkyEvent,
  computeGeolocatedSkyEvents
} from '../data/astronomicalEventsEngine';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';
import {
  getEffectiveGeolocation,
  recordObservedConstellation,
  saveUserGeolocation,
} from '../data/geoMissionsEngine';

interface NightSkyGuideModalProps {
  onBack: () => void;
  onOpenArMode?: () => void;
}

export const NightSkyGuideModal: React.FC<NightSkyGuideModalProps> = ({
  onBack,
  onOpenArMode,
}) => {
  const { effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';

  // Selected observing location (synced with Mission Geolocation Engine)
  const [selectedLocation, setSelectedLocation] = useState<ObservingLocation>(() =>
    getEffectiveGeolocation()
  );
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  // Time management: live clock or manual simulation offset in hours
  const [isLiveTime, setIsLiveTime] = useState(true);
  const [simulatedDate, setSimulatedDate] = useState<Date>(new Date());
  const [isPlayingSim, setIsPlayingSim] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'visible' | 'zenith' | 'circumpolar' | 'messier'>('visible');
  const [selectedConstellationId, setSelectedConstellationId] = useState<string>('orion');

  // Sky map display settings
  const [showConstellationLines, setShowConstellationLines] = useState(true);
  const [showStarNames, setShowStarNames] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showMessier, setShowMessier] = useState(true);

  // Geolocation astronomical notifications state
  const [alertsPanelOpen, setAlertsPanelOpen] = useState(false);
  const [alertHorizonDays, setAlertHorizonDays] = useState<30 | 90 | 180 | 365>(180);
  const [alertCategory, setAlertCategory] = useState<'all' | AstronomicalEventCategory>('all');
  const [armedEventIds, setArmedEventIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('astroma_armed_sky_events_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [browserPushEnabled, setBrowserPushEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('astroma_sky_push_enabled_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [toastAlert, setToastAlert] = useState<{ title: string; body: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const plottedStarsRef = useRef<
    Array<{
      x: number;
      y: number;
      name: string;
      constellationId: string;
      constellationName: string;
      constellationMythology: string;
      brightestDistLy: number;
      magnitude: number;
      spectralType: string;
      altDeg: number;
      azDeg: number;
    }>
  >([]);
  const [hoveredStarName, setHoveredStarName] = useState<string | null>(null);
  const [selectedStarPopup, setSelectedStarPopup] = useState<{
    name: string;
    constellationName: string;
    magnitude: number;
    spectralType: string;
    altDeg: number;
    azDeg: number;
    meta: StarProfileMetadata;
  } | null>(null);

  // Live clock tick
  useEffect(() => {
    if (!isLiveTime && !isPlayingSim) return;

    const timer = setInterval(() => {
      setSimulatedDate((prev) => {
        if (isLiveTime) {
          return new Date();
        } else if (isPlayingSim) {
          // Accelerate simulation by 15 minutes every second
          return new Date(prev.getTime() + 15 * 60 * 1000);
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isLiveTime, isPlayingSim]);

  // Compute LST and Sun/Moon astronomical ephemeris for the current state
  const lstHours = useMemo(() => {
    return calculateLocalSiderealTime(simulatedDate, selectedLocation.longitude);
  }, [simulatedDate, selectedLocation.longitude]);

  const moonData = useMemo(() => {
    return calculateMoonPhaseData(simulatedDate);
  }, [simulatedDate]);

  const sunData = useMemo(() => {
    return calculateSunAltitude(simulatedDate, selectedLocation.latitude, selectedLocation.longitude);
  }, [simulatedDate, selectedLocation.latitude, selectedLocation.longitude]);

  const activeMeteors = useMemo(() => {
    return getActiveMeteorShowers(simulatedDate);
  }, [simulatedDate]);

  const geolocatedEvents = useMemo(() => {
    return computeGeolocatedSkyEvents(simulatedDate, selectedLocation, alertHorizonDays);
  }, [simulatedDate, selectedLocation, alertHorizonDays]);

  const visibleEventsCount = useMemo(
    () => geolocatedEvents.filter((e) => e.visibilityStatus !== 'not-visible').length,
    [geolocatedEvents]
  );

  const filteredGeoEvents = useMemo(() => {
    if (alertCategory === 'all') return geolocatedEvents;
    return geolocatedEvents.filter((e) => e.category === alertCategory);
  }, [geolocatedEvents, alertCategory]);

  // Trigger localized alert toast when an urgent or visible event enters window on location/date change
  useEffect(() => {
    const imminent = geolocatedEvents.find(
      (e) => e.visibilityStatus !== 'not-visible' && (e.isUrgent || armedEventIds.includes(e.id))
    );
    if (imminent) {
      setToastAlert({
        title: `${imminent.title} · ${selectedLocation.name}`,
        body: `${imminent.visibilityLabel} — ${imminent.dateLabel}`,
      });
    }
  }, [selectedLocation.id, geolocatedEvents.length]);

  const triggerSkyNotification = async (event: GeolocationSkyEvent) => {
    const title = `Alerte Astro-Ma · ${selectedLocation.name}`;
    const body = `${event.title} (${event.dateLabel}) — ${event.visibilityLabel}`;
    setToastAlert({ title, body });

    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        let perm = Notification.permission;
        if (perm === 'default') {
          perm = await Notification.requestPermission();
        }
        if (perm === 'granted') {
          new Notification(title, { body });
        }
      } catch {
        // Fallback to in-app toast already shown
      }
    }
  };

  const handleToggleBrowserPush = async () => {
    soundEngine.playClickSound();
    const next = !browserPushEnabled;
    if (next && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'denied') {
          setToastAlert({
            title: 'Notifications navigateur bloquées',
            body: 'Les alertes restent actives directement dans cette interface selon votre géolocalisation.',
          });
        }
      } catch {
        // non-blocking
      }
    }
    setBrowserPushEnabled(next);
    try {
      localStorage.setItem('astroma_sky_push_enabled_v1', String(next));
    } catch {
      // ignore
    }
    if (next) {
      const nextVisible = geolocatedEvents.find((e) => e.visibilityStatus !== 'not-visible') || geolocatedEvents[0];
      if (nextVisible) {
        await triggerSkyNotification(nextVisible);
      }
    }
  };

  const handleToggleEventReminder = async (event: GeolocationSkyEvent) => {
    soundEngine.playClickSound();
    const isArmed = armedEventIds.includes(event.id);
    const next = isArmed
      ? armedEventIds.filter((id) => id !== event.id)
      : [...armedEventIds, event.id];
    setArmedEventIds(next);
    try {
      localStorage.setItem('astroma_armed_sky_events_v1', JSON.stringify(next));
    } catch {
      // ignore
    }
    if (!isArmed) {
      await triggerSkyNotification(event);
    }
  };

  // Compute real-time Alt/Az for each constellation
  const computedConstellations = useMemo(() => {
    return CONSTELLATIONS_CATALOG.map((c) => {
      const altAz = calculateAltAz(c.raHoursCenter, c.decDegCenter, selectedLocation.latitude, lstHours);
      
      // Also calculate AltAz for each star in constellation for map plotting
      const starsWithAltAz = c.stars.map((star) => {
        const starAltAz = calculateAltAz(star.raHours, star.decDeg, selectedLocation.latitude, lstHours);
        return {
          ...star,
          altAz: starAltAz
        };
      });

      return {
        ...c,
        altAz,
        starsWithAltAz
      };
    });
  }, [selectedLocation.latitude, lstHours]);

  // Filtered constellations for catalog list
  const filteredConstellations = useMemo(() => {
    return computedConstellations.filter((c) => {
      const matchesSearch = 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.latinName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.brightestStar.name.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (activeFilter === 'visible') return c.altAz.isVisible;
      if (activeFilter === 'zenith') return c.altAz.altitudeDeg >= 45;
      if (activeFilter === 'circumpolar') return c.circumpolarNorthern;
      if (activeFilter === 'messier') return c.messierObjects.length > 0;
      return true;
    }).sort((a, b) => b.altAz.altitudeDeg - a.altAz.altitudeDeg);
  }, [computedConstellations, searchQuery, activeFilter]);

  const selectedConstellation = useMemo(() => {
    return computedConstellations.find((c) => c.id === selectedConstellationId) || computedConstellations[0];
  }, [computedConstellations, selectedConstellationId]);

  // Sync location updates broadcast from Mission geolocation panel
  useEffect(() => {
    const syncGeo = () => {
      setSelectedLocation(getEffectiveGeolocation());
    };
    window.addEventListener('astroma:geo-updated', syncGeo);
    return () => window.removeEventListener('astroma:geo-updated', syncGeo);
  }, []);

  // Record observation when inspecting a visible constellation for geolocation missions
  useEffect(() => {
    if (selectedConstellation && selectedConstellation.altAz.isVisible) {
      recordObservedConstellation(selectedConstellation.id);
    }
  }, [selectedConstellation]);

  // Auto-detect GPS coordinates
  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setToastAlert({
        title: 'Géolocalisation indisponible',
        body: "La géolocalisation n'est pas prise en charge par votre navigateur.",
      });
      return;
    }
    setGpsLoading(true);
    soundEngine.playClickSound();

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const newLoc: ObservingLocation = {
          id: 'user_gps',
          name: 'Ma Position GPS Actuelle',
          country: 'Détectée localement',
          latitude: Math.round(pos.coords.latitude * 1000) / 1000,
          longitude: Math.round(pos.coords.longitude * 1000) / 1000,
          elevationM: Math.round(pos.coords.altitude || 50)
        };
        setSelectedLocation(newLoc);
        saveUserGeolocation({
          ...newLoc,
          accuracyM: Math.round(pos.coords.accuracy || 0),
          source: 'gps',
          updatedAt: Date.now(),
        });
        setIsLocationModalOpen(false);
      },
      (err) => {
        setGpsLoading(false);
        console.warn('Geolocation error:', err);
        setToastAlert({
          title: 'Position GPS indisponible',
          body: "Autorisation refusée ou signal indisponible. Lieu par défaut conservé.",
        });
      },
      { timeout: 8000 }
    );
  };

  // Canvas drawing for interactive sky dome
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.44;
    plottedStarsRef.current = [];

    // Clear background
    ctx.clearRect(0, 0, width, height);

    // 1. Draw Celestial Dome Circle (Horizon)
    const domeGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
    if (isLight) {
      domeGrad.addColorStop(0, '#091326');
      domeGrad.addColorStop(0.7, '#050b17');
      domeGrad.addColorStop(1, '#02050d');
    } else {
      domeGrad.addColorStop(0, '#0a1024');
      domeGrad.addColorStop(0.7, '#040817');
      domeGrad.addColorStop(1, '#01030a');
    }

    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();

    // Subtle atmospheric glow at horizon
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2. Draw Altitude Grid Rings (30° and 60°)
    if (showGrid) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);

      // 60° Altitude Ring (radius * 1/3)
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * (1 - 60 / 90), 0, 2 * Math.PI);
      ctx.stroke();

      // 30° Altitude Ring (radius * 2/3)
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * (1 - 30 / 90), 0, 2 * Math.PI);
      ctx.stroke();

      // Crosshairs through Zenith
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - radius);
      ctx.lineTo(centerX, centerY + radius);
      ctx.moveTo(centerX - radius, centerY);
      ctx.lineTo(centerX + radius, centerY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ring Labels
      ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.font = '10px monospace';
      ctx.fillText('+60°', centerX + 6, centerY - radius * (1 - 60 / 90) + 12);
      ctx.fillText('+30°', centerX + 6, centerY - radius * (1 - 30 / 90) + 12);
      ctx.fillText('Zénith (+90°)', centerX - 32, centerY - 6);
    }

    // 3. Draw Cardinal Directions
    const cardinalLabels = [
      { text: 'N (Nord)', angle: -Math.PI / 2, color: '#f87171' },
      { text: 'E (Est)', angle: 0, color: '#38bdf8' },
      { text: 'S (Sud)', angle: Math.PI / 2, color: '#fbbf24' },
      { text: 'O (Ouest)', angle: Math.PI, color: '#38bdf8' }
    ];

    ctx.font = 'bold 12px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    cardinalLabels.forEach(({ text, angle, color }) => {
      const lx = centerX + Math.cos(angle) * (radius + 20);
      const ly = centerY + Math.sin(angle) * (radius + 20);
      ctx.fillStyle = color;
      ctx.fillText(text, lx, ly);
    });

    // Function to convert Alt/Az to Canvas coordinates (Azimuth 0 = North, 90 = East)
    const altAzToCanvas = (altDeg: number, azDeg: number) => {
      // If star is below horizon, clamp to edge or scale
      const distFromZenith = (90 - altDeg) / 90 * radius;
      // Convert Azimuth (0° = North = -90° in standard math canvas)
      const angleRad = (azDeg - 90) * (Math.PI / 180);
      return {
        x: centerX + Math.cos(angleRad) * distFromZenith,
        y: centerY + Math.sin(angleRad) * distFromZenith,
        inDome: altDeg > 0
      };
    };

    // 4. Draw Constellations Stick Figures & Lines
    computedConstellations.forEach((c) => {
      const isSelected = c.id === selectedConstellationId;
      const isConstellationVisible = c.altAz.isVisible;

      // Draw stick figure lines between stars
      if (showConstellationLines && c.starsWithAltAz.length > 0) {
        c.stickFigure.forEach(([idxA, idxB]) => {
          const starA = c.starsWithAltAz[idxA];
          const starB = c.starsWithAltAz[idxB];
          if (!starA || !starB) return;

          const ptA = altAzToCanvas(starA.altAz.altitudeDeg, starA.altAz.azimuthDeg);
          const ptB = altAzToCanvas(starB.altAz.altitudeDeg, starB.altAz.azimuthDeg);

          // Only draw if at least one is within the visible dome
          if (ptA.inDome || ptB.inDome) {
            ctx.beginPath();
            ctx.moveTo(ptA.x, ptA.y);
            ctx.lineTo(ptB.x, ptB.y);

            if (isSelected) {
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 2.5;
              ctx.shadowColor = '#06b6d4';
              ctx.shadowBlur = 8;
            } else if (isConstellationVisible) {
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
              ctx.lineWidth = 1.2;
              ctx.shadowBlur = 0;
            } else {
              ctx.strokeStyle = 'rgba(71, 85, 105, 0.2)';
              ctx.lineWidth = 0.8;
              ctx.shadowBlur = 0;
            }
            ctx.stroke();
            ctx.shadowBlur = 0;
          }
        });
      }

      // Draw stars of the constellation
      c.starsWithAltAz.forEach((star) => {
        const pt = altAzToCanvas(star.altAz.altitudeDeg, star.altAz.azimuthDeg);
        if (!pt.inDome) return;

        const starLabel = star.name || `${c.abbreviation} ★`;
        plottedStarsRef.current.push({
          x: pt.x,
          y: pt.y,
          name: starLabel,
          constellationId: c.id,
          constellationName: c.name,
          constellationMythology: c.mythology,
          brightestDistLy: c.brightestStar.distanceLightYears,
          magnitude: star.magnitude,
          spectralType: star.spectralType || 'A',
          altDeg: star.altAz.altitudeDeg,
          azDeg: star.altAz.azimuthDeg,
        });

        // Size based on magnitude: mag 0 -> ~4px, mag 4 -> ~1.5px
        const starSize = Math.max(1.8, (4.6 - star.magnitude * 0.7));

        // Spectral color
        let starColor = '#ffffff';
        if (star.spectralType === 'M') starColor = '#f87171'; // Red supergiant
        else if (star.spectralType === 'K') starColor = '#fb923c'; // Orange
        else if (star.spectralType === 'G') starColor = '#fef08a'; // Yellow
        else if (star.spectralType === 'B' || star.spectralType === 'O') starColor = '#93c5fd'; // Blue

        ctx.fillStyle = starColor;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, starSize, 0, 2 * Math.PI);
        ctx.fill();

        // Extra twinkle glow for brighter stars
        if (star.magnitude < 1.5) {
          const hex = starColor.replace('#', '');
          const r = parseInt(hex.slice(0, 2), 16) || 255;
          const g = parseInt(hex.slice(2, 4), 16) || 255;
          const b = parseInt(hex.slice(4, 6), 16) || 255;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, starSize * 2.2, 0, 2 * Math.PI);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.2)`;
          ctx.fill();
        }

        // Highlight active star selection or hover ring
        const isStarPicked = selectedStarPopup?.name === starLabel && selectedStarPopup?.constellationName === c.name;
        const isStarHovered = hoveredStarName === starLabel;
        if (isStarPicked || isStarHovered) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, starSize + 6, 0, 2 * Math.PI);
          ctx.strokeStyle = isStarPicked ? '#fbbf24' : '#38bdf8';
          ctx.lineWidth = isStarPicked ? 2 : 1.4;
          ctx.stroke();
        }

        // Show star names for bright or selected stars
        if (showStarNames && star.name && (star.magnitude <= 2.3 || isSelected || isStarPicked)) {
          ctx.font = '9px monospace';
          ctx.fillStyle = isStarPicked ? '#fde047' : 'rgba(186, 230, 253, 0.78)';
          ctx.textAlign = 'left';
          ctx.fillText(star.name, pt.x + starSize + 4, pt.y + 3);
        }
      });

      // Label constellation name
      const centerPt = altAzToCanvas(c.altAz.altitudeDeg, c.altAz.azimuthDeg);
      if (centerPt.inDome) {
        ctx.font = isSelected ? 'bold 11px Orbitron, sans-serif' : '10px Orbitron, sans-serif';
        ctx.fillStyle = isSelected ? '#38bdf8' : isConstellationVisible ? 'rgba(226, 232, 240, 0.85)' : 'rgba(100, 116, 139, 0.5)';
        ctx.textAlign = 'center';
        ctx.fillText(c.name, centerPt.x, centerPt.y - 10);
      }
    });

    // 5. Draw Messier deep-sky objects if enabled
    if (showMessier) {
      computedConstellations.forEach((c) => {
        if (!c.altAz.isVisible) return;
        c.messierObjects.forEach((m) => {
          const pt = altAzToCanvas(c.altAz.altitudeDeg + 1.5, c.altAz.azimuthDeg - 2);
          if (pt.inDome) {
            ctx.fillStyle = '#a855f7';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 2.5, 0, 2 * Math.PI);
            ctx.fill();
            ctx.font = '9px monospace';
            ctx.fillText(m.id, pt.x + 8, pt.y + 3);
          }
        });
      });
    }

    // 6. Draw Moon on the dome (approximate position based on date)
    const moonAltAz = calculateAltAz(
      (simulatedDate.getUTCHours() + 4) % 24, 
      12, 
      selectedLocation.latitude, 
      lstHours
    );
    const moonPt = altAzToCanvas(moonAltAz.altitudeDeg, moonAltAz.azimuthDeg);
    if (moonPt.inDome) {
      ctx.beginPath();
      ctx.arc(moonPt.x, moonPt.y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = '#fef08a';
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.font = 'bold 9px Orbitron, sans-serif';
      ctx.fillStyle = '#fde047';
      ctx.fillText(`Lune (${moonData.illuminationPercent}%)`, moonPt.x, moonPt.y + 14);
    }

  }, [
    computedConstellations, 
    selectedConstellationId, 
    showConstellationLines, 
    showStarNames, 
    showGrid, 
    showMessier, 
    isLight, 
    selectedLocation, 
    lstHours, 
    simulatedDate, 
    moonData,
    selectedStarPopup,
    hoveredStarName
  ]);

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    let hitName: string | null = null;
    let bestDist = 16;
    for (const s of plottedStarsRef.current) {
      const d = Math.hypot(mx - s.x, my - s.y);
      if (d < bestDist) {
        bestDist = d;
        hitName = s.name;
      }
    }
    if (hitName !== hoveredStarName) {
      setHoveredStarName(hitName);
    }
  };

  // Click handler on canvas: first detect individual clickable stars, then constellation center
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    let hitStar: (typeof plottedStarsRef.current)[number] | null = null;
    let bestStarDist = 17;
    for (const s of plottedStarsRef.current) {
      const d = Math.hypot(clickX - s.x, clickY - s.y);
      if (d < bestStarDist) {
        bestStarDist = d;
        hitStar = s;
      }
    }

    if (hitStar) {
      soundEngine.playClickSound();
      setSelectedConstellationId(hitStar.constellationId);
      setSelectedStarPopup({
        name: hitStar.name,
        constellationName: hitStar.constellationName,
        magnitude: hitStar.magnitude,
        spectralType: hitStar.spectralType,
        altDeg: hitStar.altDeg,
        azDeg: hitStar.azDeg,
        meta: resolveStarMetadata(
          hitStar.name,
          hitStar.spectralType,
          hitStar.constellationName,
          hitStar.constellationMythology,
          hitStar.brightestDistLy
        ),
      });
      return;
    }

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(canvas.width, canvas.height) * 0.44;

    // Find closest constellation
    let closestConstellation: ConstellationData | null = null;
    let minDistance = 50; // Threshold in pixels

    computedConstellations.forEach((c) => {
      const distFromZenith = (90 - c.altAz.altitudeDeg) / 90 * radius;
      const angleRad = (c.altAz.azimuthDeg - 90) * (Math.PI / 180);
      const cx = centerX + Math.cos(angleRad) * distFromZenith;
      const cy = centerY + Math.sin(angleRad) * distFromZenith;

      const d = Math.hypot(clickX - cx, clickY - cy);
      if (d < minDistance) {
        minDistance = d;
        closestConstellation = c;
      }
    });

    if (closestConstellation) {
      soundEngine.playClickSound();
      setSelectedConstellationId((closestConstellation as ConstellationData).id);
      setSelectedStarPopup(null);
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20">
      
      {/* Top Bar with back navigation & location badge */}
      <div className={`flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b ${
        isLight ? 'border-slate-300' : 'border-indigo-900/40'
      }`}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md ${
              isLight 
                ? 'bg-white/90 border-slate-300 text-slate-800 hover:border-indigo-500 hover:text-indigo-600'
                : 'bg-slate-900/80 border-slate-700/80 hover:border-cyan-400 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400 group-hover:-translate-x-1 transition-transform" />
            <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">Menu Principal</span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-widest text-cyan-400 uppercase font-orbitron">OBSERVATOIRE STELLAIRE</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-orbitron bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> En Direct
              </span>
            </div>
            <h2 className={`text-lg sm:text-2xl font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
              Guide du Ciel Nocturne
            </h2>
          </div>
        </div>

        {/* Location, GPS, AR Camera & Geolocation Alerts Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {onOpenArMode && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playWarpSound();
                onOpenArMode();
              }}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-orbitron font-bold transition-colors cursor-pointer shadow-md whitespace-nowrap"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Mode AR Caméra</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClickSound();
              setAlertsPanelOpen((v) => !v);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-orbitron transition-all cursor-pointer shadow-md backdrop-blur-md whitespace-nowrap ${
              alertsPanelOpen
                ? 'bg-amber-500 border-amber-400 text-slate-950 font-bold'
                : isLight
                  ? 'bg-white border-amber-400 text-amber-800 hover:bg-amber-50'
                  : 'bg-slate-900/85 border-amber-500/45 text-amber-300 hover:border-amber-400'
            }`}
          >
            {visibleEventsCount > 0 ? (
              <BellRing className="w-3.5 h-3.5" />
            ) : (
              <Bell className="w-3.5 h-3.5" />
            )}
            <span>Alertes Ciel ({visibleEventsCount})</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playClickSound();
              setIsLocationModalOpen(true);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-orbitron transition-all cursor-pointer shadow-md backdrop-blur-md ${
              isLight
                ? 'bg-white border-slate-300 text-slate-800 hover:border-cyan-500'
                : 'bg-slate-900/80 border-slate-700 text-slate-200 hover:border-cyan-400'
            }`}
            title="Modifier le lieu d'observation ou utiliser votre GPS"
          >
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-semibold">{selectedLocation.name}</span>
            <span className="text-[11px] text-slate-400 font-mono">
              ({selectedLocation.latitude > 0 ? `${selectedLocation.latitude}°N` : `${Math.abs(selectedLocation.latitude)}°S`})
            </span>
          </button>
        </div>
      </div>

      {/* In-App Geolocated Sky Alert Toast */}
      {toastAlert && (
        <div
          className={`mb-5 px-4 py-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
            isLight
              ? 'bg-amber-50 border-amber-300 text-slate-900'
              : 'bg-amber-950/40 border-amber-500/40 text-slate-100'
          }`}
        >
          <div className="flex items-start gap-2.5 text-xs">
            <BellRing className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-orbitron font-bold text-amber-400">{toastAlert.title}</div>
              <div className={isLight ? 'text-slate-700' : 'text-slate-300'}>{toastAlert.body}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAlertsPanelOpen(true)}
              className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Voir le calendrier
            </button>
            <button
              type="button"
              onClick={() => setToastAlert(null)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Fermer la notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Expandable Geolocation Astronomical Notifications Panel */}
      {alertsPanelOpen && (
        <div
          className={`mb-6 p-5 rounded-2xl border space-y-4 ${
            isLight ? 'bg-white border-slate-300 shadow-lg' : 'bg-slate-900/90 border-amber-500/35 shadow-xl'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className={`text-sm font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Alertes Astronomiques Géolocalisées · {selectedLocation.name}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
                Position calibrée : {selectedLocation.latitude.toFixed(2)}°, {selectedLocation.longitude.toFixed(2)}° · {visibleEventsCount} événement(s) visible(s)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDetectGPS}
                disabled={gpsLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-400/50 text-cyan-400 hover:bg-cyan-500/25 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Navigation className={`w-3.5 h-3.5 ${gpsLoading ? 'animate-spin' : ''}`} />
                <span>{gpsLoading ? 'GPS...' : 'Actualiser GPS'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleBrowserPush}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  browserPushEnabled
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : isLight
                      ? 'bg-slate-100 border-slate-300 text-slate-700'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{browserPushEnabled ? 'Notifications actives' : 'Activer alertes navigateur'}</span>
              </button>
            </div>
          </div>

          {/* Filter Bar inside Alerts Panel */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'Tous' },
                  { id: 'eclipse', label: 'Éclipses' },
                  { id: 'meteor', label: 'Étoiles filantes' },
                  { id: 'lunar', label: 'Ciel noir (Lune)' },
                  { id: 'conjunction', label: 'Conjonctions' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setAlertCategory(cat.id)}
                  className={`px-3 py-1 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap ${
                    alertCategory === cat.id
                      ? 'bg-amber-500 border-amber-500 text-slate-950 font-semibold'
                      : isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-700'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={alertHorizonDays}
                onChange={(e) => setAlertHorizonDays(Number(e.target.value) as 30 | 90 | 180 | 365)}
                className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                  isLight ? 'bg-white border-slate-300 text-slate-800' : 'bg-slate-950 border-slate-700 text-slate-200'
                }`}
              >
                <option value={30}>Prochains 30 jours</option>
                <option value={90}>Prochains 3 mois</option>
                <option value={180}>Prochains 6 mois</option>
                <option value={365}>Prochaine année</option>
              </select>
            </div>
          </div>

          {/* Upcoming Geolocated Events Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
            {filteredGeoEvents.map((ev) => {
              const isArmed = armedEventIds.includes(ev.id);
              return (
                <div
                  key={ev.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between gap-2.5 ${
                    ev.visibilityStatus === 'optimal'
                      ? isLight
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : 'bg-emerald-950/20 border-emerald-500/40'
                      : ev.visibilityStatus === 'partial'
                        ? isLight
                          ? 'bg-amber-50/70 border-amber-300'
                          : 'bg-amber-950/20 border-amber-500/35'
                        : isLight
                          ? 'bg-slate-50 border-slate-200 opacity-75'
                          : 'bg-slate-950/70 border-slate-800 opacity-80'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono mb-1">
                      <span className="text-amber-400 font-semibold uppercase">
                        {ev.dateLabel} · {ev.daysUntil === 0 ? 'Aujourd’hui' : `J-${ev.daysUntil}`}
                      </span>
                      <span
                        className={
                          ev.visibilityStatus === 'optimal'
                            ? 'text-emerald-400 font-bold'
                            : ev.visibilityStatus === 'partial'
                              ? 'text-amber-400 font-semibold'
                              : 'text-slate-400'
                        }
                      >
                        {ev.visibilityLabel}
                      </span>
                    </div>
                    <h4 className={`text-sm font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {ev.title}
                    </h4>
                    <p className={`text-xs mt-1 leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                      {ev.geolocatedAdvice}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-700/30">
                    <span className="text-[11px] font-mono text-slate-400 truncate">
                      {ev.directionHint}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleEventReminder(ev)}
                      className={`px-3 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                        isArmed
                          ? 'bg-amber-500 border-amber-500 text-slate-950'
                          : isLight
                            ? 'bg-white border-slate-300 text-slate-800 hover:border-amber-500'
                            : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
                      }`}
                    >
                      {isArmed ? 'Alerte activée ✓' : 'M’alerter'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Observational Telemetry & Live Astronomical Conditions HUD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        
        {/* Card 1: Sky Darkness & Sun status */}
        <div className={`p-4 rounded-2xl border backdrop-blur-md shadow-md ${
          isLight ? 'bg-white/90 border-slate-200' : 'bg-slate-900/60 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="flex items-center gap-1.5 font-orbitron">
              <Sun className="w-3.5 h-3.5 text-amber-400" /> État du Ciel
            </span>
            <span className="font-mono text-[11px] text-cyan-400">{sunData.altitudeDeg}° alt</span>
          </div>
          <div className={`text-sm font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {sunData.skyState}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {sunData.isNight ? "Conditions idéales pour l'observation des étoiles faibles." : "Crépuscule en cours, seules les étoiles les plus brillantes émergent."}
          </div>
        </div>

        {/* Card 2: Moon Phase & Seeing */}
        <div className={`p-4 rounded-2xl border backdrop-blur-md shadow-md ${
          isLight ? 'bg-white/90 border-slate-200' : 'bg-slate-900/60 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="flex items-center gap-1.5 font-orbitron">
              <MoonIcon className="w-3.5 h-3.5 text-indigo-400" /> Lune en Direct
            </span>
            <span className="font-mono text-[11px] text-indigo-400">{moonData.emoji} {moonData.illuminationPercent}%</span>
          </div>
          <div className={`text-sm font-bold font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {moonData.phaseName}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Impact seeing : <span className="text-cyan-400 font-medium">{moonData.impactOnSeeing}</span>
          </div>
        </div>

        {/* Card 3: Local Sidereal Time & Time travel mode */}
        <div className={`p-4 rounded-2xl border backdrop-blur-md shadow-md ${
          isLight ? 'bg-white/90 border-slate-200' : 'bg-slate-900/60 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="flex items-center gap-1.5 font-orbitron">
              <Clock className="w-3.5 h-3.5 text-cyan-400" /> Temps Sidéral (TSL)
            </span>
            <span className="font-mono text-[11px] text-cyan-300">
              {Math.floor(lstHours)}h {Math.floor((lstHours % 1) * 60)}m
            </span>
          </div>
          <div className={`text-sm font-bold font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {simulatedDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {isLiveTime ? "Horloge atomique synchronisée" : "Mode simulateur de voyage céleste"}
          </div>
        </div>

        {/* Card 4: Active Meteor Showers */}
        <div className={`p-4 rounded-2xl border backdrop-blur-md shadow-md ${
          isLight ? 'bg-white/90 border-slate-200' : 'bg-slate-900/60 border-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="flex items-center gap-1.5 font-orbitron text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Étoiles Filantes
            </span>
            <span className="font-mono text-[11px] text-amber-400">
              {activeMeteors.length} active(s)
            </span>
          </div>
          <div className={`text-sm font-bold font-orbitron truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {activeMeteors[0]?.name || "Activité de fond sporadique"}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 truncate">
            {activeMeteors[0] 
              ? `Radiant : ${activeMeteors[0].radiantConstellation} (~${activeMeteors[0].zhr} météores/h)`
              : "Consultez le ciel par nuit noire."}
          </div>
        </div>

      </div>

      {/* Main Interactive Layout: Celestial Planisphere Map + Detailed Constellation Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Interactive 2D Sky Dome Planisphere */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className={`p-5 rounded-3xl border shadow-2xl backdrop-blur-md flex flex-col items-center relative overflow-hidden ${
            isLight ? 'bg-white/90 border-slate-300' : 'bg-slate-900/80 border-cyan-500/30 glow-blue'
          }`}>
            
            {/* Sky Map Header Controls */}
            <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400" />
                <span className="font-orbitron font-bold text-xs uppercase tracking-wider text-slate-200">
                  Voûte Céleste & Planisphère
                </span>
              </div>

              {/* Display Layer Toggles */}
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  onClick={() => setShowConstellationLines(!showConstellationLines)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer ${
                    showConstellationLines
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400'
                  }`}
                  title="Afficher/masquer les traits des constellations"
                >
                  Lignes
                </button>

                <button
                  onClick={() => setShowMessier(!showMessier)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer ${
                    showMessier
                      ? 'bg-purple-500/20 border-purple-400 text-purple-300'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400'
                  }`}
                  title="Afficher/masquer les nébuleuses et galaxies de Messier"
                >
                  Messier (M)
                </button>

                <button
                  onClick={() => setShowStarNames(!showStarNames)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer ${
                    showStarNames
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400'
                  }`}
                  title="Afficher/masquer le nom des étoiles principales"
                >
                  Étoiles
                </button>

                <button
                  onClick={() => setShowGrid(!showGrid)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer ${
                    showGrid
                      ? 'bg-blue-500/20 border-blue-400 text-blue-300'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400'
                  }`}
                  title="Afficher/masquer la grille d'altitude et le zénith"
                >
                  Grille Alt
                </button>
              </div>
            </div>

            {/* Canvas Sky Dome Container */}
            <div className="relative w-full aspect-square max-w-[540px] flex items-center justify-center select-none">
              <canvas
                ref={canvasRef}
                width={700}
                height={700}
                onMouseMove={handleCanvasMouseMove}
                onMouseLeave={() => setHoveredStarName(null)}
                onClick={handleCanvasClick}
                className={`w-full h-full rounded-full shadow-inner ${
                  hoveredStarName ? 'cursor-pointer' : 'cursor-crosshair'
                }`}
              />

              {/* Interactive Help Hint */}
              <div className="absolute bottom-2 left-2 pointer-events-none px-2.5 py-1 rounded-md bg-black/75 border border-slate-800 text-[10px] text-slate-300 font-mono">
                {hoveredStarName
                  ? `★ ${hoveredStarName} — Cliquez pour ouvrir son profil`
                  : 'Cliquez sur une étoile ou une constellation pour l’analyser'}
              </div>

              {/* Interactive Star Profile & Mythology Popup */}
              {selectedStarPopup && (
                <div
                  role="dialog"
                  aria-label={`Profil de l'étoile ${selectedStarPopup.name}`}
                  className={`absolute inset-x-3 bottom-3 z-20 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl ${
                    isLight
                      ? 'bg-white/95 border-amber-400 text-slate-900'
                      : 'bg-slate-950/95 border-amber-400/50 text-slate-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-700/40">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-400 shrink-0">
                        <Star className="w-4 h-4 fill-amber-400/60" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                          Étoile · {selectedStarPopup.constellationName}
                        </div>
                        <h4 className="font-orbitron font-bold text-sm sm:text-base truncate">
                          {selectedStarPopup.name}
                        </h4>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedStarPopup(null)}
                      aria-label="Fermer la fiche étoile"
                      className="p-1.5 rounded-lg border border-slate-700/60 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Scientific Telemetry Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-2.5 text-[11px] font-mono tabular-nums">
                    <div className={`p-2 rounded-lg border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/90 border-slate-800'}`}>
                      <div className="text-[10px] text-slate-400">Magnitude</div>
                      <div className="font-bold text-cyan-400">{selectedStarPopup.magnitude.toFixed(2)}</div>
                    </div>
                    <div className={`p-2 rounded-lg border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/90 border-slate-800'}`}>
                      <div className="text-[10px] text-slate-400">Température</div>
                      <div className="font-bold text-amber-400">{selectedStarPopup.meta.surfaceTempK.toLocaleString('fr-FR')} K</div>
                    </div>
                    <div className={`p-2 rounded-lg border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/90 border-slate-800'}`}>
                      <div className="text-[10px] text-slate-400">Distance</div>
                      <div className="font-bold">{selectedStarPopup.meta.distanceLy}</div>
                    </div>
                    <div className={`p-2 rounded-lg border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/90 border-slate-800'}`}>
                      <div className="text-[10px] text-slate-400">Position Ciel</div>
                      <div className="font-bold">+{Math.round(selectedStarPopup.altDeg)}° / Az {Math.round(selectedStarPopup.azDeg)}°</div>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div>
                      <span className="font-semibold text-cyan-400">Profil scientifique ({selectedStarPopup.meta.spectralClassFull}) : </span>
                      <span className={isLight ? 'text-slate-700' : 'text-slate-200'}>
                        {selectedStarPopup.meta.scientificFr}
                      </span>
                    </div>
                    <div className="pt-1 border-t border-slate-700/30 italic">
                      <span className="not-italic font-semibold text-purple-400">Histoire mythologique : </span>
                      <span className={isLight ? 'text-slate-600' : 'text-slate-300'}>
                        {selectedStarPopup.meta.mythologyFr}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Time scrubbing slider & play controls */}
            <div className="w-full mt-4 pt-4 border-t border-slate-800 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-orbitron font-semibold text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" /> Voyage Temporel dans la Nuit
                </span>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      soundEngine.playClickSound();
                      setIsLiveTime(true);
                      setIsPlayingSim(false);
                      setSimulatedDate(new Date());
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-orbitron font-semibold transition-all cursor-pointer ${
                      isLiveTime 
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' 
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    Retour au Direct
                  </button>

                  <button
                    onClick={() => {
                      soundEngine.playClickSound();
                      setIsLiveTime(false);
                      setIsPlayingSim(!isPlayingSim);
                    }}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-orbitron transition-all cursor-pointer ${
                      isPlayingSim
                        ? 'bg-cyan-500 text-black border-cyan-400 font-bold'
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    {isPlayingSim ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{isPlayingSim ? 'Pause' : 'Lecture auto'}</span>
                  </button>
                </div>
              </div>

              {/* Hours of the night quick scrub */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                {['20:00', '22:00', '00:00', '02:00', '04:00', '06:00'].map((timeStr) => {
                  const [h] = timeStr.split(':').map(Number);
                  return (
                    <button
                      key={timeStr}
                      onClick={() => {
                        soundEngine.playClickSound();
                        setIsLiveTime(false);
                        setIsPlayingSim(false);
                        const next = new Date(simulatedDate);
                        next.setHours(h, 0, 0, 0);
                        setSimulatedDate(next);
                      }}
                      className="px-3 py-1 rounded-lg bg-slate-800/80 hover:bg-cyan-950 hover:border-cyan-500 border border-slate-700 text-slate-300 text-xs font-mono transition-colors cursor-pointer shrink-0"
                    >
                      {timeStr}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        {/* Right Column: Selected Constellation Dossier + Filterable Catalog List */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          
          {/* Constellation Detailed Focus Card */}
          <div className={`p-6 rounded-3xl border shadow-xl backdrop-blur-md relative overflow-hidden ${
            isLight
              ? 'bg-white/95 border-slate-300'
              : 'bg-gradient-to-br from-[#0c1328]/95 via-slate-900/90 to-[#0c1328]/95 border-cyan-500/40 glow-blue'
          }`}>
            
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-orbitron font-bold uppercase tracking-wider text-cyan-400">
                    {selectedConstellation.latinName} ({selectedConstellation.abbreviation})
                  </span>
                  <span className="text-slate-500 text-xs">•</span>
                  <span className="text-[11px] font-orbitron text-purple-400">
                    Saison : {selectedConstellation.season}
                  </span>
                </div>
                <h3 className={`text-2xl font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {selectedConstellation.name}
                </h3>
              </div>

              {/* Altitude / Real-time Visibility Badge */}
              <div className={`px-3 py-1.5 rounded-xl border text-right font-orbitron ${
                selectedConstellation.altAz.isVisible
                  ? selectedConstellation.altAz.altitudeDeg >= 45
                    ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
                    : 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300'
                  : 'bg-slate-900/80 border-slate-700 text-slate-400'
              }`}>
                <div className="text-xs font-bold">
                  {selectedConstellation.altAz.altitudeDeg > 0 
                    ? `+${Math.round(selectedConstellation.altAz.altitudeDeg)}° (${selectedConstellation.altAz.compassDirection})`
                    : `${Math.round(selectedConstellation.altAz.altitudeDeg)}° (Sous l'horizon)`
                  }
                </div>
                <div className="text-[10px] uppercase tracking-wider opacity-80">
                  {selectedConstellation.altAz.isVisible ? "Visible ce soir" : "Non visible"}
                </div>
              </div>
            </div>

            <p className={`text-xs leading-relaxed mb-4 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              {selectedConstellation.summary}
            </p>

            {/* How to Find It Guide */}
            <div className={`p-3.5 rounded-2xl border mb-4 ${
              isLight ? 'bg-cyan-50 border-cyan-200' : 'bg-cyan-950/40 border-cyan-500/30'
            }`}>
              <div className="flex items-center gap-1.5 text-xs font-bold font-orbitron text-cyan-400 mb-1">
                <Crosshair className="w-3.5 h-3.5" />
                <span>Comment la repérer dans le ciel</span>
              </div>
              <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-200'}`}>
                {selectedConstellation.howToFind}
              </p>
            </div>

            {/* Star & Deep-Sky Highlights */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'}`}>
                <div className="text-[10px] font-orbitron uppercase text-slate-400 mb-0.5">Étoile la plus brillante</div>
                <div className="text-sm font-bold text-white font-orbitron truncate">
                  {selectedConstellation.brightestStar.name}
                </div>
                <div className="text-[11px] text-cyan-400 font-mono">
                  Mag {selectedConstellation.brightestStar.magnitude} • {selectedConstellation.brightestStar.distanceLightYears} al
                </div>
              </div>

              <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-900/60 border-slate-800'}`}>
                <div className="text-[10px] font-orbitron uppercase text-slate-400 mb-0.5">Objets du Ciel Profond</div>
                <div className="text-sm font-bold text-white font-orbitron">
                  {selectedConstellation.messierObjects.length > 0 
                    ? `${selectedConstellation.messierObjects.length} objet(s) Messier`
                    : "Étoiles doubles remarquables"}
                </div>
                <div className="text-[11px] text-purple-400 font-mono truncate">
                  {selectedConstellation.messierObjects.map((m) => m.id).join(', ') || "Amas d'étoiles"}
                </div>
              </div>
            </div>

            {/* Mythology Story */}
            <div className={`p-3.5 rounded-2xl border ${
              isLight ? 'bg-purple-50 border-purple-200 text-slate-700' : 'bg-purple-950/30 border-purple-500/20 text-slate-300'
            }`}>
              <div className="flex items-center gap-1.5 text-xs font-bold font-orbitron text-purple-300 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Récit Mythologique</span>
              </div>
              <p className="text-xs leading-relaxed italic">
                "{selectedConstellation.mythology}"
              </p>
            </div>

          </div>

          {/* Filterable Constellations Catalog List */}
          <div className={`p-5 rounded-3xl border shadow-xl backdrop-blur-md flex flex-col ${
            isLight ? 'bg-white/90 border-slate-200' : 'bg-slate-900/80 border-slate-800'
          }`}>
            
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold font-orbitron uppercase tracking-wider text-slate-300">
                Catalogue Céleste ({filteredConstellations.length})
              </h4>

              {/* Search Bar */}
              <div className="relative w-44">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className={`w-full pl-8 pr-3 py-1 rounded-xl border text-xs outline-none transition-colors ${
                    isLight ? 'bg-slate-100 border-slate-300 text-slate-800' : 'bg-slate-950 border-slate-700 text-slate-200 focus:border-cyan-400'
                  }`}
                />
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2.5 mb-2">
              <button
                onClick={() => setActiveFilter('visible')}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer shrink-0 ${
                  activeFilter === 'visible'
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Visibles ({computedConstellations.filter((c) => c.altAz.isVisible).length})
              </button>

              <button
                onClick={() => setActiveFilter('zenith')}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer shrink-0 ${
                  activeFilter === 'zenith'
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Au Zénith (+45°)
              </button>

              <button
                onClick={() => setActiveFilter('circumpolar')}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer shrink-0 ${
                  activeFilter === 'circumpolar'
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Circumpolaires
              </button>

              <button
                onClick={() => setActiveFilter('messier')}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer shrink-0 ${
                  activeFilter === 'messier'
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Objets Messier
              </button>

              <button
                onClick={() => setActiveFilter('all')}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer shrink-0 ${
                  activeFilter === 'all'
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Toutes ({computedConstellations.length})
              </button>
            </div>

            {/* Scrollable Constellations List */}
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {filteredConstellations.map((constellation) => {
                const isSelected = constellation.id === selectedConstellationId;
                const isVisible = constellation.altAz.isVisible;

                return (
                  <div
                    key={constellation.id}
                    onClick={() => {
                      soundEngine.playClickSound();
                      setSelectedConstellationId(constellation.id);
                    }}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-cyan-950/70 border-cyan-400 shadow-md glow-cyan'
                        : isVisible
                          ? 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                          : 'bg-slate-950/30 border-slate-900 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`font-orbitron text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                          {constellation.name}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          ({constellation.latinName})
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Étoile repère : <span className="text-slate-300">{constellation.brightestStar.name}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`text-xs font-mono font-bold ${
                        isVisible 
                          ? constellation.altAz.altitudeDeg >= 45 ? 'text-emerald-400' : 'text-cyan-400'
                          : 'text-slate-500'
                      }`}>
                        {isVisible 
                          ? `+${Math.round(constellation.altAz.altitudeDeg)}° ${constellation.altAz.compassDirection}`
                          : "Sous l'horizon"}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {constellation.season}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

        </div>

      </div>

      {/* Geolocation Picker Modal */}
      {isLocationModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsLocationModalOpen(false)}
        >
          <div 
            className="relative w-full max-w-lg rounded-3xl border-2 border-cyan-500/40 bg-slate-950 p-6 shadow-2xl text-white glow-blue"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-bold font-orbitron">Choisir le Lieu d'Observation</h3>
              </div>
              <button
                onClick={() => setIsLocationModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* GPS Auto-detect button */}
            <button
              onClick={handleDetectGPS}
              disabled={gpsLoading}
              className="w-full flex items-center justify-center gap-2 p-3.5 mb-4 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-orbitron text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-lg disabled:opacity-50"
            >
              <Navigation className={`w-4 h-4 ${gpsLoading ? 'animate-spin' : ''}`} />
              <span>{gpsLoading ? 'Détection GPS en cours...' : 'Utiliser ma Géolocalisation GPS Réelle'}</span>
            </button>

            <div className="text-xs font-bold font-orbitron text-slate-400 uppercase tracking-wider mb-2">
              Observatoires & Villes Célestes
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {POPULAR_LOCATIONS.map((loc) => {
                const isSelected = loc.id === selectedLocation.id;
                return (
                  <div
                    key={loc.id}
                    onClick={() => {
                      soundEngine.playClickSound();
                      setSelectedLocation(loc);
                      saveUserGeolocation({
                        ...loc,
                        source: 'preset',
                        updatedAt: Date.now(),
                      });
                      setIsLocationModalOpen(false);
                    }}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected 
                        ? 'bg-cyan-950 border-cyan-400 shadow-md'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-orbitron font-bold text-xs text-white">{loc.name}</div>
                      <div className="text-[11px] text-slate-400">{loc.country}</div>
                    </div>
                    <div className="text-right text-xs font-mono text-cyan-400">
                      {loc.latitude > 0 ? `${loc.latitude}° N` : `${Math.abs(loc.latitude)}° S`}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
