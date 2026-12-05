import { get, isCard, pillars } from '../data/graph';
import { setFront } from './ring';
import { useStore } from '../store';
import { flyTo, jump } from './camera';
import { START_Z, standpoint } from './space';

function writeHash(id: string | null) {
  const h = id ? `#/${id}` : '#/';
  if (location.hash !== h) history.replaceState(null, '', h);
}

/** Open an entry: glide to it in the corridor, then unfold its page. */
export function open(id: string, opts: { instant?: boolean } = {}) {
  const n = get(id);
  if (!n) return;
  const st = useStore.getState();
  if (n.depth <= 1 || (!isCard(n) && n.depth === 2)) return goTo(id, opts);
  const sp = standpoint(id);
  writeHash(id);
  const fromGallery = st.view === 'gallery' && !st.page && !opts.instant;
  if (st.view !== 'gallery') st.setView('gallery');
  if (!sp) return st.setPage(id);
  if (fromGallery) flyTo(sp, () => useStore.getState().setPage(id));
  else {
    jump(sp);
    st.setPage(id);
  }
}

/** Travel to a chapter (pillar) or section (domain) without opening a page. */
export function goTo(id: string, opts: { instant?: boolean } = {}) {
  const st = useStore.getState();
  const sp = standpoint(id);
  const pi = pillars.findIndex((p) => p.id === id);
  if (pi >= 0) setFront(pi); // the carousel turns to the chapter being entered
  st.setPage(null);
  if (st.view !== 'gallery') st.setView('gallery');
  writeHash(id === 'yugen' ? null : id);
  if (!sp) return;
  if (opts.instant) jump(sp);
  else flyTo(sp);
}

export function closePage() {
  useStore.getState().setPage(null);
  writeHash(null);
}

export function home() {
  const st = useStore.getState();
  st.setPage(null);
  st.setView('gallery');
  writeHash(null);
  flyTo({ x: 0, y: 0, z: START_Z });
}
