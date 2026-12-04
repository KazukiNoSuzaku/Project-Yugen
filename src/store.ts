import { create } from 'zustand';

export type View = 'canvas' | 'index' | 'timeline';

interface State {
  selected: string | null;
  hovered: string | null;
  view: View;
  searchOpen: boolean;
  interacted: boolean;
  zoomId: string | null;
  setZoom: (id: string | null) => void;
  select: (id: string | null) => void;
  hover: (id: string | null) => void;
  setView: (v: View) => void;
  setSearch: (o: boolean) => void;
  markInteracted: () => void;
}

export const useStore = create<State>((set) => ({
  selected: null,
  hovered: null,
  view: 'canvas',
  searchOpen: false,
  interacted: false,
  zoomId: null,
  setZoom: (zoomId) => set({ zoomId }),
  select: (id) => set({ selected: id }),
  hover: (id) => set({ hovered: id }),
  setView: (view) => set({ view }),
  setSearch: (searchOpen) => set({ searchOpen }),
  markInteracted: () => set({ interacted: true }),
}));
