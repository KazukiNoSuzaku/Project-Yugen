/** Procedural raster toolkit for live specimens — no external images needed. */

export type RGB = [number, number, number];
export const rgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;

/** A lit still-life: sky gradient, sun, two spheres, floor with soft shadows. Returns luminance 0..1. */
export function lum(u: number, v: number, aspect: number) {
  let l = 0.92 - v * 0.62;
  const sx = (u - 0.2) * aspect, sy = v - 0.22;
  const sd = Math.hypot(sx, sy);
  l += Math.max(0, 1 - sd / 0.09) > 0 ? 0.25 : 0.12 * Math.exp(-sd * sd * 30);
  if (v > 0.74) {
    l = 0.52 - (v - 0.74) * 0.9;
    const shx = (u - 0.64) * aspect, shy = (v - 0.82) * 3.2;
    l -= 0.3 * Math.exp(-(shx * shx + shy * shy) * 18);
    const shx2 = (u - 0.27) * aspect, shy2 = (v - 0.81) * 4;
    l -= 0.25 * Math.exp(-(shx2 * shx2 + shy2 * shy2) * 50);
  }
  const sphere = (cx: number, cy: number, r: number) => {
    const dx = (u - cx) * aspect, dy = v - cy;
    const d = Math.hypot(dx, dy);
    if (d >= r) return -1;
    const nz = Math.sqrt(r * r - d * d) / r;
    const nx = dx / r, ny = dy / r;
    const L = [-0.55, -0.62, 0.56];
    const ln = Math.hypot(L[0], L[1], L[2]);
    const lam = Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / ln);
    return 0.06 + 0.82 * lam + 0.55 * Math.pow(lam, 28);
  };
  const a = sphere(0.64, 0.5, 0.29);
  if (a >= 0) l = a;
  const b = sphere(0.27, 0.66, 0.13);
  if (b >= 0) l = b;
  return Math.min(1, Math.max(0, l));
}

export function sceneBuffer(w: number, h: number) {
  const out = new Float32Array(w * h);
  const aspect = w / h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * w + x] = lum((x + 0.5) / w, (y + 0.5) / h, aspect);
  return out;
}

export function bayer(n: number): number[][] {
  let m = [[0]];
  while (m.length < n) {
    const s = m.length;
    const next: number[][] = Array.from({ length: s * 2 }, () => Array(s * 2).fill(0));
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        const v = m[y][x] * 4;
        next[y][x] = v;
        next[y][x + s] = v + 2;
        next[y + s][x] = v + 3;
        next[y + s][x + s] = v + 1;
      }
    m = next;
  }
  const N = n * n;
  return m.map((r) => r.map((v) => (v + 0.5) / N));
}

export const KERNELS: Record<string, { k: [number, number, number][]; div: number }> = {
  fs: { k: [[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]], div: 16 },
  atkinson: { k: [[1, 0, 1], [2, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [0, 2, 1]], div: 8 },
  jjn: {
    k: [[1, 0, 7], [2, 0, 5], [-2, 1, 3], [-1, 1, 5], [0, 1, 7], [1, 1, 5], [2, 1, 3], [-2, 2, 1], [-1, 2, 3], [0, 2, 5], [1, 2, 3], [2, 2, 1]],
    div: 48,
  },
  stucki: {
    k: [[1, 0, 8], [2, 0, 4], [-2, 1, 2], [-1, 1, 4], [0, 1, 8], [1, 1, 4], [2, 1, 2], [-2, 2, 1], [-1, 2, 2], [0, 2, 4], [1, 2, 2], [2, 2, 1]],
    div: 42,
  },
  sierra: { k: [[1, 0, 5], [2, 0, 3], [-2, 1, 2], [-1, 1, 4], [0, 1, 5], [1, 1, 4], [2, 1, 2], [-1, 2, 2], [0, 2, 3], [1, 2, 2]], div: 32 },
};

export type Algo = 'threshold' | 'bayer2' | 'bayer4' | 'bayer8' | 'random' | keyof typeof KERNELS;

/** Quantise luminance into `levels` indices using the given algorithm. */
export function dither(src: Float32Array, w: number, h: number, algo: Algo, levels = 2) {
  const q = levels - 1;
  const out = new Uint8Array(w * h);
  if (algo === 'threshold' || algo === 'random') {
    for (let i = 0; i < src.length; i++) {
      const t = algo === 'random' ? Math.random() - 0.5 : 0;
      out[i] = Math.max(0, Math.min(q, Math.round(src[i] * q + t)));
    }
    return out;
  }
  if (algo.startsWith('bayer')) {
    const n = +algo.slice(5);
    const m = bayer(n);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        out[i] = Math.max(0, Math.min(q, Math.floor(src[i] * q + m[y % n][x % n])));
      }
    return out;
  }
  const { k, div } = KERNELS[algo];
  const buf = Float32Array.from(src);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const v = buf[i];
      const idx = Math.max(0, Math.min(q, Math.round(v * q)));
      out[i] = idx;
      const err = v - idx / q;
      for (const [dx, dy, wt] of k) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || xx >= w || yy >= h) continue;
        buf[yy * w + xx] += (err * wt) / div;
      }
    }
  return out;
}

export function paintIndexed(ctx: CanvasRenderingContext2D, idx: Uint8Array, w: number, h: number, palette: RGB[]) {
  const img = ctx.createImageData(w, h);
  for (let i = 0; i < idx.length; i++) {
    const c = palette[idx[i]];
    img.data[i * 4] = c[0];
    img.data[i * 4 + 1] = c[1];
    img.data[i * 4 + 2] = c[2];
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

export function paintRamp(ctx: CanvasRenderingContext2D, src: Float32Array, w: number, h: number, stops: RGB[]) {
  const img = ctx.createImageData(w, h);
  const n = stops.length - 1;
  for (let i = 0; i < src.length; i++) {
    const t = Math.min(0.9999, Math.max(0, src[i])) * n;
    const j = Math.floor(t), f = t - j;
    const a = stops[j], b = stops[Math.min(n, j + 1)];
    img.data[i * 4] = a[0] + (b[0] - a[0]) * f;
    img.data[i * 4 + 1] = a[1] + (b[1] - a[1]) * f;
    img.data[i * 4 + 2] = a[2] + (b[2] - a[2]) * f;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}

/** AM halftone: rotated dot screen sized by darkness. */
export function halftone(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  o: { cell: number; angle: number; ink: string; field?: (u: number, v: number) => number; ox?: number; oy?: number; gain?: number },
) {
  const aspect = w / h;
  const field = o.field ?? ((u: number, v: number) => lum(u, v, aspect));
  const ca = Math.cos(o.angle), sa = Math.sin(o.angle);
  const R = Math.hypot(w, h);
  ctx.fillStyle = o.ink;
  for (let gy = -R; gy < R; gy += o.cell)
    for (let gx = -R; gx < R; gx += o.cell) {
      const x = w / 2 + gx * ca - gy * sa + (o.ox ?? 0);
      const y = h / 2 + gx * sa + gy * ca + (o.oy ?? 0);
      if (x < -o.cell || y < -o.cell || x > w + o.cell || y > h + o.cell) continue;
      const d = 1 - field(Math.min(1, Math.max(0, x / w)), Math.min(1, Math.max(0, y / h)));
      const r = Math.sqrt(Math.max(0, d * (o.gain ?? 1))) * o.cell * 0.62;
      if (r < 0.25) continue;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
}

/* ── noise */
const perm = (() => {
  const p = Array.from({ length: 256 }, (_, i) => i);
  let s = 1337;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }
  return [...p, ...p];
})();
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (h: number, x: number, y: number) => {
  const g = h & 7;
  const u = g < 4 ? x : y, v = g < 4 ? y : x;
  return ((g & 1) ? -u : u) + ((g & 2) ? -2 * v : 2 * v);
};
export function perlin(x: number, y: number) {
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
  x -= Math.floor(x);
  y -= Math.floor(y);
  const u = fade(x), v = fade(y);
  const a = perm[X] + Y, b = perm[X + 1] + Y;
  const l1 = grad(perm[a], x, y) + u * (grad(perm[b], x - 1, y) - grad(perm[a], x, y));
  const l2 = grad(perm[a + 1], x, y - 1) + u * (grad(perm[b + 1], x - 1, y - 1) - grad(perm[a + 1], x, y - 1));
  return (l1 + v * (l2 - l1)) * 0.35 + 0.5;
}
export function fbm(x: number, y: number, oct = 5) {
  let v = 0, a = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    v += a * perlin(x * f, y * f);
    norm += a;
    a *= 0.5;
    f *= 2.02;
  }
  return v / norm;
}
export function warp(x: number, y: number) {
  const qx = fbm(x, y, 4), qy = fbm(x + 5.2, y + 1.3, 4);
  const rx = fbm(x + 4 * qx + 1.7, y + 4 * qy + 9.2, 4), ry = fbm(x + 4 * qx + 8.3, y + 4 * qy + 2.8, 4);
  return fbm(x + 4 * rx, y + 4 * ry, 4);
}

export function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
