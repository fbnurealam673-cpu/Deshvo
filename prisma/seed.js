const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const defaults = require('../lib/defaults.json');
const prisma = new PrismaClient();

const CATS = [
  ['Books & Stationery', 'books-stationery'], ['Mobile & Electronics', 'mobile-electronics'], ['Fashion & Apparel', 'fashion-apparel'],
  ['Bags & Luggage', 'bags-luggage'], ['Beauty & Personal Care', 'beauty-personal-care'], ['Health & Wellness', 'health-wellness'],
  ['Home & Living', 'home-living'], ['Kitchen & Dining', 'kitchen-dining'], ['Home Appliances', 'home-appliances'],
  ['Jewelry & Accessories', 'jewelry-accessories'], ['Tools & Hardware', 'tools-hardware'], ['Baby & Kids', 'baby-kids'],
];

async function main() {
  const email = process.env.ADMIN_EMAIL || 'admin@deshvo.com';
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123';
  await prisma.admin.upsert({ where: { email }, update: {}, create: { email, password: await bcrypt.hash(password, 10) } });

  for (const [key, value] of Object.entries(defaults)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value: String(value) } });
  }

  if ((await prisma.category.count()) === 0) {
    for (let i = 0; i < CATS.length; i++) {
      const cat = await prisma.category.create({ data: { name: CATS[i][0], slug: CATS[i][1], sortOrder: i } });
      if (process.env.SEED_DEMO === 'false') continue;
      for (let n = 1; n <= 5; n++) {
        const price = 300 + Math.floor(Math.random() * 20) * 50;
        await prisma.product.create({
          data: {
            name: `Demo Product ${n} — ${CATS[i][0]}`, slug: `${CATS[i][1]}-demo-${n}`, price,
            oldPrice: n % 2 ? Math.round(price * 1.2) : null, brand: 'DESHVO', stock: 50, categoryId: cat.id,
            isTrending: i === 0 && n <= 5, isFeatured: i === 1 && n <= 5,
            description: 'এটি একটি ডেমো প্রোডাক্ট। Admin Panel থেকে এডিট বা ডিলিট করুন।',
          },
        });
      }
    }
  }
  console.log(`Seed done. Admin: ${email}`);
}
main().finally(() => prisma.$disconnect());
