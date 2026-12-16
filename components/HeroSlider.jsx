'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react';
import HeroSlide from '@/components/HeroSlide';

function TextHero({ s }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-white to-primary/20 p-5 sm:p-10">
      <div className="grid items-center gap-4 sm:grid-cols-2">
        <div>
          <div className="text-4xl font-bold text-primary sm:text-6xl">{s.siteName}</div>
          <div className="mt-2 text-lg font-semibold text-slate-800 sm:text-2xl">{s.heroTitle}</div>
          <p className="mt-1 text-sm text-slate-600">{s.heroSub}</p>
        </div>
        <div className="flex flex-col items-start gap-4 sm:items-end">
          <div className="-rotate-3 rounded-xl bg-primary px-6 py-3 text-2xl font-extrabold text-white shadow-lg sm:text-4xl">{s.heroBadge}</div>
          <Link href="/search?filter=featured" className="btn-solid rounded-full px-5 py-2 text-sm"><ShoppingCart size={15} /> এখনই অর্ডার করুন</Link>
        </div>
      </div>
    </div>
  );
}

// seconds between slides from Settings (0 = no auto slide, empty = 5)
const seconds = (v) => {
  if (v === undefined || v === null || String(v).trim() === '') return 5;
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(30, Math.max(0, n)) : 5;
};

export default function HeroSlider({ banners, s }) {
  const n = banners.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(0);
  const mode = s.heroMode === 'text' ? 'text' : 'slider';
  const secs = seconds(s.heroInterval);
  const cur = n ? i % n : 0;
  const go = (d) => setI((x) => (x + d + n) % n);

  useEffect(() => {
    if (mode === 'text' || n < 2 || !secs || paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), secs * 1000);
    return () => clearInterval(t);
  }, [mode, n, secs, paused]);

  if (mode === 'text' || !n) return <TextHero s={s} />;

  // taller box on phones when a phone image or on-image text is used, so nothing gets squeezed
  const tall = banners.some((b) => b.mobileImage);
  const texty = banners.some((b) => b.showText);
  const ratio = tall ? 'aspect-[16/10] sm:aspect-[3/1]' : texty ? 'aspect-[2/1] sm:aspect-[3/1]' : 'aspect-[3/1]';
  const arrow = 'absolute top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-slate-800 shadow-md transition hover:bg-white sm:h-10 sm:w-10';

  return (
    <div
      role="region" aria-roledescription="carousel" aria-label="ব্যানার"
      className="relative overflow-hidden rounded-xl bg-slate-100 sm:rounded-2xl"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; setPaused(true); }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (n > 1 && Math.abs(d) > 40) go(d < 0 ? 1 : -1); setPaused(false); }}
    >
      <div className={`${ratio} w-full`} />
      {banners.map((b, k) => {
        const on = k === cur;
        const slide = <HeroSlide b={b} siteName={s.siteName} eager={k === 0} />;
        return (
          <div key={b.id} aria-hidden={!on} className={`absolute inset-0 transition-opacity duration-700 ${on ? 'z-10 opacity-100' : 'pointer-events-none opacity-0'}`}>
            {b.link ? <Link href={b.link} tabIndex={on ? 0 : -1} className="block h-full w-full">{slide}</Link> : slide}
          </div>
        );
      })}
      {n > 1 && (
        <>
          <button type="button" aria-label="আগের ছবি" onClick={() => go(-1)} className={`${arrow} left-2 sm:left-3`}><ChevronLeft size={18} /></button>
          <button type="button" aria-label="পরের ছবি" onClick={() => go(1)} className={`${arrow} right-2 sm:right-3`}><ChevronRight size={18} /></button>
          <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
            {banners.map((_, k) => <button key={k} type="button" aria-label={`Slide ${k + 1}`} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === cur ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`} />)}
          </div>
        </>
      )}
    </div>
  );
}
