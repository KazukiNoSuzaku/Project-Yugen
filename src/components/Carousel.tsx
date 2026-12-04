import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { colorOf, formatEra, get, softOf, tierLabel } from '../data/graph';
import { MEDIA } from '../data/media';
import { focus } from '../engine/navigate';
import { hasSpecimen, Specimen } from '../specimens/Specimens';
import { useStore } from '../store';
import { Cover } from './NodeView';

/** Concave 3D carousel of a node and its siblings. */
export function Carousel() {
  const id = useStore((s) => s.zoomId);
  const setZoom = useStore((s) => s.setZoom);
  const items = useMemo(() => {
    if (!id) return [];
    const n = get(id)!;
    const sibs = n.parent ? get(n.parent)!.children : [id];
    const shown = sibs.filter((s) => s === id || hasSpecimen(s) || MEDIA[s]?.length);
    return shown.length ? shown : [id];
  }, [id]);
  const [a, setA] = useState(0);
  const [vw, setVw] = useState(window.innerWidth);

  useEffect(() => {
    if (id) setA(Math.max(0, items.indexOf(id)));
  }, [id, items]);

  useEffect(() => {
    if (!id) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(null);
      else if (e.key === 'ArrowRight') setA((v) => Math.min(items.length - 1, v + 1));
      else if (e.key === 'ArrowLeft') setA((v) => Math.max(0, v - 1));
      else if (e.key === 'Enter') {
        const t = items[a];
        setZoom(null);
        focus(t);
      } else return;
      e.stopPropagation();
      e.preventDefault();
    };
    const r = () => setVw(window.innerWidth);
    window.addEventListener('keydown', k, true);
    window.addEventListener('resize', r);
    return () => {
      window.removeEventListener('keydown', k, true);
      window.removeEventListener('resize', r);
    };
  }, [id, items, a, setZoom]);

  if (!id) return null;
  const cur = get(items[a])!;
  const W = Math.min(620, vw * 0.44);
  const H = (W * 300) / 480;
  const R = W * 2.6;
  const theta = (W + 70) / R;

  return (
    <div className="carousel" data-ui style={{ ['--c' as string]: colorOf(cur.id), ['--s' as string]: softOf(cur.id) } as CSSProperties}
      onWheel={(e) => setA((v) => Math.max(0, Math.min(items.length - 1, v + (e.deltaY + e.deltaX > 0 ? 1 : -1))))}>
      <button className="cr-close" onClick={() => setZoom(null)}>Close <kbd>esc</kbd></button>
      <div className="cr-stage" style={{ height: H * 1.5 }}>
        <div className="cr-ring" style={{ transform: `translateZ(${R}px)` }}>
          {items.map((it, i) => {
            const k = i - a;
            if (Math.abs(k) > 4) return null;
            return (
              <button
                key={it}
                className={`cr-item${k === 0 ? ' on' : ''}`}
                style={{ width: W, height: H, marginLeft: -W / 2, marginTop: -H / 2, transform: `rotateY(${k * theta}rad) translateZ(${-R}px)` }}
                onClick={() => (k === 0 ? (setZoom(null), focus(it)) : setA(i))}
              >
                {MEDIA[it]?.length ? <img src={MEDIA[it][0]} alt="" /> : hasSpecimen(it) ? <Specimen id={it} width={W} height={H} /> : <Cover n={get(it)!} />}
                <i className="cr-dots" />
              </button>
            );
          })}
        </div>
      </div>
      <div className="cr-cap" key={cur.id}>
        <div className="cr-kicker">
          {tierLabel(cur)}
          {cur.era && <span>{formatEra(cur)}</span>}
          <span>{a + 1} / {items.length}</span>
        </div>
        <div className="cr-title">{cur.name}</div>
        {cur.summary && <p>{cur.summary}</p>}
        <div className="cr-actions">
          <button onClick={() => setA(Math.max(0, a - 1))} disabled={a === 0}>←</button>
          <button className="primary" onClick={() => (setZoom(null), focus(cur.id))}>Open in atlas</button>
          <button onClick={() => setA(Math.min(items.length - 1, a + 1))} disabled={a === items.length - 1}>→</button>
        </div>
      </div>
    </div>
  );
}
