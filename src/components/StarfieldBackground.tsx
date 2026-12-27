import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  driftX: number;
  driftY: number;
}

export function StarfieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animId = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const starCount = Math.min(120, Math.max(55, Math.floor((width * height) / 14000)));
    const stars: Star[] = Array.from({ length: starCount }, (_, i) => {
      // Deterministic-feeling spread using simple pseudo-random sequence
      const rand = (seed: number) => {
        const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
        return x - Math.floor(x);
      };
      return {
        x: rand(i + 1) * width,
        y: rand(i + 101) * height,
        size: rand(i + 201) > 0.86 ? 1.8 : 1.05,
        alpha: 0.2 + rand(i + 301) * 0.55,
        twinkleSpeed: 0.6 + rand(i + 401) * 1.4,
        twinkleOffset: rand(i + 501) * Math.PI * 2,
        driftX: (rand(i + 601) - 0.5) * 0.06,
        driftY: 0.02 + rand(i + 701) * 0.08,
      };
    });

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Subtle deep-space radial atmosphere
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        40,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72
      );
      grad.addColorStop(0, 'rgba(14, 34, 58, 0.26)');
      grad.addColorStop(0.55, 'rgba(6, 12, 24, 0.14)');
      grad.addColorStop(1, 'rgba(6, 9, 15, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Faint engineering background grid
      const gridStep = 64;
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.04)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = (width % gridStep) / 2; x < width; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = (height % gridStep) / 2; y < height; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Twinkling stars
      const t = time * 0.001;
      for (const star of stars) {
        if (!prefersReduced) {
          star.x += star.driftX;
          star.y += star.driftY;
          if (star.y > height + 4) {
            star.y = -4;
            star.x = (star.x + width * 0.37) % width;
          }
          if (star.x < -4) star.x = width + 4;
          if (star.x > width + 4) star.x = -4;
        }
        const twinkle = prefersReduced
          ? 1
          : 0.65 + 0.35 * Math.sin(t * star.twinkleSpeed + star.twinkleOffset);
        ctx.fillStyle =
          star.size > 1.5
            ? `rgba(186, 230, 253, ${star.alpha * twinkle})`
            : `rgba(148, 163, 184, ${star.alpha * twinkle})`;
        ctx.fillRect(star.x, star.y, star.size, star.size);
      }

      if (!prefersReduced) {
        animId = window.requestAnimationFrame(draw);
      }
    };

    animId = window.requestAnimationFrame(draw);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
