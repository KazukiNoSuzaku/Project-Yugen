import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { descendants, formatEra, get, isCard, PILLAR_META, pillars, searchIndex, tierLabel } from '../data/graph';
import { Visual } from '../gallery/Gallery';
import { goTo, open } from '../gallery/nav';

/** A typographic catalogue of every work; hovering shows its image under the cursor. */
export function IndexView() {
  const [q, setQ] = useState('');
  const [only, setOnly] = useState<string | null>(null);
  const [hov, setHov] = useState<string | null>(null);
  const prev = useRef<HTMLDivElement>(null);

  const match = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return null;
    return new Set(searchIndex.filter((e) => e.hay.includes(s) || e.body.includes(s)).map((e) => e.n.id));
  }, [q]);

  const groups = pillars
    .filter((p) => !only || p.id === only)
    .map((p) => ({
      p,
      rows: descendants(p.id).filter((n) => n.depth >= 2 && (!match || match.has(n.id))),
    }))
    .filter((g) => g.rows.length);

  let k = 0;
  return (
    <div
      className="ix"
      data-ui
      onPointerMove={(e) => {
        if (prev.current) prev.current.style.transform = `translate(${e.clientX + 28}px, ${e.clientY - 90}px)`;
      }}
    >
      <div className="ix-head">
        <h2>Index</h2>
        <div className="ix-tools">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name, tag, era…" />
          <div className="ix-chips">
            <button className={!only ? 'on' : ''} onClick={() => setOnly(null)}>All</button>
            {pillars.map((p) => (
              <button key={p.id} className={only === p.id ? 'on' : ''} style={{ ['--c' as string]: PILLAR_META[p.id].soft } as CSSProperties} onClick={() => setOnly(only === p.id ? null : p.id)}>
                {PILLAR_META[p.id].numeral}
              </button>
            ))}
          </div>
        </div>
      </div>

      {groups.map(({ p, rows }) => (
        <section key={p.id} className="ix-sec" style={{ ['--c' as string]: PILLAR_META[p.id].soft } as CSSProperties}>
          <button className="ix-pillar" onClick={() => goTo(p.id)}>
            <b>{PILLAR_META[p.id].numeral}</b>
            {p.name}
          </button>
          {rows.map((n) => {
            const card = isCard(n);
            k++;
            return (
              <button
                key={n.id}
                className={`ix-row d${Math.min(n.depth, 5)}${card ? '' : ' head'}`}
                onPointerEnter={() => card && setHov(n.id)}
                onPointerLeave={() => setHov((h) => (h === n.id ? null : h))}
                onClick={() => (card ? open(n.id) : goTo(n.id))}
              >
                <span className="ix-n">{String(k).padStart(3, '0')}</span>
                <span className="ix-name">{n.name}</span>
                <span className="ix-tier">{tierLabel(n)}</span>
                <span className="ix-era">{n.era ? formatEra(n) : ''}</span>
              </button>
            );
          })}
        </section>
      ))}
      {!groups.length && <p className="ix-empty">Nothing matches “{q}”.</p>}

      <div className={`ix-prev${hov ? ' on' : ''}`} ref={prev}>
        {hov && get(hov) && <Visual key={hov} id={hov} w={300} h={200} />}
      </div>
    </div>
  );
}
