import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Globe,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Thermometer,
  Orbit,
} from 'lucide-react';
import { EXOPLANETS_CATALOG, ExoplanetEntry } from '../data/exoplanetsData';
import { soundEngine } from '../utils/audio';

interface ExoplanetHubPanelProps {
  isLight: boolean;
  isEn?: boolean;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const ExoplanetHubPanel: React.FC<ExoplanetHubPanelProps> = ({
  isLight,
  isEn = false,
}) => {
  const [tierFilter, setTierFilter] = useState<'all' | 'habitable' | 'ocean' | 'extreme'>('all');
  const [selectedId, setSelectedId] = useState<string>(EXOPLANETS_CATALOG[0].id);
  const [isOrbitPlaying, setIsOrbitPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.0);
  const [webglError, setWebglError] = useState<string | null>(null);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const isPlayingRef = useRef<boolean>(isOrbitPlaying);
  isPlayingRef.current = isOrbitPlaying;
  const speedRef = useRef<number>(speedMultiplier);
  speedRef.current = speedMultiplier;

  const filteredExoplanets = useMemo(() => {
    return EXOPLANETS_CATALOG.filter((exo) => {
      if (tierFilter === 'all') return true;
      if (tierFilter === 'habitable') {
        return (
          exo.habitabilityTierEn === 'Optimal Habitable Zone' ||
          exo.habitabilityTierEn === 'Temperate Habitable Zone'
        );
      }
      if (tierFilter === 'ocean') return exo.habitabilityTierEn === 'Ocean Super-Earth';
      return exo.habitabilityTierEn === 'Extreme World';
    });
  }, [tierFilter]);

  const selectedExoplanet: ExoplanetEntry = useMemo(() => {
    return (
      filteredExoplanets.find((e) => e.id === selectedId) ||
      EXOPLANETS_CATALOG.find((e) => e.id === selectedId) ||
      filteredExoplanets[0] ||
      EXOPLANETS_CATALOG[0]
    );
  }, [filteredExoplanets, selectedId]);

  // Interactive Three.js 3D Exoplanet Orbit Simulation
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 200);
    camera.position.set(0, 12, 18);
    camera.lookAt(0, 0, 0);

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      setWebglError(null);
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'WebGL unavailable');
      return;
    }
    renderer.debug.checkShaderErrors = false;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Ambient + Host Star Point Light
    const ambientLight = new THREE.AmbientLight(0x334155, 0.85);
    scene.add(ambientLight);
    const starLight = new THREE.PointLight(
      new THREE.Color(selectedExoplanet.starColorHex),
      3.5,
      90,
      1.2
    );
    starLight.position.set(0, 0, 0);
    scene.add(starLight);

    // Background Starfield
    const starCount = 420;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 35 + Math.random() * 45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.16, transparent: true, opacity: 0.7 });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    // Scale system cleanly so both tight TRAPPIST orbits and wider orbits frame crisply
    const referenceAu = Math.max(selectedExoplanet.semiMajorAxisAu, selectedExoplanet.habitableZoneOuterAu, 0.08);
    const worldScale = 8.5 / referenceAu;

    // Host Star Mesh + Corona Glow
    const starGeom = new THREE.SphereGeometry(1.15, 32, 32);
    const starMeshMat = new THREE.MeshBasicMaterial({ color: selectedExoplanet.starColorHex });
    const hostStar = new THREE.Mesh(starGeom, starMeshMat);
    scene.add(hostStar);

    const coronaGeom = new THREE.SphereGeometry(1.48, 24, 24);
    const coronaMat = new THREE.MeshBasicMaterial({
      color: selectedExoplanet.starColorHex,
      transparent: true,
      opacity: 0.24,
    });
    const coronaMesh = new THREE.Mesh(coronaGeom, coronaMat);
    scene.add(coronaMesh);

    // Habitable Zone Ring (Green Goldilocks Band)
    const hzInnerR = Math.max(1.8, selectedExoplanet.habitableZoneInnerAu * worldScale);
    const hzOuterR = Math.max(hzInnerR + 0.65, selectedExoplanet.habitableZoneOuterAu * worldScale);
    const hzGeom = new THREE.RingGeometry(hzInnerR, hzOuterR, 80);
    hzGeom.rotateX(-Math.PI / 2);
    const hzMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.18,
    });
    const hzRing = new THREE.Mesh(hzGeom, hzMat);
    scene.add(hzRing);

    // Exoplanet Elliptical Orbit Line
    const semiMajor3D = Math.max(2.1, selectedExoplanet.semiMajorAxisAu * worldScale);
    const ecc = Math.min(0.4, selectedExoplanet.eccentricity);
    const semiMinor3D = semiMajor3D * Math.sqrt(1 - ecc * ecc);
    const focalOffset = semiMajor3D * ecc;

    const orbitPoints: THREE.Vector3[] = [];
    const segs = 96;
    for (let i = 0; i <= segs; i++) {
      const t = (i / segs) * Math.PI * 2;
      orbitPoints.push(
        new THREE.Vector3(Math.cos(t) * semiMajor3D - focalOffset, 0, Math.sin(t) * semiMinor3D)
      );
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
    const orbitMat = new THREE.LineBasicMaterial({
      color: selectedExoplanet.planetColorHex,
      transparent: true,
      opacity: 0.72,
    });
    const orbitLine = new THREE.Line(orbitGeo, orbitMat);
    scene.add(orbitLine);

    // Exoplanet Group + Atmosphere Halo
    const planetGroup = new THREE.Group();
    const visualRadius = THREE.MathUtils.clamp(0.36 + selectedExoplanet.planetRadiusEarth * 0.12, 0.42, 1.05);
    const planetGeo = new THREE.SphereGeometry(visualRadius, 32, 32);
    const planetMat = new THREE.MeshStandardMaterial({
      color: selectedExoplanet.planetColorHex,
      roughness: selectedExoplanet.equilibriumTempC > 600 ? 0.45 : 0.65,
      metalness: 0.1,
      emissive: new THREE.Color(selectedExoplanet.planetColorHex),
      emissiveIntensity: selectedExoplanet.equilibriumTempC > 600 ? 0.35 : 0.08,
    });
    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    planetGroup.add(planetMesh);

    const atmoGeo = new THREE.SphereGeometry(visualRadius * 1.15, 24, 24);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: selectedExoplanet.atmosphereColorHex,
      transparent: true,
      opacity: 0.25,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    planetGroup.add(atmoMesh);
    scene.add(planetGroup);

    // Lightweight Pointer Drag Camera Orbit
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let camYaw = 0.5;
    let camPitch = 0.56;
    const camDistance = 22;

    const updateCamera = () => {
      camera.position.set(
        Math.cos(camPitch) * Math.sin(camYaw) * camDistance,
        Math.sin(camPitch) * camDistance,
        Math.cos(camPitch) * Math.cos(camYaw) * camDistance
      );
      camera.lookAt(0, 0, 0);
    };
    updateCamera();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      camYaw -= dx * 0.008;
      camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.006, 0.12, 1.45);
      updateCamera();
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation Loop
    const timer = new THREE.Timer();
    timer.connect(document);
    let orbitTheta = 0.6;
    let animId = 0;
    const angularBaseRate = THREE.MathUtils.clamp(
      (12 / Math.max(1, selectedExoplanet.orbitalPeriodDays)) * 1.1,
      0.32,
      2.2
    );

    const animate = () => {
      animId = requestAnimationFrame(animate);
      timer.update();
      const dt = Math.max(0, Math.min(timer.getDelta(), 0.1));
      const elapsed = timer.getElapsed();

      coronaMesh.scale.setScalar(1 + Math.sin(elapsed * 2.5) * 0.03);

      if (isPlayingRef.current) {
        orbitTheta += dt * angularBaseRate * speedRef.current;
        planetMesh.rotation.y += dt * 0.9 * speedRef.current;
      }

      planetGroup.position.set(
        Math.cos(orbitTheta) * semiMajor3D - focalOffset,
        0,
        Math.sin(orbitTheta) * semiMinor3D
      );

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      timer.dispose();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);

      starGeo.dispose();
      starMat.dispose();
      starGeom.dispose();
      starMeshMat.dispose();
      coronaGeom.dispose();
      coronaMat.dispose();
      hzGeom.dispose();
      hzMat.dispose();
      orbitGeo.dispose();
      orbitMat.dispose();
      planetGeo.dispose();
      planetMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      renderer.dispose();
    };
  }, [selectedExoplanet]);

  const esiPct = Math.round(selectedExoplanet.esiIndex * 100);

  return (
    <div className="space-y-5">
      {/* Header & Habitability Filter Bar */}
      <div
        className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
          isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
        }`}
      >
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isEn ? 'Exoplanet Discovery Hub' : 'Pôle Découverte des Exoplanètes'}</span>
          </div>
          <h3 className={`text-base font-orbitron font-bold mt-0.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
            {isEn
              ? 'Confirmed Exoplanets, Habitability Index (ESI) & 3D Orbit Simulation'
              : 'Mondes Confirmés, Indice d’Habitabilité (ESI) & Orbite 3D'}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all' as const, label: isEn ? `All (${EXOPLANETS_CATALOG.length})` : `Toutes (${EXOPLANETS_CATALOG.length})` },
            { id: 'habitable' as const, label: isEn ? 'Habitable Zone' : 'Zone Habitable' },
            { id: 'ocean' as const, label: isEn ? 'Ocean Worlds' : 'Mondes Océans' },
            { id: 'extreme' as const, label: isEn ? 'Extreme Worlds' : 'Mondes Extrêmes' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => {
                soundEngine.playClickSound();
                setTierFilter(btn.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-orbitron font-semibold cursor-pointer whitespace-nowrap ${
                tierFilter === btn.id
                  ? 'bg-emerald-500 text-slate-950'
                  : isLight
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Exoplanet Catalog Cards + Interactive Three.js 3D Orbit Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Catalog Selector Column */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
          {filteredExoplanets.map((exo) => {
            const active = exo.id === selectedExoplanet.id;
            const esiColor =
              exo.esiIndex >= 0.8
                ? 'text-emerald-400'
                : exo.esiIndex >= 0.6
                  ? 'text-cyan-400'
                  : 'text-rose-400';

            return (
              <button
                key={exo.id}
                type="button"
                onClick={() => {
                  soundEngine.playClickSound();
                  setSelectedId(exo.id);
                }}
                className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer ${
                  active
                    ? isLight
                      ? 'bg-emerald-50 border-emerald-500'
                      : 'bg-[#0f1d2e] border-emerald-400'
                    : isLight
                      ? 'bg-white border-slate-200 hover:border-emerald-300'
                      : 'bg-[#0b101d] border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {exo.hostStarName} ({isEn ? `Class ${exo.starSpectralClass}` : `Classe ${exo.starSpectralClass}`}) · {exo.distanceLy} al
                    </div>
                    <div className={`font-orbitron font-bold text-sm mt-0.5 ${isLight ? 'text-slate-900' : 'text-white'}`}>
                      {exo.name}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className={`text-sm font-bold ${esiColor}`}>
                      ESI {exo.esiIndex.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-slate-400">{exo.discoveryYear}</div>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.round(exo.esiIndex * 100)}%`,
                        backgroundColor:
                          exo.esiIndex >= 0.8 ? '#10b981' : exo.esiIndex >= 0.6 ? '#06b6d4' : '#f43f5e',
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    {isEn ? exo.habitabilityTierEn : exo.habitabilityTierFr}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* 3D Orbit Viewport + Detailed Habitability Profile */}
        <div className="lg:col-span-7 space-y-4">
          <div
            className={`rounded-2xl border overflow-hidden ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
            }`}
          >
            {/* 3D Canvas Header Controls */}
            <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-950 text-slate-100">
              <div className="flex items-center gap-2 text-xs font-orbitron font-bold">
                <Orbit className="w-4 h-4 text-emerald-400" />
                <span>
                  {isEn
                    ? `3D Orbit Simulation · ${selectedExoplanet.name}`
                    : `Simulation Orbitale 3D · ${selectedExoplanet.name}`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setIsOrbitPlaying((v) => !v);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[11px] font-mono cursor-pointer"
                >
                  {isOrbitPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isOrbitPlaying ? 'Pause' : 'Lecture'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClickSound();
                    setSpeedMultiplier((s) => (s === 1 ? 2.5 : s === 2.5 ? 0.5 : 1));
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-[11px] font-mono cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{speedMultiplier}×</span>
                </button>
              </div>
            </div>

            {/* Three.js Canvas Mount */}
            <div className="relative w-full h-[320px] bg-[#030712]">
              <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
              {webglError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-slate-950/95 text-slate-200">
                  <p className="text-xs font-orbitron font-bold text-amber-300 mb-1">
                    {isEn ? '3D Orbit Preview Unavailable' : 'Aperçu orbital 3D indisponible'}
                  </p>
                  <p className="text-[11px] text-slate-400 max-w-sm">{webglError}</p>
                </div>
              )}
              <div className="absolute bottom-2.5 left-3 pointer-events-none flex flex-wrap items-center gap-3 text-[10px] font-mono text-slate-300 bg-slate-950/75 px-2.5 py-1 rounded-lg border border-slate-800">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/70 border border-emerald-300" />
                  {isEn ? 'Habitable Zone' : 'Zone Habitable'} ({selectedExoplanet.habitableZoneInnerAu}–{selectedExoplanet.habitableZoneOuterAu} UA)
                </span>
                <span>· {isEn ? 'Drag to rotate 3D view' : 'Glisser pour orienter la vue 3D'}</span>
              </div>
            </div>
          </div>

          {/* Exoplanet Scientific & Habitability Metrics Card */}
          <div
            className={`p-5 rounded-2xl border space-y-4 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#0b101d] border-slate-800'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className={`text-lg font-orbitron font-bold ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  {selectedExoplanet.name}
                </h4>
                <div className="text-xs font-mono text-slate-400">
                  {selectedExoplanet.discoveryMethod} · {selectedExoplanet.constellationFr}
                </div>
              </div>

              <div className="text-right font-mono tabular-nums">
                <div className="text-xs text-slate-400">
                  {isEn ? 'Earth Similarity Index' : 'Indice de Similarité Terrestre (ESI)'}
                </div>
                <div className="text-xl font-bold text-emerald-400">{esiPct}% ({selectedExoplanet.esiIndex.toFixed(2)})</div>
              </div>
            </div>

            <p className={`text-xs sm:text-sm leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
              {isEn ? selectedExoplanet.summaryEn : selectedExoplanet.summaryFr}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono tabular-nums">
              <div className={`p-2.5 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <div className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Globe className="w-3 h-3 text-cyan-400" />
                  <span>{isEn ? 'Radius / Mass' : 'Rayon / Masse'}</span>
                </div>
                <div className="font-bold mt-1">
                  {selectedExoplanet.planetRadiusEarth} R⊕ · {selectedExoplanet.planetMassEarth} M⊕
                </div>
              </div>

              <div className={`p-2.5 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <div className="text-[10px] text-slate-400">{isEn ? 'Orbital Period' : 'Période Orbitale'}</div>
                <div className="font-bold mt-1 text-cyan-400">
                  {selectedExoplanet.orbitalPeriodDays} {isEn ? 'days' : 'jours'}
                </div>
              </div>

              <div className={`p-2.5 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <div className="text-[10px] text-slate-400">{isEn ? 'Semi-major Axis' : 'Demi-grand Axe'}</div>
                <div className="font-bold mt-1">{selectedExoplanet.semiMajorAxisAu} UA</div>
              </div>

              <div className={`p-2.5 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800'}`}>
                <div className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Thermometer className="w-3 h-3 text-amber-400" />
                  <span>{isEn ? 'Equil. Temp' : 'Temp. Équilibre'}</span>
                </div>
                <div className="font-bold mt-1 text-amber-400">{selectedExoplanet.equilibriumTempC} °C</div>
              </div>
            </div>

            <ul className="space-y-1.5 text-xs pt-2 border-t border-slate-800/40">
              {(isEn ? selectedExoplanet.highlightsEn : selectedExoplanet.highlightsFr).map((h, i) => (
                <li key={i} className={`flex items-start gap-2 ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                  <span className="text-emerald-400 font-bold">•</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
