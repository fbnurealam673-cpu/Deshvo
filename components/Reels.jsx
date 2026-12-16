'use client';
import SafeImg from '@/components/SafeImg';
import Link from 'next/link';
import { useState } from 'react';
import Rail from './Rail';
import { Play, X } from 'lucide-react';

export default function Reels({ reels }) {
  const [cur, setCur] = useState(null);
  if (!reels.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-3 pt-6 sm:px-4">
      <h2 className="mb-3 text-base font-semibold text-slate-900 sm:text-lg">রিলস</h2>
      <Rail>
        {reels.map((r) => (
          <button key={r.id} onClick={() => setCur(r)} className="relative aspect-[9/16] w-28 shrink-0 snap-start overflow-hidden rounded-xl bg-slate-900 sm:w-[8.5rem]">
            {r.thumb ? <SafeImg src={r.thumb} alt={r.title || 'রিল ভিডিও'} className="h-full w-full object-cover" /> : <video src={r.videoUrl} muted preload="metadata" className="h-full w-full object-cover" />}
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-primary"><Play size={13} fill="currentColor" /></span>
            {r.title && <span className="absolute inset-x-0 bottom-0 line-clamp-2 bg-gradient-to-t from-black/80 to-transparent p-2 text-left text-[10px] leading-4 text-white">{r.title}</span>}
          </button>
        ))}
      </Rail>
      {cur && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4" onClick={() => setCur(null)}>
          <div className="relative w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setCur(null)} aria-label="Close" className="absolute -top-10 right-0 text-white"><X /></button>
            <video src={cur.videoUrl} controls autoPlay playsInline className="max-h-[80vh] w-full rounded-xl bg-black" />
            {cur.link && <Link href={cur.link} className="btn-solid mt-3 w-full py-2 text-sm">অর্ডার করুন</Link>}
          </div>
        </div>
      )}
    </section>
  );
}
