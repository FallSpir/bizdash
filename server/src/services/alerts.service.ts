import { Server } from 'socket.io';
import prisma from '../utils/prisma';

export async function checkAlerts(io: Server): Promise<void> {
  const alerts = await prisma.alert.findMany({ where: { active: true } });
  if (!alerts.length) return;

  const agg = await prisma.sale.aggregate({
    _sum: { amount: true },
    _count: { id: true },
    _avg: { amount: true },
  });

  const metricMap: Record<string, number> = {
    revenue: Number(agg._sum.amount ?? 0),
    count: agg._count.id,
    avg_check: Number(agg._avg.amount ?? 0),
  };

  for (const alert of alerts) {
    const value = metricMap[alert.metric];
    if (value === undefined) continue;

    const threshold = Number(alert.threshold);
    let triggered = false;

    if (alert.operator === 'gt' && value > threshold) triggered = true;
    if (alert.operator === 'lt' && value < threshold) triggered = true;
    if (alert.operator === 'eq' && value === threshold) triggered = true;

    if (triggered) {
      await prisma.alertEvent.create({ data: { alertId: alert.id, value } });
      io.emit('alert:triggered', { alert, value });
    }
  }
}
