import React, { useEffect, useRef, useState } from 'react';
import { useSettings } from '../context/SettingsContext';

interface QuantumTransitionOverlayProps {
  triggerKey: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  width: number;
  color: string;
  alpha: number;
}

interface QuantumSpark {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  color: string;
  alpha: number;
}

const TRANSITION_DURATION_MS = 580;

const STAR_COLORS = ['#e0f2fe', '#67e8f9', '#a78bfa', '#f0f9ff', '#38bdf8', '#f5d0fe'];

export const QuantumTransitionOverlay: React.FC<QuantumTransitionOverlayProps> = ({
  triggerKey,
}) => {
  const { reducedMotion } = useSettings();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isFirstMountRef = useRef<boolean>(true);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const [burstId, setBurstId] = useState<number>(0);
  const [active, setActive] = useState<boolean>(false);

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    if (reducedMotion) {
      setActive(false);
      return;
    }

    setBurstId((prev) => prev + 1);
    setActive(true);

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setActive(false);
    }, TRANSITION_DURATION_MS);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [triggerKey, reducedMotion]);

  useEffect(() => {
    if (!active || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const maxDim = Math.hypot(width, height);

    const stars: ShootingStar[] = Array.from({ length: 26 }, (_, i) => {
      const fromCornerBand = i % 2 === 0;
      const startX = fromCornerBand
        ? Math.random() * width * 0.9 - width * 0.08
        : Math.random() * width;
      const startY = fromCornerBand
        ? Math.random() * height * 0.55 - height * 0.08
        : Math.random() * height * 0.3;
      const angle = (Math.PI / 6) + (Math.random() - 0.5) * 0.28;
      const speed = 13 + Math.random() * 16;
      return {
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 65 + Math.random() * 120,
        life: 0,
        maxLife: 16 + Math.floor(Math.random() * 18),
        width: 1.1 + Math.random() * 2.1,
        color: STAR_COLORS[i % STAR_COLORS.length],
        alpha: 0.72 + Math.random() * 0.28,
      };
    });

    const sparks: QuantumSpark[] = Array.from({ length: 36 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.14,
      radius: 18 + Math.random() * 44,
      speed: 14 + Math.random() * 22,
      size: 1.2 + Math.random() * 2.2,
      color: STAR_COLORS[(i + 2) % STAR_COLORS.length],
      alpha: 0.65 + Math.random() * 0.35,
    }));

    const startTs = performance.now();

    const render = (now: number) => {
      const elapsed = now - startTs;
      const progress = Math.min(1, elapsed / TRANSITION_DURATION_MS);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const fadeEnvelope =
        progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);

      ctx.clearRect(0, 0, width, height);

      // Subtle radial quantum shockwave ring
      const ringRadius = 24 + easeOut * (maxDim * 0.62);
      ctx.save();
      ctx.globalAlpha = fadeEnvelope * 0.34;
      const ringGrad = ctx.createRadialGradient(
        cx,
        cy,
        Math.max(1, ringRadius - 56),
        cx,
        cy,
        ringRadius + 24
      );
      ringGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      ringGrad.addColorStop(0.45, 'rgba(34, 211, 238, 0.52)');
      ringGrad.addColorStop(0.75, 'rgba(167, 139, 250, 0.48)');
      ringGrad.addColorStop(1, 'rgba(167, 139, 250, 0)');
      ctx.strokeStyle = ringGrad;
      ctx.lineWidth = 42 * (1 - progress * 0.45);
      ctx.beginPath();
      ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Radial quantum warp streaks expanding from center
      ctx.save();
      ctx.lineCap = 'round';
      for (const sp of sparks) {
        sp.radius += sp.speed * (0.9 + progress * 0.8);
        const tailR = Math.max(8, sp.radius - 28 - progress * 48);
        const x1 = cx + Math.cos(sp.angle) * tailR;
        const y1 = cy + Math.sin(sp.angle) * tailR;
        const x2 = cx + Math.cos(sp.angle) * sp.radius;
        const y2 = cy + Math.sin(sp.angle) * sp.radius;

        const g = ctx.createLinearGradient(x1, y1, x2, y2);
        g.addColorStop(0, 'rgba(56, 189, 248, 0)');
        g.addColorStop(1, sp.color);
        ctx.strokeStyle = g;
        ctx.lineWidth = sp.size;
        ctx.globalAlpha = fadeEnvelope * sp.alpha * 0.82;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();

      // Diagonal shooting stars streaking across the viewport
      ctx.save();
      ctx.lineCap = 'round';
      for (const star of stars) {
        star.x += star.vx;
        star.y += star.vy;
        star.life += 1;

        const localLife = star.life / star.maxLife;
        const starFade =
          localLife < 0.25 ? localLife / 0.25 : Math.max(0, 1 - (localLife - 0.25) / 0.75);
        const alpha = starFade * fadeEnvelope * star.alpha;
        if (alpha <= 0.01) continue;

        const norm = Math.hypot(star.vx, star.vy) || 1;
        const tx = star.x - (star.vx / norm) * star.length;
        const ty = star.y - (star.vy / norm) * star.length;

        const grad = ctx.createLinearGradient(tx, ty, star.x, star.y);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.7, star.color);
        grad.addColorStop(1, '#ffffff');

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = grad;
        ctx.lineWidth = star.width;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(star.x, star.y);
        ctx.stroke();

        // Bright meteor head glow
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.width * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafRef.current = window.requestAnimationFrame(render);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [active, burstId, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <div
      key={burstId}
      aria-hidden="true"
      className="fixed inset-0 z-[9990] pointer-events-none overflow-hidden hide-in-astrophoto"
    >
      {/* GPU-composited chromatic quantum distortion ripple */}
      <div className="absolute inset-0 astroma-quantum-veil" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full astroma-quantum-ring" />
      <div className="absolute inset-0 astroma-quantum-scan" />
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
