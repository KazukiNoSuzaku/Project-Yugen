import { bounds, descendants, get, ROOT, worldBounds } from '../data/graph';
import { useStore } from '../store';
import { camera, fitBox, flyTo, invalidate, viewport } from './camera';

export const PANEL_W = 468;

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
  if (n.depth === 1) {
    fitBox(bounds(descendants(id)), 0.04, 1, opts.instant);
  } else if (n.children.length) {
    // centre on the children's cards, at a zoom where cards are legible
    const kids = n.depth === 2 ? descendants(id).filter((d) => d.id !== id) : descendants(id);
    const b = bounds(kids);
    const W = viewport.w - viewport.insetRight, H = viewport.h;
    const fit = Math.min(W / (b.w * 1.15), H / (b.h * 1.15));
    const z = Math.min(1.15, Math.max(n.depth === 2 ? 0.4 : 0.5, fit));
    flyTo(b.cx, b.cy, z, opts.instant ? { duration: 1 } : {});
  } else {
    flyTo(n.x, n.y, 1.3, opts.instant ? { duration: 1 } : {});
  }
}

export function overview(instant = false) {
  useStore.getState().select(null);
  setInset(0);
  writeHash(null);
  fitBox(worldBounds, 0.01, 1, instant);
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
