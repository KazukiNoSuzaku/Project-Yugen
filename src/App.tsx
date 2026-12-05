import { useEffect } from 'react';
import { get } from './data/graph';
import { IndexView } from './components/IndexView';
import { Search } from './components/Search';
import { TimelineView } from './components/TimelineView';
import { cam, flyTo, travel } from './gallery/camera';
import { Chrome } from './gallery/Chrome';
import { Gallery } from './gallery/Gallery';
import { atEnd, closePage, isWarping, open, pushOn } from './gallery/nav';
import { Page } from './gallery/Page';
import { Landing } from './gallery/Landing';
import { items, standpoint } from './gallery/space';
import { useStore } from './store';
import { choose } from './gallery/Carousel';
import { frontIndex, inPrologue, turn } from './gallery/ring';

const seq = items.filter((i) => i.kind === 'card');

/** The work just ahead of the camera, for keyboard stepping. */
function stepWork(dir: 1 | -1) {
  let i = seq.findIndex((c) => c.z > cam.z + 600);
  if (i < 0) i = seq.length;
  const j = Math.min(seq.length - 1, Math.max(0, i + (dir > 0 ? 0 : -2)));
  const sp = standpoint(seq[j].id);
  if (sp) flyTo(sp);
}

export default function App() {
  const view = useStore((s) => s.view);
  const entered = useStore((s) => s.entered);

  // deep links; otherwise a slow push-in to the title
  useEffect(() => {
    const fromHash = () => location.hash.replace(/^#\/?/, '');
    const id = fromHash();
    // a deep link skips the landing
    if (id && get(id)) {
      useStore.getState().enter();
      open(id, { instant: true });
    }
    const onHash = () => {
      const h = fromHash();
      if (h && get(h) && h !== useStore.getState().page) open(h, { instant: true });
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = useStore.getState();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        return st.setSearch(!st.searchOpen);
      }
      if ((e.target as HTMLElement)?.closest?.('input, textarea') || st.searchOpen) return;
      if (e.key === '/') {
        e.preventDefault();
        return st.setSearch(true);
      }
      if (e.key === 'Escape') {
        if (st.page) return closePage();
        if (st.view !== 'gallery') return st.setView('gallery');
        return;
      }
      if (st.page) {
        const btn = (sel: string) => document.querySelector<HTMLButtonElement>(sel);
        if (e.key === 'ArrowLeft') btn('.pg-act button:nth-child(1)')?.click();
        if (e.key === 'ArrowRight') btn('.pg-act button:nth-child(2)')?.click();
        return;
      }
      if (st.view !== 'gallery') return;
      st.markMoved();
      if (inPrologue() && ['ArrowRight', 'ArrowLeft', 'Enter'].includes(e.key)) {
        e.preventDefault();
        if (e.key === 'Enter') return choose(frontIndex());
        return turn(e.key === 'ArrowRight' ? 1 : -1);
      }
      if (isWarping()) return e.preventDefault();
      if (atEnd() && ['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        if (!e.repeat) pushOn(0.34); // three deliberate presses close the loop
        return;
      }
      switch (e.key) {
        case 'ArrowDown': case 'PageDown': case ' ': e.preventDefault(); return travel(e.key === 'ArrowDown' ? 500 : 1400);
        case 'ArrowUp': case 'PageUp': e.preventDefault(); return travel(e.key === 'ArrowUp' ? -500 : -1400);
        case 'ArrowRight': e.preventDefault(); return stepWork(1);
        case 'ArrowLeft': e.preventDefault(); return stepWork(-1);
        case 'Enter': {
          const h = st.hovered ?? seq.find((c) => c.z > cam.z + 200)?.id;
          if (h) open(h);
          return;
        }
        case 'i': return st.setView('index');
        case 't': return st.setView('timeline');
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <Gallery />
      <div className="grain" />
      <Page />
      {view === 'index' && <IndexView />}
      {view === 'timeline' && <TimelineView />}
      {entered && <Chrome />}
      <Search />
      {!entered && <Landing />}
    </>
  );
}
