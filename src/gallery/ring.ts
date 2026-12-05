import { pillars } from '../data/graph';
import { useStore } from '../store';
import { cam, subscribe } from './camera';

/**
 * The prologue carousel: the seven pillars (tier 1) stand on a ring in front
 * of the corridor. It turns in whole steps; the panel facing the camera is
 * "front", and entering it flies through the panel into its chapter.
 */
export const N = pillars.length;
export const STEP = 360 / N;
export const RING_R = 1250;
export const RING_FRONT = -900; // z of the front panel (500 ahead of the start)
export const RING_CZ = RING_FRONT + RING_R; // z of the ring's axis

export const ring = { rot: 0, target: 0 };
let lastInput = 0;
let lastStep = 0;
const subs = new Set<(i: number) => void>();

const mod = (a: number, n: number) => ((a % n) + n) % n;
export const frontIndex = () => mod(Math.round(-ring.target / STEP), N);
export const inPrologue = () => cam.z < RING_FRONT - 250;

let front = 0;
function emit() {
  const f = frontIndex();
  if (f !== front) {
    front = f;
    subs.forEach((s) => s(f));
  }
}
export function onFront(fn: (i: number) => void) {
  subs.add(fn);
  fn(front);
  return () => void subs.delete(fn);
}

export const touch = () => void (lastInput = performance.now());

/** Turn by whole panels (positive = next pillar comes to the front). */
export function turn(steps: number) {
  touch();
  lastStep = performance.now();
  ring.target = Math.round(ring.target / STEP) * STEP - steps * STEP;
  emit();
}
/** Free rotation while dragging, in degrees. */
export function spin(deg: number) {
  touch();
  ring.target += deg;
  emit();
}
export function snap() {
  ring.target = Math.round(ring.target / STEP) * STEP;
  emit();
}
/** Bring pillar `i` to the front by the shortest way round. */
export function setFront(i: number) {
  const cur = frontIndex();
  let d = mod(i - cur, N);
  if (d > N / 2) d -= N;
  if (d) turn(d);
  else touch();
}

let prev = performance.now();
subscribe(() => {
  const now = performance.now();
  const dt = Math.min(64, now - prev);
  prev = now;
  ring.rot += (ring.target - ring.rot) * (1 - Math.exp(-dt / 170));
  // the carousel turns on its own while nobody is touching it
  if (useStore.getState().entered && inPrologue() && now - lastInput > 7000 && now - lastStep > 4200 && document.visibilityState === 'visible') turn(1);
});
