import type { SceneParticleBuffers } from './particlePhysics';

export interface TechSceneSampleOptions {
  sampleWidth: number;
  sampleHeight: number;
  targetWidth: number;
  targetHeight: number;
  targetCount: number;
  dustCount: number;
}

/**
 * Converte a imagem tecnológica na sua resolução nítida nativa para posições lógicas
 * proporcionais sem desfoque bilinear ou jitter excessivo, preservando textos, códigos
 * e contornos finos sobre fundo preto.
 */
export function sampleTechSceneFromPixels(
  data: Uint8ClampedArray,
  options: TechSceneSampleOptions,
): SceneParticleBuffers | null {
  const {
    sampleWidth,
    sampleHeight,
    targetWidth,
    targetHeight,
    targetCount,
    dustCount,
  } = options;
  const totalPixels = sampleWidth * sampleHeight;

  if (
    sampleWidth < 8 ||
    sampleHeight < 8 ||
    targetWidth < 8 ||
    targetHeight < 8 ||
    data.length < totalPixels * 4
  ) {
    return null;
  }

  const lumMap = new Float32Array(totalPixels);
  for (let i = 0; i < totalPixels; i++) {
    const o = i * 4;
    const alpha = data[o + 3] / 255;
    lumMap[i] =
      ((0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2]) / 255) * alpha;
  }

  const candidates: number[] = [];
  const weights: number[] = [];
  const edgeMap = new Float32Array(totalPixels);

  for (let y = 1; y < sampleHeight - 1; y++) {
    for (let x = 1; x < sampleWidth - 1; x++) {
      const idx = y * sampleWidth + x;
      const lum = lumMap[idx];

      const gx = Math.abs(lumMap[idx + 1] - lumMap[idx - 1]);
      const gy = Math.abs(lumMap[idx + sampleWidth] - lumMap[idx - sampleWidth]);
      const edge = Math.min(1, (gx + gy) * 2.2);
      edgeMap[idx] = edge;

      // Filtra o fundo preto preservando apenas pontos luminosos e contornos nítidos
      if (lum < 0.11 && edge < 0.18) {
        continue;
      }

      const weight = Math.pow(lum, 1.05) * 0.9 + edge * 0.85;
      if (weight > 0.08) {
        candidates.push(idx);
        weights.push(weight);
      }
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  let seed = 73856093;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const finalCount = Math.min(targetCount, candidates.length);
  const totalAllocated = finalCount + dustCount;

  const ox = new Float32Array(totalAllocated);
  const oy = new Float32Array(totalAllocated);
  const x = new Float32Array(totalAllocated);
  const y = new Float32Array(totalAllocated);
  const vx = new Float32Array(totalAllocated);
  const vy = new Float32Array(totalAllocated);
  const phase = new Float32Array(totalAllocated);
  const motion = new Float32Array(totalAllocated);
  const spring = new Float32Array(totalAllocated);
  const lumArr = new Float32Array(totalAllocated);
  const edgeArr = new Float32Array(totalAllocated);
  const size = new Uint8Array(totalAllocated);
  const tint = new Uint8Array(totalAllocated);

  const scaleX = targetWidth / sampleWidth;
  const scaleY = targetHeight / sampleHeight;

  const cdf = new Float32Array(candidates.length);
  let sum = 0;
  for (let i = 0; i < candidates.length; i++) {
    sum += weights[i];
    cdf[i] = sum;
  }

  const used = new Uint8Array(candidates.length);

  const writeScenePoint = (outIdx: number, candIndex: number) => {
    const pxIdx = candidates[candIndex];
    const px = pxIdx % sampleWidth;
    const py = (pxIdx - px) / sampleWidth;

    // Coordenada exata sem jitter aleatório para não embaçar textos e códigos finos
    const baseOx = px * scaleX;
    const baseOy = py * scaleY;

    ox[outIdx] = baseOx;
    oy[outIdx] = baseOy;

    // Entra diretamente assentada na imagem nítida pronta para reagir ao cursor
    x[outIdx] = baseOx;
    y[outIdx] = baseOy;

    phase[outIdx] = nextRand() * Math.PI * 2;
    motion[outIdx] = 0.1 + nextRand() * 0.16;
    spring[outIdx] = 0.085 + nextRand() * 0.025;

    const l = lumMap[pxIdx];
    const e = edgeMap[pxIdx];
    lumArr[outIdx] = l;
    edgeArr[outIdx] = e;
    size[outIdx] = 1;
    tint[outIdx] = nextRand() > 0.92 && (l > 0.45 || e > 0.4) ? 1 : 0;
  };

  // Passo 1: cobertura uniforme (~65%) preservando toda a cena sem buracos
  const stratifiedCount = Math.min(candidates.length, Math.floor(finalCount * 0.65));
  const step = candidates.length / stratifiedCount;
  for (let i = 0; i < stratifiedCount; i++) {
    const cIdx = Math.min(candidates.length - 1, Math.floor(i * step));
    used[cIdx] = 1;
    writeScenePoint(i, cIdx);
  }

  // Passo 2: adensamento sem repetição nos pontos de maior contraste e detalhe
  for (let i = stratifiedCount; i < finalCount; i++) {
    let lo = 0;
    let hi = candidates.length - 1;
    const target = nextRand() * sum;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    while (used[lo] === 1 && lo < candidates.length - 1) {
      lo++;
    }
    used[lo] = 1;
    writeScenePoint(i, lo);
  }

  // Passo 3: poeira luminosa sutil flutuando ao redor da composição
  for (let j = 0; j < dustCount; j++) {
    const outIdx = finalCount + j;
    const baseOx = nextRand() * targetWidth;
    const baseOy = nextRand() * targetHeight;
    ox[outIdx] = baseOx;
    oy[outIdx] = baseOy;
    x[outIdx] = baseOx;
    y[outIdx] = baseOy;
    phase[outIdx] = nextRand() * Math.PI * 2;
    motion[outIdx] = 5 + nextRand() * 10;
    spring[outIdx] = 0.032 + nextRand() * 0.02;
    lumArr[outIdx] = 0.32 + nextRand() * 0.42;
    edgeArr[outIdx] = 0;
    size[outIdx] = 1;
    tint[outIdx] = nextRand() > 0.85 ? 1 : 0;
  }

  return {
    count: finalCount,
    dustCount,
    ox,
    oy,
    x,
    y,
    vx,
    vy,
    phase,
    motion,
    spring,
    lum: lumArr,
    edge: edgeArr,
    size,
    tint,
  };
}
