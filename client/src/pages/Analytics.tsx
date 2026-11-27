import { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, Legend } from 'recharts';
import { Header } from '../components/layout/Header';
import { FiltersBar } from '../components/layout/FiltersBar';
import { Card } from '../components/ui/Card';
import { Select } from '../components/ui/Select';
import { analyticsApi } from '../api/analytics';
import { useFiltersStore } from '../store/filtersStore';
import type { TrendPoint, CategoryPoint, RegionPoint } from '../types';

export function Analytics() {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('month');
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [byCategory, setByCategory] = useState<CategoryPoint[]>([]);
  const [byRegion, setByRegion] = useState<RegionPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const filters = useFiltersStore();

  const params = { dateFrom: filters.dateFrom || undefined, dateTo: filters.dateTo || undefined };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [t, c, r] = await Promise.all([
        analyticsApi.getTrend({ ...params, period }),
        analyticsApi.getByCategory(params),
        analyticsApi.getByRegion(params),
      ]);
      setTrend(t); setByCategory(c); setByRegion(r);
    } finally {
      setLoading(false);
    }
  }, [filters.dateFrom, filters.dateTo, period]);

  useEffect(() => { load(); }, [load]);

  const ttStyle = { background: 'var(--bg-card2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' };

  return (
    <div className="flex flex-col h-screen">
      <Header title="Аналитика" />
      <FiltersBar />

      <div className="flex-1 overflow-auto px-6 py-4 flex flex-col gap-4">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <p style={{ color: 'var(--text-muted)' }}>Загрузка...</p>
          </div>
        ) : trend.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <p style={{ color: 'var(--text-muted)' }}>Нет данных для отображения. Попробуйте изменить фильтры.</p>
          </div>
        ) : (
        <>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <p className="font-semibold">Выручка и количество продаж</p>
            <Select value={period} onChange={(e) => setPeriod(e.target.value as typeof period)}
              options={[{ value: 'day', label: 'По дням' }, { value: 'week', label: 'По неделям' }, { value: 'month', label: 'По месяцам' }]} />
          </div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="rev" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <YAxis yAxisId="cnt" orientation="right" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={ttStyle} formatter={(v: number, n) => [n === 'revenue' ? `${v.toLocaleString('ru')} Br` : v, n === 'revenue' ? 'Выручка' : 'Кол-во']} />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-muted)' }} />
                <Line yAxisId="rev" type="monotone" dataKey="revenue" stroke="#14b8a6" strokeWidth={2} dot={false} name="revenue" />
                <Line yAxisId="cnt" type="monotone" dataKey="count" stroke="#60a5fa" strokeWidth={2} dot={false} name="count" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <p className="font-semibold mb-4">Выручка по категориям</p>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byCategory} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <YAxis type="category" dataKey="category" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                  <Tooltip contentStyle={ttStyle} formatter={(v: number) => [`${v.toLocaleString('ru')} Br`, 'Выручка']} />
                  <Bar dataKey="revenue" fill="#14b8a6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <p className="font-semibold mb-4">Выручка по регионам</p>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byRegion}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="region" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={ttStyle} formatter={(v: number) => [`${v.toLocaleString('ru')} Br`, 'Выручка']} />
                  <Bar dataKey="revenue" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
        </>
        )}
      </div>
    </div>
  );
}
