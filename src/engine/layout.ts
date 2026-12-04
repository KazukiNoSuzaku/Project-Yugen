import type { TaxNode } from '../data/types';

/** Card widths (world units) by depth — deeper = smaller, sits "further back". */
export const CARD_W: Record<number, number> = { 3: 300, 4: 210, 5: 160 };
const ASPECTS = [1.6, 1.33, 1.0, 1.2, 0.9, 1.45];
export const FORM = 8000; // formation box (world units)
export const RING = 11000; // pillar ring radius

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967295;
};

/** A node is drawn as an image card when it is a style (depth ≥ 3) or a leaf domain. */
export const isCard = (n: TaxNode) => n.depth >= 3 || (n.depth === 2 && n.children.length === 0);

export function sizeNode(n: TaxNode) {
  if (n.depth === 0) {
    n.w = 5600;
    n.h = 2600;
  } else if (n.depth === 1) {
    n.w = FORM;
    n.h = FORM;
  } else if (isCard(n)) {
    const w = CARD_W[Math.max(3, Math.min(n.depth, 5))];
    n.w = w;
    n.h = Math.round(w / ASPECTS[Math.floor(hash(n.id) * ASPECTS.length)]);
  } else {
    n.w = Math.min(2600, n.name.length * 150 + 200);
    n.h = 420;
  }
}

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/**
 * Pillars sit on a ring around the title. Inside each pillar region, domains
 * are scattered on a sunflower spiral and their styles float around them;
 * variants orbit just behind their parent. A relaxation pass removes overlaps.
 */
export function computeLayout(map: Map<string, TaxNode>, rootId: string) {
  const root = map.get(rootId)!;
  const get = (id: string) => map.get(id)!;
  root.x = root.y = 0;

  const count = (n: TaxNode): number => (n.leafCount = 1 + n.children.reduce((s, c) => s + count(get(c)), 0));
  count(root);

  const P = root.children.length;
  root.children.forEach((pid, i) => {
    const p = get(pid);
    const a = -Math.PI / 2 + (i * Math.PI * 2) / P;
    p.angle = a;
    p.x = Math.cos(a) * RING;
    p.y = Math.sin(a) * RING;

    p.children.forEach((did, j) => {
      const d = get(did);
      const r = 1050 * Math.sqrt(j + 0.5);
      const t = j * GOLDEN + a;
      d.x = p.x + Math.cos(t) * r;
      d.y = p.y + Math.sin(t) * r;
      d.angle = t;
      if (isCard(d)) return;
      d.children.forEach((cid, k) => {
        const c = get(cid);
        const rr = 290 * Math.sqrt(k + 1.2);
        const tt = k * GOLDEN + hash(did) * 6.28;
        c.x = d.x + Math.cos(tt) * rr + (hash(cid) - 0.5) * 120;
        c.y = d.y + Math.sin(tt) * rr + (hash(cid + 'y') - 0.5) * 120;
        c.angle = Math.atan2(c.y - d.y, c.x - d.x);
        orbit(c);
      });
    });
  });

  function orbit(n: TaxNode) {
    const m = n.children.length;
    n.children.forEach((cid, k) => {
      const c = get(cid);
      const ang = n.angle + (k - (m - 1) / 2) * 0.7;
      const dist = n.w * 0.75 + c.w * 0.5;
      c.x = n.x + Math.cos(ang) * dist;
      c.y = n.y + Math.sin(ang) * dist;
      c.angle = ang;
      orbit(c);
    });
  }

  const cards = [...map.values()].filter(isCard);
  relax(cards);

  function ancestorIs(n: TaxNode, id: string) {
    let p = n.parent ? get(n.parent) : undefined;
    while (p) {
      if (p.id === id) return true;
      p = p.parent ? get(p.parent) : undefined;
    }
    return false;
  }

  // domain labels float just above their cluster
  for (const d of map.values()) {
    if (d.depth !== 2 || isCard(d)) continue;
    const kids = cards.filter((c) => c.pillar === d.pillar && ancestorIs(c, d.id));
    if (!kids.length) continue;
    d.x = kids.reduce((s, c) => s + c.x, 0) / kids.length;
    d.y = Math.min(...kids.map((c) => c.y - c.h / 2)) - 300;
  }
}

function relax(list: TaxNode[]) {
  const home = list.map((n) => ({ x: n.x, y: n.y }));
  const PAD = 46;
  const CELL = 900;
  for (let it = 0; it < 220; it++) {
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
    for (const bucket of grid.values())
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
          if (ox < oy) {
            const s = ((dx >= 0 ? 1 : -1) * ox) / 2;
            A.x -= s; B.x += s;
          } else {
            const s = ((dy >= 0 ? 1 : -1) * oy) / 2;
            A.y -= s; B.y += s;
          }
        }
    const k = it < 130 ? 0.015 : 0;
    list.forEach((n, i) => {
      n.x += (home[i].x - n.x) * k;
      n.y += (home[i].y - n.y) * k;
    });
    if (!moved && it > 130) break;
  }
}
