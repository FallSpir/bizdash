import { create } from 'zustand';
import type { Filters } from '../types';

interface FiltersState extends Filters {
  setFilter: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  reset: () => void;
}

const defaults: Filters = {
  dateFrom: '',
  dateTo: '',
  category: '',
  region: '',
};

export const useFiltersStore = create<FiltersState>((set) => ({
  ...defaults,
  setFilter: (key, value) => set({ [key]: value }),
  reset: () => set(defaults),
}));
