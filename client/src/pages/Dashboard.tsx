import { useEffect, useState, useCallback } from 'react';
import GridLayout from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { Header } from '../components/layout/Header';
import { FiltersBar } from '../components/layout/FiltersBar';
import { KpiCard } from '../components/widgets/KpiCard';
import { TrendChart } from '../components/charts/TrendChart';
import { CategoryChart } from '../components/charts/CategoryChart';
import { RegionChart } from '../components/charts/RegionChart';
import { Button } from '../components/ui/Button';
import { useDashboardStore } from '../store/dashboardStore';
import { useFiltersStore } from '../store/filtersStore';
import { analyticsApi } from '../api/analytics';
import { useSocket } from '../hooks/useSocket';
import type { KpiData, TrendPoint, CategoryPoint, RegionPoint, LayoutItem } from '../types';
import { useExport } from '../hooks/useExport';
import { SalesTicker } from '../components/widgets/SalesTicker';

function fmt(n: number) {
  return n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1)}M Br`
    : n >= 1_000
    ? `${(n / 1_000).toFixed(0)}k Br`
    : `${n.toFixed(0)} Br`;
}

export function Dashboard() {
  const { layout, editMode, fetchLayout, setLayout, saveLayout, startEditMode, cancelEditMode, commitEditMode } = useDashboardStore();
  const filters = useFiltersStore();
  const { exportPdf } = useExport();

  const [kpi, setKpi] = useState<KpiData | null>(null);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [byCategory, setByCategory] = useState<CategoryPoint[]>([]);
  const [byRegion, setByRegion] = useState<RegionPoint[]>([]);
  const [width, setWidth] = useState(window.innerWidth - 224 - 48);

  const params = {
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
  };

  const loadData = useCallback(async () => {
    const [k, t, c, r] = await Promise.all([
      analyticsApi.getKpi(params),
      analyticsApi.getTrend({ ...params, period: 'month' }),
      analyticsApi.getByCategory(params),
      analyticsApi.getByRegion(params),
    ]);
    setKpi(k); setTrend(t); setByCategory(c); setByRegion(r);
  }, [filters.dateFrom, filters.dateTo]);

  useEffect(() => { fetchLayout(); }, []);
  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth - 224 - 48);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useSocket('sales:created', useCallback(() => loadData(), [loadData]));
  useSocket('sales:bulk_created', useCallback(() => loadData(), [loadData]));

  const handleSave = async () => {
    await saveLayout();
    commitEditMode();
  };

  const renderWidget = (id: string) => {
    switch (id) {
      case 'revenue': return kpi && <KpiCard title="Выручка" value={fmt(kpi.revenue.value)} change={kpi.revenue.change} sparkData={trend.map((t) => t.revenue)} />;
      case 'count': return kpi && <KpiCard title="Продажи" value={String(kpi.count.value)} change={kpi.count.change} sparkData={trend.map((t) => t.count)} />;
      case 'avgCheck': return kpi && <KpiCard title="Средний чек" value={fmt(kpi.avgCheck.value)} change={kpi.avgCheck.change} sparkData={trend.map((t) => t.count > 0 ? t.revenue / t.count : 0)} />;
      case 'trend': return <TrendChart data={trend} />;
      case 'byCategory': return <CategoryChart data={byCategory} />;
      case 'byRegion': return <RegionChart data={byRegion} />;
      default: return null;
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header
        title="Дашборд"
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => exportPdf('dashboard-grid', 'dashboard')}>
              PDF
            </Button>
            {editMode ? (
              <>
                <Button size="sm" onClick={handleSave}>Сохранить</Button>
                <Button variant="secondary" size="sm" onClick={cancelEditMode}>Отмена</Button>
              </>
            ) : (
              <Button variant="secondary" size="sm" onClick={startEditMode}>Редактировать</Button>
            )}
          </div>
        }
      />
      <FiltersBar />

      <div className="flex-1 overflow-auto min-h-0 px-6 py-4">
        {!kpi && (
          <div className="flex items-center justify-center h-32">
            <p style={{ color: 'var(--text-muted)' }}>Загрузка данных...</p>
          </div>
        )}
        {kpi && layout.length > 0 && (
          <div id="dashboard-grid">
            <GridLayout
              className="layout"
              layout={layout.map((item) => ({ ...item, static: !editMode }))}
              cols={12}
              rowHeight={60}
              width={width}
              isDraggable={editMode}
              isResizable={editMode}
              onLayoutChange={(l) => { if (editMode) setLayout(l as LayoutItem[]); }}
              {...(editMode ? { draggableHandle: '.drag-handle' } : {})}
            >
              {layout.map((item) => (
                <div key={item.i} style={{ position: 'relative', height: '100%' }}>
                  {editMode && (
                    <div className="drag-handle absolute top-2 right-2 z-10 cursor-grab px-2 py-1 rounded text-xs select-none font-medium"
                      style={{ background: 'var(--accent)', color: 'var(--sidebar-bg)', zIndex: 10, letterSpacing: '0.02em' }}>
                      Перетащить
                    </div>
                  )}
                  <div style={{ height: '100%' }}>
                    {renderWidget(item.i)}
                  </div>
                </div>
              ))}
            </GridLayout>
          </div>
        )}
      </div>
      <SalesTicker />
    </div>
  );
}
