import type { TaxNode } from '../data/types';

/** World-unit metrics per depth. Cards are depth >= 3. */
export const CARD: Record<number, { w: number; h: number; ph: number }> = {
  3: { w: 300, h: 268, ph: 188 },
  4: { w: 260, h: 236, ph: 163 },
  5: { w: 230, h: 212, ph: 144 },
};
/** Base font size (world units) used for semantic zoom & label sizing. */
export const FONT = [900, 760, 220, 24, 21, 18];

function labelBox(depth: number, name: string) {
  if (depth === 0) return { w: 4200, h: 1700 };
  const font = FONT[depth];
  const maxW = depth === 1 ? 3600 : 1700;
  const raw = name.length * font * 0.5;
  const lines = Math.min(3, Math.ceil(raw / maxW));
  const w = Math.min(maxW, raw) + font * 0.6;
  const h = lines * font * 1.05 + (depth === 1 ? font * 0.55 : font * 0.6) + font * 0.4;
  return { w, h };
}

export function sizeNode(n: TaxNode) {
  const d = Math.min(n.depth, 5);
  if (d >= 3) {
    n.w = CARD[d].w;
    n.h = CARD[d].h;
  } else {
    const b = labelBox(d, n.name);
    n.w = b.w;
    n.h = b.h;
  }
}

/**
 * Radial "galaxy" layout: pillars fan around the root, each subtree gets an
 * angular sector proportional to its leaves, then a rectangle-collision pass
 * relaxes residual overlaps while springs keep nodes near their radial home.
 */
export function computeLayout(map: Map<string, TaxNode>, rootId: string) {
  const root = map.get(rootId)!;
  const get = (id: string) => map.get(id)!;

  const weigh = (n: TaxNode): number => {
    if (!n.children.length) return (n.leafCount = 1);
    let s = 0;
    for (const c of n.children) s += weigh(get(c));
    // a little padding per internal node separates sibling groups
    return (n.leafCount = s + (n.depth >= 1 ? 0.6 : 0));
  };
  weigh(root);

  const totalW = root.leafCount;
  const FOOT = 340;
  const R3 = Math.max(9000, (FOOT * totalW) / (Math.PI * 2));
  const R = [0, Math.max(4600, R3 * 0.36), R3 * 0.68, R3, R3 + 520, R3 + 990];

  const place = (n: TaxNode, a0: number, a1: number) => {
    const mid = (a0 + a1) / 2;
    n.angle = mid;
    const r = R[Math.min(n.depth, 5)];
    n.x = Math.cos(mid) * r;
    n.y = Math.sin(mid) * r;
    if (!n.children.length) return;
    let a = a0;
    const span = a1 - a0;
    const sum = n.children.reduce((s, c) => s + get(c).leafCount, 0);
    for (const cid of n.children) {
      const c = get(cid);
      const da = (span * c.leafCount) / sum;
      place(c, a, a + da);
      a += da;
    }
  };

  root.x = 0;
  root.y = 0;
  root.angle = 0;
  const gap = 0.05;
  const avail = Math.PI * 2 - gap * root.children.length;
  let a = -Math.PI / 2 - (avail * get(root.children[0]).leafCount) / totalW / 2;
  for (const pid of root.children) {
    const p = get(pid);
    const da = (avail * p.leafCount) / totalW;
    place(p, a, a + da);
    a += da + gap;
  }

  relax([...map.values()], root);
}

function relax(list: TaxNode[], root: TaxNode) {
  const home = list.map((n) => ({ x: n.x, y: n.y }));
  const PAD = 46;
  const CELL = 1400;
  for (let it = 0; it < 160; it++) {
    // spatial hash
    const grid = new Map<string, number[]>();
    list.forEach((n, i) => {
      const x0 = Math.floor((n.x - n.w / 2) / CELL), x1 = Math.floor((n.x + n.w / 2) / CELL);
      const y0 = Math.floor((n.y - n.h / 2) / CELL), y1 = Math.floor((n.y + n.h / 2) / CELL);
      for (let gx = x0; gx <= x1; gx++)
        for (let gy = y0; gy <= y1; gy++) {
          const k = gx + ',' + gy;
          let b = grid.get(k);
          if (!b) grid.set(k, (b = []));
          b.push(i);
        }
    });
    const seen = new Set<number>();
    let moved = 0;
    for (const bucket of grid.values()) {
      for (let p = 0; p < bucket.length; p++)
        for (let q = p + 1; q < bucket.length; q++) {
          const i = bucket[p], j = bucket[q];
          const key = i < j ? i * 100000 + j : j * 100000 + i;
          if (seen.has(key)) continue;
          seen.add(key);
          const A = list[i], B = list[j];
          const dx = B.x - A.x, dy = B.y - A.y;
          const ox = (A.w + B.w) / 2 + PAD - Math.abs(dx);
          const oy = (A.h + B.h) / 2 + PAD - Math.abs(dy);
          if (ox <= 0 || oy <= 0) continue;
          moved++;
          const aFixed = A === root, bFixed = B === root;
          const fa = aFixed ? 0 : bFixed ? 1 : 0.5;
          const fb = bFixed ? 0 : aFixed ? 1 : 0.5;
          if (ox < oy) {
            const s = (dx >= 0 ? 1 : -1) * ox;
            A.x -= s * fa; B.x += s * fb;
          } else {
            const s = (dy >= 0 ? 1 : -1) * oy;
            A.y -= s * fa; B.y += s * fb;
          }
        }
    }
    // weak spring home (fades out so the final iterations are pure separation)
    const k = it < 100 ? 0.02 : 0;
    list.forEach((n, i) => {
      if (n === root) return;
      n.x += (home[i].x - n.x) * k;
      n.y += (home[i].y - n.y) * k;
    });
    if (!moved && it > 100) break;
  }
}
