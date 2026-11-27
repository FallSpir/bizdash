import api from './client';
import type { Report } from '../types';

export const reportsApi = {
  getAll: () => api.get<Report[]>('/reports').then((r) => r.data),
  create: (data: { name: string; filters: Record<string, unknown> }) =>
    api.post<Report>('/reports', data).then((r) => r.data),
  remove: (id: string) => api.delete(`/reports/${id}`).then((r) => r.data),
};
