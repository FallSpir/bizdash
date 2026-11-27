import { useEffect, useState, useCallback } from 'react';
import { Header } from '../components/layout/Header';
import { FiltersBar } from '../components/layout/FiltersBar';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Card } from '../components/ui/Card';
import { salesApi, type SalePayload } from '../api/sales';
import { productsApi } from '../api/products';
import { useFiltersStore } from '../store/filtersStore';
import { useAuthStore } from '../store/authStore';
import { useExport } from '../hooks/useExport';
import { useSocket } from '../hooks/useSocket';
import type { Sale, Product } from '../types';

const REGIONS = ['Север', 'Юг', 'Запад', 'Восток', 'Центр'];

export function Sales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editing, setEditing] = useState<Sale | null>(null);
  const [form, setForm] = useState<SalePayload>({ productId: '', amount: 0, quantity: 1, region: 'Север', saleDate: '' });
  const [formError, setFormError] = useState('');
  const filters = useFiltersStore();
  const { user } = useAuthStore();
  const { exportExcel } = useExport();
  const limit = 15;

  const canEdit = user?.role === 'admin' || user?.role === 'analyst';
  const canDelete = user?.role === 'admin';

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await salesApi.getAll({
        dateFrom: filters.dateFrom || undefined,
        dateTo: filters.dateTo || undefined,
        category: filters.category || undefined,
        region: filters.region || undefined,
        page, limit,
      });
      setSales(res.data);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  }, [filters.dateFrom, filters.dateTo, filters.category, filters.region, page]);

  useEffect(() => { setPage(1); }, [filters.dateFrom, filters.dateTo, filters.category, filters.region]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { productsApi.getAll().then(setProducts); }, []);

  useSocket('sales:created', useCallback(() => load(), [load]));
  useSocket('sales:updated', useCallback(() => load(), [load]));
  useSocket('sales:deleted', useCallback(() => load(), [load]));
  useSocket('sales:bulk_created', useCallback(() => load(), [load]));

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const openCreate = () => {
    setEditing(null);
    setForm({ productId: products[0]?.id ?? '', amount: 0, quantity: 1, region: 'Север', saleDate: new Date().toISOString().slice(0, 10) });
    setModal('create');
  };

  const openEdit = (s: Sale) => {
    setEditing(s);
    setForm({ productId: s.productId, amount: Number(s.amount), quantity: s.quantity, region: s.region, saleDate: s.saleDate.slice(0, 10) });
    setModal('edit');
  };

  const submit = async () => {
    setFormError('');
    try {
      if (modal === 'create') await salesApi.create(form);
      else if (editing) await salesApi.update(editing.id, form);
      setModal(null);
      load();
    } catch {
      setFormError('Ошибка сохранения. Попробуйте ещё раз.');
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Удалить запись?')) return;
    await salesApi.remove(id);
    load();
  };

  const importCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await salesApi.importCsv(file);
    alert(`Импортировано: ${res.imported} записей`);
    e.target.value = '';
    load();
  };

  const pages = Math.ceil(total / limit);

  return (
    <div className="flex flex-col h-screen">
      <Header
        title="Продажи"
        actions={
          <div className="flex gap-2 items-center">
            <Button variant="secondary" size="sm" onClick={() => exportExcel(sales)}>Excel</Button>
            {canEdit && (
              <>
                <label className="cursor-pointer">
                  <span className="px-3 py-1.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-80"
                    style={{ background: 'var(--bg-card2)', border: '1px solid var(--border)', color: 'var(--text)' }}>
                    Импорт CSV
                  </span>
                  <input type="file" accept=".csv" className="hidden" onChange={importCsv} />
                </label>
                <Button size="sm" onClick={openCreate}>+ Добавить</Button>
              </>
            )}
          </div>
        }
      />
      <FiltersBar />

      <div className="flex-1 overflow-auto px-6 py-4">
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Дата', 'Продукт', 'Категория', 'Регион', 'Кол-во', 'Сумма', 'Менеджер', ''].map((h) => (
                    <th key={h} className="text-left pb-3 pr-4 font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>Загрузка...</td></tr>
                ) : sales.length === 0 ? (
                  <tr><td colSpan={8} className="py-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>Нет данных по выбранным фильтрам</td></tr>
                ) : sales.map((s) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--border)' }}
                    className="hover:opacity-80 transition-opacity">
                    <td className="py-3 pr-4">{new Date(s.saleDate).toLocaleDateString('ru')}</td>
                    <td className="py-3 pr-4">{s.product?.name}</td>
                    <td className="py-3 pr-4">
                      <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: 'var(--bg-card2)' }}>
                        {s.product?.category}
                      </span>
                    </td>
                    <td className="py-3 pr-4">{s.region}</td>
                    <td className="py-3 pr-4">{s.quantity}</td>
                    <td className="py-3 pr-4 font-medium">{Number(s.amount).toLocaleString('ru')} Br</td>
                    <td className="py-3 pr-4" style={{ color: 'var(--text-muted)' }}>{s.user?.name}</td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        {canEdit && <button onClick={() => openEdit(s)} className="hover:opacity-70 transition-opacity text-xs" style={{ color: 'var(--text-muted)' }}>Изм.</button>}
                        {canDelete && <button onClick={() => remove(s.id)} className="hover:opacity-70 transition-opacity text-xs" style={{ color: 'var(--danger)' }}>Удал.</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Всего: {total}</p>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</Button>
              <span className="text-sm px-2 py-1.5">{page} / {pages || 1}</span>
              <Button variant="secondary" size="sm" disabled={page >= pages} onClick={() => setPage(p => p + 1)}>→</Button>
            </div>
          </div>
        </Card>
      </div>

      <Modal open={!!modal} onClose={() => { setModal(null); setFormError(''); }} title={modal === 'create' ? 'Новая продажа' : 'Редактировать'}>
        <div className="flex flex-col gap-4">
          <Select label="Продукт" value={form.productId} onChange={(e) => set('productId', e.target.value)}
            options={products.map(p => ({ value: p.id, label: p.name }))} />
          <Input label="Количество" type="number" min={1} value={form.quantity}
            onChange={(e) => set('quantity', parseInt(e.target.value))} />
          <Input label="Сумма (Br)" type="number" min={0} step={0.01} value={form.amount}
            onChange={(e) => set('amount', parseFloat(e.target.value))} />
          <Select label="Регион" value={form.region} onChange={(e) => set('region', e.target.value)}
            options={REGIONS.map(r => ({ value: r, label: r }))} />
          <Input label="Дата" type="date" value={form.saleDate} onChange={(e) => set('saleDate', e.target.value)} />
          {formError && <p className="text-sm" style={{ color: 'var(--danger)' }}>{formError}</p>}
          <Button onClick={submit}>Сохранить</Button>
        </div>
      </Modal>
    </div>
  );
}
