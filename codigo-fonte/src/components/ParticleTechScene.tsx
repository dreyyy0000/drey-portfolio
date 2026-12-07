import { useEffect, useRef, useState } from 'react';
import {
  type PointerFieldState,
  type SceneParticleBuffers,
  stepSceneParticles,
} from '../physics/particlePhysics';
import { sampleTechSceneFromPixels } from '../physics/techSceneSampler';

const TECH_SCENE_SRC = './assets/aistudio/codecoisas_008b5187.png';

const IS_LITTLE_ENDIAN =
  new Uint8Array(new Uint32Array([0x04030201]).buffer)[0] === 0x01;

function packColor(r: number, g: number, b: number, a: number): number {
  const ri = r & 0xff;
  const gi = g & 0xff;
  const bi = b & 0xff;
  const ai = a & 0xff;
  return IS_LITTLE_ENDIAN
    ? (ai << 24) | (bi << 16) | (gi << 8) | ri
    : (ri << 24) | (gi << 16) | (bi << 8) | ai;
}

export function ParticleTechScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const cv = canvasRef.current;
    if (!container || !cv) return;

    const ctx = cv.getContext('2d');
    if (!ctx) {
      setFallbackMode(true);
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let cssW = 0;
    let cssH = 0;
    let renderScale = 1;
    let renderW = 0;
    let renderH = 0;
    let radius = 132;

    let buffers: SceneParticleBuffers | null = null;
    let imgData: ImageData | null = null;
    let buf32: Uint32Array | null = null;
    let loadedImg: HTMLImageElement | null = null;

    const pointer: PointerFieldState = {
      active: false,
      x: -999,
      y: -999,
      vx: 0,
      vy: 0,
    };

    let disposed = false;
    let running = false;
    let rafId: number | null = null;
    const t0 = performance.now();
    let lastTime = t0;

    const renderFrame = (elapsed: number) => {
      if (!buffers || !cssW || !cssH) return;

      const { count, dustCount, x, y, phase, lum, edge, tint } = buffers;
      const total = count + dustCount;

      if (buf32 && imgData && typeof ctx.putImageData === 'function') {
        buf32.fill(0);

        const hasPtr = pointer.active;
        const pxPtr = pointer.x;
        const pyPtr = pointer.y;
        const glowRadius = radius * 1.45;
        const glowRSq = glowRadius * glowRadius;
        const maxX = renderW - 1;
        const maxY = renderH - 1;
        const doubleDot = renderScale >= 1.5;

        for (let i = 0; i < total; i++) {
          const sx = x[i];
          const sy = y[i];
          const ix = Math.round(sx * renderScale);
          const iy = Math.round(sy * renderScale);

          if (ix < 0 || ix > maxX || iy < 0 || iy > maxY) continue;

          const baseLum = lum[i];
          const e = edge[i];
          const shimmer = 0.94 + 0.06 * Math.sin(elapsed * 2.1 + phase[i]);

          let boost = 0;
          if (hasPtr) {
            const dx = sx - pxPtr;
            const dy = sy - pyPtr;
            const dSq = dx * dx + dy * dy;
            if (dSq < glowRSq) {
              boost = (1 - Math.sqrt(dSq) / glowRadius) * 0.55;
            }
          }

          const intensity = Math.min(
            1.0,
            (0.32 + baseLum * 0.72 + e * 0.34) * shimmer + boost,
          );
          const lumVal = Math.min(255, Math.round(intensity * 255));
          const alphaVal =
            i < count
              ? Math.min(255, Math.round((0.68 + intensity * 0.32) * 255))
              : Math.min(220, Math.round((0.35 + intensity * 0.45) * 255));

          let col: number;
          if (tint[i] === 1) {
            col = packColor(
              Math.round(lumVal * 0.74),
              Math.round(lumVal * 0.95),
              Math.min(255, Math.round(lumVal * 1.06)),
              alphaVal,
            );
          } else {
            col = packColor(
              Math.round(lumVal * 0.98),
              Math.round(lumVal * 0.99),
              lumVal,
              alphaVal,
            );
          }

          const rowOffset = iy * renderW + ix;
          buf32[rowOffset] = col;

          // Apenas 1px extra sutil em displays HiDPI (>= 1.5x) em partículas muito luminosas
          if (doubleDot && (baseLum > 0.65 || e > 0.55) && ix < maxX && iy < maxY) {
            buf32[rowOffset + 1] = col;
          }
        }

        ctx.putImageData(imgData, 0, 0);

        if (hasPtr && typeof ctx.createRadialGradient === 'function') {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const rx = pxPtr * renderScale;
          const ry = pyPtr * renderScale;
          const rr = radius * 1.1 * renderScale;
          const grad = ctx.createRadialGradient(rx, ry, 0, rx, ry, rr);
          grad.addColorStop(0, 'rgba(225, 242, 255, 0.08)');
          grad.addColorStop(0.55, 'rgba(170, 215, 245, 0.02)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(rx - rr, ry - rr, rr * 2, rr * 2);
          ctx.restore();
        }
      } else {
        ctx.clearRect(0, 0, renderW, renderH);
        ctx.fillStyle = 'rgba(240, 245, 250, 0.9)';
        for (let i = 0; i < total; i += 2) {
          ctx.fillRect(x[i] * renderScale, y[i] * renderScale, 1.2, 1.2);
        }
      }
    };

    const rebuildSceneParticles = () => {
      if (!loadedImg || disposed) return;

      const rect = container.getBoundingClientRect();
      const nextW = Math.floor(rect.width || container.clientWidth);
      if (nextW < 40) return;

      const aspect =
        loadedImg.naturalWidth > 0 && loadedImg.naturalHeight > 0
          ? loadedImg.naturalWidth / loadedImg.naturalHeight
          : 1672 / 941;
      const nextH = Math.max(160, Math.round(nextW / aspect));

      if (Math.abs(nextW - cssW) < 10 && buffers) return;

      cssW = nextW;
      cssH = nextH;
      renderScale = Math.min(window.devicePixelRatio || 1, 2);
      renderW = Math.round(cssW * renderScale);
      renderH = Math.round(cssH * renderScale);

      cv.width = renderW;
      cv.height = renderH;

      radius = cssW < 560 ? 90 : cssW < 960 ? 115 : 138;

      // Amostra na resolução nativa nítida (até 1672x941) para evitar embaçamento por reamostragem
      const sampleW = loadedImg.naturalWidth > 0 ? Math.min(loadedImg.naturalWidth, 1672) : 1672;
      const sampleH = loadedImg.naturalHeight > 0 ? Math.min(loadedImg.naturalHeight, 941) : 941;

      const off = document.createElement('canvas');
      off.width = sampleW;
      off.height = sampleH;
      const offCtx = off.getContext('2d');
      if (!offCtx) {
        setFallbackMode(true);
        return;
      }

      offCtx.clearRect(0, 0, sampleW, sampleH);
      offCtx.drawImage(loadedImg, 0, 0, sampleW, sampleH);
      const { data } = offCtx.getImageData(0, 0, sampleW, sampleH);

      const targetCount = cssW >= 960 ? 64000 : cssW >= 580 ? 38000 : 21000;
      const dustCount = cssW >= 960 ? 450 : cssW >= 580 ? 280 : 160;

      const sampled = sampleTechSceneFromPixels(data, {
        sampleWidth: sampleW,
        sampleHeight: sampleH,
        targetWidth: cssW,
        targetHeight: cssH,
        targetCount,
        dustCount,
      });

      if (!sampled) {
        setFallbackMode(true);
        return;
      }

      buffers = sampled;

      if (typeof ctx.createImageData === 'function') {
        imgData = ctx.createImageData(renderW, renderH);
        buf32 = new Uint32Array(imgData.data.buffer);
      }

      renderFrame(0);
    };

    const img = new Image();
    img.onload = () => {
      if (disposed) return;
      loadedImg = img;
      rebuildSceneParticles();
    };
    img.onerror = () => {
      if (!disposed) {
        setFallbackMode(true);
      }
    };
    img.src = TECH_SCENE_SRC;
    if (img.complete && img.naturalWidth > 0) {
      loadedImg = img;
      rebuildSceneParticles();
    }

    const step = (now: number) => {
      if (!running) return;
      rafId = requestAnimationFrame(step);

      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      const elapsed = (now - t0) * 0.001;

      if (buffers) {
        stepSceneParticles(buffers, pointer, radius, dt, elapsed, prefersReducedMotion);
        renderFrame(elapsed);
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
        pointer.vx = Math.max(-42, Math.min(42, nextX - pointer.x));
        pointer.vy = Math.max(-42, Math.min(42, nextY - pointer.y));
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
        rebuildSceneParticles();
      });
      resizeObserver.observe(container);
    } else {
      window.addEventListener('resize', rebuildSceneParticles);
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
      disposed = true;
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', rebuildSceneParticles);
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
      <div
        role="img"
        aria-label="Composição tecnológica em partículas com notebook, códigos, livros, planta e periféricos"
        className="flex aspect-[1672/941] w-full items-center justify-center bg-black/40 px-6 text-center"
      >
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#D7E2EA]/65">
          Ambiente tecnológico interativo de partículas
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative aspect-[1672/941] w-full">
      <span className="sr-only">
        Cena tecnológica interativa formada por milhares de partículas com notebook exibindo código, livros de programação, planta, caneca, smartphone, mouse, fones de ouvido, garrafa e ícones de desenvolvimento.
      </span>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="js-tech-particles block h-full w-full cursor-crosshair touch-pan-y select-none"
      />
    </div>
  );
}
