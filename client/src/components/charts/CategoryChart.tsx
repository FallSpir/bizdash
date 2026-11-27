import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { CategoryPoint } from '../../types';
import { Card } from '../ui/Card';

const COLORS = ['#14b8a6', '#60a5fa', '#fbbf24', '#f87171', '#a78bfa'];

interface Props { data: CategoryPoint[]; }

export function CategoryChart({ data }: Props) {
  return (
    <Card className="h-full flex flex-col">
      <p className="text-sm font-semibold mb-3">По категориям</p>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="revenue" nameKey="category" cx="50%" cy="45%" outerRadius="60%" label={false}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip
              contentStyle={{ background: 'var(--bg-card2)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }}
              formatter={(v: number) => [`${v.toLocaleString('ru')} Br`, 'Выручка']}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-muted)' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
