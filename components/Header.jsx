'use client';
import SafeImg from '@/components/SafeImg';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Search, ShoppingCart, Menu, X, User, Package, ChevronDown, ChevronUp } from 'lucide-react';
import { useCart } from './CartProvider';
import AuthModal from './AuthModal';
import { MegaMenu, MobileTree } from './CategoryMenu';

export default function Header({ siteName, logo, marquee, categories }) {
  const [q, setQ] = useState('');
  const [drawer, setDrawer] = useState(false);
  const [drop, setDrop] = useState(null);
  const [mega, setMega] = useState(false);
  const [auth, setAuth] = useState(false);
  const [me, setMe] = useState(null);
  const { count } = useCart();
  const router = useRouter();
  const path = usePathname();
  const main = categories.filter((c) => !c.parentId && c.inMenu);
  const picked = categories.filter((c) => c.inNav);
  const bar = picked.length ? picked : main;
  const subs = (c) => categories.filter((x) => x.parentId === c.id);

  useEffect(() => { fetch('/api/auth').then((r) => r.json()).then((d) => setMe(d.user)).catch(() => {}); }, []);
  useEffect(() => { setDrawer(false); setDrop(null); setMega(false); }, [path]);

  const go = (e) => { e.preventDefault(); if (q.trim()) router.push('/search?q=' + encodeURIComponent(q.trim())); };
  const account = () => (me ? router.push('/track') : setAuth(true));
  const search = (
    <form onSubmit={go} className="relative w-full">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="প্রোডাক্ট খুঁজুন..." className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-4 pr-11 text-base outline-none focus:border-primary md:text-sm" />
      <button aria-label="Search" className="absolute right-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-white"><Search size={15} /></button>
    </form>
  );

  return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        {marquee && (
          <div className="overflow-hidden whitespace-nowrap bg-primary py-1.5 text-[11px] leading-4 text-white sm:text-xs">
            <div className="marquee-track flex w-max">
              {[0, 1].map((k) => (
                <div key={k} aria-hidden={k === 1} className="flex min-w-[100vw] shrink-0 justify-around">
                  {[0, 1, 2].map((i) => <span key={i} className="px-6">{marquee}</span>)}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 sm:gap-4 sm:px-4">
          <button aria-label="Menu" onClick={() => setDrawer(true)} className="-ml-1 p-1 md:hidden"><Menu size={22} /></button>
          <Link href="/" className="min-w-0 shrink">
            {logo ? <SafeImg src={logo} alt={siteName} className="h-8 w-auto max-w-[9rem] object-contain" /> : <span className="block truncate text-xl font-bold text-primary sm:text-2xl">{siteName}</span>}
          </Link>
          <div className="mx-auto hidden w-full max-w-md md:block">{search}</div>
          <Link href="/track" className="ml-auto flex items-center gap-1 whitespace-nowrap p-1 text-xs md:ml-0"><Package size={18} /><span className="hidden sm:inline">অর্ডার ট্র্যাক</span></Link>
          <button onClick={account} className="flex items-center gap-1 whitespace-nowrap p-1 text-xs"><User size={18} /><span className="hidden max-w-[6rem] truncate sm:inline">{me ? me.name : 'লগইন'}</span></button>
          <Link href="/cart" className="btn-solid relative rounded-full px-3 py-2 text-xs">
            <ShoppingCart size={16} /><span className="hidden sm:inline">কার্ট</span>
            {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px]">{count}</span>}
          </Link>
        </div>
        <div className="px-3 pb-2 md:hidden">{search}</div>
        <nav className="relative border-t border-slate-100">
          <div onScroll={() => setDrop(null)} className="no-scrollbar mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto whitespace-nowrap px-3 py-1.5 text-xs sm:text-sm sm:px-4">
            <button aria-expanded={mega} onClick={() => { setDrop(null); if (window.innerWidth < 768) setDrawer(true); else setMega(!mega); }} className="btn-solid shrink-0 rounded-full px-4 py-1.5 text-sm"><Menu size={14} /> ক্যাটাগরি {mega ? <ChevronUp size={13} /> : <ChevronDown size={13} />}</button>
            {bar.map((c) => (
              <span key={c.slug} className="flex shrink-0 items-center">
                <Link href={`/category/${c.slug}`} className="py-1 hover:text-primary">{c.name}</Link>
                {subs(c).length > 0 && (
                  <button aria-label={c.name} className="p-1" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setDrop(drop?.c.id === c.id ? null : { c, top: r.bottom + 4, left: Math.min(r.left - 80, window.innerWidth - 200) }); }}><ChevronDown size={12} /></button>
                )}
              </span>
            ))}
          </div>
          {mega && (
            <>
              <div className="fixed inset-0 -z-10" onClick={() => setMega(false)} />
              <div className="absolute inset-x-0 top-full mx-auto hidden h-0 max-w-7xl px-4 md:block">
                <MegaMenu all={categories} roots={main} />
              </div>
            </>
          )}
        </nav>
      </header>
      {drop && (
        <div style={{ top: drop.top, left: Math.max(8, drop.left) }} className="fixed z-[60] w-48 rounded-lg border bg-white py-1 shadow-lg">
          {subs(drop.c).map((s) => <Link key={s.slug} href={`/category/${s.slug}`} onClick={() => setDrop(null)} className="block px-3 py-2 text-sm hover:bg-slate-50">{s.name}</Link>)}
        </div>
      )}
      {drawer && (
        <div className="fixed inset-0 z-[70] bg-black/50" onClick={() => setDrawer(false)}>
          <aside className="h-full w-72 max-w-[85%] overflow-y-auto bg-white p-3" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between font-semibold">ক্যাটাগরি<button aria-label="Close" onClick={() => setDrawer(false)}><X size={20} /></button></div>
            <MobileTree all={categories} list={main} />
          </aside>
        </div>
      )}
      {auth && <AuthModal onClose={() => setAuth(false)} onDone={(u) => { setMe(u); setAuth(false); }} />}
    </>
  );
}
