import api from './client';
import type { LayoutItem } from '../types';

export const dashboardApi = {
  getLayout: () => api.get<LayoutItem[]>('/dashboard/layout').then((r) => r.data),
  saveLayout: (layout: LayoutItem[]) =>
    api.put('/dashboard/layout', { layout }).then((r) => r.data),
};
