import { useEffect, useRef, useState } from 'react';
import { Flame, RotateCcw } from 'lucide-react';

type AshSecretRevealProps = {
  message: string;
  burnAfterSeconds: number;
  burnAfterReading: boolean;
  onComplete: () => void;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  delay: number;
  shade: number;
};

export function AshSecretReveal({
  message,
  burnAfterSeconds,
  burnAfterReading,
  onComplete,
}: AshSecretRevealProps) {
  const [secondsLeft, setSecondsLeft] = useState(burnAfterSeconds);
  const [phase, setPhase] = useState<'reading' | 'ashing' | 'gone'>('reading');

  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (phase !== 'reading') return;
    if (secondsLeft <= 0) {
      setPhase('ashing');
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, phase]);

  useEffect(() => {
    if (phase !== 'ashing') return;

    const box = boxRef.current;
    const textEl = textRef.current;
    const canvas = canvasRef.current;
    if (!box || !textEl || !canvas) return;

    const boxRect = box.getBoundingClientRect();
    const textRect = textEl.getBoundingClientRect();
    const width = Math.max(1, Math.round(boxRect.width));
    const height = Math.max(1, Math.round(boxRect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const offCtx = offscreen.getContext('2d');
    const ctx = canvas.getContext('2d');
    if (!offCtx || !ctx) {
      setPhase('gone');
      return;
    }

    const style = window.getComputedStyle(textEl);
    const fontSize = parseFloat(style.fontSize) || 16;
    const lineHeight = parseFloat(style.lineHeight) || fontSize * 1.6;
    offCtx.font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
    offCtx.fillStyle = '#111111';
    offCtx.textBaseline = 'top';

    const offsetX = textRect.left - boxRect.left;
    const offsetY = textRect.top - boxRect.top;
    const maxWidth = textRect.width;

    const words = message.split(' ');
    let line = '';
    let y = offsetY;

    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      if (offCtx.measureText(testLine).width > maxWidth && line) {
        offCtx.fillText(line, offsetX, y);
        line = word;
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      offCtx.fillText(line, offsetX, y);
    }

    const imgData = offCtx.getImageData(0, 0, width, height).data;
    const particles: Particle[] = [];
    const step = 2;

    for (let py = 0; py < height; py += step) {
      for (let px = 0; px < width; px += step) {
        const alpha = imgData[(py * width + px) * 4 + 3] ?? 0;
        if (alpha > 40) {
          const horizontalRatio = px / Math.max(1, width);
          particles.push({
            x: px,
            y: py,
            vx: 0.4 + Math.random() * 1.8,
            vy: -(0.3 + Math.random() * 1.4),
            size: 1 + Math.random() * 1.5,
            alpha: 1,
            delay: horizontalRatio * 45 + Math.random() * 15,
            shade: 17 + Math.floor(Math.random() * 95),
          });
        }
      }
    }

    let frameCount = 0;
    let rafId = 0;

    const render = () => {
      frameCount++;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      let alive = 0;
      for (const p of particles) {
        if (frameCount < p.delay) {
          ctx.fillStyle = `rgba(17, 17, 17, ${p.alpha})`;
          ctx.fillRect(p.x, p.y, p.size, p.size);
          alive++;
          continue;
        }

        p.x += p.vx + (Math.random() - 0.3) * 0.6;
        p.y += p.vy - Math.random() * 0.25;
        p.alpha -= 0.016 + Math.random() * 0.012;

        if (p.alpha > 0.02) {
          alive++;
          ctx.fillStyle = `rgba(${p.shade}, ${p.shade}, ${p.shade}, ${p.alpha})`;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }

      if (alive > 0 && frameCount < 210) {
        rafId = window.requestAnimationFrame(render);
      } else {
        setPhase('gone');
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, message]);

  const progress = Math.max(0, (secondsLeft / Math.max(1, burnAfterSeconds)) * 100);

  if (phase === 'gone') {
    return (
      <div className="space-y-4 py-8 text-center">
        <p className="font-hand text-4xl text-[#5C5A54]">
          Turned to ash.
        </p>
        <p className="text-xs text-[#78756E]">
          The message has been cleared from view.
        </p>
        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center gap-2 rounded-lg border border-[#DCD9D0] bg-[#FAF8F4] px-4 py-2 text-xs font-medium text-[#141413] transition hover:bg-[#ECEAE2]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Unlock another key
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono-code flex items-center gap-1.5 font-medium text-[#FF4D00]">
            <Flame className="h-3.5 w-3.5" />
            {phase === 'ashing'
              ? 'DISINTEGRATING...'
              : `ASH IN ${String(secondsLeft).padStart(2, '0')}S`}
          </span>

          <div className="flex items-center gap-3">
            {burnAfterReading && (
              <span className="font-mono-code rounded border border-[#E2DFD6] bg-[#FAF8F4] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#5C5A54]">
                1-view wiped
              </span>
            )}
            {phase === 'reading' && (
              <button
                type="button"
                onClick={() => setPhase('ashing')}
                className="text-xs text-[#5C5A54] underline underline-offset-4 transition hover:text-[#FF4D00]"
              >
                Burn now
              </button>
            )}
          </div>
        </div>

        {/* Hairline burn progress bar */}
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#E5E2D9]">
          <div
            className="h-full bg-[#FF4D00] transition-all duration-1000 ease-linear"
            style={{ width: `${phase === 'ashing' ? 0 : progress}%` }}
          />
        </div>
      </div>

      <div
        ref={boxRef}
        className="relative min-h-[112px] rounded-xl border border-[#E5E2D9] bg-white p-4"
      >
        <p
          ref={textRef}
          className={`whitespace-pre-wrap text-[15px] leading-relaxed text-[#111111] ${
            phase === 'ashing' ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {message}
        </p>
        {phase === 'ashing' && (
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0"
          />
        )}
      </div>
    </div>
  );
}
