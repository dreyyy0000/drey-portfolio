import { useEffect, useRef, useState } from 'react';
import {
  type PointerFieldState,
  type TextParticle,
  updateTextParticle,
} from '../physics/particlePhysics';

const PHRASE_SINGLE = 'IDEIAS GANHAM VIDA EM CÓDIGO.';
const PHRASE_LINE_1 = 'IDEIAS GANHAM VIDA';
const PHRASE_LINE_2 = 'EM CÓDIGO.';

export function ParticleTextBanner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;

    const ctx = cv.getContext('2d');
    if (!ctx) {
      setFallbackMode(true);
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let pts: TextParticle[] = [];
    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;
    let radius = 84;

    const pointer: PointerFieldState = {
      active: false,
      x: -999,
      y: -999,
      vx: 0,
      vy: 0,
    };

    let rafId: number | null = null;
    let running = false;
    let lastTime = performance.now();

    const montar = () => {
      const rect = cv.getBoundingClientRect();
      const nextW = Math.floor(rect.width || cv.clientWidth);
      const nextH = Math.floor(rect.height || cv.clientHeight);
      if (nextW < 4 || nextH < 4) return;

      cssWidth = nextW;
      cssHeight = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      cv.width = Math.round(cssWidth * dpr);
      cv.height = Math.round(cssHeight * dpr);
      radius = cssWidth < 640 ? 64 : 88;

      const off = document.createElement('canvas');
      off.width = cssWidth;
      off.height = cssHeight;

      const o = off.getContext('2d');
      if (!o) return;

      o.fillStyle = '#fff';
      o.textAlign = 'center';
      o.textBaseline = 'middle';

      const useTwoLines = cssWidth < 540;
      const maxTextWidth = cssWidth * 0.9;

      if (useTwoLines) {
        let fontSize = Math.min(34, Math.max(20, cssWidth / 12));
        o.font = `700 ${fontSize}px Kanit, Inter, sans-serif`;
        while (fontSize > 16 && o.measureText(PHRASE_LINE_1).width > maxTextWidth) {
          fontSize -= 1;
          o.font = `700 ${fontSize}px Kanit, Inter, sans-serif`;
        }
        const lineGap = fontSize * 1.18;
        o.fillText(PHRASE_LINE_1, cssWidth / 2, cssHeight / 2 - lineGap * 0.5);
        o.fillText(PHRASE_LINE_2, cssWidth / 2, cssHeight / 2 + lineGap * 0.5);
      } else {
        let fontSize = Math.min(54, Math.max(22, cssWidth / 14));
        o.font = `700 ${fontSize}px Kanit, Inter, sans-serif`;
        while (fontSize > 18 && o.measureText(PHRASE_SINGLE).width > maxTextWidth) {
          fontSize -= 1;
          o.font = `700 ${fontSize}px Kanit, Inter, sans-serif`;
        }
        o.fillText(PHRASE_SINGLE, cssWidth / 2, cssHeight / 2);
      }

      const dados = o.getImageData(0, 0, cssWidth, cssHeight).data;
      pts = [];

      const passo = cssWidth < 640 ? 3 : 4;

      for (let y = 0; y < cssHeight; y += passo) {
        for (let x = 0; x < cssWidth; x += passo) {
          if (dados[(y * cssWidth + x) * 4 + 3] > 128) {
            const rand = Math.random();
            const color =
              rand > 0.88
                ? 'rgba(155, 224, 255, 0.94)'
                : rand > 0.52
                  ? 'rgba(215, 226, 234, 0.92)'
                  : 'rgba(255, 255, 255, 0.97)';

            pts.push({
              ox: x,
              oy: y,
              x: prefersReducedMotion ? x : Math.random() * cssWidth,
              y: prefersReducedMotion ? y : Math.random() * cssHeight,
              vx: 0,
              vy: 0,
              size: rand > 0.85 ? 2.1 : 1.8,
              phase: rand * Math.PI * 2,
              motion: 0.4 + rand * 0.55,
              color,
            });
          }
        }
      }
    };

    montar();

    const t0 = performance.now();

    const step = (now: number) => {
      if (!running) return;
      rafId = requestAnimationFrame(step);

      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      if (!cssWidth || !cssHeight) return;

      const elapsed = (now - t0) * 0.001;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      if (pointer.active && pointer.x > -100 && pointer.y > -100) {
        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          radius * 1.45,
        );
        glow.addColorStop(0, 'rgba(220, 238, 255, 0.14)');
        glow.addColorStop(0.55, 'rgba(180, 215, 240, 0.04)');
        glow.addColorStop(1, 'rgba(180, 215, 240, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(
          pointer.x - radius * 1.5,
          pointer.y - radius * 1.5,
          radius * 3.0,
          radius * 3.0,
        );
      }

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        updateTextParticle(p, pointer, radius, dt, elapsed, prefersReducedMotion);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      pointer.vx *= 0.72;
      pointer.vy *= 0.72;
    };

    const startLoop = () => {
      if (running || document.hidden) return;
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    };

    const stopLoop = () => {
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return;

      const nextX = clientX - r.left;
      const nextY = clientY - r.top;

      if (pointer.active && pointer.x > -100) {
        pointer.vx = Math.max(-36, Math.min(36, nextX - pointer.x));
        pointer.vy = Math.max(-36, Math.min(36, nextY - pointer.y));
      } else {
        pointer.vx = 0;
        pointer.vy = 0;
      }

      pointer.x = nextX;
      pointer.y = nextY;
      pointer.active = true;

      startLoop();
    };

    const clearPointer = () => {
      pointer.active = false;
      pointer.x = -999;
      pointer.y = -999;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const onPointerDown = (ev: PointerEvent) => updatePointer(ev.clientX, ev.clientY);
    const onPointerMove = (ev: PointerEvent) => updatePointer(ev.clientX, ev.clientY);
    const onMouseMove = (ev: MouseEvent) => updatePointer(ev.clientX, ev.clientY);
    const onTouchMove = (ev: TouchEvent) => {
      if (ev.touches.length > 0) {
        updatePointer(ev.touches[0].clientX, ev.touches[0].clientY);
      }
    };

    cv.addEventListener('pointerdown', onPointerDown);
    cv.addEventListener('pointermove', onPointerMove);
    cv.addEventListener('mousemove', onMouseMove);
    cv.addEventListener('touchstart', onTouchMove, { passive: true });
    cv.addEventListener('touchmove', onTouchMove, { passive: true });
    cv.addEventListener('pointerleave', clearPointer);
    cv.addEventListener('mouseleave', clearPointer);
    cv.addEventListener('pointerup', clearPointer);
    cv.addEventListener('pointercancel', clearPointer);
    cv.addEventListener('touchend', clearPointer, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        montar();
      });
      resizeObserver.observe(cv);
    } else {
      window.addEventListener('resize', montar);
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', montar);
      cv.removeEventListener('pointerdown', onPointerDown);
      cv.removeEventListener('pointermove', onPointerMove);
      cv.removeEventListener('mousemove', onMouseMove);
      cv.removeEventListener('touchstart', onTouchMove);
      cv.removeEventListener('touchmove', onTouchMove);
      cv.removeEventListener('pointerleave', clearPointer);
      cv.removeEventListener('mouseleave', clearPointer);
      cv.removeEventListener('pointerup', clearPointer);
      cv.removeEventListener('pointercancel', clearPointer);
      cv.removeEventListener('touchend', clearPointer);
    };
  }, []);

  if (fallbackMode) {
    return (
      <div className="flex h-[170px] w-full items-center justify-center rounded-[14px] border border-white/[0.06] bg-black/30 px-4 sm:h-[190px]">
        <p className="hero-heading text-center text-2xl font-black uppercase tracking-tight sm:text-4xl">
          Ideias ganham vida em código.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <h2 className="sr-only">Ideias ganham vida em código.</h2>
      <canvas ref={canvasRef} className="js-texto-part" aria-hidden="true" />
    </div>
  );
}
