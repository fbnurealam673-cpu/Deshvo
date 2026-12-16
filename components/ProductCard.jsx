'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Zap, Star } from 'lucide-react';
import { useCart } from './CartProvider';
import { tk } from '@/lib/utils';
import SafeImg from './SafeImg';

export default function ProductCard({ p }) {
  const { add, ensure } = useCart();
  const router = useRouter();
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
      <Link href={`/product/${p.slug}`} className="relative block aspect-square bg-slate-50">
        {p.discount > 0 && (
          <span className="absolute left-2 top-2 z-10 rounded bg-red-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">-{p.discount}%</span>
        )}
        <SafeImg src={p.image} alt={p.imageAlt || p.name} loading="lazy" className="h-full w-full object-cover" />
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-2.5">
        <span className="h-4 truncate text-[10px] font-medium uppercase text-slate-400">{p.brand}</span>
        <Link href={`/product/${p.slug}`} className="line-clamp-2 min-h-[2.5rem] text-xs leading-5 text-slate-700 hover:text-primary">{p.name}</Link>
        <div className="flex gap-0.5 text-slate-300">{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={10} />)}</div>
        <div className="flex h-6 items-baseline gap-2 overflow-hidden whitespace-nowrap">
          <span className="text-base font-bold text-slate-900">{tk(p.price)}</span>
          {p.oldPrice > p.price && <span className="text-xs text-slate-400 line-through">{tk(p.oldPrice)}</span>}
        </div>
        <div className="mt-auto grid grid-cols-1 gap-1.5 pt-1 min-[420px]:grid-cols-2">
          {p.options.length > 0 ? (
            <Link href={`/product/${p.slug}`} className="btn-solid whitespace-nowrap rounded-full px-1 py-1.5 text-[11px]">অপশন বাছাই করুন</Link>
          ) : (
            <button disabled={p.stock <= 0} onClick={() => add(p)} className="btn-solid whitespace-nowrap rounded-full px-1 py-1.5 text-[11px] disabled:opacity-40">
              <ShoppingCart size={12} /> কার্টে করুন
            </button>
          )}
          <button disabled={p.stock <= 0} onClick={() => { if (p.options.length) return router.push(`/product/${p.slug}`); ensure(p); router.push('/checkout'); }} className="btn-solid whitespace-nowrap rounded-full px-1 py-1.5 text-[11px] disabled:opacity-40">
            <Zap size={12} /> অর্ডার করুন
          </button>
        </div>
      </div>
    </div>
  );
}
