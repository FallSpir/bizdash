import api from './client';
import type { Alert, AlertEvent, AlertMetric, AlertOperator } from '../types';

export interface AlertPayload {
  name: string;
  metric: AlertMetric;
  operator: AlertOperator;
  threshold: number;
  active?: boolean;
}

export const alertsApi = {
  getAll: () => api.get<Alert[]>('/alerts').then((r) => r.data),
  create: (data: AlertPayload) => api.post<Alert>('/alerts', data).then((r) => r.data),
  update: (id: string, data: Partial<AlertPayload>) => api.put<Alert>(`/alerts/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/alerts/${id}`).then((r) => r.data),
  getEvents: () => api.get<AlertEvent[]>('/alerts/events').then((r) => r.data),
};
