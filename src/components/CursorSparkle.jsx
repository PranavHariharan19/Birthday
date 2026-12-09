import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../lib/useReducedMotion';

const MAX_SPARKLES = 24;
const COLORS = ['#e85d75', '#f4a261', '#ffbe5c', '#6b9ac4', '#588b76'];

/**
 * Lightweight canvas cursor-follow sparkle for desktop pointer devices.
 * Automatically disables when `prefers-reduced-motion` is active or the tab is hidden.
 */
export function CursorSparkle() {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return undefined;
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let sparkles = [];
    let rafId = null;
    let lastSpawn = 0;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const spawnSparkle = (x, y) => {
      const now = performance.now();
      if (now - lastSpawn < 32) return;
      lastSpawn = now;

      if (sparkles.length >= MAX_SPARKLES) {
        sparkles.shift();
      }

      sparkles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -0.4 - Math.random() * 0.7,
        size: 2.2 + Math.random() * 2.4,
        alpha: 0.9,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });

      if (rafId === null && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (document.hidden) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      sparkles = sparkles.filter((p) => p.alpha > 0.04);

      for (const p of sparkles) {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha *= 0.92;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.beginPath();
        // 4-point star sparkle
        const r = p.size;
        ctx.moveTo(0, -r * 1.6);
        ctx.lineTo(r * 0.45, -r * 0.45);
        ctx.lineTo(r * 1.6, 0);
        ctx.lineTo(r * 0.45, r * 0.45);
        ctx.lineTo(0, r * 1.6);
        ctx.lineTo(-r * 0.45, r * 0.45);
        ctx.lineTo(-r * 1.6, 0);
        ctx.lineTo(-r * 0.45, -r * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (sparkles.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const handlePointerMove = (e) => {
      if (document.hidden) return;
      spawnSparkle(e.clientX, e.clientY);
    };

    const handleVisibilityChange = () => {
      if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        ctx.clearRect(0, 0, width, height);
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 'var(--z-sparkle)',
      }}
    />
  );
}
