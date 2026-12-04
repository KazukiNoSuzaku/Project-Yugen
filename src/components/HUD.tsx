import { useEffect, useRef } from 'react';
import { colorOf, get, pathTo, PILLAR_META, pillars } from '../data/graph';
import { camera, subscribe, viewport, zoomAt } from '../engine/camera';
import { focus, overview, PANEL_W } from '../engine/navigate';
import { useStore, type View } from '../store';
import { Minimap } from './Minimap';

const VIEWS: [View, string, string][] = [
  ['canvas', 'Atlas', 'A'],
  ['index', 'Index', 'I'],
  ['timeline', 'Timeline', 'T'],
];

export function HUD() {
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);
  const setSearch = useStore((s) => s.setSearch);
  const sel = useStore((s) => s.selected);
  const hovered = useStore((s) => s.hovered);
  const interacted = useStore((s) => s.interacted);
  const zoomRef = useRef<HTMLSpanElement>(null);

  useEffect(
    () =>
      subscribe(() => {
        if (zoomRef.current) zoomRef.current.textContent = `${Math.round(camera.z * 100)}%`;
      }),
    [],
  );

  const trail = sel ? pathTo(sel).slice(1) : [];
  const hov = hovered && hovered !== sel ? get(hovered) : undefined;
  const panelOpen = !!sel && view === 'canvas' && window.innerWidth > 900;
  const inset = panelOpen ? PANEL_W + 20 : 20;
  const zc = () => [(viewport.w - viewport.insetRight) / 2, viewport.h / 2] as const;

  return (
    <>
      <header className={`hud-top${view !== 'canvas' ? ' solid' : ''}`} data-ui style={{ paddingRight: inset }}>
        <button className="brand" onClick={() => overview()}>
          <span className="brand-mark">
            <i /><i /><i /><i />
          </span>
          <span className="brand-name">Yūgen</span>
          {!panelOpen && <span className="brand-sub">Taxonomy of Design</span>}
        </button>
        {view === 'canvas' && trail.length > 0 && !panelOpen && (
          <nav className="hud-trail">
            {trail.map((p, i) => (
              <button key={p.id} onClick={() => focus(p.id)} className={i === trail.length - 1 ? 'cur' : ''} style={{ ['--c' as string]: colorOf(p.id) }}>
                {p.name}
              </button>
            ))}
          </nav>
        )}
        <div className="hud-right">
          <div className="seg">
            {VIEWS.map(([v, label]) => (
              <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{label}</button>
            ))}
          </div>
          <button className="search-btn" onClick={() => setSearch(true)}>
            <span>⌕ Search</span>
            <kbd>⌘K</kbd>
          </button>
        </div>
      </header>

      {view === 'canvas' && (
        <>
          <nav className={`legend${panelOpen ? ' mini' : ''}`} data-ui>
            {pillars.map((p) => (
              <button key={p.id} onClick={() => focus(p.id)} style={{ ['--c' as string]: PILLAR_META[p.id].color }} className={sel && get(sel)?.pillar === p.id ? 'on' : ''}>
                <b>{PILLAR_META[p.id].numeral}</b>
                <span>{p.name}</span>
              </button>
            ))}
          </nav>

          <div className="dock" data-ui style={{ right: inset }}>
            <Minimap />
            <div className="zoom">
              <button title="Zoom out (−)" onClick={() => zoomAt(...zc(), 1 / 1.6)}>−</button>
              <span ref={zoomRef}>100%</span>
              <button title="Zoom in (+)" onClick={() => zoomAt(...zc(), 1.6)}>+</button>
              <button title="Overview (0)" onClick={() => overview()}>⌂</button>
            </div>
          </div>

          <div className={`hints${interacted || sel ? ' gone' : ''}`}>
            <span><kbd>scroll</kbd> zoom</span>
            <span><kbd>drag</kbd> pan</span>
            <span><kbd>click</kbd> open</span>
            <span><kbd>⌘K</kbd> search</span>
            <span><kbd>← → ↑ ↓</kbd> walk the tree</span>
          </div>

          {hov && (
            <div className="hover-tip" style={{ ['--c' as string]: colorOf(hov.id) }}>
              {hov.summary ?? hov.name}
            </div>
          )}
        </>
      )}
    </>
  );
}
