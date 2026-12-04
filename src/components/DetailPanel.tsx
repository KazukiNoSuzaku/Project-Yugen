import { useEffect, useRef, useState } from 'react';
import { colorOf, descendants, formatEra, get, pathTo, relationsOf, tierLabel } from '../data/graph';
import { MEDIA } from '../data/media';
import { closePanel, focus, PANEL_W, step } from '../engine/navigate';
import { hasSpecimen, Specimen, specimenSig } from '../specimens/Specimens';
import { useStore } from '../store';
import { Cover } from './NodeView';

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 1200);
  };
  return { copied, copy };
}

export function DetailPanel() {
  const sel = useStore((s) => s.selected);
  const view = useStore((s) => s.view);
  const [shown, setShown] = useState(sel);
  const scroller = useRef<HTMLDivElement>(null);
  const { copied, copy } = useCopy();
  useEffect(() => {
    if (sel) setShown(sel);
    scroller.current?.scrollTo({ top: 0 });
  }, [sel]);

  const n = shown ? get(shown) : undefined;
  const open = !!sel && view === 'canvas';
  if (!n) return <aside className="panel" data-ui />;

  const path = pathTo(n.id);
  const rel = relationsOf(n.id);
  const c = colorOf(n.id);
  const media = MEDIA[n.id] ?? [];
  const W = PANEL_W - 48;
  // contact sheet: a spread of live specimens from different branches
  const sheet = (() => {
    if (hasSpecimen(n.id) || media.length) return [];
    const out: ReturnType<typeof descendants> = [];
    const seenParent = new Set<string>();
    const seenSig = new Set<unknown>();
    const pool = descendants(n.id).filter((d) => d.id !== n.id && hasSpecimen(d.id));
    const take = (d: (typeof pool)[number]) => { out.push(d); seenSig.add(specimenSig(d.id)); seenParent.add(d.parent!); };
    for (const d of pool) if (out.length < 6 && !seenParent.has(d.parent!) && !seenSig.has(specimenSig(d.id))) take(d);
    for (const d of pool) if (out.length < 6 && !out.includes(d) && !seenSig.has(specimenSig(d.id))) take(d);
    return out.length >= 3 ? out.slice(0, out.length >= 6 ? 6 : 3) : [];
  })();

  return (
    <aside className={`panel${open ? ' open' : ''}`} data-ui style={{ ['--c' as string]: c, width: PANEL_W }}>
      <header className="pn-head">
        <nav className="crumbs">
          {path.slice(1, -1).map((p) => (
            <button key={p.id} onClick={() => focus(p.id)}>{p.name}</button>
          ))}
        </nav>
        <div className="pn-actions">
          <button title="Previous sibling (←)" onClick={() => step('prev')}>←</button>
          <button title="Next sibling (→)" onClick={() => step('next')}>→</button>
          <button title="Close (Esc)" onClick={closePanel}>✕</button>
        </div>
      </header>
      <div className="pn-scroll" ref={scroller}>
        <div className="pn-kicker">
          <i style={{ background: c }} />
          {tierLabel(n)}
          {n.era && <span>{formatEra(n)}</span>}
          {n.region && <span>{n.region}</span>}
        </div>
        <h1 className="pn-title">{n.name}</h1>
        {n.aka && <div className="pn-aka">also {n.aka.join(' · ')}</div>}

        <div className="pn-visual">
          {media.length ? (
            <img src={media[0]} alt="" />
          ) : hasSpecimen(n.id) ? (
            <>
              <Specimen id={n.id} width={W} />
              <span className="pn-live">● Live specimen</span>
            </>
          ) : sheet.length >= 3 ? (
            <div className="pn-sheet">
              {sheet.map((d) => (
                <button key={d.id} onClick={() => focus(d.id)} title={d.name}>
                  <Specimen id={d.id} width={(W - 8) / 3} />
                  <span>{d.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <div style={{ height: (W * 300) / 480 }}>
              <Cover n={n} />
            </div>
          )}
        </div>

        {n.summary && <p className="pn-sum">{n.summary}</p>}

        {n.traits && (
          <section>
            <h4>Characteristics</h4>
            <ul className="pn-traits">{n.traits.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        )}

        {n.palette && (
          <section>
            <h4>Palette <small>click to copy</small></h4>
            <div className="pn-pal">
              {n.palette.map((p) => (
                <button key={p} onClick={() => copy(p, p)} style={{ ['--sw' as string]: p }}>
                  <i />
                  <span>{copied === p ? 'copied' : p}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {n.face && (
          <section>
            <h4>Specimen face</h4>
            <div className="chips"><span className="chip">{n.face}</span></div>
          </section>
        )}
        {n.fonts && (
          <section>
            <h4>Typical type</h4>
            <div className="chips">{n.fonts.map((f) => <span className="chip" key={f}>{f}</span>)}</div>
          </section>
        )}

        {n.css && (
          <section>
            <h4>
              CSS recipe
              <button className="copy" onClick={() => copy('css', n.css!)}>{copied === 'css' ? 'copied ✓' : 'copy'}</button>
            </h4>
            <pre className="pn-css">{n.css}</pre>
          </section>
        )}

        {[...rel.entries()].map(([label, items]) => (
          <section key={label}>
            <h4>{label}</h4>
            <div className="chips">
              {items.map((t) => (
                <button key={t.id} className="chip link" style={{ ['--cc' as string]: colorOf(t.id) }} onClick={() => focus(t.id)}>
                  <i />{t.name}
                </button>
              ))}
            </div>
          </section>
        ))}

        {n.children.length > 0 && (
          <section>
            <h4>Contains <small>{n.children.length}</small></h4>
            <div className="pn-kids">
              {n.children.map((id) => {
                const k = get(id)!;
                return (
                  <button key={id} onClick={() => focus(id)}>
                    <span>{k.name}</span>
                    <small>{k.era ? formatEra(k) : tierLabel(k)}{k.children.length ? ` · +${k.children.length}` : ''}</small>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <section>
          <h4>Media <small>{media.length || 'your files'}</small></h4>
          {media.length ? (
            <div className="pn-media">{media.map((m) => <img key={m} src={m} alt="" loading="lazy" />)}</div>
          ) : (
            <div className="pn-drop">
              <div className="slots"><i /><i /><i /></div>
              <p>
                Add images to <code>public/media/{n.id}/</code> and list them in <code>src/data/media.ts</code>.
              </p>
            </div>
          )}
        </section>
        <div className="pn-foot">{n.id}</div>
      </div>
    </aside>
  );
}
