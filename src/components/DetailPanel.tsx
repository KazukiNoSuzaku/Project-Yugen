import { useEffect, useRef, useState } from 'react';
import { colorOf, descendants, formatEra, get, pathTo, relationsOf, softOf, tierLabel } from '../data/graph';
import { MEDIA } from '../data/media';
import { closePanel, focus, PANEL_W, step } from '../engine/navigate';
import { hasSpecimen, Specimen, specimenSig } from '../specimens/Specimens';
import { useStore } from '../store';
import { Cover } from './NodeView';

type Tab = 'about' | 'style' | 'links' | 'media';

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 1200);
  };
  return { copied, copy };
}

/** Full-screen view of one node's specimen. */
function Lightbox({ id, onClose }: { id: string; onClose: () => void }) {
  const n = get(id)!;
  const [w, setW] = useState(() => Math.min(1120, window.innerWidth * 0.86, ((window.innerHeight - 200) * 480) / 300));
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopPropagation(), onClose());
    const r = () => setW(Math.min(1120, window.innerWidth * 0.86, ((window.innerHeight - 200) * 480) / 300));
    window.addEventListener('keydown', k, true);
    window.addEventListener('resize', r);
    return () => {
      window.removeEventListener('keydown', k, true);
      window.removeEventListener('resize', r);
    };
  }, [onClose]);
  const media = MEDIA[id] ?? [];
  return (
    <div className="lightbox" data-ui onPointerDown={(e) => e.target === e.currentTarget && onClose()} style={{ ['--c' as string]: colorOf(id), ['--s' as string]: softOf(id) }}>
      <div className="lb-head">
        <div>
          <div className="lb-kicker">{tierLabel(n)}{n.era ? ` · ${formatEra(n)}` : ''}</div>
          <div className="lb-title">{n.name}</div>
        </div>
        <button onClick={onClose}>Close <kbd>esc</kbd></button>
      </div>
      <div className="lb-stage" style={{ width: w }}>
        {media.length ? <img src={media[0]} alt="" /> : <Specimen id={id} width={w} />}
      </div>
      {n.summary && <p className="lb-sum">{n.summary}</p>}
    </div>
  );
}

export function DetailPanel() {
  const sel = useStore((s) => s.selected);
  const view = useStore((s) => s.view);
  const [shown, setShown] = useState(sel);
  const [tab, setTab] = useState<Tab>('about');
  const [zoomed, setZoomed] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const { copied, copy } = useCopy();
  useEffect(() => {
    if (sel) setShown(sel);
    setTab('about');
    scroller.current?.scrollTo({ top: 0 });
  }, [sel]);
  useEffect(() => scroller.current?.scrollTo({ top: 0 }), [tab]);

  const n = shown ? get(shown) : undefined;
  const open = !!sel && view === 'canvas';
  if (!n) return <aside className="panel" data-ui />;

  const path = pathTo(n.id);
  const rel = relationsOf(n.id);
  const c = colorOf(n.id);
  const media = MEDIA[n.id] ?? [];
  const W = PANEL_W - 48;
  const live = hasSpecimen(n.id);

  const sheet = (() => {
    if (live || media.length) return [];
    const out: ReturnType<typeof descendants> = [];
    const seenParent = new Set<string>();
    const seenSig = new Set<unknown>();
    const pool = descendants(n.id).filter((d) => d.id !== n.id && hasSpecimen(d.id));
    const take = (d: (typeof pool)[number]) => {
      out.push(d);
      seenSig.add(specimenSig(d.id));
      seenParent.add(d.parent!);
    };
    for (const d of pool) if (out.length < 6 && !seenParent.has(d.parent!) && !seenSig.has(specimenSig(d.id))) take(d);
    for (const d of pool) if (out.length < 6 && !out.includes(d) && !seenSig.has(specimenSig(d.id))) take(d);
    return out.length >= 3 ? out.slice(0, out.length >= 6 ? 6 : 3) : [];
  })();

  const hasStyle = !!(n.traits || n.palette || n.fonts || n.face || n.css);
  const tabs: [Tab, string, number | null][] = [
    ['about', 'About', null],
    ...(hasStyle ? ([['style', 'Style', null]] as [Tab, string, null][]) : []),
    ...(rel.size ? ([['links', 'Connections', [...rel.values()].reduce((s, g) => s + g.length, 0)]] as [Tab, string, number][]) : []),
    ['media', 'Media', media.length || null],
  ];

  return (
    <>
      <aside className={`panel${open ? ' open' : ''}`} data-ui style={{ ['--c' as string]: c, ['--s' as string]: softOf(n.id), width: PANEL_W }}>
        <header className="pn-head">
          <nav className="crumbs">
            {path.slice(1, -1).map((p) => (
              <button key={p.id} onClick={() => focus(p.id)}>{p.name}</button>
            ))}
          </nav>
          <div className="pn-actions">
            <button title="Previous (←)" onClick={() => step('prev')}>←</button>
            <button title="Next (→)" onClick={() => step('next')}>→</button>
            <button title="Close (Esc)" onClick={closePanel}>✕</button>
          </div>
        </header>

        <div className="pn-intro">
          <div className="pn-kicker">
            <i />
            {tierLabel(n)}
            {n.era && <span>{formatEra(n)}</span>}
            {n.region && <span>{n.region}</span>}
          </div>
          <h1 className="pn-title">{n.name}</h1>
          {n.aka && <div className="pn-aka">also {n.aka.join(' · ')}</div>}
          <nav className="pn-tabs">
            {tabs.map(([t, label, count]) => (
              <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
                {label}
                {count ? <small>{count}</small> : null}
              </button>
            ))}
          </nav>
        </div>

        <div className="pn-scroll" ref={scroller} key={n.id + tab}>
          {tab === 'about' && (
            <>
              <div className="pn-visual">
                {media.length ? (
                  <button className="pn-zoom-hit" onClick={() => setZoomed(n.id)}>
                    <img src={media[0]} alt="" />
                  </button>
                ) : live ? (
                  <>
                    <Specimen id={n.id} width={W} />
                    <button className="pn-zoom" onClick={() => setZoomed(n.id)}>⤢ Zoom in</button>
                  </>
                ) : sheet.length ? (
                  <div className="pn-sheet">
                    {sheet.map((d) => (
                      <button key={d.id} onClick={() => setZoomed(d.id)} title={`Zoom into ${d.name}`}>
                        <Specimen id={d.id} width={(W - 8) / 3} />
                        <span>{d.name}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div style={{ height: (W * 300) / 480, position: 'relative' }}>
                    <Cover n={n} />
                  </div>
                )}
              </div>
              {n.summary && <p className="pn-sum">{n.summary}</p>}
              {n.children.length > 0 && (
                <section>
                  <h4>Inside <small>{n.children.length}</small></h4>
                  <div className="pn-kids">
                    {n.children.map((id) => {
                      const k = get(id)!;
                      return (
                        <button key={id} onClick={() => focus(id)}>
                          <span>{k.name}</span>
                          <small>
                            {k.era ? formatEra(k) : tierLabel(k)}
                            {k.children.length ? ` · ${k.children.length} inside` : ''}
                          </small>
                          <b>→</b>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
              {hasStyle && tab === 'about' && (
                <button className="pn-more" onClick={() => setTab('style')}>
                  Characteristics, palette & code <b>→</b>
                </button>
              )}
            </>
          )}

          {tab === 'style' && (
            <>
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
              {(n.fonts || n.face) && (
                <section>
                  <h4>Type</h4>
                  <div className="chips">
                    {n.face && <span className="chip">{n.face}</span>}
                    {n.fonts?.map((f) => <span className="chip" key={f}>{f}</span>)}
                  </div>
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
            </>
          )}

          {tab === 'links' &&
            [...rel.entries()].map(([label, items]) => (
              <section key={label}>
                <h4>{label}</h4>
                <div className="chips">
                  {items.map((t) => (
                    <button key={t.id} className="chip link" style={{ ['--cc' as string]: colorOf(t.id) }} onClick={() => focus(t.id)}>
                      <i />
                      {t.name}
                    </button>
                  ))}
                </div>
              </section>
            ))}

          {tab === 'media' &&
            (media.length ? (
              <div className="pn-media">
                {media.map((m) => <img key={m} src={m} alt="" loading="lazy" />)}
              </div>
            ) : (
              <div className="pn-drop">
                <div className="slots"><i /><i /><i /></div>
                <p>
                  Add images to <code>public/media/{n.id}/</code> and list them in <code>src/data/media.ts</code>.
                </p>
              </div>
            ))}
        </div>
      </aside>
      {zoomed && <Lightbox id={zoomed} onClose={() => setZoomed(null)} />}
    </>
  );
}
