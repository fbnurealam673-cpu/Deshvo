import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import { toCard, treeIds } from '@/lib/utils';
import HeroSlider from '@/components/HeroSlider';
import Reels from '@/components/Reels';
import Rail from '@/components/Rail';
import SafeImg from '@/components/SafeImg';
import CategoryStrip from '@/components/CategoryStrip';
import Section from '@/components/Section';
import JsonLd from '@/components/JsonLd';
import { pageMeta, siteBase, absUrl } from '@/lib/seo';

export async function generateMetadata() {
  const s = await getSettings();
  return pageMeta(s, { absolute: s.metaTitle || `${s.siteName} | ${s.tagline}`, description: s.metaDescription || s.footerAbout, path: '/' });
}

export default async function Home() {
  const s = await getSettings();
  const active = { active: true };
  const dbFail = (e) => { console.error('DB error (home):', e.message); return []; };
  const [banners, reels, trending, featured, all] = await Promise.all([
    prisma.banner.findMany({ where: active, orderBy: { sortOrder: 'asc' } }).catch(dbFail),
    prisma.reel.findMany({ where: active, orderBy: { sortOrder: 'asc' } }).catch(dbFail),
    prisma.product.findMany({ where: { ...active, isTrending: true }, orderBy: { id: 'desc' }, take: 10 }).catch(dbFail),
    prisma.product.findMany({ where: { ...active, isFeatured: true }, orderBy: { id: 'desc' }, take: 10 }).catch(dbFail),
    prisma.category.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' } }).catch(dbFail),
  ]);
  const cats = await Promise.all(all.filter((c) => c.showOnHome).map(async (c) => ({
    ...c, products: await prisma.product.findMany({ where: { ...active, categoryId: { in: treeIds(all, c.id) } }, orderBy: { id: 'desc' }, take: 10 }).catch(dbFail),
  })));
  const hero = banners.filter((b) => b.position === 'hero');
  const promo = banners.filter((b) => b.position === 'promo');

  const base = siteBase(s);
  const sameAs = [s.facebook, s.instagram, s.tiktok, s.youtube, s.twitter].filter(Boolean);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Organization', name: s.siteName, url: base, ...(s.logo ? { logo: absUrl(base, s.logo) } : {}), ...(s.phone ? { telephone: s.phone } : {}), ...(sameAs.length ? { sameAs } : {}) },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: s.siteName, url: base, potentialAction: { '@type': 'SearchAction', target: `${base}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' } },
  ];

  return (
    <>
      <JsonLd data={ld} />
      <h1 className="sr-only">{s.metaTitle || `${s.siteName} | ${s.tagline}`}</h1>
      <div className="mx-auto max-w-7xl px-3 pt-4 sm:px-4"><HeroSlider banners={hero} s={s} /></div>

      <CategoryStrip categories={all.filter((c) => !c.parentId).map((c) => ({ id: c.id, name: c.name, slug: c.slug, image: c.image, imageAlt: c.imageAlt }))} />

      {promo.length > 0 && (
        <div className="mx-auto max-w-7xl px-3 pt-4 sm:px-4">
          <Rail gap="gap-3 lg:gap-4">
            {promo.map((b) => {
              const card = (
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-50">
                  <SafeImg src={b.image} alt={b.imageAlt || b.title || s.siteName} className="h-full w-full object-cover" />
                  {b.title && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2 pt-6 text-xs font-medium text-white">{b.title}</span>}
                </div>
              );
              return b.link ? <Link key={b.id} href={b.link} className="w-[42%] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-4rem)/5)]">{card}</Link> : <div key={b.id} className="w-[42%] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-4rem)/5)]">{card}</div>;
            })}
          </Rail>
        </div>
      )}

      <Reels reels={reels} />
      <Section title="ট্রেন্ডিং" href="/search?filter=trending" products={trending.map(toCard)} />
      <Section title="ফিচার্ড প্রোডাক্ট" href="/search?filter=featured" products={featured.map(toCard)} />
      {cats.map((c) => (
        <Section key={c.id} title={c.name} href={`/category/${c.slug}`} products={c.products.map(toCard)} />
      ))}
    </>
  );
}
