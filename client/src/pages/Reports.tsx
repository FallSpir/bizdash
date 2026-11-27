import { useEffect, useState } from 'react';
import { Header } from '../components/layout/Header';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { reportsApi } from '../api/reports';
import { useFiltersStore } from '../store/filtersStore';
import { useAuthStore } from '../store/authStore';
import { useExport } from '../hooks/useExport';
import { salesApi } from '../api/sales';
import type { Report } from '../types';

export function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [modal, setModal] = useState(false);
  const [name, setName] = useState('');
  const filters = useFiltersStore();
  const { user } = useAuthStore();
  const { exportPdf, exportExcel } = useExport();
  const canEdit = user?.role === 'admin' || user?.role === 'analyst';

  const load = () => reportsApi.getAll().then(setReports);
  useEffect(() => { load(); }, []);

  const save = async () => {
    await reportsApi.create({ name, filters: { ...filters } });
    setModal(false);
    setName('');
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Удалить отчёт?')) return;
    await reportsApi.remove(id);
    load();
  };

  const handleExcelExport = async (r: Report) => {
    const f = r.filters as Record<string, string>;
    const res = await salesApi.getAll({ dateFrom: f.dateFrom, dateTo: f.dateTo, category: f.category, region: f.region, limit: 1000 });
    exportExcel(res.data, r.name);
  };

  return (
    <div className="flex flex-col h-screen">
      <Header
        title="Отчёты"
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => exportPdf('dashboard-grid', 'dashboard')}>PDF дашборда</Button>
            {canEdit && <Button size="sm" onClick={() => setModal(true)}>Сохранить отчёт</Button>}
          </div>
        }
      />

      <div className="flex-1 overflow-auto px-6 py-4">
        {reports.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-2">
            <p style={{ color: 'var(--text-muted)' }}>Нет сохранённых отчётов</p>
            {canEdit && <Button size="sm" onClick={() => setModal(true)}>Сохранить текущие фильтры</Button>}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reports.map((r) => {
              const f = r.filters as Record<string, string>;
              return (
                <Card key={r.id} className="flex flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <p className="font-semibold">{r.name}</p>
                    {canEdit && <button onClick={() => remove(r.id)} className="hover:opacity-70 text-xs" style={{ color: 'var(--danger)' }}>Удал.</button>}
                  </div>
                  <div className="text-xs flex flex-col gap-1" style={{ color: 'var(--text-muted)' }}>
                    {f.dateFrom && <span>От: {f.dateFrom}</span>}
                    {f.dateTo && <span>До: {f.dateTo}</span>}
                    {f.category && <span>Категория: {f.category}</span>}
                    {f.region && <span>Регион: {f.region}</span>}
                    {!f.dateFrom && !f.dateTo && !f.category && !f.region && <span>Все данные</span>}
                  </div>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {new Date(r.createdAt).toLocaleDateString('ru')}
                  </p>
                  <Button variant="secondary" size="sm" onClick={() => handleExcelExport(r)}>
                    Экспорт Excel
                  </Button>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Сохранить отчёт">
        <div className="flex flex-col gap-4">
          <Input label="Название отчёта" value={name} onChange={(e) => setName(e.target.value)} placeholder="Продажи за Q3 2026" />
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Сохраняются текущие фильтры: период, категория, регион
          </p>
          <Button onClick={save} disabled={!name.trim()}>Сохранить</Button>
        </div>
      </Modal>
    </div>
  );
}
