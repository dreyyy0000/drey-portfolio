import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
attribute vec2 p;
void main() {
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform vec2 tela;
uniform float t;
uniform vec2 mouse;
uniform float mouseMix;

float onda(vec2 p) {
  return sin(p.x * 1.7 + t * 0.55) * cos(p.y * 1.3 - t * 0.42);
}

void main() {
  vec2 uv = gl_FragCoord.xy / tela;
  float aspect = tela.x / max(tela.y, 1.0);

  // Coordenadas proporcionais para manter as nuvens e o brilho circulares em qualquer tela
  vec2 q = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * 3.1;
  float f = onda(q)
          + 0.52 * onda(q * 2.1 + vec2(t * 0.28, -t * 0.16))
          + 0.26 * onda(q * 4.3 - vec2(t * 0.20, t * 0.22));

  // Brilho interativo suave acompanhando o ponteiro
  vec2 dMouse = vec2((uv.x - mouse.x) * aspect, uv.y - mouse.y);
  f += 0.58 * mouseMix * exp(-length(dMouse) * 4.2);

  // Paleta adaptada ao tema claro da secao Servicos mantendo alta legibilidade do texto escuro
  vec3 vale   = vec3(0.71, 0.77, 0.84); // #B5C4D6 - azul-aco suave
  vec3 medio  = vec3(0.86, 0.90, 0.94); // #DBE6F0 - prata gelo
  vec3 crista = vec3(0.99, 0.99, 1.00); // #FCFCFF - branco luminoso

  float n = smoothstep(-0.85, 1.35, f);
  vec3 col = mix(vale, medio, smoothstep(0.0, 0.58, n));
  col = mix(col, crista, smoothstep(0.45, 1.0, n));

  gl_FragColor = vec4(col, 1.0);
}
`;

export function ShaderBackground() {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const gl =
      canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      }) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      canvas.style.background = 'linear-gradient(140deg, #B5C4D6 0%, #EDF2F7 100%)';
      return;
    }

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vert = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();

    if (!vert || !frag || !program) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      if (program) gl.deleteProgram(program);
      canvas.style.background = 'linear-gradient(140deg, #B5C4D6 0%, #EDF2F7 100%)';
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      canvas.style.background = 'linear-gradient(140deg, #B5C4D6 0%, #EDF2F7 100%)';
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTela = gl.getUniformLocation(program, 'tela');
    const uT = gl.getUniformLocation(program, 't');
    const uMouse = gl.getUniformLocation(program, 'mouse');
    const uMouseMix = gl.getUniformLocation(program, 'mouseMix');

    let cachedRect: DOMRect | null = null;
    let rectDirty = true;

    const markRectDirty = () => {
      rectDirty = true;
    };

    const getRect = () => {
      if (rectDirty || !cachedRect) {
        cachedRect = host.getBoundingClientRect();
        rectDirty = false;
      }
      return cachedRect;
    };

    const measure = () => {
      const rect = host.getBoundingClientRect();
      cachedRect = rect;
      rectDirty = false;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const nextW = Math.max(128, Math.round(rect.width * dpr));
      const nextH = Math.max(128, Math.round(rect.height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const pointer = {
      x: 0.5,
      y: 0.5,
      tx: 0.5,
      ty: 0.5,
      mix: 0.35,
      targetMix: 0.35,
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = getRect();
      if (
        rect.width > 0 &&
        rect.height > 0 &&
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointer.tx = (e.clientX - rect.left) / rect.width;
        pointer.ty = 1 - (e.clientY - rect.top) / rect.height;
        pointer.targetMix = 1.0;
      } else {
        pointer.targetMix = 0.25;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = getRect();
      if (
        rect.width > 0 &&
        rect.height > 0 &&
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointer.tx = (e.clientX - rect.left) / rect.width;
        pointer.ty = 1 - (e.clientY - rect.top) / rect.height;
        pointer.targetMix = 1.25;
      }
    };

    const parentSection = host.parentElement;
    const onPointerLeave = () => {
      pointer.targetMix = 0.25;
    };

    measure();

    let rafId = 0;
    let running = false;
    const t0 = performance.now();
    let lastFrame = t0;

    const renderFrame = (now: number) => {
      const dtNorm = Math.min(2.5, Math.max(0.25, (now - lastFrame) / 16.667));
      lastFrame = now;

      const follow = 1 - Math.exp(-0.16 * dtNorm);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;
      pointer.mix += (pointer.targetMix - pointer.mix) * (1 - Math.exp(-0.08 * dtNorm));
      if (pointer.targetMix > 1.0) {
        pointer.targetMix += (1.0 - pointer.targetMix) * 0.04 * dtNorm;
      }

      gl.uniform2f(uTela, canvas.width, canvas.height);
      gl.uniform1f(uT, (now - t0) * 0.001);
      gl.uniform2f(uMouse, pointer.x, pointer.y);
      gl.uniform1f(uMouseMix, pointer.mix);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    renderFrame(performance.now());

    const tick = (now: number) => {
      if (!running) return;
      renderFrame(now);
      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || document.visibilityState === 'hidden') return;
      running = true;
      lastFrame = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };

    let obsResponded = false;
    let isIntersecting = true;
    const io = new IntersectionObserver(
      (entries) => {
        obsResponded = true;
        isIntersecting = Boolean(entries[0]?.isIntersecting);
        if (isIntersecting) {
          markRectDirty();
          start();
        } else {
          stop();
        }
      },
      { threshold: 0 }
    );
    io.observe(host);
    start();

    const fallbackTimer = window.setTimeout(() => {
      if (!obsResponded) {
        isIntersecting = true;
        start();
      }
    }, 300);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stop();
      } else if (isIntersecting || !obsResponded) {
        start();
      }
    };

    const ro = new ResizeObserver(() => {
      measure();
    });
    ro.observe(host);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', markRectDirty, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    parentSection?.addEventListener('pointerdown', onPointerDown, { passive: true });
    parentSection?.addEventListener('pointerleave', onPointerLeave);

    return () => {
      window.clearTimeout(fallbackTimer);
      stop();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', markRectDirty);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      parentSection?.removeEventListener('pointerdown', onPointerDown);
      parentSection?.removeEventListener('pointerleave', onPointerLeave);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      style={{ contain: 'layout paint' }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        style={{
          transform: 'translate3d(0, 0, 0)',
          backfaceVisibility: 'hidden',
        }}
      />
      {/* Suavizacao sutil no topo e base para integrar perfeitamente as bordas da secao */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/40 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#E8EFF6]/55 to-transparent" />
    </div>
  );
}
