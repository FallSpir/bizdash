import api from './client';
import type { Sale, SalesPage } from '../types';

export interface SaleFilters {
  dateFrom?: string;
  dateTo?: string;
  category?: string;
  region?: string;
  page?: number;
  limit?: number;
}

export interface SalePayload {
  productId: string;
  amount: number;
  quantity: number;
  region: string;
  saleDate: string;
}

export const salesApi = {
  getAll: (params: SaleFilters = {}) =>
    api.get<SalesPage>('/sales', { params }).then((r) => r.data),

  create: (data: SalePayload) =>
    api.post<Sale>('/sales', data).then((r) => r.data),

  update: (id: string, data: Partial<SalePayload>) =>
    api.put<Sale>(`/sales/${id}`, data).then((r) => r.data),

  remove: (id: string) =>
    api.delete(`/sales/${id}`).then((r) => r.data),

  importCsv: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post<{ imported: number }>('/sales/import', form).then((r) => r.data);
  },
};
