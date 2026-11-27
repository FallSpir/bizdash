import { Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { z } from 'zod';

const alertSchema = z.object({
  name: z.string().min(1),
  metric: z.enum(['revenue', 'count', 'avg_check']),
  operator: z.enum(['gt', 'lt', 'eq']),
  threshold: z.number(),
  active: z.boolean().optional(),
});

export async function getAlerts(req: AuthRequest, res: Response): Promise<void> {
  const alerts = await prisma.alert.findMany({
    where: { userId: req.user!.id },
    include: { events: { orderBy: { triggeredAt: 'desc' }, take: 5 } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(alerts);
}

export async function createAlert(req: AuthRequest, res: Response): Promise<void> {
  const parsed = alertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }
  const alert = await prisma.alert.create({
    data: { ...parsed.data, userId: req.user!.id },
  });
  res.status(201).json(alert);
}

export async function updateAlert(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const parsed = alertSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }
  const alert = await prisma.alert.update({ where: { id }, data: parsed.data });
  res.json(alert);
}

export async function deleteAlert(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  await prisma.alert.deleteMany({ where: { id, userId: req.user!.id } });
  res.json({ message: 'Deleted' });
}

export async function getAlertEvents(req: AuthRequest, res: Response): Promise<void> {
  const events = await prisma.alertEvent.findMany({
    where: { alert: { userId: req.user!.id } },
    include: { alert: { select: { name: true, metric: true } } },
    orderBy: { triggeredAt: 'desc' },
    take: 50,
  });
  res.json(events);
}
