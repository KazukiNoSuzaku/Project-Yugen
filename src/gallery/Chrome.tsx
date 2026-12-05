import { useEffect, useRef, useState } from 'react';
import { get, PILLAR_META, pillars } from '../data/graph';
import { useStore, type View } from '../store';
import { cam, subscribe } from './camera';
import { atEnd, circle, goTo, home } from './nav';
import { chapterZ, END_Z, items, locate, START_Z } from './space';
import { choose } from './Carousel';
import { inPrologue, onFront } from './ring';

const VIEWS: [View, string][] = [
  ['gallery', 'Gallery'],
  ['index', 'Index'],
  ['timeline', 'Timeline'],
];
const cards = items.filter((i) => i.kind === 'card');

export function Chrome() {
  const view = useStore((s) => s.view);
  const page = useStore((s) => s.page);
  const moved = useStore((s) => s.moved);
  const setView = useStore((s) => s.setView);
  const setSearch = useStore((s) => s.setSearch);
  const [loc, setLoc] = useState<{ pillar: string | null; domain: string | null }>({ pillar: null, domain: null });
  const [pro, setPro] = useState(true);
  const [end, setEnd] = useState(false);
  const [front, setFront] = useState(0);
  const fill = useRef<HTMLDivElement>(null);
  useEffect(() => onFront(setFront), []);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let key = '';
    return subscribe(() => {
      setPro(inPrologue());
      setEnd(atEnd());
      const l = locate(cam.z);
      const k = `${l.pillar}|${l.domain}`;
      if (k !== key) {
        key = k;
        setLoc(l);
      }
      const t = Math.min(1, Math.max(0, (cam.z - START_Z) / (END_Z - START_Z)));
      if (fill.current) fill.current.style.transform = `scaleY(${t})`;
      if (count.current) {
        let i = 0;
        while (i < cards.length && cards[i].z < cam.z + 300) i++;
        count.current.textContent = String(i).padStart(3, '0');
      }
    });
  }, []);

  const inGallery = view === 'gallery';
  const p = loc.pillar ? get(loc.pillar) : null;
  const d = loc.domain ? get(loc.domain) : null;

  return (
    <>
      <header className={`ch-top${inGallery ? '' : ' solid'}`} data-ui>
        <button className="ch-mark" onClick={home}>
          Yūgen<sup>幽玄</sup>
        </button>
        <nav className="ch-views">
          {VIEWS.map(([v, label]) => (
            <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{label}</button>
          ))}
        </nav>
        <button className="ch-search" onClick={() => setSearch(true)}>
          Search <kbd>⌘K</kbd>
        </button>
      </header>

      {inGallery && !page && (
        <>
          <nav className={`ch-rail${pro ? ' pro' : ''}`} data-ui>
            <div className="ch-line"><div ref={fill} /></div>
            {pillars.map((pl, i) => {
              const on = pro ? i === front : loc.pillar === pl.id;
              return (
                <button key={pl.id} className={on ? 'on' : ''} style={{ ['--c' as string]: PILLAR_META[pl.id].soft }} onClick={() => (pro ? choose(i) : goTo(pl.id))} title={pl.name}>
                  <b>{PILLAR_META[pl.id].numeral}</b>
                  <span>{pl.name}</span>
                </button>
              );
            })}
          </nav>

          <div className="ch-loc" data-ui>
            {end ? (
              <>
                <small>終 — Epilogue</small>
                <button onClick={circle}>Fin. Begin again ↺</button>
              </>
            ) : p ? (
              <>
                <small style={{ color: PILLAR_META[p.id].soft }}>{PILLAR_META[p.id].numeral} — Chapter</small>
                <button onClick={() => goTo(p.id)}>{p.name}</button>
                {d && <button className="dm" onClick={() => goTo(d.id)}>{d.name}</button>}
              </>
            ) : (
              <>
                <small>Prologue</small>
                <span>An atlas of visual culture</span>
              </>
            )}
          </div>

          <div className="ch-count" data-ui>
            <span ref={count}>000</span>
            <i>/</i>
            {String(cards.length).padStart(3, '0')}
            <small>works</small>
          </div>

          <div className={`ch-hint${moved ? ' gone' : ''}`}>
            {pro ? (
              <>
                <span><kbd>scroll</kbd> turn</span>
                <span><kbd>drag</kbd> spin</span>
                <span><kbd>click</kbd> enter a chapter</span>
                <span><kbd>↓</kbd> walk in</span>
              </>
            ) : (
              <>
                <span><kbd>scroll</kbd> travel</span>
                <span><kbd>drag</kbd> drift</span>
                <span><kbd>click</kbd> open a work</span>
                <span><kbd>← →</kbd> step</span>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}

/** Chapter z positions, exposed for keyboard stepping. */
export const chapterList = pillars.map((p) => ({ id: p.id, z: chapterZ.get(p.id)! }));
