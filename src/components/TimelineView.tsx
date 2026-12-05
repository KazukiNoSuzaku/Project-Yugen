import { useMemo } from 'react';
import { softOf, descendants, formatEra, PILLAR_META, pillars } from '../data/graph';
import type { TaxNode } from '../data/types';
import { open as focus } from '../gallery/nav';

const NOW = 2026;
const WIDTH = 3000;
// piecewise scale: compress the distant past, expand the recent present
const SEG: [number, number, number, number][] = [
  [1440, 1830, 0, 0.07],
  [1830, 1900, 0.07, 0.19],
  [1900, 1960, 0.19, 0.42],
  [1960, 1990, 0.42, 0.6],
  [1990, NOW + 1, 0.6, 1],
];
const X = (y: number) => {
  const yy = Math.max(1440, Math.min(NOW + 1, y));
  const s = SEG.find(([a, b]) => yy >= a && yy <= b)!;
  return (s[2] + ((yy - s[0]) / (s[1] - s[0])) * (s[3] - s[2])) * WIDTH;
};
const TICKS = [1450, 1600, 1750, 1850, 1880, 1900, 1920, 1940, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
const LANE = 30;

export function TimelineView() {
  const rows = useMemo(
    () =>
      pillars.map((p) => {
        const items = descendants(p.id)
          .filter((n) => n.era && n.depth >= 2)
          .sort((a, b) => a.era![0] - b.era![0]);
        const lanes: number[] = [];
        const placed = items.map((n) => {
          const x0 = X(n.era![0]);
          const x1 = Math.max(x0 + 6, X(n.era![1] ?? NOW));
          const end = x1 + 8 + n.name.length * (n.depth === 2 ? 8.2 : 7.2) + 18;
          let lane = lanes.findIndex((e) => e < x0 - 8);
          if (lane < 0) lane = lanes.length;
          lanes[lane] = end;
          return { n, x0, x1, lane };
        });
        return { p, placed, lanes: lanes.length };
      }),
    [],
  );

  return (
    <div className="overlay timeline" data-ui>
      <div className="ov-head">
        <h2>Timeline</h2>
        <p>Every dated entry by pillar. The scale compresses the distant past so the crowded last half-century can breathe.</p>
      </div>
      <div className="tl-scroll">
        <div className="tl" style={{ width: WIDTH + 200 }}>
          <div className="tl-grid">
            {TICKS.map((t) => <i key={t} style={{ left: X(t) + 180 }} />)}
          </div>
          <div className="tl-axis">
            {TICKS.map((t) => (
              <div key={t} className="tl-tick" style={{ left: X(t) + 180 }}>
                <span>{t}</span>
              </div>
            ))}
          </div>
          {rows.map(({ p, placed, lanes }) => (
            <div key={p.id} className="tl-row" style={{ height: lanes * LANE + 28, ['--c' as string]: PILLAR_META[p.id].soft }}>
              <div className="tl-label">
                <b>{PILLAR_META[p.id].numeral}</b>
                {p.name}
              </div>
              {placed.map(({ n, x0, x1, lane }: { n: TaxNode; x0: number; x1: number; lane: number }) => (
                <button
                  key={n.id}
                  className={`tl-bar d${Math.min(n.depth, 5)}`}
                  style={{ left: x0 + 180, top: lane * LANE + 14, ['--w' as string]: `${x1 - x0}px`, ['--cc' as string]: softOf(n.id) }}
                  title={`${n.name} · ${formatEra(n)}`}
                  onClick={() => focus(n.id)}
                >
                  <i />
                  <span>{n.name}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
