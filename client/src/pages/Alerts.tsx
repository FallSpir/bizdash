import { useEffect, useState } from 'react';
import { Header } from '../components/layout/Header';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { alertsApi, type AlertPayload } from '../api/alerts';
import { useAuthStore } from '../store/authStore';
import type { Alert } from '../types';

const METRICS = [
  { value: 'revenue', label: 'Выручка (Br)' },
  { value: 'count', label: 'Количество продаж' },
  { value: 'avg_check', label: 'Средний чек (Br)' },
];
const OPERATORS = [
  { value: 'gt', label: '> больше' },
  { value: 'lt', label: '< меньше' },
  { value: 'eq', label: '= равно' },
];

const metricLabel: Record<string, string> = { revenue: 'Выручка', count: 'Продажи', avg_check: 'Ср. чек' };
const opLabel: Record<string, string> = { gt: '>', lt: '<', eq: '=' };

export function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editing, setEditing] = useState<Alert | null>(null);
  const [form, setForm] = useState<AlertPayload>({ name: '', metric: 'revenue', operator: 'gt', threshold: 0, active: true });
  const [formError, setFormError] = useState('');

  const { user } = useAuthStore();
  const canEdit = user?.role === 'admin' || user?.role === 'analyst';
  const canDelete = user?.role === 'admin';

  const load = () => alertsApi.getAll().then(setAlerts);
  useEffect(() => { load(); }, []);

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', metric: 'revenue', operator: 'gt', threshold: 0, active: true });
    setModal('create');
  };

  const openEdit = (a: Alert) => {
    setEditing(a);
    setForm({ name: a.name, metric: a.metric, operator: a.operator, threshold: Number(a.threshold), active: a.active });
    setModal('edit');
  };

  const submit = async () => {
    setFormError('');
    try {
      if (modal === 'create') await alertsApi.create(form);
      else if (editing) await alertsApi.update(editing.id, form);
      setModal(null);
      load();
    } catch {
      setFormError('Ошибка сохранения. Попробуйте ещё раз.');
    }
  };

  const toggle = async (a: Alert) => {
    await alertsApi.update(a.id, { active: !a.active });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Удалить алерт?')) return;
    await alertsApi.remove(id);
    load();
  };

  return (
    <div className="flex flex-col h-screen">
      <Header title="Алерты" actions={canEdit ? <Button size="sm" onClick={openCreate}>+ Создать алерт</Button> : undefined} />

      <div className="flex-1 overflow-auto px-6 py-4">
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-2">
            <p style={{ color: 'var(--text-muted)' }}>Нет настроенных алертов</p>
            {canEdit && <Button size="sm" onClick={openCreate}>Создать первый</Button>}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {alerts.map((a) => (
              <Card key={a.id} className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: a.active ? 'var(--success)' : 'var(--text-muted)' }} />
                  <div>
                    <p className="font-medium">{a.name}</p>
                    <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {metricLabel[a.metric]} {opLabel[a.operator]} {Number(a.threshold).toLocaleString('ru')}
                    </p>
                    {a.events && a.events.length > 0 && (
                      <p className="text-xs mt-0.5" style={{ color: 'var(--warning)' }}>
                        Последнее срабатывание: {new Date(a.events[0].triggeredAt).toLocaleString('ru')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {canEdit && (
                    <Button variant="secondary" size="sm" onClick={() => toggle(a)}>
                      {a.active ? 'Пауза' : 'Активировать'}
                    </Button>
                  )}
                  {canEdit && <button onClick={() => openEdit(a)} className="hover:opacity-70 text-xs" style={{ color: 'var(--text-muted)' }}>Изм.</button>}
                  {canDelete && <button onClick={() => remove(a.id)} className="hover:opacity-70 text-xs" style={{ color: 'var(--danger)' }}>Удал.</button>}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal open={!!modal} onClose={() => { setModal(null); setFormError(''); }} title={modal === 'create' ? 'Новый алерт' : 'Редактировать'}>
        <div className="flex flex-col gap-4">
          <Input label="Название" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Низкая выручка" />
          <Select label="Метрика" value={form.metric} onChange={(e) => set('metric', e.target.value)} options={METRICS} />
          <Select label="Условие" value={form.operator} onChange={(e) => set('operator', e.target.value)} options={OPERATORS} />
          <Input label="Пороговое значение" type="number" value={form.threshold}
            onChange={(e) => set('threshold', parseFloat(e.target.value))} />
          {formError && <p className="text-sm" style={{ color: 'var(--danger)' }}>{formError}</p>}
          <Button onClick={submit}>Сохранить</Button>
        </div>
      </Modal>
    </div>
  );
}
