// Adds the menu categories, top bar categories and 5 promo cards. Safe to run again.
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const MENU = [
  ['Books & Stationery', 'books-stationery'], ['Mobile & Electronics', 'mobile-electronics'], ['Fashion & Apparel', 'fashion-apparel'],
  ['Bags & Luggage', 'bags-luggage'], ['Beauty & Personal Care', 'beauty-personal-care'], ['Health & Wellness', 'health-wellness'],
  ['Computer & Technology', 'computer-technology'], ['Home & Living', 'home-living'], ['Kitchen & Dining', 'kitchen-dining'],
  ['Home Appliances', 'home-appliances'], ['Grocery & Food', 'grocery-food'], ['Toys & Games', 'toys-games'],
  ['Religious & Islamic', 'religious-islamic'], ['Automotive & Motorcycle', 'automotive-motorcycle'], ['Jewelry & Accessories', 'jewelry-accessories'],
  ['Home & Garden', 'home-garden'], ['Tools & Hardware', 'tools-hardware'], ['Baby & Kids', 'baby-kids'],
];
const BOOKS = [['Books', 'books'], ['School Supplies', 'school-supplies'], ['Office Supplies', 'office-supplies'], ['Art & Craft', 'art-craft'], ['Educational Products', 'educational-products']];
const NAV = [
  ['আর্ট ও রং', 'art-color'], ['কম্পিউটার', 'computer'], ['খাবার', 'food'], ['খেলনা', 'toys'], ['ঘর ও রান্নাঘর', 'home-kitchen'],
  ['ছেলেদের পোশাক', 'mens-wear'], ['জুয়েলারি', 'jewellery'], ['বই', 'boi'], ['বাচ্চাদের পোশাক', 'kids-wear'], ['মেয়েদের পোশাক', 'womens-wear'],
  ['সেফটি আইটেম', 'safety-items'], ['স্মার্ট গ্যাজেট', 'smart-gadgets'],
];
const PROMO = ['Fast Charger', 'Tap Water Purifier', 'Stand', 'Massager', 'Temperature Control'];

const add = (name, slug, data) => prisma.category.upsert({ where: { slug }, update: {}, create: { name, slug, ...data } });

async function main() {
  for (const [i, [n, s]] of MENU.entries()) await add(n, s, { sortOrder: i });
  const books = await prisma.category.findUnique({ where: { slug: 'books-stationery' } });
  for (const [i, [n, s]] of BOOKS.entries()) await add(n, s, { sortOrder: i, parentId: books.id, showOnHome: false });
  for (const [i, [n, s]] of NAV.entries()) await add(n, s, { sortOrder: 100 + i, inNav: true, inMenu: false, showOnHome: false });
  if ((await prisma.banner.count({ where: { position: 'promo' } })) === 0) {
    for (const [i, title] of PROMO.entries()) {
      await prisma.banner.create({ data: { title, image: '/placeholder.svg', position: 'promo', sortOrder: i, link: '/search?q=' + encodeURIComponent(title) } });
    }
  }
  console.log('Categories and promo cards ready');
}
main().finally(() => prisma.$disconnect());
