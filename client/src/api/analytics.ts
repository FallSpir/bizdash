import api from './client';
import type { KpiData, TrendPoint, CategoryPoint, RegionPoint } from '../types';

export interface AnalyticsParams {
  dateFrom?: string;
  dateTo?: string;
  period?: 'day' | 'week' | 'month';
}

export const analyticsApi = {
  getKpi: (params: AnalyticsParams = {}) =>
    api.get<KpiData>('/analytics/kpi', { params }).then((r) => r.data),

  getTrend: (params: AnalyticsParams = {}) =>
    api.get<TrendPoint[]>('/analytics/trend', { params }).then((r) => r.data),

  getByCategory: (params: AnalyticsParams = {}) =>
    api.get<CategoryPoint[]>('/analytics/by-category', { params }).then((r) => r.data),

  getByRegion: (params: AnalyticsParams = {}) =>
    api.get<RegionPoint[]>('/analytics/by-region', { params }).then((r) => r.data),
};
