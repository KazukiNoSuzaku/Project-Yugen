import { useMemo, useState, type ReactElement } from 'react';
import { formatEra, get, PILLAR_META, pillars, searchIndex } from '../data/graph';
import type { TaxNode } from '../data/types';
import { focus } from '../engine/navigate';
import { hasSpecimen } from '../specimens/Specimens';

export function IndexView() {
  const [q, setQ] = useState('');
  const [liveOnly, setLiveOnly] = useState(false);

  const match = useMemo(() => {
    const s = q.trim().toLowerCase();
    const ok = new Set<string>();
    for (const e of searchIndex) {
      if (liveOnly && !hasSpecimen(e.n.id)) continue;
      if (!s || e.hay.includes(s) || e.body.includes(s)) ok.add(e.n.id);
    }
    return ok;
  }, [q, liveOnly]);

  const Item = ({ n }: { n: TaxNode }): ReactElement | null => {
    const kids = n.children.map((c) => get(c)!);
    const self = match.has(n.id);
    const anyKid = (m: TaxNode): boolean => match.has(m.id) || m.children.some((c) => anyKid(get(c)!));
    if (!self && !kids.some(anyKid)) return null;
    return (
      <li className={`ix-d${Math.min(n.depth, 5)}${self ? '' : ' dim'}`}>
        <button onClick={() => focus(n.id)}>
          <span>{n.name}</span>
          {hasSpecimen(n.id) && <b>●</b>}
          <small>{n.era ? formatEra(n) : ''}</small>
        </button>
        {kids.length > 0 && <ul>{kids.map((k) => <Item key={k.id} n={k} />)}</ul>}
      </li>
    );
  };

  return (
    <div className="overlay index" data-ui>
      <div className="ov-head">
        <h2>Index</h2>
        <p>Every entry in the taxonomy, as a readable outline. Click any entry to fly there on the atlas.</p>
        <div className="ov-tools">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter…" autoFocus />
          <label><input type="checkbox" checked={liveOnly} onChange={(e) => setLiveOnly(e.target.checked)} /> live specimens only</label>
          <span>{match.size} shown</span>
        </div>
      </div>
      <div className="ix-cols">
        {pillars.map((p) => (
          <section key={p.id} style={{ ['--c' as string]: PILLAR_META[p.id].color }}>
            <h3><b>{PILLAR_META[p.id].numeral}</b>{p.name}</h3>
            <ul>{p.children.map((c) => <Item key={c} n={get(c)!} />)}</ul>
          </section>
        ))}
      </div>
    </div>
  );
}
