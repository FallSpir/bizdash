import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { TrendPoint } from '../../types';
import { Card } from '../ui/Card';

interface Props { data: TrendPoint[]; }

type ExtPoint = TrendPoint & { forecast?: number };

function addForecast(data: TrendPoint[], steps = 3): ExtPoint[] {
  const n = data.length;
  if (n < 2) return data;
  const sumX = (n * (n - 1)) / 2;
  const sumX2 = data.reduce((s, _, i) => s + i * i, 0);
  const sumY = data.reduce((s, d) => s + d.revenue, 0);
  const sumXY = data.reduce((s, d, i) => s + i * d.revenue, 0);
  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) return data;
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  const result: ExtPoint[] = data.map((d) => ({ ...d }));
  const lastRevenue = data[n - 1].revenue;
  for (let i = 0; i < steps; i++) {
    const predicted = Math.max(0, intercept + slope * (n + i));
    result.push({ label: `+${i + 1}`, revenue: 0, count: 0, forecast: predicted || lastRevenue });
  }
  return result;
}

export function TrendChart({ data }: Props) {
  const chartData = addForecast(data);
  return (
    <Card className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold">Динамика выручки</p>
        <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span className="flex items-center gap-1">
            <span style={{ display: 'inline-block', width: 20, height: 2, background: '#14b8a6' }} /> факт
          </span>
          <span className="flex items-center gap-1">
            <span style={{ display: 'inline-block', width: 20, height: 2, background: '#5eead4', borderTop: '2px dashed #5eead4' }} /> прогноз
          </span>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradForecast" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#5eead4" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#5eead4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              contentStyle={{ background: 'var(--bg-card2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }}
              formatter={(v: number, name: string) => v > 0 ? [`${v.toLocaleString('ru')} Br`, name === 'forecast' ? 'Прогноз' : 'Выручка'] : [null, '']}
            />
            <Area type="monotone" dataKey="revenue" stroke="#14b8a6" strokeWidth={2} fill="url(#grad)" connectNulls={false} />
            <Area type="monotone" dataKey="forecast" stroke="#5eead4" strokeWidth={2} strokeDasharray="5 4" fill="url(#gradForecast)" connectNulls />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
