import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { siteBase } from '@/lib/seo';
export const dynamic = 'force-dynamic';

// Submit https://yourdomain.com/sitemap.xml in Google Search Console
export default async function sitemap() {
  const s = await getSettings();
  const base = siteBase(s);
  const list = [{ url: base, changeFrequency: 'daily', priority: 1 }];
  try {
    const [cats, products] = await Promise.all([
      prisma.category.findMany({ where: { active: true }, select: { slug: true } }),
      prisma.product.findMany({ where: { active: true }, select: { slug: true, createdAt: true }, orderBy: { id: 'desc' }, take: 5000 }),
    ]);
    cats.forEach((c) => list.push({ url: `${base}/category/${c.slug}`, changeFrequency: 'weekly', priority: 0.7 }));
    products.forEach((p) => list.push({ url: `${base}/product/${p.slug}`, lastModified: p.createdAt, changeFrequency: 'weekly', priority: 0.8 }));
  } catch {}
  return list;
}
