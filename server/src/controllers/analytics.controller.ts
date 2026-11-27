import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { Prisma } from '@prisma/client';

function buildDateWhere(dateFrom?: string, dateTo?: string) {
  if (!dateFrom && !dateTo) return undefined;
  return {
    ...(dateFrom && { gte: new Date(dateFrom) }),
    ...(dateTo && { lte: new Date(dateTo) }),
  };
}

export async function getKpi(req: Request, res: Response): Promise<void> {
  const { dateFrom, dateTo } = req.query as Record<string, string>;
  const dateWhere = buildDateWhere(dateFrom, dateTo);

  const where = dateWhere ? { saleDate: dateWhere } : {};

  const [current, previous] = await Promise.all([
    prisma.sale.aggregate({
      where,
      _sum: { amount: true },
      _count: { id: true },
      _avg: { amount: true },
    }),
    prisma.sale.aggregate({
      where: dateFrom
        ? {
            saleDate: {
              gte: new Date(new Date(dateFrom).getTime() - (new Date(dateTo || Date.now()).getTime() - new Date(dateFrom).getTime())),
              lt: new Date(dateFrom),
            },
          }
        : {},
      _sum: { amount: true },
      _count: { id: true },
    }),
  ]);

  const revenue = Number(current._sum.amount ?? 0);
  const prevRevenue = Number(previous._sum.amount ?? 0);
  const count = current._count.id;
  const prevCount = previous._count.id;

  const revenueChange = prevRevenue ? ((revenue - prevRevenue) / prevRevenue) * 100 : 0;
  const countChange = prevCount ? ((count - prevCount) / prevCount) * 100 : 0;
  const avgCheck = count > 0 ? revenue / count : 0;

  res.json({
    revenue: { value: revenue, change: revenueChange },
    count: { value: count, change: countChange },
    avgCheck: { value: avgCheck, change: 0 },
  });
}

export async function getTrend(req: Request, res: Response): Promise<void> {
  const { dateFrom, dateTo, period = 'day' } = req.query as Record<string, string>;

  const format = period === 'month' ? 'YYYY-MM' : period === 'week' ? 'IYYY-IW' : 'YYYY-MM-DD';

  const result = await prisma.$queryRaw<{ label: string; revenue: number; count: bigint }[]>(
    Prisma.sql`
      SELECT
        TO_CHAR("saleDate", ${format}) as label,
        SUM(amount)::float as revenue,
        COUNT(*)::bigint as count
      FROM sales
      WHERE 1=1
        ${dateFrom ? Prisma.sql`AND "saleDate" >= ${new Date(dateFrom)}` : Prisma.empty}
        ${dateTo ? Prisma.sql`AND "saleDate" <= ${new Date(dateTo)}` : Prisma.empty}
      GROUP BY label
      ORDER BY label
    `
  );

  res.json(result.map((r) => ({ label: r.label, revenue: r.revenue, count: Number(r.count) })));
}

export async function getByCategory(req: Request, res: Response): Promise<void> {
  const { dateFrom, dateTo } = req.query as Record<string, string>;

  const result = await prisma.$queryRaw<{ category: string; revenue: number; count: bigint }[]>(
    Prisma.sql`
      SELECT
        p.category,
        SUM(s.amount)::float as revenue,
        COUNT(*)::bigint as count
      FROM sales s
      JOIN products p ON s."productId" = p.id
      WHERE 1=1
        ${dateFrom ? Prisma.sql`AND s."saleDate" >= ${new Date(dateFrom)}` : Prisma.empty}
        ${dateTo ? Prisma.sql`AND s."saleDate" <= ${new Date(dateTo)}` : Prisma.empty}
      GROUP BY p.category
      ORDER BY revenue DESC
    `
  );

  res.json(result.map((r) => ({ ...r, count: Number(r.count) })));
}

export async function getByRegion(req: Request, res: Response): Promise<void> {
  const { dateFrom, dateTo } = req.query as Record<string, string>;

  const result = await prisma.$queryRaw<{ region: string; revenue: number; count: bigint }[]>(
    Prisma.sql`
      SELECT
        region,
        SUM(amount)::float as revenue,
        COUNT(*)::bigint as count
      FROM sales
      WHERE 1=1
        ${dateFrom ? Prisma.sql`AND "saleDate" >= ${new Date(dateFrom)}` : Prisma.empty}
        ${dateTo ? Prisma.sql`AND "saleDate" <= ${new Date(dateTo)}` : Prisma.empty}
      GROUP BY region
      ORDER BY revenue DESC
    `
  );

  res.json(result.map((r) => ({ ...r, count: Number(r.count) })));
}
