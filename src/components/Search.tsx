import { useEffect, useMemo, useRef, useState } from 'react';
import { softOf, formatEra, pathTo, pillars, searchIndex, tierLabel } from '../data/graph';
import { open as focus } from '../gallery/nav';
import { hasSpecimen } from '../specimens/Specimens';
import { useStore } from '../store';

const FEATURED = ['glassmorphism', 'atkinson', 'swiss-style', 'neo-brutalism', 'frutiger-aero', 'reaction-diffusion', 'didone', 'vaporwave'];

export function Search() {
  const open = useStore((s) => s.searchOpen);
  const setOpen = useStore((s) => s.setSearch);
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ('');
      setI(0);
      setTimeout(() => input.current?.focus(), 10);
    }
  }, [open]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return searchIndex.filter((e) => FEATURED.includes(e.n.id) || e.n.depth === 1).map((e) => e.n);
    const toks = s.split(/\s+/);
    return searchIndex
      .map((e) => {
        const name = e.n.name.toLowerCase();
        let score = 0;
        for (const t of toks) {
          if (name.startsWith(t)) score += 100;
          else if (name.includes(t)) score += 60;
          else if (e.hay.includes(t)) score += 25;
          else if (e.body.includes(t)) score += 8;
          else return null;
        }
        return { n: e.n, score: score - e.n.depth };
      })
      .filter((x): x is NonNullable<typeof x> => !!x)
      .sort((a, b) => b.score - a.score)
      .slice(0, 40)
      .map((x) => x.n);
  }, [q]);

  if (!open) return null;
  const go = (id: string) => {
    setOpen(false);
    focus(id);
  };

  return (
    <div className="search-wrap" data-ui onPointerDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="search">
        <div className="search-in">
          <span>⌕</span>
          <input
            ref={input}
            value={q}
            placeholder="Search styles, eras, techniques, typefaces…"
            onChange={(e) => {
              setQ(e.target.value);
              setI(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.min(results.length - 1, v + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(0, v - 1)); }
              if (e.key === 'Enter' && results[i]) go(results[i].id);
              if (e.key === 'Escape') setOpen(false);
            }}
          />
          <kbd>esc</kbd>
        </div>
        {!q && <div className="search-sec">Pillars & featured</div>}
        <div className="search-list">
          {results.map((n, k) => (
            <button
              key={n.id}
              className={k === i ? 'on' : ''}
              onMouseEnter={() => setI(k)}
              onClick={() => go(n.id)}
              ref={(el) => { if (k === i && el) el.scrollIntoView({ block: 'nearest' }); }}
            >
              <i style={{ background: softOf(n.id) }} />
              <span className="sr-name">{n.name}</span>
              <span className="sr-path">{pathTo(n.id).slice(1, -1).map((p) => p.name).join(' › ')}</span>
              <span className="sr-tier">
                {hasSpecimen(n.id) && <b>live</b>}
                {n.era ? formatEra(n) : tierLabel(n)}
              </span>
            </button>
          ))}
          {!results.length && <div className="search-empty">Nothing matches “{q}”.</div>}
        </div>
        <div className="search-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
          <span><kbd>↵</kbd> fly to</span>
          <span>{pillars.length} pillars · {searchIndex.length - 1} entries</span>
        </div>
      </div>
    </div>
  );
}
