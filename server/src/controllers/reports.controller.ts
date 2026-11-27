import { Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { z } from 'zod';

const reportSchema = z.object({
  name: z.string().min(1),
  filters: z.record(z.unknown()),
});

export async function getReports(req: AuthRequest, res: Response): Promise<void> {
  const reports = await prisma.report.findMany({
    where: { userId: req.user!.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json(reports);
}

export async function createReport(req: AuthRequest, res: Response): Promise<void> {
  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }
  const report = await prisma.report.create({
    data: { ...parsed.data, userId: req.user!.id },
  });
  res.status(201).json(report);
}

export async function deleteReport(req: AuthRequest, res: Response): Promise<void> {
  const { id } = req.params;
  await prisma.report.deleteMany({ where: { id, userId: req.user!.id } });
  res.json({ message: 'Deleted' });
}
