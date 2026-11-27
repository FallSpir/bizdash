import { Response } from 'express';
import { parse } from 'csv-parse/sync';
import fs from 'fs';
import prisma from '../utils/prisma';
import { io } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';
import { z } from 'zod';
import { checkAlerts } from '../services/alerts.service';

const saleSchema = z.object({
  productId: z.string().uuid(),
  amount: z.number().positive(),
  quantity: z.number().int().positive(),
  region: z.string().min(1),
  saleDate: z.string(),
});

export async function getSales(req: AuthRequest, res: Response): Promise<void> {
  const { dateFrom, dateTo, category, region, page = '1', limit = '20' } = req.query as Record<string, string>;

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where: Record<string, unknown> = {};
  if (dateFrom || dateTo) {
    where.saleDate = {
      ...(dateFrom && { gte: new Date(dateFrom) }),
      ...(dateTo && { lte: new Date(dateTo) }),
    };
  }
  if (region) where.region = region;
  if (category) where.product = { category };

  const [sales, total] = await Promise.all([
    prisma.sale.findMany({
      where,
      include: { product: true, user: { select: { name: true } } },
      orderBy: { saleDate: 'desc' },
      skip,
      take: parseInt(limit),
    }),
    prisma.sale.count({ where }),
  ]);

  res.json({ data: sales, total, page: parseInt(page), limit: parseInt(limit) });
}

export async function createSale(req: AuthRequest, res: Response): Promise<void> {
  const parsed = saleSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }

  const sale = await prisma.sale.create({
    data: { ...parsed.data, userId: req.user!.id, saleDate: new Date(parsed.data.saleDate) },
    include: { product: true },
  });

  io.emit('sales:created', sale);
  await checkAlerts(io);

  res.status(201).json(sale);
}

export async function updateSale(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const parsed = saleSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }

  const data = { ...parsed.data };
  if (data.saleDate) (data as Record<string, unknown>).saleDate = new Date(data.saleDate as string);

  const sale = await prisma.sale.update({
    where: { id },
    data,
    include: { product: true },
  });

  io.emit('sales:updated', sale);
  res.json(sale);
}

export async function deleteSale(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  await prisma.sale.delete({ where: { id } });
  io.emit('sales:deleted', { id });
  res.json({ message: 'Deleted' });
}

export async function importCsv(req: AuthRequest, res: Response): Promise<void> {
  if (!req.file) {
    res.status(400).json({ message: 'No file uploaded' });
    return;
  }

  const content = fs.readFileSync(req.file.path, 'utf-8');
  const records = parse(content, { columns: true, skip_empty_lines: true });

  const created: unknown[] = [];
  for (const row of records) {
    const product = await prisma.product.findFirst({ where: { name: row.product } });
    if (!product) continue;

    const sale = await prisma.sale.create({
      data: {
        productId: product.id,
        userId: req.user!.id,
        amount: parseFloat(row.amount),
        quantity: parseInt(row.quantity),
        region: row.region,
        saleDate: new Date(row.sale_date),
      },
    });
    created.push(sale);
  }

  fs.unlinkSync(req.file.path);
  io.emit('sales:bulk_created', { count: created.length });
  await checkAlerts(io);

  res.json({ imported: created.length });
}
