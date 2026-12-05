import { NODES } from './taxonomy';
import type { RelType, TaxNode } from './types';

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
  nodes.set(raw.id, { ...raw, depth: 0, pillar: '', children: [] });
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
  n.children.forEach((c) => assign(c, depth + 1, n.pillar));
};
assign(ROOT, 0, '');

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

/** A node is shown as an image card when it is a style (depth ≥ 3) or a domain without children. */
export const isCard = (n: TaxNode) => n.depth >= 3 || (n.depth === 2 && n.children.length === 0);
