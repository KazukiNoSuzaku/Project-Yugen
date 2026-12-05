import { descendants, get, isCard, pillars } from '../data/graph';
import type { TaxNode } from '../data/types';

/**
 * The gallery is a corridor in depth. Travelling forward (+z) passes through
 * the seven pillars as chapters; each chapter opens with a title plane, then
 * its domains, each followed by its works floating around the corridor walls.
 */

export type Item =
  | { kind: 'card'; id: string; x: number; y: number; z: number; w: number; h: number; tilt: number; depth: number }
  | { kind: 'domain'; id: string; z: number }
  | { kind: 'pillar'; id: string; z: number };

const hash = (s: string, salt = 0) => {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967295;
};

export const HERO_Z = 0; // the title plane
export const START_Z = -1400; // camera start
const ASPECTS = [1.5, 1.3, 0.8, 1.0, 1.6, 0.75, 1.2];
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export const items: Item[] = [];
export const chapterZ = new Map<string, number>(); // pillar / domain id → z of its title
export const itemOf = new Map<string, Extract<Item, { kind: 'card' }>>();

let z = 2600;
let k = 0;
for (const p of pillars) {
  chapterZ.set(p.id, z);
  items.push({ kind: 'pillar', id: p.id, z });
  z += 2700; // room for the chapter title to stand alone
  for (const did of p.children) {
    const d = get(did)!;
    const works: TaxNode[] = isCard(d) ? [d] : descendants(did).filter((n) => n.id !== did && isCard(n));
    if (!isCard(d)) {
      chapterZ.set(d.id, z);
      items.push({ kind: 'domain', id: d.id, z });
      z += 650;
    }
    for (const n of works) {
      const deep = n.depth >= 4;
      const a = k * GOLDEN + (hash(n.id) - 0.5) * 0.5;
      // elliptical walls, never the centre of the corridor
      const r = 560 + hash(n.id, 7) * 620;
      const w = (deep ? 250 : 330) * (0.9 + hash(n.id, 3) * 0.25);
      const asp = ASPECTS[Math.floor(hash(n.id, 5) * ASPECTS.length)];
      const card = {
        kind: 'card' as const,
        id: n.id,
        x: Math.cos(a) * r * 1.45,
        y: Math.sin(a) * r * 0.72,
        z,
        w,
        h: w / asp,
        tilt: (hash(n.id, 9) - 0.5) * 10,
        depth: n.depth,
      };
      items.push(card);
      itemOf.set(n.id, card);
      z += deep ? 150 : 210;
      k++;
    }
    z += 350;
  }
  z += 900;
}
/** The epilogue plane closes the corridor; the camera stops just short of it. */
export const EPILOGUE_Z = z + 1400;
export const END_Z = EPILOGUE_Z - 950;

/** The chapter (pillar) and section (domain) a depth falls in. */
export function locate(cz: number) {
  let pillar: string | null = null, domain: string | null = null;
  for (const it of items) {
    if (it.z > cz + 1000) break;
    if (it.kind === 'pillar') { pillar = it.id; domain = null; }
    else if (it.kind === 'domain') domain = it.id;
  }
  return { pillar, domain };
}

/** Where the camera should stand to look at a node. */
export function standpoint(id: string): { x: number; y: number; z: number } | null {
  const c = itemOf.get(id);
  if (c) return { x: c.x * 0.86, y: c.y * 0.86, z: c.z - Math.max(c.w, c.h) * 1.55 };
  const cz = chapterZ.get(id);
  if (cz !== undefined) return { x: 0, y: 0, z: cz - (get(id)?.depth === 1 ? 950 : 800) };
  // a non-card node deeper than a domain: use its first work
  const first = descendants(id).find((n) => itemOf.has(n.id));
  return first ? standpoint(first.id) : null;
}
