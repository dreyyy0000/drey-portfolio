export interface PointerFieldState {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface TextParticle {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  motion: number;
  color: string;
}

/**
 * Atualiza uma partícula da frase superior com repulsão intensa por cursor/toque,
 * alteração de direção pelo movimento do ponteiro, mola elástica e atrito suave.
 */
export function updateTextParticle(
  p: TextParticle,
  pointer: PointerFieldState,
  radius: number,
  dt: number,
  time: number,
  softIdle = false,
): void {
  const dtClamped = Math.min(Math.max(dt, 0.001), 0.05);
  const frameScale = dtClamped * 60;

  const dx = p.x - pointer.x;
  const dy = p.y - pointer.y;
  const d = Math.hypot(dx, dy);

  if (pointer.active && d < radius && d > 0.001) {
    const f = (radius - d) / radius;
    const burst = f * 3.8 + f * f * 2.8;
    const dirX = dx / d;
    const dirY = dy / d;

    p.vx += (dirX * burst + pointer.vx * f * 0.35) * frameScale;
    p.vy += (dirY * burst + pointer.vy * f * 0.35) * frameScale;
  }

  const idleScale = softIdle ? 0.15 : 1.0;
  const oscX = Math.sin(time * 1.55 + p.phase) * p.motion * idleScale;
  const oscY = Math.cos(time * 1.28 + p.phase * 0.85) * p.motion * idleScale;

  p.vx += (p.ox + oscX - p.x) * 0.085 * frameScale;
  p.vy += (p.oy + oscY - p.y) * 0.085 * frameScale;

  const atrito = Math.pow(0.81, frameScale);
  p.vx *= atrito;
  p.vy *= atrito;

  p.x += p.vx * frameScale;
  p.y += p.vy * frameScale;
}

export interface SceneParticleBuffers {
  count: number;
  dustCount: number;
  ox: Float32Array;
  oy: Float32Array;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  phase: Float32Array;
  motion: Float32Array;
  spring: Float32Array;
  lum: Float32Array;
  edge: Float32Array;
  size: Uint8Array;
  tint: Uint8Array; // 0 = monocromático branco/prata, 1 = destaque sutil azul-ciano
}

/**
 * Atualiza dezenas de milhares de partículas da cena tecnológica com repulsão visível
 * pelo mouse/toque, dispersão direcional, retorno elástico e micro movimento contínuo.
 */
export function stepSceneParticles(
  buf: SceneParticleBuffers,
  pointer: PointerFieldState,
  radius: number,
  dt: number,
  time: number,
  softIdle = false,
): void {
  const { count, dustCount, ox, oy, x, y, vx, vy, phase, motion, spring } = buf;
  const total = count + dustCount;

  const dtClamped = Math.min(Math.max(dt, 0.001), 0.05);
  const dt60 = dtClamped * 60;
  const atrito = Math.pow(0.84, dt60);
  const hasPointer = pointer.active;
  const px = pointer.x;
  const py = pointer.y;
  const pvx = pointer.vx;
  const pvy = pointer.vy;
  const rSq = radius * radius;
  const idleScale = softIdle ? 0.15 : 1.0;

  for (let i = 0; i < total; i++) {
    let cx = x[i];
    let cy = y[i];
    let cvx = vx[i];
    let cvy = vy[i];

    if (hasPointer) {
      const dx = cx - px;
      const dy = cy - py;
      const dSq = dx * dx + dy * dy;

      if (dSq < rSq && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        const f = 1 - d / radius;
        const push = f * 5.2 + f * f * 4.6;
        const nx = dx / d;
        const ny = dy / d;

        // Empurra fortemente as partículas para longe do cursor e acompanha a direção do gesto
        cvx += (nx * push + pvx * f * 0.48) * dt60;
        cvy += (ny * push + pvy * f * 0.48) * dt60;
      }
    }

    const baseOx = ox[i];
    const baseOy = oy[i];
    const ph = phase[i];
    const amp = motion[i] * idleScale;

    let targetX: number;
    let targetY: number;

    if (i < count) {
      const wave = Math.sin(baseOx * 0.014 - time * 1.45 + baseOy * 0.009) * 0.22 * idleScale;
      targetX = baseOx + Math.sin(ph + time * 1.35) * amp + wave * 0.45;
      targetY = baseOy + Math.cos(ph * 0.85 + time * 1.1) * amp + wave * 0.55;
    } else {
      targetX = baseOx + Math.sin(ph + time * 0.5) * amp;
      targetY = baseOy + Math.cos(ph * 1.15 + time * 0.38) * amp;
    }

    const sp = spring[i] * 0.8;
    cvx += (targetX - cx) * sp * dt60;
    cvy += (targetY - cy) * sp * dt60;

    cvx *= atrito;
    cvy *= atrito;

    cx += cvx * dt60;
    cy += cvy * dt60;

    x[i] = cx;
    y[i] = cy;
    vx[i] = cvx;
    vy[i] = cvy;
  }
}
