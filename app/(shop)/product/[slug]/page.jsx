import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { toCard, imgs, discountOf } from '@/lib/utils';
import ProductDetail from '@/components/ProductDetail';
import Section from '@/components/Section';
import JsonLd from '@/components/JsonLd';
import { getSettings } from '@/lib/settings';
import { pageMeta, clip, siteBase, absUrl, breadcrumbLd, kwList } from '@/lib/seo';

const parseAlts = (s) => { try { return JSON.parse(s || '{}') || {}; } catch { return {}; } };

export async function generateMetadata({ params }) {
  const p = await prisma.product.findUnique({ where: { slug: decodeURIComponent(params.slug) } }).catch(() => null);
  if (!p || !p.active) return {};
  const s = await getSettings();
  return pageMeta(s, {
    title: p.name,
    absolute: p.metaTitle || undefined,
    description: clip(p.metaDescription || p.description || `${p.name} — সেরা দামে কিনুন`),
    path: `/product/${p.slug}`,
    image: imgs(p.images)[0],
    imageAlt: p.imageAlt || p.name,
    keywords: kwList(p.focusKeyword, p.secondaryKeywords),
  });
}

export default async function ProductPage({ params }) {
  const p = await prisma.product.findUnique({ where: { slug: decodeURIComponent(params.slug) }, include: { category: true } });
  if (!p || !p.active) notFound();
  const related = p.categoryId
    ? await prisma.product.findMany({ where: { categoryId: p.categoryId, active: true, id: { not: p.id } }, take: 5, orderBy: { id: 'desc' } })
    : [];
  const card = toCard(p);
  const images = imgs(p.images);
  const base = siteBase(await getSettings());
  const productLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: String(p.id),
    description: clip(p.metaDescription || p.description || p.name, 5000),
    ...(images.length ? { image: images.map((u) => absUrl(base, u)) } : {}),
    ...(kwList(p.focusKeyword, p.secondaryKeywords).length ? { keywords: kwList(p.focusKeyword, p.secondaryKeywords).join(', ') } : {}),
    ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
    offers: { '@type': 'Offer', url: `${base}/product/${p.slug}`, priceCurrency: 'BDT', price: p.price, itemCondition: 'https://schema.org/NewCondition', availability: `https://schema.org/${p.stock > 0 ? 'InStock' : 'OutOfStock'}` },
  };
  const crumbs = [['হোম', '/'], ...(p.category ? [[p.category.name, `/category/${p.category.slug}`]] : []), [p.name, `/product/${p.slug}`]];
  return (
    <>
      <JsonLd data={[productLd, breadcrumbLd(base, crumbs)]} />
      <div className="mx-auto max-w-7xl px-3 py-6 sm:px-4">
        <ProductDetail
          p={{ id: p.id, name: p.name, slug: p.slug, price: p.price, oldPrice: p.oldPrice, brand: p.brand, options: card.options, description: p.description, stock: p.stock, image: card.image, imageAlt: p.imageAlt, imageAlts: parseAlts(p.imageAlts), discount: discountOf(p) }}
          images={images.length ? images : ['/placeholder.svg']}
          categoryName={p.category?.name}
        />
      </div>
      <Section title="সম্পর্কিত প্রোডাক্ট" products={related.map(toCard)} />
    </>
  );
}
