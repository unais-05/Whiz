import { useEffect, useRef } from 'react';

type DotGridBackgroundProps = {
  theme?: 'dark' | 'light';
};

export function DotGridBackground({ theme = 'dark' }: DotGridBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let mouseX = -9999;
    let mouseY = -9999;
    let rafId = 0;

    const SPACING = 26;
    const RADIUS = 1.15;
    const INFLUENCE_RADIUS = 130;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const handleMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const handleLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handleMove);
    document.addEventListener('mouseleave', handleLeave);

    const isLight = theme === 'light';

    const draw = (time: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / SPACING) + 1;
      const rows = Math.ceil(height / SPACING) + 1;
      const t = time * 0.0014;

      for (let r = 0; r < rows; r++) {
        const y = r * SPACING;
        for (let c = 0; c < cols; c++) {
          const x = c * SPACING;

          // Gentle diagonal wave breathing
          const wave = prefersReduced
            ? 0.5
            : (Math.sin(t + c * 0.35 + r * 0.25) + 1) * 0.5;

          const dx = x - mouseX;
          const dy = y - mouseY;
          const dist = Math.hypot(dx, dy);
          const hover = Math.max(0, 1 - dist / INFLUENCE_RADIUS);

          const baseAlpha = isLight ? 0.14 : 0.16;
          const alpha = baseAlpha + wave * 0.1 + hover * 0.55;
          const dotRadius = RADIUS + hover * 1.1;

          if (hover > 0.15) {
            // Subtle warm Signal Orange tint near pointer
            ctx.fillStyle = `rgba(255, 77, 0, ${alpha.toFixed(3)})`;
          } else {
            ctx.fillStyle = isLight
              ? `rgba(20, 20, 19, ${alpha.toFixed(3)})`
              : `rgba(244, 242, 236, ${alpha.toFixed(3)})`;
          }

          ctx.beginPath();
          ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
