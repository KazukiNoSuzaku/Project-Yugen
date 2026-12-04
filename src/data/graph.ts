import { NODES } from './taxonomy';
import type { RelType, TaxNode } from './types';
import { computeLayout, sizeNode } from '../engine/layout';

export const ROOT = 'yugen';

export const PILLAR_META: Record<string, { color: string; soft: string; numeral: string }> = {
  historical: { color: '#a8644c', soft: '#e6b8a2', numeral: 'I' },
  digital: { color: '#4f6a94', soft: '#b3c6e2', numeral: 'II' },
  internet: { color: '#9a5a7c', soft: '#e2b6cc', numeral: 'III' },
  techniques: { color: '#5f7a52', soft: '#bfd1b0', numeral: 'IV' },
  typography: { color: '#9a7b3e', soft: '#e6cf9c', numeral: 'V' },
  layout: { color: '#4b8580', soft: '#b0d4d0', numeral: 'VI' },
  motion: { color: '#6f5ea0', soft: '#c9bce6', numeral: 'VII' },
};

export const nodes = new Map<string, TaxNode>();

for (const raw of NODES) {
  if (nodes.has(raw.id)) console.warn('[yugen] duplicate id', raw.id);
  nodes.set(raw.id, { ...raw, depth: 0, pillar: '', children: [], x: 0, y: 0, w: 0, h: 0, angle: 0, leafCount: 0 });
}
for (const n of nodes.values()) {
  if (n.parent) {
    const p = nodes.get(n.parent);
    if (!p) console.warn('[yugen] missing parent', n.parent, 'for', n.id);
    else p.children.push(n.id);
  }
}
const assign = (id: string, depth: number, pillar: string) => {
  const n = nodes.get(id)!;
  n.depth = depth;
  n.pillar = depth === 1 ? id : pillar;
  sizeNode(n);
  n.children.forEach((c) => assign(c, depth + 1, n.pillar));
};
assign(ROOT, 0, '');
computeLayout(nodes, ROOT);

export const list = [...nodes.values()];
export const get = (id: string) => nodes.get(id);
export const pillars = nodes.get(ROOT)!.children.map((id) => nodes.get(id)!);

export const colorOf = (id: string) => {
  const n = nodes.get(id);
  if (!n || !n.pillar) return '#2b2620';
  return PILLAR_META[n.pillar]?.color ?? '#2b2620';
};
export const softOf = (id: string) => {
  const n = nodes.get(id);
  if (!n || !n.pillar) return '#e9e0d0';
  return PILLAR_META[n.pillar]?.soft ?? '#e9e0d0';
};

export const TIER_LABEL = ['Index', 'Pillar', 'Domain', 'Movement', 'Style', 'Variant'];
export const tierLabel = (n: TaxNode) => {
  if (n.pillar === 'typography') return ['Index', 'Pillar', 'Domain', 'Family', 'Style', 'Variant'][n.depth];
  if (n.pillar === 'techniques') return ['Index', 'Pillar', 'Domain', 'Technique', 'Method', 'Variant'][n.depth];
  return TIER_LABEL[Math.min(n.depth, 5)];
};

export function pathTo(id: string): TaxNode[] {
  const out: TaxNode[] = [];
  let n = nodes.get(id);
  while (n) {
    out.unshift(n);
    n = n.parent ? nodes.get(n.parent) : undefined;
  }
  return out;
}

export function descendants(id: string): TaxNode[] {
  const out: TaxNode[] = [];
  const walk = (i: string) => {
    const n = nodes.get(i)!;
    out.push(n);
    n.children.forEach(walk);
  };
  walk(id);
  return out;
}

export function bounds(ns: TaxNode[]) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of ns) {
    x0 = Math.min(x0, n.x - n.w / 2);
    y0 = Math.min(y0, n.y - n.h / 2);
    x1 = Math.max(x1, n.x + n.w / 2);
    y1 = Math.max(y1, n.y + n.h / 2);
  }
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
}

export const worldBounds = bounds(list);
/** Frame for the overview: title + the seven formations. */
export const overviewBounds = (() => {
  // leave room for the captions that hang below each formation
  const b = bounds([nodes.get(ROOT)!, ...pillars]);
  const y1 = b.y1 + 2200;
  return { ...b, y1, cy: (b.y0 + y1) / 2, h: y1 - b.y0 };
})();

/** Pillar nebula descriptors for the background shader. */
export const nebulae = pillars.map((p) => {
  const ds = descendants(p.id);
  const cx = ds.reduce((s, n) => s + n.x, 0) / ds.length;
  const cy = ds.reduce((s, n) => s + n.y, 0) / ds.length;
  const spread = Math.sqrt(ds.reduce((s, n) => s + (n.x - cx) ** 2 + (n.y - cy) ** 2, 0) / ds.length);
  return { id: p.id, x: (cx + p.x) / 2, y: (cy + p.y) / 2, r: Math.max(spread * 1.4, 4500), color: PILLAR_META[p.id].soft };
});

/** Relations, both directions. */
export const REL_LABEL: Record<RelType, [string, string]> = {
  influenced_by: ['Influenced by', 'Influenced'],
  revival_of: ['Revival of', 'Revived by'],
  reaction_against: ['Reaction against', 'Provoked'],
  uses: ['Uses', 'Used by'],
  related: ['Related', 'Related'],
};
export const inbound = new Map<string, [RelType, string][]>();
for (const n of list)
  for (const [t, target] of n.links ?? []) {
    if (!nodes.has(target)) {
      console.warn('[yugen] broken link', n.id, '→', target);
      continue;
    }
    if (!inbound.has(target)) inbound.set(target, []);
    inbound.get(target)!.push([t, n.id]);
  }

export function relationsOf(id: string) {
  const n = nodes.get(id)!;
  const groups = new Map<string, TaxNode[]>();
  const push = (label: string, tid: string) => {
    const t = nodes.get(tid);
    if (!t) return;
    if (!groups.has(label)) groups.set(label, []);
    const g = groups.get(label)!;
    if (!g.includes(t)) g.push(t);
  };
  for (const [t, tid] of n.links ?? []) push(REL_LABEL[t][0], tid);
  for (const [t, sid] of inbound.get(id) ?? []) push(REL_LABEL[t][1], sid);
  return groups;
}

export function formatEra(n: TaxNode) {
  if (!n.era) return '';
  const [a, b] = n.era;
  return b === null ? `${a} — now` : `${a} — ${b}`;
}

export const searchIndex = list.map((n) => ({
  n,
  hay: [n.name, ...(n.aka ?? []), ...(n.tags ?? []), n.region ?? '', pathTo(n.id).map((p) => p.name).join(' ')]
    .join(' ')
    .toLowerCase(),
  body: (n.summary ?? '').toLowerCase(),
}));

/** Region the camera may roam: everything, with a little breathing room. */
export const roamBounds = (() => {
  const m = 2500;
  const x0 = Math.min(worldBounds.x0, overviewBounds.x0) - m, y0 = Math.min(worldBounds.y0, overviewBounds.y0) - m;
  const x1 = Math.max(worldBounds.x1, overviewBounds.x1) + m, y1 = Math.max(worldBounds.y1, overviewBounds.y1) + m;
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
})();
