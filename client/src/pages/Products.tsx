import { useEffect, useState } from 'react';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Card } from '../components/ui/Card';
import { productsApi, type ProductPayload } from '../api/products';
import { useAuthStore } from '../store/authStore';
import type { Product } from '../types';

const CATEGORIES = ['Электроника', 'Одежда', 'Продукты', 'Мебель', 'Спорт'];

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductPayload>({ name: '', category: 'Электроника', price: 0 });
  const [formError, setFormError] = useState('');
  const { user } = useAuthStore();

  const canEdit = user?.role === 'admin' || user?.role === 'analyst';
  const canDelete = user?.role === 'admin';

  const load = () => {
    setLoading(true);
    return productsApi.getAll().then(setProducts).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', category: 'Электроника', price: 0 });
    setModal('create');
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({ name: p.name, category: p.category, price: Number(p.price) });
    setModal('edit');
  };

  const submit = async () => {
    setFormError('');
    try {
      if (modal === 'create') await productsApi.create(form);
      else if (editing) await productsApi.update(editing.id, form);
      setModal(null);
      load();
    } catch {
      setFormError('Ошибка сохранения. Попробуйте ещё раз.');
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Удалить продукт?')) return;
    await productsApi.remove(id);
    load();
  };

  return (
    <div className="flex flex-col h-screen">
      <Header
        title="Продукты"
        actions={canEdit ? <Button size="sm" onClick={openCreate}>+ Добавить</Button> : undefined}
      />

      <div className="flex-1 overflow-auto px-6 py-4">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <p style={{ color: 'var(--text-muted)' }}>Загрузка...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-2">
            <p style={{ color: 'var(--text-muted)' }}>Нет продуктов</p>
            {canEdit && <Button size="sm" onClick={openCreate}>Добавить первый</Button>}
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <Card key={p.id} className="flex flex-col gap-2">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{p.name}</p>
                  <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block"
                    style={{ background: 'var(--bg-card2)', color: 'var(--text-muted)' }}>
                    {p.category}
                  </span>
                </div>
                <div className="flex gap-1">
                  {canEdit && <button onClick={() => openEdit(p)} className="hover:opacity-70 text-xs" style={{ color: 'var(--text-muted)' }}>Изм.</button>}
                  {canDelete && <button onClick={() => remove(p.id)} className="hover:opacity-70 text-xs" style={{ color: 'var(--danger)' }}>Удал.</button>}
                </div>
              </div>
              <p className="text-xl font-bold mt-1">{Number(p.price).toLocaleString('ru')} Br</p>
            </Card>
          ))}
        </div>
        )}
      </div>

      <Modal open={!!modal} onClose={() => { setModal(null); setFormError(''); }} title={modal === 'create' ? 'Новый продукт' : 'Редактировать'}>
        <div className="flex flex-col gap-4">
          <Input label="Название" value={form.name} onChange={(e) => set('name', e.target.value)} />
          <Select label="Категория" value={form.category} onChange={(e) => set('category', e.target.value)}
            options={CATEGORIES.map((c) => ({ value: c, label: c }))} />
          <Input label="Цена (Br)" type="number" min={0} step={0.01} value={form.price}
            onChange={(e) => set('price', parseFloat(e.target.value))} />
          {formError && <p className="text-sm" style={{ color: 'var(--danger)' }}>{formError}</p>}
          <Button onClick={submit}>Сохранить</Button>
        </div>
      </Modal>
    </div>
  );
}
