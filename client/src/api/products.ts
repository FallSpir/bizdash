import api from './client';
import type { Product } from '../types';

export interface ProductPayload {
  name: string;
  category: string;
  price: number;
}

export const productsApi = {
  getAll: () => api.get<Product[]>('/products').then((r) => r.data),
  create: (data: ProductPayload) => api.post<Product>('/products', data).then((r) => r.data),
  update: (id: string, data: Partial<ProductPayload>) => api.put<Product>(`/products/${id}`, data).then((r) => r.data),
  remove: (id: string) => api.delete(`/products/${id}`).then((r) => r.data),
};
