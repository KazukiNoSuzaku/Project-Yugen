import { memo, useMemo, type CSSProperties } from 'react';
import { descendants } from '../data/graph';
import { hasOwnSpecimen, Specimen, specimenSig } from '../specimens/Specimens';

type Kind = 'stack' | 'cylinder' | 'arc' | 'cascade' | 'tower' | 'wall' | 'helix';
const KIND: Record<string, Kind> = {
  historical: 'stack',
  digital: 'cylinder',
  internet: 'arc',
  techniques: 'cascade',
  typography: 'tower',
  layout: 'wall',
  motion: 'helix',
};

/** Tile width (world units) and per-tile 3D transform for each formation. */
const SPEC: Record<Kind, { n: number; w: number; t: (i: number, n: number) => string }> = {
  stack: { n: 8, w: 2000, t: (i) => `translate3d(${(i - 3.5) * 300}px, ${(i - 3.5) * -150}px, ${-i * 650}px) rotateY(-30deg) rotateZ(${((i % 3) - 1) * 2}deg)` },
  cylinder: { n: 8, w: 1600, t: (i, n) => `rotateY(${(i * 360) / n}deg) translateZ(2100px)` },
  arc: { n: 7, w: 1450, t: (i) => `translateZ(3600px) rotateY(${(i - 3) * 20}deg) translateZ(-3600px)` },
  cascade: { n: 8, w: 1800, t: (i) => `translate3d(${Math.sin(i * 0.9) * 520}px, ${(i - 3.5) * 640}px, ${-i * 140}px) rotateX(50deg) rotateZ(${-12 + i * 3.4}deg)` },
  tower: { n: 8, w: 1500, t: (i) => `translate3d(0, ${(i - 3.5) * 580}px, ${(i % 2) * 280}px) rotateY(${i % 2 ? 16 : -16}deg)` },
  wall: { n: 9, w: 1450, t: (i) => `translate3d(${((i % 3) - 1) * 1620}px, ${(Math.floor(i / 3) - 1) * 1080}px, ${((i % 3) - 1) * -340}px)` },
  helix: { n: 8, w: 1300, t: (i) => `translateY(${(i - 3.5) * 520}px) rotateY(${i * 52}deg) translateZ(1750px)` },
};

export const Formation = memo(function Formation({ pillar }: { pillar: string }) {
  const kind = KIND[pillar] ?? 'stack';
  const spec = SPEC[kind];
  const tiles = useMemo(() => {
    const seen = new Set<unknown>();
    const pool = descendants(pillar)
      .filter((d) => hasOwnSpecimen(d.id))
      .sort((a, b) => a.depth - b.depth);
    const out: string[] = [];
    // spread picks across branches, then fill
    const byParent = new Set<string>();
    for (const d of pool) {
      if (out.length >= spec.n) break;
      const sig = specimenSig(d.id);
      if (seen.has(sig) || byParent.has(d.parent!)) continue;
      seen.add(sig);
      byParent.add(d.parent!);
      out.push(d.id);
    }
    for (const d of pool) {
      if (out.length >= spec.n) break;
      const sig = specimenSig(d.id);
      if (seen.has(sig)) continue;
      seen.add(sig);
      out.push(d.id);
    }
    return out;
  }, [pillar, spec.n]);

  // tiles are authored at the specimen's native size and scaled in 3D,
  // which keeps each composited layer small
  const k = spec.w / 480;
  return (
    <div className={`fm fm-${kind}`}>
      <div className="fm-rig">
        <div className="fm-spin">
          {tiles.map((id, i) => (
            <div
              key={id}
              className="fm-tile"
              style={{ transform: `${spec.t(i, tiles.length)} scale(${k})`, ['--i' as string]: i } as CSSProperties}
            >
              <Specimen id={id} width={480} height={300} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});
