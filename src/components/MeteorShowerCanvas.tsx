import React, { useEffect, useRef } from 'react';

interface MeteorShowerCanvasProps {
  paused?: boolean;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
  width: number;
}

export const MeteorShowerCanvas: React.FC<MeteorShowerCanvasProps> = ({
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef<boolean>(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let unmounted = false;

    const meteors: Meteor[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnMeteor = (): Meteor => {
      const speed = 4 + Math.random() * 6;
      const angle = (Math.PI * 3) / 4 + (Math.random() - 0.5) * 0.14;
      return {
        x: Math.random() * width * 1.3 + width * 0.1,
        y: -20 - Math.random() * height * 0.4,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 70 + Math.random() * 110,
        alpha: 0.25 + Math.random() * 0.55,
        width: 1 + Math.random() * 1.2,
      };
    };

    resize();
    for (let i = 0; i < 6; i++) {
      const m = spawnMeteor();
      m.x -= Math.random() * width;
      m.y += Math.random() * height;
      meteors.push(m);
    }

    const render = () => {
      if (unmounted) return;
      if (!pausedRef.current && width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < meteors.length; i++) {
          const m = meteors[i];
          m.x += m.vx;
          m.y += m.vy;

          const mag = Math.hypot(m.vx, m.vy) || 1;
          const tx = m.x - (m.vx / mag) * m.len;
          const ty = m.y - (m.vy / mag) * m.len;

          const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
          grad.addColorStop(0, `rgba(236, 232, 245, ${m.alpha})`);
          grad.addColorStop(0.35, `rgba(207, 177, 241, ${m.alpha * 0.55})`);
          grad.addColorStop(1, 'rgba(169, 100, 247, 0)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = m.width;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          if (m.x < -150 || m.y > height + 150) {
            meteors[i] = spawnMeteor();
          }
        }
      }
      rafId = window.requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize);
    rafId = window.requestAnimationFrame(render);

    return () => {
      unmounted = true;
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-10 h-full w-full ${
        paused ? 'hidden' : ''
      }`}
    />
  );
};
