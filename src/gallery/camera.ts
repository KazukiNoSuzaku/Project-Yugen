import { END_Z, START_Z } from './space';

/** Imperative camera for the corridor; React never re-renders on motion. */
export const cam = { x: 0, y: 0, z: START_Z - 1600, mx: 0, my: 0 };
const target = { x: 0, y: 0, z: START_Z };
let tween: null | { from: typeof target; to: typeof target; t0: number; dur: number; done?: () => void } = null;

type Sub = () => void;
const subs = new Set<Sub>();
export const subscribe = (fn: Sub) => {
  subs.add(fn);
  fn();
  return () => void subs.delete(fn);
};

export const MIN_Z = START_Z - 200;
export const MAX_Z = END_Z;
const clampZ = (z: number) => Math.min(MAX_Z, Math.max(MIN_Z, z));
const PAN = 700;
const clampP = (v: number) => Math.min(PAN, Math.max(-PAN, v));

/** Scroll / keys: travel along the corridor. */
export function travel(dz: number) {
  if (tween) {
    target.x = cam.x;
    target.y = cam.y;
    target.z = cam.z;
    tween = null;
  }
  target.z = clampZ(target.z + dz);
}
/** Drag: drift sideways within the corridor. */
export function drift(dx: number, dy: number) {
  tween = null;
  target.x = clampP(target.x + dx);
  target.y = clampP(target.y + dy);
}
export function look(mx: number, my: number) {
  cam.mx = mx;
  cam.my = my;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Glide to a standpoint; long hops take longer but never drag. */
export function flyTo(to: { x: number; y: number; z: number }, done?: () => void) {
  const dest = { x: clampP(to.x), y: clampP(to.y), z: clampZ(to.z) };
  const dist = Math.abs(dest.z - cam.z);
  tween = { from: { x: cam.x, y: cam.y, z: cam.z }, to: dest, t0: performance.now(), dur: Math.min(2600, 700 + Math.sqrt(dist) * 9), done };
  Object.assign(target, dest);
}
export const isFlying = () => !!tween;

/** Snap without animation (deep links). */
export function jump(to: { x: number; y: number; z: number }) {
  tween = null;
  Object.assign(target, { x: clampP(to.x), y: clampP(to.y), z: clampZ(to.z) });
  Object.assign(cam, target);
}

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(64, now - last);
  last = now;
  if (tween) {
    const t = Math.min(1, (now - tween.t0) / tween.dur);
    const e = ease(t);
    cam.x = tween.from.x + (tween.to.x - tween.from.x) * e;
    cam.y = tween.from.y + (tween.to.y - tween.from.y) * e;
    cam.z = tween.from.z + (tween.to.z - tween.from.z) * e;
    if (t >= 1) {
      const d = tween.done;
      tween = null;
      d?.();
    }
  } else {
    const k = 1 - Math.exp(-dt / 140);
    cam.x += (target.x - cam.x) * k;
    cam.y += (target.y - cam.y) * k;
    cam.z += (target.z - cam.z) * k;
  }
  subs.forEach((s) => s());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
