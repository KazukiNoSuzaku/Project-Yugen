import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { formatEra, get, isCard, PILLAR_META, pathTo, relationsOf, tierLabel } from '../data/graph';
import { MEDIA } from '../data/media';
import { useStore } from '../store';
import { Visual } from './Gallery';
import { circle, closePage, goTo, open } from './nav';
import { items } from './space';

const seq = items.filter((i) => i.kind === 'card').map((i) => i.id);

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  return {
    copied,
    copy: (k: string, t: string) => {
      navigator.clipboard?.writeText(t);
      setCopied(k);
      setTimeout(() => setCopied((c) => (c === k ? null : c)), 1200);
    },
  };
}

function Thumb({ id }: { id: string }) {
  const n = get(id)!;
  return (
    <button className="pg-thumb" onClick={() => open(id)}>
      <div className="pg-thumb-img"><Visual id={id} w={240} h={160} /></div>
      <span>{n.name}</span>
      <small>{n.era ? formatEra(n) : tierLabel(n)}</small>
    </button>
  );
}

export function Page() {
  const id = useStore((s) => s.page);
  const scroller = useRef<HTMLDivElement>(null);
  const { copied, copy } = useCopy();
  const [vw, setVw] = useState(innerWidth);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [id]);
  useEffect(() => {
    const r = () => setVw(innerWidth);
    addEventListener('resize', r);
    return () => removeEventListener('resize', r);
  }, []);

  if (!id) return null;
  const n = get(id);
  if (!n) return null;
  const meta = PILLAR_META[n.pillar];
  const path = pathTo(id).slice(1, -1);
  const rel = relationsOf(id);
  const media = MEDIA[id] ?? [];
  const i = seq.indexOf(id);
  const prev = i > 0 ? seq[i - 1] : null;
  const next = i >= 0 && i < seq.length - 1 ? seq[i + 1] : null;
  const wide = vw > 980;
  const VW = wide ? Math.min(vw * 0.5, 860) : vw - 40;
  const VH = VW / 1.6;
  const kids = n.children.map((c) => get(c)!);
  const parent = n.parent ? get(n.parent) : null;
  const sibs = parent ? parent.children.filter((c) => c !== id && isCard(get(c)!)).slice(0, 6) : [];

  return (
    <div className="page" data-ui style={{ ['--c' as string]: meta?.soft ?? '#cfc8bd' } as CSSProperties} ref={scroller} key={id}>
      <header className="pg-bar">
        <nav className="pg-crumbs">
          {path.map((p) => (
            <button key={p.id} onClick={() => (isCard(p) ? open(p.id) : goTo(p.id))}>{p.name}</button>
          ))}
        </nav>
        <div className="pg-act">
          <button disabled={!prev} onClick={() => prev && open(prev)} title="Previous work (←)">←</button>
          <button disabled={!next} onClick={() => next && open(next)} title="Next work (→)">→</button>
          <button className="x" onClick={closePage} title="Back to the gallery (Esc)">Close <kbd>esc</kbd></button>
        </div>
      </header>

      <section className="pg-hero">
        <div className="pg-visual" style={{ width: VW, height: VH }}>
          <Visual id={id} w={VW} h={VH} />
        </div>
        <div className="pg-head">
          <div className="pg-kicker">
            <i />
            {meta?.numeral} · {tierLabel(n)}
            {n.era && <span>{formatEra(n)}</span>}
            {n.region && <span>{n.region}</span>}
          </div>
          <h1>{n.name}</h1>
          {n.aka && <div className="pg-aka">also {n.aka.join(' · ')}</div>}
          {n.summary && <p className="pg-lead">{n.summary}</p>}
        </div>
      </section>

      <div className="pg-body">
        {n.traits && (
          <section>
            <h4>Characteristics</h4>
            <ol className="pg-traits">{n.traits.map((t) => <li key={t}>{t}</li>)}</ol>
          </section>
        )}
        {n.palette && (
          <section>
            <h4>Palette <small>click to copy</small></h4>
            <div className="pg-pal">
              {n.palette.map((p) => (
                <button key={p} style={{ ['--sw' as string]: p } as CSSProperties} onClick={() => copy(p, p)}>
                  <i />
                  <span>{copied === p ? 'copied' : p}</span>
                </button>
              ))}
            </div>
          </section>
        )}
        {(n.face || n.fonts) && (
          <section>
            <h4>Type</h4>
            <div className="pg-fonts">
              {[...(n.face ? [n.face] : []), ...(n.fonts ?? [])].map((f) => (
                <div key={f}>
                  <b style={{ fontFamily: `'${f}', serif` }}>{n.sample && f === n.face ? n.sample : 'Aa Gg'}</b>
                  <span>{f}</span>
                </div>
              ))}
            </div>
          </section>
        )}
        {n.css && (
          <section>
            <h4>CSS recipe <button className="pg-copy" onClick={() => copy('css', n.css!)}>{copied === 'css' ? 'copied ✓' : 'copy'}</button></h4>
            <pre className="pg-css">{n.css}</pre>
          </section>
        )}
        {rel.size > 0 && (
          <section>
            <h4>Connections</h4>
            <div className="pg-rel">
              {[...rel.entries()].map(([label, ts]) => (
                <div key={label}>
                  <small>{label}</small>
                  <div>{ts.map((t) => <button key={t.id} onClick={() => open(t.id)} style={{ ['--cc' as string]: PILLAR_META[t.pillar]?.soft } as CSSProperties}>{t.name}</button>)}</div>
                </div>
              ))}
            </div>
          </section>
        )}
        {kids.length > 0 && (
          <section className="wide">
            <h4>Inside <small>{kids.length}</small></h4>
            <div className="pg-grid">{kids.map((k) => <Thumb key={k.id} id={k.id} />)}</div>
          </section>
        )}
        {media.length > 1 && (
          <section className="wide">
            <h4>Media</h4>
            <div className="pg-media">{media.slice(1).map((m) => <img key={m} src={m} alt="" loading="lazy" />)}</div>
          </section>
        )}
        {sibs.length > 0 && parent && (
          <section className="wide">
            <h4>Also in {parent.name}</h4>
            <div className="pg-grid">{sibs.map((s) => <Thumb key={s} id={s} />)}</div>
          </section>
        )}
      </div>

      {next ? (
        <button className="pg-next" onClick={() => open(next)}>
          <small>Next work</small>
          <span>{get(next)!.name}</span>
          <b>→</b>
        </button>
      ) : (
        <button className="pg-next" onClick={circle}>
          <small>That was the last work · Fin.</small>
          <span>Begin again</span>
          <b>↺</b>
        </button>
      )}
    </div>
  );
}
