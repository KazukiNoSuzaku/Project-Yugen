import { create } from 'zustand';

export type View = 'gallery' | 'index' | 'timeline';

interface State {
  view: View;
  /** entry page open over the gallery */
  page: string | null;
  hovered: string | null;
  searchOpen: boolean;
  /** the visitor has started travelling (hides the intro hint) */
  moved: boolean;
  /** past the landing */
  entered: boolean;
  enter: () => void;
  setView: (v: View) => void;
  setPage: (id: string | null) => void;
  hover: (id: string | null) => void;
  setSearch: (o: boolean) => void;
  markMoved: () => void;
}

export const useStore = create<State>((set) => ({
  view: 'gallery',
  page: null,
  hovered: null,
  searchOpen: false,
  moved: false,
  entered: false,
  enter: () => set({ entered: true }),
  setView: (view) => set({ view }),
  setPage: (page) => set({ page }),
  hover: (hovered) => set({ hovered }),
  setSearch: (searchOpen) => set({ searchOpen }),
  markMoved: () => set({ moved: true }),
}));
