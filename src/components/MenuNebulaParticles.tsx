import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface MenuNebulaParticlesProps {
  isLight: boolean;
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

export const MenuNebulaParticles: React.FC<MenuNebulaParticlesProps> = ({ isLight }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const isLightRef = useRef<boolean>(isLight);

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.debug.checkShaderErrors = false;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      120
    );
    camera.position.set(0, 0, 26);

    // ------------------------------------------------------------------
    // Layer 1: Interstellar Gas Cloud Wisps (1,350 soft shader particles)
    // ------------------------------------------------------------------
    const cloudCount = 1350;
    const cloudPositions = new Float32Array(cloudCount * 3);
    const cloudColors = new Float32Array(cloudCount * 3);
    const cloudSizes = new Float32Array(cloudCount);
    const cloudPhases = new Float32Array(cloudCount);

    const paletteDark = [
      new THREE.Color('#22d3ee'), // Cyan interstellar ion cloud
      new THREE.Color('#38bdf8'), // Sky blue nebula
      new THREE.Color('#818cf8'), // Indigo cosmic filament
      new THREE.Color('#a855f7'), // Deep violet gas
      new THREE.Color('#f59e0b'), // Warm stellar nursery amber accent
    ];

    const paletteLight = [
      new THREE.Color('#0284c7'),
      new THREE.Color('#0891b2'),
      new THREE.Color('#4f46e5'),
      new THREE.Color('#7c3aed'),
      new THREE.Color('#0ea5e9'),
    ];

    const activePalette = isLight ? paletteLight : paletteDark;

    for (let i = 0; i < cloudCount; i++) {
      // Spiral-filament distribution resembling floating interstellar gas clouds
      const arm = i % 3;
      const t = Math.random();
      const angle = arm * ((Math.PI * 2) / 3) + t * 3.4 + (Math.random() - 0.5) * 0.9;
      const radius = 2.0 + Math.pow(t, 0.72) * 24.0;
      const spreadY = (Math.random() - 0.5) * (6.5 + t * 7.0);
      const spreadX = (Math.random() - 0.5) * 4.5;
      const depthZ = (Math.random() - 0.5) * 18.0 - 2.0;

      cloudPositions[i * 3] = Math.cos(angle) * radius * 1.35 + spreadX;
      cloudPositions[i * 3 + 1] = Math.sin(angle) * radius * 0.62 + spreadY;
      cloudPositions[i * 3 + 2] = depthZ;

      const colorIdx =
        Math.random() < 0.08
          ? 4
          : Math.floor(Math.random() * (activePalette.length - 1));
      const c = activePalette[colorIdx];
      cloudColors[i * 3] = c.r;
      cloudColors[i * 3 + 1] = c.g;
      cloudColors[i * 3 + 2] = c.b;

      cloudSizes[i] = 18.0 + Math.random() * 44.0;
      cloudPhases[i] = Math.random() * Math.PI * 2;
    }

    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(cloudPositions, 3));
    cloudGeo.setAttribute('aColor', new THREE.BufferAttribute(cloudColors, 3));
    cloudGeo.setAttribute('aSize', new THREE.BufferAttribute(cloudSizes, 1));
    cloudGeo.setAttribute('aPhase', new THREE.BufferAttribute(cloudPhases, 1));

    const cloudMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uOpacity: { value: isLight ? 0.14 : 0.22 },
        uPixelRatio: { value: isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;

        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uPixelRatio;

        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = aColor;
          vec3 pos = position;

          // Subtle interstellar gas drift
          float driftX = sin(uTime * 0.22 + aPhase + pos.y * 0.14) * 0.85;
          float driftY = cos(uTime * 0.18 + aPhase * 1.3 + pos.x * 0.12) * 0.72;
          float driftZ = sin(uTime * 0.15 + aPhase * 0.7) * 0.55;
          pos += vec3(driftX, driftY, driftZ);

          // React gently to pointer movement in world space
          vec2 pointerWorld = uMouse * vec2(22.0, 12.0);
          vec2 toParticle = pos.xy - pointerWorld;
          float dist = length(toParticle);
          float influence = smoothstep(10.5, 0.0, dist);
          vec2 pushDir = dist > 0.001 ? normalize(toParticle) : vec2(0.0, 1.0);
          vec2 swirlDir = vec2(-pushDir.y, pushDir.x);

          pos.xy += pushDir * (influence * 1.45) + swirlDir * (influence * 0.95);
          pos.z += influence * 1.6;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = aSize * uPixelRatio * (24.0 / max(4.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;

          vAlpha = 0.45 + 0.55 * sin(uTime * 0.45 + aPhase);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vec2 centered = gl_PointCoord - vec2(0.5);
          float d = length(centered);
          if (d > 0.5) discard;

          // Soft volumetric nebula falloff
          float falloff = exp(-d * d * 11.5);
          float alpha = falloff * uOpacity * (0.65 + 0.35 * vAlpha);
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
    });

    const cloudPoints = new THREE.Points(cloudGeo, cloudMat);
    scene.add(cloudPoints);

    // ------------------------------------------------------------------
    // Layer 2: Fine Cosmic Micro-Dust Specks (~420 points)
    // ------------------------------------------------------------------
    const dustCount = 420;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustPhases = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 52;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 32;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 20;
      dustPhases[i] = Math.random() * Math.PI * 2;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dustPhases, 1));

    const dustMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uColor: { value: new THREE.Color(isLight ? '#0369a1' : '#bae6fd') },
        uPixelRatio: { value: isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: `
        attribute float aPhase;
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uPixelRatio;
        varying float vTwinkle;

        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * 0.25 + aPhase) * 0.45 - uMouse.x * 1.25;
          pos.y += cos(uTime * 0.2 + aPhase * 1.4) * 0.35 - uMouse.y * 0.9;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = (2.2 + 1.8 * sin(uTime + aPhase)) * uPixelRatio * (22.0 / max(4.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
          vTwinkle = 0.5 + 0.5 * sin(uTime * 1.1 + aPhase);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vTwinkle;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.05, d) * (0.28 + 0.38 * vTwinkle);
          gl_FragColor = vec4(uColor, a);
        }
      `,
    });

    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Mouse & Resize listeners
    const targetMouse = new THREE.Vector2(0, 0);
    const smoothedMouse = new THREE.Vector2(0, 0);

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      targetMouse.set(nx, ny);
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    // Paced Animation Loop (respects software WebGL via afterDraw)
    const timer = new THREE.Timer();
    timer.connect(document);
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      timer.update();
      const delta = Math.max(0, Math.min(0.1, timer.getDelta()));
      const elapsed = timer.getElapsed();

      const lerpAlpha = 1 - Math.exp(-3.2 * delta);
      smoothedMouse.lerp(targetMouse, lerpAlpha);

      cloudMat.uniforms.uTime.value = elapsed;
      cloudMat.uniforms.uMouse.value.copy(smoothedMouse);
      cloudMat.uniforms.uOpacity.value = isLightRef.current ? 0.12 : 0.22;

      dustMat.uniforms.uTime.value = elapsed;
      dustMat.uniforms.uMouse.value.copy(smoothedMouse);

      // Gentle cosmic parallax drift
      cloudPoints.rotation.z = elapsed * 0.015 + smoothedMouse.x * 0.04;
      cloudPoints.rotation.x = smoothedMouse.y * 0.04;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, smoothedMouse.x * 1.4, lerpAlpha);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, smoothedMouse.y * 0.9, lerpAlpha);
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      timer.dispose();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      cloudGeo.dispose();
      cloudMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isLight]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-[1] overflow-hidden"
    />
  );
};
