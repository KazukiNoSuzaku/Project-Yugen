import { NODES } from './taxonomy';
import type { RelType, TaxNode } from './types';
import { computeLayout, sizeNode } from '../engine/layout';

export const ROOT = 'yugen';

export const PILLAR_META: Record<string, { color: string; numeral: string }> = {
  historical: { color: '#ff5a36', numeral: 'I' },
  digital: { color: '#4d7cff', numeral: 'II' },
  internet: { color: '#ff4fd8', numeral: 'III' },
  techniques: { color: '#c6ff3d', numeral: 'IV' },
  typography: { color: '#ffcf5a', numeral: 'V' },
  layout: { color: '#3de0ff', numeral: 'VI' },
  motion: { color: '#9b6bff', numeral: 'VII' },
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
  if (!n || !n.pillar) return '#f4efe6';
  return PILLAR_META[n.pillar]?.color ?? '#f4efe6';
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

/** Pillar nebula descriptors for the background shader. */
export const nebulae = pillars.map((p) => {
  const ds = descendants(p.id);
  const cx = ds.reduce((s, n) => s + n.x, 0) / ds.length;
  const cy = ds.reduce((s, n) => s + n.y, 0) / ds.length;
  const spread = Math.sqrt(ds.reduce((s, n) => s + (n.x - cx) ** 2 + (n.y - cy) ** 2, 0) / ds.length);
  return { id: p.id, x: cx, y: cy, r: spread * 1.25, color: PILLAR_META[p.id].color };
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
