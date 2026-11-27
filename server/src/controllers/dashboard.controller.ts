import { Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const DEFAULT_LAYOUT = [
  { i: 'revenue', x: 0, y: 0, w: 3, h: 2 },
  { i: 'count', x: 3, y: 0, w: 3, h: 2 },
  { i: 'avgCheck', x: 6, y: 0, w: 3, h: 2 },
  { i: 'trend', x: 0, y: 2, w: 8, h: 4 },
  { i: 'byCategory', x: 8, y: 2, w: 4, h: 4 },
  { i: 'byRegion', x: 0, y: 6, w: 6, h: 4 },
  { i: 'salesTable', x: 6, y: 6, w: 6, h: 4 },
];

export async function getLayout(req: AuthRequest, res: Response): Promise<void> {
  const record = await prisma.dashboardLayout.findUnique({
    where: { userId: req.user!.id },
  });
  res.json(record?.layout ?? DEFAULT_LAYOUT);
}

export async function saveLayout(req: AuthRequest, res: Response): Promise<void> {
  const { layout } = req.body;
  if (!Array.isArray(layout)) {
    res.status(400).json({ message: 'layout must be an array' });
    return;
  }
  const record = await prisma.dashboardLayout.upsert({
    where: { userId: req.user!.id },
    update: { layout },
    create: { userId: req.user!.id, layout },
  });
  res.json(record);
}
