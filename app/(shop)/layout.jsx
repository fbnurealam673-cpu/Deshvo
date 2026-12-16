import { prisma } from '@/lib/prisma';
import { getSettings } from '@/lib/settings';
import CartProvider from '@/components/CartProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Tracking from '@/components/Tracking';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';

export default async function ShopLayout({ children }) {
  const [s, categories] = await Promise.all([
    getSettings(),
    prisma.category.findMany({ where: { active: true }, orderBy: { sortOrder: 'asc' }, select: { id: true, inMenu: true, inNav: true, parentId: true, name: true, slug: true, image: true } }).catch((e) => { console.error('DB error (categories):', e.message); return []; }),
  ]);
  return (
    <CartProvider>
      <Tracking s={s} />
      <Header siteName={s.siteName} logo={s.logo} marquee={s.marquee} categories={categories} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer s={s} categories={categories.filter((c) => !c.parentId && c.inMenu)} />
      <FloatingWhatsApp number={s.whatsapp} />
    </CartProvider>
  );
}
