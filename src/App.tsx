import { useEffect } from 'react';
import { get, overviewBounds } from './data/graph';
import { camera, invalidate, viewport, zoomAt } from './engine/camera';
import { closePanel, focus, overview, step } from './engine/navigate';
import { useStore } from './store';
import { Canvas } from './components/Canvas';
import { DetailPanel } from './components/DetailPanel';
import { HUD } from './components/HUD';
import { IndexView } from './components/IndexView';
import { Search } from './components/Search';
import { Carousel } from './components/Carousel';
import { TimelineView } from './components/TimelineView';

export default function App() {
  const view = useStore((s) => s.view);

  // intro: start close, settle back to the whole atlas, then honour a deep link
  useEffect(() => {
    const z = Math.min(viewport.w / overviewBounds.w, viewport.h / overviewBounds.h);
    camera.x = overviewBounds.cx;
    camera.y = overviewBounds.cy;
    camera.z = z * 1.7; // begin close, settle back to the whole atlas
    invalidate();
    const id = location.hash.replace(/^#\/?/, '');
    const t = setTimeout(() => (id && get(id) ? focus(id) : overview()), 250);
    const onHash = () => {
      const h = location.hash.replace(/^#\/?/, '');
      if (h && get(h) && h !== useStore.getState().selected) focus(h);
    };
    window.addEventListener('hashchange', onHash);
    return () => {
      clearTimeout(t);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = useStore.getState();
      const typing = (e.target as HTMLElement)?.closest?.('input, textarea');
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        st.setSearch(!st.searchOpen);
        return;
      }
      if (typing || st.searchOpen || st.zoomId) return;
      if (e.key === '/') {
        e.preventDefault();
        st.setSearch(true);
        return;
      }
      if (e.key === 'Escape') {
        if (st.view !== 'canvas') st.setView('canvas');
        else if (st.selected) {
          const n = get(st.selected);
          if (n?.parent && n.depth > 1) focus(n.parent);
          else closePanel();
        }
        return;
      }
      if (e.key.toLowerCase() === 'i') return st.setView(st.view === 'index' ? 'canvas' : 'index');
      if (e.key.toLowerCase() === 't') return st.setView(st.view === 'timeline' ? 'canvas' : 'timeline');
      if (e.key.toLowerCase() === 'a') return st.setView('canvas');
      if (st.view !== 'canvas') return;
      st.markInteracted();
      const cx = (viewport.w - viewport.insetRight) / 2, cy = viewport.h / 2;
      switch (e.key) {
        case 'ArrowRight': e.preventDefault(); return step('next');
        case 'ArrowLeft': e.preventDefault(); return step('prev');
        case 'ArrowDown': e.preventDefault(); return step('down');
        case 'ArrowUp': e.preventDefault(); return step('up');
        case 'Enter': return st.selected && get(st.selected)?.children[0] && step('down');
        case ' ': e.preventDefault(); return st.selected && st.setZoom(st.selected);
        case '0': case 'h': return overview();
        case '+': case '=': return zoomAt(cx, cy, 1.6);
        case '-': case '_': return zoomAt(cx, cy, 1 / 1.6);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <Canvas />
      <HUD />
      <DetailPanel />
      {view === 'index' && <IndexView />}
      {view === 'timeline' && <TimelineView />}
      <Carousel />
      <Search />
    </>
  );
}
