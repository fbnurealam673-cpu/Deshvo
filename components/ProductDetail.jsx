'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Zap, Minus, Plus, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCart } from './CartProvider';
import { tk } from '@/lib/utils';
import TrackEvent from './TrackEvent';
import SafeImg from './SafeImg';

export default function ProductDetail({ p, images, categoryName }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [qty, setQty] = useState(1);
  const [option, setOption] = useState(p.options[0] || '');
  const { add, ensure, } = useCart();
  const router = useRouter();
  const out = p.stock <= 0;
  const n = images.length;
  const go = (d) => setActive((a) => (a + d + n) % n);
  const alt = (i) => (i ? (p.imageAlts?.[images[i]] || `${p.imageAlt || p.name} - ছবি ${i + 1}`) : p.imageAlt || p.name);

  useEffect(() => {
    if (!zoom) return;
    const k = (e) => { if (e.key === 'Escape') setZoom(false); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [zoom, n]);

  const arrow = 'absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-md hover:bg-white';
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <TrackEvent event="view_item" data={{ id: p.id, name: p.name, price: p.price }} />
      <div className="min-w-0">
        <div
          className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
          onTouchStart={(e) => (e.currentTarget.dataset.x = e.touches[0].clientX)}
          onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - e.currentTarget.dataset.x; if (n > 1 && Math.abs(d) > 40) go(d < 0 ? 1 : -1); }}
        >
          {p.discount > 0 && <span className="absolute left-3 top-3 z-10 rounded bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">-{p.discount}%</span>}
          <button type="button" aria-label="ছবি বড় করুন" onClick={() => setZoom(true)} className="block h-full w-full cursor-zoom-in">
            <SafeImg key={images[active]} src={images[active]} alt={alt(active)} className="h-full w-full object-cover" />
          </button>
          {n > 1 && (
            <>
              <button type="button" aria-label="Previous image" onClick={() => go(-1)} className={`${arrow} left-2`}><ChevronLeft size={18} /></button>
              <button type="button" aria-label="Next image" onClick={() => go(1)} className={`${arrow} right-2`}><ChevronRight size={18} /></button>
              <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] text-white">{active + 1} / {n}</span>
            </>
          )}
        </div>
        {n > 1 && (
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto pb-1">
            {images.map((src, i) => (
              <button key={src + i} type="button" aria-label={`ছবি ${i + 1}`} onClick={() => setActive(i)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 sm:h-20 sm:w-20 ${i === active ? 'border-primary' : 'border-transparent opacity-80 hover:opacity-100'}`}>
                <SafeImg src={src} alt={alt(i)} className="h-full w-full object-cover" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div>
        {p.brand && <div className="text-xs font-medium uppercase text-slate-400">{p.brand}</div>}
        <h1 className="mt-1 text-xl font-semibold leading-snug sm:text-2xl">{p.name}</h1>
        {categoryName && <div className="mt-1 text-sm text-slate-500">ক্যাটাগরি: {categoryName}</div>}
        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-3xl font-bold text-primary">{tk(p.price)}</span>
          {p.oldPrice > p.price && <span className="text-lg text-slate-400 line-through">{tk(p.oldPrice)}</span>}
        </div>
        <div className={`mt-2 text-sm ${out ? 'text-red-500' : 'text-green-600'}`}>{out ? 'স্টক শেষ' : 'স্টকে আছে'}</div>
        {p.options.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {p.options.map((o) => <button key={o} onClick={() => setOption(o)} className={`${option === o ? 'btn-solid' : 'btn-outline'} min-w-11 px-3 py-2 text-sm`}>{o}</button>)}
          </div>
        )}
        <div className="mt-5 flex items-center gap-3">
          <div className="flex items-center rounded-md border border-slate-300">
            <button aria-label="Less" onClick={() => setQty(Math.max(1, qty - 1))} className="p-2"><Minus size={14} /></button>
            <span className="w-8 text-center text-sm">{qty}</span>
            <button aria-label="More" onClick={() => setQty(qty + 1)} className="p-2"><Plus size={14} /></button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button disabled={out} onClick={() => add({ ...p, option }, qty)} className="btn-outline py-2.5 text-sm disabled:opacity-50"><ShoppingCart size={16} /> কার্টে করুন</button>
          <button disabled={out} onClick={() => { ensure({ ...p, option }, qty); router.push('/checkout'); }} className="btn-solid py-2.5 text-sm disabled:opacity-50"><Zap size={16} /> অর্ডার করুন</button>
        </div>
        {p.description && (
          <div className="mt-6">
            <h3 className="mb-2 font-semibold">বিবরণ</h3>
            <p className="whitespace-pre-line text-sm leading-7 text-slate-600">{p.description}</p>
          </div>
        )}
      </div>

      {zoom && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-3" onClick={() => setZoom(false)}>
          <button type="button" aria-label="Close" onClick={() => setZoom(false)} className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white"><X size={22} /></button>
          {n > 1 && <button type="button" aria-label="Previous image" onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-3 rounded-full bg-white/15 p-2 text-white"><ChevronLeft size={24} /></button>}
          <SafeImg key={images[active]} src={images[active]} alt={alt(active)} onClick={(e) => e.stopPropagation()} className="max-h-full max-w-full rounded-lg object-contain" />
          {n > 1 && <button type="button" aria-label="Next image" onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-3 rounded-full bg-white/15 p-2 text-white"><ChevronRight size={24} /></button>}
        </div>
      )}
    </div>
  );
}
