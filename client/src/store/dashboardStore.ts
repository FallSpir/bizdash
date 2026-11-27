import { create } from 'zustand';
import type { LayoutItem } from '../types';
import { dashboardApi } from '../api/dashboard';

interface DashboardState {
  layout: LayoutItem[];
  savedLayout: LayoutItem[];
  editMode: boolean;
  loading: boolean;
  fetchLayout: () => Promise<void>;
  setLayout: (layout: LayoutItem[]) => void;
  saveLayout: () => Promise<void>;
  startEditMode: () => void;
  cancelEditMode: () => void;
  commitEditMode: () => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  layout: [],
  savedLayout: [],
  editMode: false,
  loading: false,

  fetchLayout: async () => {
    set({ loading: true });
    try {
      const layout = await dashboardApi.getLayout();
      set({ layout, savedLayout: layout });
    } finally {
      set({ loading: false });
    }
  },

  setLayout: (layout) => set({ layout }),

  saveLayout: async () => {
    await dashboardApi.saveLayout(get().layout);
  },

  startEditMode: () => set((s) => ({ editMode: true, savedLayout: s.layout })),
  cancelEditMode: () => set((s) => ({ editMode: false, layout: s.savedLayout })),
  commitEditMode: () => set((s) => ({ editMode: false, savedLayout: s.layout })),
}));
