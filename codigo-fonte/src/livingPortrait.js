// ===== LIVING PORTRAIT ENGINE FOR DREY =====
// Exclusively provides two features on Drey's high-resolution original photograph:
// 1. Natural simultaneous blinking with curved anatomical eyelid motion inside the glasses frame.
// 2. Elastic localized skin pulling/stretching on mouse or touch drag with smooth spring recovery.

export function initLivingPortrait(photoUrl = './assets/aistudio/drey_personagem_8fe0216c.png') {
  if (typeof window === 'undefined') return () => {};
  if (window.__faceEngineCleanup) {
    window.__faceEngineCleanup();
  }

  const wrap = document.getElementById('magnetWrap');
  const canvas = document.getElementById('faceGl');
  const fallback = document.getElementById('faceFallback');
  if (!wrap || !canvas) return () => {};

  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
  });
  if (!gl) {
    if (fallback) {
      fallback.style.visibility = 'visible';
      fallback.style.mixBlendMode = 'lighten';
    }
    return () => {};
  }

  const OVER = 1.65;
  const N = 72;
  const M = N + 1;
  const SPAN = OVER / N;
  const ORIGIN = 0.5 - OVER / 2;

  const WOBBLE = 2.35 * 2 * Math.PI;
  const REACH = 0.086 / SPAN;
  const C = REACH * WOBBLE;
  const GAMMA = 2 * 0.16 * WOBBLE;
  const NU = 0.2 * C;

  const VS = `
    attribute vec2 a, d;
    attribute float s;
    varying vec2 vUv;
    varying float vS;
    uniform float overS;

    void main() {
      vUv = a;
      vS = s;
      vec2 p = a + d;
      gl_Position = vec4(vec2(p.x - 0.5, 0.5 - p.y) * 2.0 / overS, 0.0, 1.0);
    }
  `;

  // Calibrated from pixel scan of public/assets/aistudio/drey_personagem_8fe0216c.png (1254x1254):
  // Left eye opening: (0.405, 0.459), Right eye opening: (0.614, 0.461)
  // Top glasses rim: y~0.425, Upper lid skin fold: y~0.441..0.448
  const FS = `
    precision highp float;
    varying vec2 vUv;
    varying float vS;
    uniform sampler2D portraitTex;
    uniform float blink;

    vec4 sampleFace(vec2 uv) {
      if (uv.x <= 0.002 || uv.y <= 0.002 || uv.x >= 0.998 || uv.y >= 0.998) return vec4(0.0);
      return texture2D(portraitTex, uv);
    }

    vec3 applyAnatomicalBlink(vec2 baseUv, vec3 baseRgb, vec2 eyeCenter, float bAmt) {
      if (bAmt <= 0.004) return baseRgb;

      vec2 rel = baseUv - eyeCenter;
      float nx = rel.x / 0.046;
      if (abs(nx) >= 1.0) return baseRgb;

      // Almond contour of Drey's eye socket strictly below the 0.425 metallic glasses rim
      float arch = nx * nx;
      float topY = -0.0125 + arch * 0.0058;
      float botY =  0.0132 - arch * 0.0052;

      if (rel.y < topY - 0.0035 || rel.y > botY + 0.0035) return baseRgb;

      float horizMask = 1.0 - smoothstep(0.76, 1.0, abs(nx));
      float vertMask = smoothstep(topY - 0.0035, topY + 0.001, rel.y) *
                       (1.0 - smoothstep(botY - 0.001, botY + 0.0035, rel.y));
      float socketMask = horizMask * vertMask;
      if (socketMask <= 0.002) return baseRgb;

      float closeAmt = clamp(bAmt, 0.0, 1.0);
      // Natural eyelid mechanics: upper lid travels ~82% downward, lower lid rises ~18%
      float creaseY = mix(topY, botY, 0.82);
      float lidLineY = mix(topY - 0.0015, creaseY, closeAmt);
      float botLineY = mix(botY + 0.0015, creaseY, closeAmt);

      vec3 eyeResult = baseRgb;

      // Subtle micro-compression of the remaining open eye gap
      float inGap = smoothstep(lidLineY - 0.001, lidLineY + 0.002, rel.y) *
                    (1.0 - smoothstep(botLineY - 0.002, botLineY + 0.001, rel.y));
      if (inGap > 0.01) {
        vec2 sqUv = vec2(baseUv.x, eyeCenter.y + mix(rel.y, (rel.y - lidLineY) * 0.65, closeAmt * 0.35));
        vec3 gapCol = sampleFace(sqUv).rgb;
        // Soft natural lash shadow cast right beneath the descending upper eyelid
        float lashShadow = exp(-max(0.0, rel.y - lidLineY) / 0.0038) * 0.32 * closeAmt;
        eyeResult = mix(eyeResult, gapCol * (1.0 - lashShadow), inGap);
      }

      // Descending upper eyelid carrying Drey's clean upper-lid skin texture (avoiding dark lash/crease lines)
      float upperCover = (1.0 - smoothstep(lidLineY - 0.0016, lidLineY + 0.0014, rel.y)) *
                         smoothstep(topY - 0.0035, topY + 0.0015, rel.y);
      if (upperCover > 0.005) {
        float distAbove = max(0.0, lidLineY - rel.y);
        float skinY1 = clamp(eyeCenter.y - 0.0160 - distAbove * 0.10, eyeCenter.y - 0.0185, eyeCenter.y - 0.0148);
        float skinY2 = clamp(eyeCenter.y - 0.0235 - distAbove * 0.08, eyeCenter.y - 0.0265, eyeCenter.y - 0.0220);
        vec3 upperSkin = mix(sampleFace(vec2(baseUv.x, skinY1)).rgb, sampleFace(vec2(baseUv.x, skinY2)).rgb, 0.38);
        // Gentle natural curvature shading across the closed upper eyelid
        float lidShade = 1.0 - smoothstep(0.0, 0.018, distAbove) * 0.07;
        eyeResult = mix(eyeResult, upperSkin * lidShade, upperCover);
      }

      // Gently rising lower eyelid skin (~18% travel, sampled cleanly below lower lashes)
      float lowerCover = smoothstep(botLineY - 0.0014, botLineY + 0.0016, rel.y) *
                         (1.0 - smoothstep(botY - 0.001, botY + 0.0035, rel.y));
      if (lowerCover > 0.005) {
        float lowSkinY = clamp(eyeCenter.y + 0.0180 + (rel.y - botY) * 0.25, eyeCenter.y + 0.0168, eyeCenter.y + 0.0220);
        vec3 lowerSkin = sampleFace(vec2(baseUv.x, lowSkinY)).rgb;
        eyeResult = mix(eyeResult, lowerSkin, lowerCover);
      }

      // Crisp natural dark-brown eyelash rim along the descending edge
      float lashLine = exp(-pow((rel.y - lidLineY) / 0.0017, 2.0)) * horizMask;
      eyeResult = mix(eyeResult, vec3(0.055, 0.032, 0.028), lashLine * smoothstep(0.05, 0.35, closeAmt) * 0.78);

      return mix(baseRgb, eyeResult, socketMask);
    }

    void main() {
      if (vUv.x <= 0.002 || vUv.y <= 0.002 || vUv.x >= 0.998 || vUv.y >= 0.998) {
        gl_FragColor = vec4(0.0);
        return;
      }

      vec4 c = sampleFace(vUv);
      if (c.a < 0.005) {
        gl_FragColor = vec4(0.0);
        return;
      }

      vec3 rgb = c.rgb;
      vec2 lEye = vec2(0.405, 0.459);
      vec2 rEye = vec2(0.614, 0.461);

      rgb = applyAnatomicalBlink(vUv, rgb, lEye, blink);
      rgb = applyAnatomicalBlink(vUv, rgb, rEye, blink);

      // Soft edge fade on all 4 sides so zero square border or bar appears over hero text
      float topFade = smoothstep(0.012, 0.052, vUv.y);
      float bottomFade = 1.0 - smoothstep(0.88, 0.985, vUv.y);
      float radialX = abs(vUv.x - 0.5) * 2.0;
      float sideFade = 1.0 - smoothstep(0.86, 0.98, radialX);
      float edgeFade = topFade * bottomFade * sideFade;
      float alpha = c.a * edgeFade;

      gl_FragColor = vec4(rgb * vS * edgeFade, alpha);
    }
  `;

  const compileShader = (type, src) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
    }
    return shader;
  };

  const vShader = compileShader(gl.VERTEX_SHADER, VS);
  const fShader = compileShader(gl.FRAGMENT_SHADER, FS);
  const program = gl.createProgram();
  gl.attachShader(program, vShader);
  gl.attachShader(program, fShader);
  gl.linkProgram(program);
  gl.useProgram(program);

  const uOverS = gl.getUniformLocation(program, 'overS');
  const uBlink = gl.getUniformLocation(program, 'blink');
  const uPortraitTex = gl.getUniformLocation(program, 'portraitTex');
  gl.uniform1f(uOverS, OVER);
  gl.uniform1i(uPortraitTex, 0);

  // Reusable mesh buffers (zero per-frame allocations)
  const count = M * M;
  const ux = new Float32Array(count);
  const uy = new Float32Array(count);
  const vx = new Float32Array(count);
  const vy = new Float32Array(count);
  const rest = new Float32Array(count * 2);
  const dyn = new Float32Array(count * 3);
  const sx = new Float32Array(count);
  const sy = new Float32Array(count);
  const restX = new Float32Array(count);
  const restY = new Float32Array(count);

  for (let j = 0, k = 0; j < M; j++) {
    for (let i = 0; i < M; i++) {
      const rx = ORIGIN + i * SPAN;
      const ry = ORIGIN + j * SPAN;
      rest[k * 2] = rx;
      rest[k * 2 + 1] = ry;
      restX[k] = rx;
      restY[k] = ry;
      k++;
    }
  }

  const idx = new Uint16Array(N * N * 6);
  for (let j = 0, k = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const a = j * M + i;
      const b = a + 1;
      const c = a + M;
      const d = c + 1;
      idx[k++] = a;
      idx[k++] = c;
      idx[k++] = b;
      idx[k++] = b;
      idx[k++] = c;
      idx[k++] = d;
    }
  }

  const restBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, restBuf);
  gl.bufferData(gl.ARRAY_BUFFER, rest, gl.STATIC_DRAW);
  const aa = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(aa);
  gl.vertexAttribPointer(aa, 2, gl.FLOAT, false, 0, 0);

  const dynBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  gl.bufferData(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW);
  const ad = gl.getAttribLocation(program, 'd');
  const as = gl.getAttribLocation(program, 's');
  gl.enableVertexAttribArray(ad);
  gl.vertexAttribPointer(ad, 2, gl.FLOAT, false, 12, 0);
  gl.enableVertexAttribArray(as);
  gl.vertexAttribPointer(as, 1, gl.FLOAT, false, 12, 8);

  const idxBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  // Prevents mesh folding/tearing during elastic pulls
  const GAP = SPAN * 0.34;
  const lineA = new Float32Array(M);
  const lineB = new Float32Array(M);
  const lineP = new Float32Array(M);

  function order(start, stride, field, base) {
    for (let i = 0; i < M; i++) {
      const k = start + i * stride;
      lineP[i] = base[k] + field[k];
    }
    lineA[0] = lineP[0];
    for (let i = 1; i < M; i++) lineA[i] = Math.max(lineP[i], lineA[i - 1] + GAP);
    lineB[N] = lineP[N];
    for (let i = N - 1; i >= 0; i--) lineB[i] = Math.min(lineP[i], lineB[i + 1] - GAP);
    for (let i = 0; i < M; i++) {
      const k = start + i * stride;
      field[k] = (lineA[i] + lineB[i]) / 2 - base[k];
    }
  }

  function untangle() {
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < M; j++) order(j * M, 1, sx, restX);
      for (let i = 0; i < M; i++) order(i, M, sy, restY);
    }
  }

  // Anchors neck, top hair crown, and glasses rim so only localized cheek/lower-face skin stretches
  function faceMobility(u, v) {
    const neckAnchor = 1 - Math.max(0, Math.min(1, (v - 0.72) / 0.12));
    const hairAnchor = Math.max(0, Math.min(1, (v - 0.28) / 0.14));
    const glassesStability = 1 - 0.68 * Math.exp(-((v - 0.459) * (v - 0.459)) / 0.0020);
    return Math.max(0, Math.min(1, neckAnchor * hairAnchor * glassesStability));
  }

  let brush = null;
  function takeHold(u, v, radius = 0.18) {
    const list = [];
    for (let k = 0; k < count; k++) {
      const rx = restX[k] + ux[k];
      const ry = restY[k] + uy[k];
      const dx = rx - u;
      const dy = ry - v;
      const w = Math.exp(-(dx * dx + dy * dy) / (radius * radius)) * faceMobility(rx, ry);
      if (w > 0.015) list.push([k, w, ux[k], uy[k]]);
    }
    brush = { u, v, list, px: 0, py: 0, tx: 0, ty: 0 };
  }

  const H = 1 / 240;
  let simLeft = 0;
  function step(dt) {
    const c2 = C * C;
    const wo2 = WOBBLE * WOBBLE;
    for (let j = 1; j < N; j++) {
      for (let i = 1; i < N; i++) {
        const k = j * M + i;
        const l = k - 1;
        const r = k + 1;
        const t = k - M;
        const b = k + M;
        const lx = ux[l] + ux[r] + ux[t] + ux[b] - 4 * ux[k];
        const ly = uy[l] + uy[r] + uy[t] + uy[b] - 4 * uy[k];
        const lvx = vx[l] + vx[r] + vx[t] + vx[b] - 4 * vx[k];
        const lvy = vy[l] + vy[r] + vy[t] + vy[b] - 4 * vy[k];
        vx[k] += (c2 * lx - wo2 * ux[k] - GAMMA * vx[k] + NU * lvx) * dt;
        vy[k] += (c2 * ly - wo2 * uy[k] - GAMMA * vy[k] + NU * lvy) * dt;
      }
    }
    if (brush) {
      for (const [k, w, u0, v0] of brush.list) {
        const K = 3200 * w;
        const D = 88 * w;
        vx[k] += ((u0 + brush.px * w - ux[k]) * K - vx[k] * D) * dt;
        vy[k] += ((v0 + brush.py * w - uy[k]) * K - vy[k] * D) * dt;
      }
    }
    for (let k = 0; k < count; k++) {
      ux[k] += vx[k] * dt;
      uy[k] += vy[k] * dt;
    }
  }

  // Border flood-fill cutout at native portrait resolution (up to 2048px) for maximum clarity
  let alphaMap = null;
  let portraitTex = null;
  const alphaSize = 128;

  function buildCutoutTexture(img) {
    const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
    const texSize = Math.min(2048, maxTex, Math.max(img.naturalWidth || 1254, img.naturalHeight || 1254));
    const off = document.createElement('canvas');
    off.width = texSize;
    off.height = texSize;
    const ctx = off.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, texSize, texSize);

    const imgData = ctx.getImageData(0, 0, texSize, texSize);
    const data = imgData.data;
    const total = texSize * texSize;
    const bgMask = new Uint8Array(total);
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const isNearBlack = (p) => {
      const o = p * 4;
      return Math.max(data[o], data[o + 1], data[o + 2]) < 24;
    };

    for (let x = 0; x < texSize; x++) {
      const top = x;
      const bot = (texSize - 1) * texSize + x;
      if (!visited[top] && isNearBlack(top)) { visited[top] = 1; queue[tail++] = top; }
      if (!visited[bot] && isNearBlack(bot)) { visited[bot] = 1; queue[tail++] = bot; }
    }
    for (let y = 1; y < texSize - 1; y++) {
      const left = y * texSize;
      const right = y * texSize + (texSize - 1);
      if (!visited[left] && isNearBlack(left)) { visited[left] = 1; queue[tail++] = left; }
      if (!visited[right] && isNearBlack(right)) { visited[right] = 1; queue[tail++] = right; }
    }

    while (head < tail) {
      const p = queue[head++];
      bgMask[p] = 1;
      const x = p % texSize;
      const y = (p / texSize) | 0;
      if (x > 0 && !visited[p - 1] && isNearBlack(p - 1)) { visited[p - 1] = 1; queue[tail++] = p - 1; }
      if (x + 1 < texSize && !visited[p + 1] && isNearBlack(p + 1)) { visited[p + 1] = 1; queue[tail++] = p + 1; }
      if (y > 0 && !visited[p - texSize] && isNearBlack(p - texSize)) { visited[p - texSize] = 1; queue[tail++] = p - texSize; }
      if (y + 1 < texSize && !visited[p + texSize] && isNearBlack(p + texSize)) { visited[p + texSize] = 1; queue[tail++] = p + texSize; }
    }

    for (let y = 0; y < texSize; y++) {
      for (let x = 0; x < texSize; x++) {
        const p = y * texSize + x;
        if (bgMask[p]) {
          data[p * 4 + 3] = 0;
        } else if (x > 0 && x < texSize - 1 && y > 0 && y < texSize - 1) {
          let bgN = 0;
          if (bgMask[p - 1]) bgN++;
          if (bgMask[p + 1]) bgN++;
          if (bgMask[p - texSize]) bgN++;
          if (bgMask[p + texSize]) bgN++;
          if (bgN > 0) {
            const lum = Math.max(data[p * 4], data[p * 4 + 1], data[p * 4 + 2]);
            data[p * 4 + 3] = Math.round(Math.min(255, Math.max(0, (lum - 8) * 6)) * (1 - bgN * 0.14));
          }
        } else {
          data[p * 4 + 3] = 0;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);

    const hitCanvas = document.createElement('canvas');
    hitCanvas.width = alphaSize;
    hitCanvas.height = alphaSize;
    const hitCtx = hitCanvas.getContext('2d', { willReadFrequently: true });
    hitCtx.drawImage(off, 0, 0, alphaSize, alphaSize);
    alphaMap = hitCtx.getImageData(0, 0, alphaSize, alphaSize).data;

    portraitTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, portraitTex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  // Initialize shading attribute to 1.0 at rest
  for (let k = 0; k < count; k++) {
    dyn[k * 3 + 2] = 1;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn);

  let ready = false;
  let destroyed = false;
  let rafId = 0;
  let visible = true;
  let last = performance.now();
  let meshActive = false;

  let onHead = false;
  let pressed = false;
  let nextBlink = performance.now() + 2100;
  let blinkStart = -1;
  let blinkDur = 195;

  let cachedRect = null;
  let rectDirty = true;
  const markRectDirty = () => {
    rectDirty = true;
  };
  const getCanvasRect = () => {
    if (rectDirty || !cachedRect) {
      cachedRect = canvas.getBoundingClientRect();
      rectDirty = false;
    }
    return cachedRect;
  };

  // Natural C1-continuous asymmetric human blink envelope: brisk snap down (~34%), tiny hold (~10%), silky lift (~56%)
  function evaluateHumanBlink(elapsed, totalDur) {
    const t = Math.max(0, Math.min(1, elapsed / totalDur));
    if (t < 0.34) {
      const k = t / 0.34;
      return k * k * (3 - 2 * k);
    }
    if (t < 0.44) {
      return 1;
    }
    const k = (t - 0.44) / 0.56;
    return 0.5 * (1 + Math.cos(Math.PI * Math.pow(k, 0.85)));
  }

  const toUv = (x, y) => {
    const r = getCanvasRect();
    if (!r.width || !r.height) return [0.5, 0.5];
    return [
      ((x - r.left) / r.width - 0.5) * OVER + 0.5,
      ((y - r.top) / r.height - 0.5) * OVER + 0.5,
    ];
  };

  const solid = (u, v) =>
    alphaMap &&
    u >= 0 &&
    v >= 0 &&
    u < 1 &&
    v < 1 &&
    alphaMap[((v * alphaSize) | 0) * alphaSize * 4 + ((u * alphaSize) | 0) * 4 + 3] > 20;

  const isPullableFace = (u, v) => solid(u, v) && v >= 0.34 && v <= 0.80;

  const syncCanvasSize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const b = canvas.getBoundingClientRect();
    cachedRect = b;
    rectDirty = false;
    if (!b.width || !b.height) return;
    const targetW = Math.round(b.width * dpr);
    const targetH = Math.round(b.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
  };

  const onPointerMove = (e) => {
    const [pu, pv] = toUv(e.clientX, e.clientY);
    onHead = isPullableFace(pu, pv);
    const nextCursor = pressed ? 'grabbing' : onHead ? 'grab' : '';
    if (wrap.style.cursor !== nextCursor) {
      wrap.style.cursor = nextCursor;
    }

    if (pressed && brush) {
      let px = pu - brush.u;
      let py = pv - brush.v;
      const L = Math.hypot(px, py);
      const lim = 0.24;
      if (L > 0) {
        const k = (lim * (1 - Math.exp(-L / lim))) / L;
        px *= k;
        py *= k;
      }
      brush.tx = px;
      brush.ty = py;
      meshActive = true;
    }
  };

  const onTouchStart = (e) => {
    markRectDirty();
    const t = e.touches[0];
    if (!t) return;
    const [u, v] = toUv(t.clientX, t.clientY);
    if (isPullableFace(u, v)) {
      e.preventDefault();
    }
  };

  const onPointerDown = (e) => {
    markRectDirty();
    const [u, v] = toUv(e.clientX, e.clientY);
    if (!isPullableFace(u, v)) return;
    pressed = true;
    meshActive = true;
    takeHold(u, v, 0.18);
    wrap.style.cursor = 'grabbing';
    try {
      wrap.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (e.pointerType !== 'touch') e.preventDefault();
  };

  const onRelease = () => {
    if (!pressed) return;
    pressed = false;
    brush = null;
    meshActive = true;
    wrap.style.cursor = onHead ? 'grab' : '';
  };

  const onWrapPointerLeave = () => {
    if (!pressed) {
      onHead = false;
      wrap.style.cursor = '';
    }
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('scroll', markRectDirty, { passive: true });
  wrap.addEventListener('touchstart', onTouchStart, { passive: false });
  wrap.addEventListener('pointerdown', onPointerDown);
  wrap.addEventListener('pointerleave', onWrapPointerLeave);
  window.addEventListener('pointerup', onRelease);
  window.addEventListener('pointercancel', onRelease);

  const io = new IntersectionObserver(
    (entries) => {
      const nextVis = entries[0]?.isIntersecting ?? true;
      if (nextVis && !visible) {
        markRectDirty();
      }
      visible = nextVis;
    },
    { threshold: 0 }
  );
  io.observe(canvas);

  const ro = new ResizeObserver(syncCanvasSize);
  ro.observe(canvas);
  syncCanvasSize();

  function frame(now) {
    if (destroyed) return;
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;
    if (!ready || !visible || document.visibilityState === 'hidden') return;

    // 1. Natural simultaneous blinking with organic eyelid curve & varied intervals
    let blinkWeight = 0;
    if (blinkStart < 0 && now > nextBlink) {
      blinkStart = now;
      const roll = Math.random();
      blinkDur = roll < 0.22 ? 255 : roll > 0.78 ? 165 : 195;
      const isDouble = roll > 0.86;
      nextBlink = now + (isDouble ? 330 : 2100 + Math.random() * 3400);
    }
    if (blinkStart >= 0) {
      const el = now - blinkStart;
      if (el < blinkDur) {
        blinkWeight = evaluateHumanBlink(el, blinkDur);
      } else {
        blinkStart = -1;
      }
    }

    // 2. 240Hz soft-mesh physics only while stretched or settling back to rest
    if (meshActive) {
      if (brush) {
        const follow = 1 - Math.exp(-36 * dt);
        brush.px += (brush.tx - brush.px) * follow;
        brush.py += (brush.ty - brush.py) * follow;
      }
      simLeft += dt;
      let steps = 0;
      while (simLeft >= H && steps < 12) {
        step(H);
        simLeft -= H;
        steps++;
      }
      if (steps === 12) simLeft = 0;

      let stillMoving = Boolean(brush);
      if (!stillMoving) {
        for (let k = 0; k < count; k++) {
          if (
            Math.abs(ux[k]) > 1e-4 ||
            Math.abs(uy[k]) > 1e-4 ||
            Math.abs(vx[k]) > 1e-3 ||
            Math.abs(vy[k]) > 1e-3
          ) {
            stillMoving = true;
            break;
          }
        }
      }

      if (!stillMoving) {
        ux.fill(0);
        uy.fill(0);
        vx.fill(0);
        vy.fill(0);
        sx.fill(0);
        sy.fill(0);
        simLeft = 0;
        for (let k = 0, o = 0; k < count; k++) {
          dyn[o++] = 0;
          dyn[o++] = 0;
          dyn[o++] = 1;
        }
        meshActive = false;
      } else {
        for (let j = 0; j < M; j++) {
          for (let i = 0; i < M; i++) {
            const k = j * M + i;
            const edge = i === 0 || j === 0 || i === N || j === N;
            sx[k] = edge ? ux[k] : (ux[k] * 4 + ux[k - 1] + ux[k + 1] + ux[k - M] + ux[k + M]) / 8;
            sy[k] = edge ? uy[k] : (uy[k] * 4 + uy[k - 1] + uy[k + 1] + uy[k - M] + uy[k + M]) / 8;
          }
        }
        untangle();

        for (let k = 0, o = 0; k < count; k++) {
          dyn[o++] = sx[k];
          dyn[o++] = sy[k];
          const r = k % M;
          const c = (k / M) | 0;
          let sh = 1;
          if (r > 0 && r < N && c > 0 && c < N) {
            sh = Math.max(0.88, Math.min(1.14, 1 - (sx[k + 1] - sx[k - 1] + (sy[k + M] - sy[k - M])) * 1.6));
          }
          dyn[o++] = sh;
        }
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn);
    }

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uBlink, blinkWeight);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (destroyed) return;
    syncCanvasSize();
    buildCutoutTexture(img);
    if (fallback) fallback.style.visibility = 'hidden';
    ready = true;
    last = performance.now();
    rafId = requestAnimationFrame(frame);
  };
  img.onerror = () => {
    if (destroyed) return;
    if (fallback) {
      fallback.style.visibility = 'visible';
      fallback.style.mixBlendMode = 'lighten';
    }
  };
  img.src = photoUrl;

  const cleanup = () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('scroll', markRectDirty);
    wrap.removeEventListener('touchstart', onTouchStart);
    wrap.removeEventListener('pointerdown', onPointerDown);
    wrap.removeEventListener('pointerleave', onWrapPointerLeave);
    window.removeEventListener('pointerup', onRelease);
    window.removeEventListener('pointercancel', onRelease);
    io.disconnect();
    ro.disconnect();
    wrap.style.cursor = '';
    if (fallback) fallback.style.visibility = 'hidden';
    try {
      if (portraitTex) gl.deleteTexture(portraitTex);
      gl.deleteBuffer(restBuf);
      gl.deleteBuffer(dynBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteShader(vShader);
      gl.deleteShader(fShader);
      gl.deleteProgram(program);
    } catch {
      // ignore cleanup errors if context was lost
    }
  };

  window.__faceEngineCleanup = cleanup;
  return cleanup;
}
