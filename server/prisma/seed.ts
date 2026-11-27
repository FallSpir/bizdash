import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const regions = ['Север', 'Юг', 'Запад', 'Восток', 'Центр'];

const products = [
  { name: 'Ноутбук Pro', category: 'Электроника', price: 85000 },
  { name: 'Смартфон X', category: 'Электроника', price: 45000 },
  { name: 'Наушники', category: 'Электроника', price: 8000 },
  { name: 'Куртка зимняя', category: 'Одежда', price: 12000 },
  { name: 'Кроссовки', category: 'Одежда', price: 6500 },
  { name: 'Набор продуктов', category: 'Продукты', price: 3500 },
  { name: 'Диван угловой', category: 'Мебель', price: 55000 },
  { name: 'Стол рабочий', category: 'Мебель', price: 18000 },
  { name: 'Велосипед', category: 'Спорт', price: 32000 },
  { name: 'Гантели', category: 'Спорт', price: 4500 },
];

function rnd(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function rndDate(start: Date, end: Date) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function main() {
  console.log('🌱 Seeding...');

  await prisma.alertEvent.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.report.deleteMany();
  await prisma.dashboardLayout.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  const [admin, analyst] = await Promise.all([
    prisma.user.create({ data: { email: 'admin@dashboard.com', password: await bcrypt.hash('admin123', 10), name: 'Администратор', role: 'admin' } }),
    prisma.user.create({ data: { email: 'analyst@dashboard.com', password: await bcrypt.hash('analyst123', 10), name: 'Аналитик Анна', role: 'analyst' } }),
    prisma.user.create({ data: { email: 'viewer@dashboard.com', password: await bcrypt.hash('viewer123', 10), name: 'Просматривающий', role: 'viewer' } }),
  ]);

  const createdProducts = await Promise.all(products.map((p) => prisma.product.create({ data: p })));

  const salesData = [];
  const start = new Date('2025-01-01');
  const end = new Date('2026-09-01');
  const users = [admin, analyst];

  for (let i = 0; i < 500; i++) {
    const product = createdProducts[rnd(0, createdProducts.length - 1)];
    const quantity = rnd(1, 10);
    salesData.push({
      productId: product.id,
      userId: users[rnd(0, 1)].id,
      amount: Number((product.price * quantity * (0.8 + Math.random() * 0.4)).toFixed(2)),
      quantity,
      region: regions[rnd(0, regions.length - 1)],
      saleDate: rndDate(start, end),
    });
  }

  await prisma.sale.createMany({ data: salesData });

  console.log('✅ Готово!');
  console.log('   admin@dashboard.com     / admin123');
  console.log('   analyst@dashboard.com   / analyst123');
  console.log('   viewer@dashboard.com    / viewer123');
  console.log(`   Продуктов: ${createdProducts.length}, Продаж: 500`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
