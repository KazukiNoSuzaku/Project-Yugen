import { bounds, descendants, get, overviewBounds, roamBounds, ROOT } from '../data/graph';
import { useStore } from '../store';
import { camera, fitBox, flyTo, invalidate, setLimits, viewport } from './camera';
import { isCard } from './layout';

export const PANEL_W = 468;
export const OVERVIEW_PAD = 0.04;
setLimits(overviewBounds, OVERVIEW_PAD, roamBounds);

function setInset(px: number) {
  if (viewport.insetRight === px) return;
  // keep the world visually still while the usable centre shifts
  camera.x -= (px - viewport.insetRight) / 2 / camera.z;
  viewport.insetRight = px;
  invalidate();
}

const panelFits = () => window.innerWidth > 900;

function writeHash(id: string | null) {
  const h = id ? `#/${id}` : '#/';
  if (location.hash !== h) history.replaceState(null, '', h);
}

export function focus(id: string, opts: { instant?: boolean } = {}) {
  const n = get(id);
  if (!n) return;
  if (n.id === ROOT) return overview();
  const st = useStore.getState();
  st.select(id);
  if (st.view !== 'canvas') st.setView('canvas');
  setInset(panelFits() ? PANEL_W : 0);
  writeHash(id);
  const W = viewport.w - viewport.insetRight, H = viewport.h;
  const go = (b: ReturnType<typeof bounds>, minZ: number, maxZ: number, pad = 1.18) => {
    const z = Math.min(maxZ, Math.max(minZ, Math.min(W / (b.w * pad), H / (b.h * pad))));
    flyTo(b.cx, b.cy, z, opts.instant ? { duration: 1 } : {});
  };
  if (n.depth === 1) {
    // the formation dissolves into its gallery
    go(bounds(descendants(id).filter((d) => d.id !== id)), 0.075, 0.5, 1.08);
  } else if (!isCard(n)) {
    go(bounds(descendants(id).filter((d) => d.id !== id)), 0.2, 1, 1.2);
  } else if (n.children.length) {
    go(bounds(descendants(id)), 0.6, 1.5, 1.3);
  } else {
    flyTo(n.x, n.y, Math.min(2.4, 380 / n.w), opts.instant ? { duration: 1 } : {});
  }
}

export function overview(instant = false) {
  useStore.getState().select(null);
  setInset(0);
  writeHash(null);
  fitBox(overviewBounds, OVERVIEW_PAD, 1, instant);
}

export function closePanel() {
  useStore.getState().select(null);
  setInset(0);
  writeHash(null);
}

/** Keyboard tree navigation relative to the current selection. */
export function step(dir: 'up' | 'down' | 'prev' | 'next') {
  const sel = useStore.getState().selected;
  const n = sel ? get(sel) : get(ROOT);
  if (!n) return;
  if (dir === 'down') return n.children[0] && focus(n.children[0]);
  if (dir === 'up') return n.parent && focus(n.parent);
  const sibs = n.parent ? get(n.parent)!.children : [n.id];
  const i = sibs.indexOf(n.id);
  const j = (i + (dir === 'next' ? 1 : -1) + sibs.length) % sibs.length;
  focus(sibs[j]);
}
