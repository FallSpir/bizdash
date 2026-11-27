import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { Card } from '../ui/Card';

interface KpiCardProps {
  title: string;
  value: string;
  change: number;
  sparkData?: number[];
}

export function KpiCard({ title, value, change, sparkData }: KpiCardProps) {
  const positive = change >= 0;
  const chartData = sparkData?.map((v) => ({ v }));
  return (
    <Card className="h-full flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm mb-1" style={{ color: 'var(--text-muted)' }}>{title}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
        {chartData && chartData.length > 1 && (
          <div style={{ width: 72, height: 40 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <Line type="monotone" dataKey="v" stroke="var(--accent)" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-center gap-1">
        <span className="text-sm font-medium" style={{ color: positive ? 'var(--success)' : 'var(--danger)' }}>
          {positive ? '▲' : '▼'} {Math.abs(change).toFixed(1)}%
        </span>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>к прошлому периоду</span>
      </div>
    </Card>
  );
}
