export type Role = 'admin' | 'analyst' | 'viewer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  createdAt: string;
}

export interface Sale {
  id: string;
  productId: string;
  userId: string;
  amount: number;
  quantity: number;
  region: string;
  saleDate: string;
  createdAt: string;
  product?: Product;
  user?: { name: string };
}

export interface SalesPage {
  data: Sale[];
  total: number;
  page: number;
  limit: number;
}

export interface KpiMetric {
  value: number;
  change: number;
}

export interface KpiData {
  revenue: KpiMetric;
  count: KpiMetric;
  avgCheck: KpiMetric;
}

export interface TrendPoint {
  label: string;
  revenue: number;
  count: number;
}

export interface CategoryPoint {
  category: string;
  revenue: number;
  count: number;
}

export interface RegionPoint {
  region: string;
  revenue: number;
  count: number;
}

export interface Report {
  id: string;
  name: string;
  filters: Record<string, unknown>;
  createdAt: string;
}

export type AlertOperator = 'gt' | 'lt' | 'eq';
export type AlertMetric = 'revenue' | 'count' | 'avg_check';

export interface Alert {
  id: string;
  name: string;
  metric: AlertMetric;
  operator: AlertOperator;
  threshold: number;
  active: boolean;
  createdAt: string;
  events?: AlertEvent[];
}

export interface AlertEvent {
  id: string;
  alertId: string;
  value: number;
  triggeredAt: string;
  alert?: { name: string; metric: string };
}

export interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Filters {
  dateFrom: string;
  dateTo: string;
  category: string;
  region: string;
}
