/**
 * Imperative camera. Lives outside React: input + animation mutate it, and
 * subscribers (world transform, edges, minimap, LOD) are notified once per frame.
 */
export const camera = { x: 0, y: 0, z: 0.03 };
export const viewport = { w: window.innerWidth, h: window.innerHeight, insetRight: 0 };
export const MIN_Z = 0.012;
export const MAX_Z = 5;

type Sub = () => void;
const subs = new Set<Sub>();
let dirty = true;
let fly: null | { f: (t: number) => [number, number, number]; t0: number; dur: number; done?: () => void } = null;
const vel = { x: 0, y: 0 };
let zoomTarget: null | { z: number; sx: number; sy: number } = null;

export const subscribe = (fn: Sub) => {
  subs.add(fn);
  fn();
  return () => void subs.delete(fn);
};
export const invalidate = () => void (dirty = true);

type Box = { x0: number; y0: number; x1: number; y1: number; cx: number; cy: number; w: number; h: number };
/** The camera may not zoom out past `fit` (everything in view) nor drift away from `pan`. */
const limits: { fit: Box | null; pad: number; pan: Box | null } = { fit: null, pad: 0, pan: null };
export function setLimits(fit: Box, pad: number, pan: Box) {
  limits.fit = fit;
  limits.pad = pad;
  limits.pan = pan;
  dirty = true;
}
/** Smallest zoom allowed right now: the zoom at which the whole atlas fits. */
export function minZoom() {
  const b = limits.fit;
  if (!b) return MIN_Z;
  const W = viewport.w - viewport.insetRight, H = viewport.h;
  return Math.max(MIN_Z, Math.min(W / (b.w * (1 + limits.pad * 2)), H / (b.h * (1 + limits.pad * 2))));
}
const clampZ = (z: number) => Math.min(MAX_Z, Math.max(minZoom(), z));

/** Keep the view over the atlas: the centre may move only as far as the edges allow. */
function clampPan() {
  const b = limits.pan;
  if (!b) return;
  const hw = (viewport.w - viewport.insetRight) / 2 / camera.z, hh = viewport.h / 2 / camera.z;
  const fx = (lo: number, hi: number, c: number, v: number) => (lo > hi ? c : Math.min(hi, Math.max(lo, v)));
  const x = fx(b.x0 + hw, b.x1 - hw, b.cx, camera.x), y = fx(b.y0 + hh, b.y1 - hh, b.cy, camera.y);
  if (x !== camera.x || y !== camera.y) {
    if (x !== camera.x) vel.x = 0;
    if (y !== camera.y) vel.y = 0;
    camera.x = x;
    camera.y = y;
  }
}

/** Center of the usable area (excludes a docked right panel). */
const cx = () => (viewport.w - viewport.insetRight) / 2;
const cy = () => viewport.h / 2;

export const worldToScreen = (x: number, y: number) => ({
  x: (x - camera.x) * camera.z + cx(),
  y: (y - camera.y) * camera.z + cy(),
});
export const screenToWorld = (sx: number, sy: number) => ({
  x: camera.x + (sx - cx()) / camera.z,
  y: camera.y + (sy - cy()) / camera.z,
});

export function stop() {
  fly = null;
  zoomTarget = null;
  vel.x = vel.y = 0;
}

export function panBy(dsx: number, dsy: number) {
  fly = null;
  camera.x -= dsx / camera.z;
  camera.y -= dsy / camera.z;
  dirty = true;
}

export function setVelocity(vx: number, vy: number) {
  vel.x = vx;
  vel.y = vy;
}

/** Zoom toward a screen point, smoothed over a few frames. */
export function zoomAt(sx: number, sy: number, factor: number) {
  fly = null;
  const base = zoomTarget ? zoomTarget.z : camera.z;
  zoomTarget = { z: clampZ(base * factor), sx, sy };
}

function applyZoom(z: number, sx: number, sy: number) {
  const w = screenToWorld(sx, sy);
  camera.z = clampZ(z);
  camera.x = w.x - (sx - cx()) / camera.z;
  camera.y = w.y - (sy - cy()) / camera.z;
  dirty = true;
}

/* van Wijk & Nuij smooth zoom-pan interpolation (as popularised by d3-interpolate-zoom). */
function interpolateZoom(p0: [number, number, number], p1: [number, number, number]) {
  const rho = Math.SQRT2, rho2 = 2, rho4 = 4;
  const [ux0, uy0, w0] = p0, [ux1, uy1, w1] = p1;
  const dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy;
  let S: number;
  let f: (t: number) => [number, number, number];
  if (d2 < 1e-12) {
    S = Math.log(w1 / w0) / rho;
    f = (t) => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)];
  } else {
    const d1 = Math.sqrt(d2);
    const b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1);
    const b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
    const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
    S = (r1 - r0) / rho;
    f = (t) => {
      const s = t * S;
      const coshr0 = Math.cosh(r0);
      const u = (w0 / (rho2 * d1)) * (coshr0 * Math.tanh(rho * s + r0) - Math.sinh(r0));
      return [ux0 + u * dx, uy0 + u * dy, (w0 * coshr0) / Math.cosh(rho * s + r0)];
    };
  }
  return { f, duration: Math.abs(S) * 1000 * 0.9 };
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function flyTo(x: number, y: number, z: number, opts: { duration?: number; done?: () => void } = {}) {
  zoomTarget = null;
  vel.x = vel.y = 0;
  const W = viewport.w - viewport.insetRight;
  const zz = clampZ(z);
  const { f, duration } = interpolateZoom([camera.x, camera.y, W / camera.z], [x, y, W / zz]);
  fly = {
    f: (t) => {
      const [ux, uy, w] = f(t);
      return [ux, uy, W / w];
    },
    t0: performance.now(),
    dur: opts.duration ?? Math.min(2400, Math.max(650, duration)),
    done: opts.done,
  };
}

/** Fit a world-space box into the usable viewport. */
export function fitBox(b: { cx: number; cy: number; w: number; h: number }, pad = 0.12, maxZ = 1.4, instant = false) {
  const W = viewport.w - viewport.insetRight, H = viewport.h;
  const z = Math.min(maxZ, Math.min(W / (b.w * (1 + pad * 2)), H / (b.h * (1 + pad * 2))));
  if (instant) {
    camera.x = b.cx;
    camera.y = b.cy;
    camera.z = clampZ(z);
    dirty = true;
  } else flyTo(b.cx, b.cy, z);
}

export const isFlying = () => !!fly;

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(64, now - last);
  last = now;
  if (fly) {
    const t = Math.min(1, (now - fly.t0) / fly.dur);
    const [x, y, z] = fly.f(ease(t));
    camera.x = x;
    camera.y = y;
    camera.z = z;
    dirty = true;
    if (t >= 1) {
      const d = fly.done;
      fly = null;
      d?.();
    }
  } else {
    if (zoomTarget) {
      const k = 1 - Math.exp(-dt / 55);
      const z = camera.z + (zoomTarget.z - camera.z) * k;
      applyZoom(Math.abs(z - zoomTarget.z) < zoomTarget.z * 0.002 ? zoomTarget.z : z, zoomTarget.sx, zoomTarget.sy);
      if (camera.z === zoomTarget.z) zoomTarget = null;
    }
    if (Math.abs(vel.x) + Math.abs(vel.y) > 0.01) {
      camera.x -= (vel.x * dt) / camera.z;
      camera.y -= (vel.y * dt) / camera.z;
      const decay = Math.exp(-dt / 260);
      vel.x *= decay;
      vel.y *= decay;
      dirty = true;
    }
  }
  if (dirty) {
    dirty = false;
    if (!fly) {
      if (camera.z < minZoom()) camera.z = minZoom();
      clampPan();
    }
    subs.forEach((s) => s());
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.addEventListener('resize', () => {
  viewport.w = window.innerWidth;
  viewport.h = window.innerHeight;
  dirty = true;
});
