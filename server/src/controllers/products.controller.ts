import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { z } from 'zod';

const productSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  price: z.number().positive(),
});

export async function getProducts(_req: Request, res: Response): Promise<void> {
  const products = await prisma.product.findMany({ orderBy: { name: 'asc' } });
  res.json(products);
}

export async function createProduct(req: Request, res: Response): Promise<void> {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }
  const product = await prisma.product.create({ data: parsed.data });
  res.status(201).json(product);
}

export async function updateProduct(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.errors[0].message });
    return;
  }
  const product = await prisma.product.update({ where: { id }, data: parsed.data });
  res.json(product);
}

export async function deleteProduct(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  await prisma.product.delete({ where: { id } });
  res.json({ message: 'Deleted' });
}
