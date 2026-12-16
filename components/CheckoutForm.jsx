'use client';
import SafeImg from '@/components/SafeImg';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from './CartProvider';
import { tk } from '@/lib/utils';
import { track } from '@/lib/track';

export default function CheckoutForm({ s }) {
  const { items, subtotal, clear, ready } = useCart();
  const router = useRouter();
  const [f, setF] = useState({ name: '', phone: '', address: '', note: '', area: 'dhaka', paymentMethod: 'cod', trxId: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const delivery = Number(f.area === 'dhaka' ? s.deliveryDhaka : s.deliveryOutside) || 0;

  const started = useRef(false);
  useEffect(() => {
    if (ready && items.length && !started.current) { started.current = true; track('begin_checkout', { items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })) }); }
  }, [ready, items]);

  if (!ready) return <div className="py-24 text-center text-slate-400">লোড হচ্ছে...</div>;
  if (!items.length) return (
    <div className="py-24 text-center"><p className="text-slate-500">কার্ট খালি।</p><Link href="/" className="btn-solid mt-4 px-5 py-2 text-sm">শপিং করুন</Link></div>
  );

  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    const res = await fetch('/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...f, items: items.map((i) => ({ id: i.id, qty: i.qty, option: i.option })) }),
    });
    const d = await res.json();
    setBusy(false);
    if (!res.ok) return setErr(d.error || 'কিছু একটা সমস্যা হয়েছে');
    clear(); router.push('/order-success/' + d.orderNo);
  }

  const payNumber = f.paymentMethod === 'bkash' ? s.bkashNumber : s.nagadNumber;
  return (
    <form onSubmit={submit} className="mx-auto grid max-w-5xl gap-6 px-3 py-6 sm:px-4 md:grid-cols-5">
      <div className="space-y-4 md:col-span-3">
        <h1 className="text-xl font-semibold">ডেলিভারি তথ্য</h1>
        <input required placeholder="আপনার নাম" value={f.name} onChange={set('name')} className="input" />
        <input required inputMode="numeric" placeholder="মোবাইল নম্বর (01XXXXXXXXX)" value={f.phone} onChange={set('phone')} className="input" />
        <textarea required rows={3} placeholder="সম্পূর্ণ ঠিকানা" value={f.address} onChange={set('address')} className="input" />
        <div className="grid grid-cols-2 gap-2">
          {[['dhaka', 'ঢাকার ভিতরে', s.deliveryDhaka], ['outside', 'ঢাকার বাইরে', s.deliveryOutside]].map(([v, l, c]) => (
            <label key={v} className={`cursor-pointer rounded-lg border p-3 text-sm ${f.area === v ? 'border-primary bg-primary/5' : 'border-slate-200'}`}>
              <input type="radio" className="mr-2" checked={f.area === v} onChange={() => setF({ ...f, area: v })} />{l} <b>({tk(c)})</b>
            </label>
          ))}
        </div>
        <h2 className="pt-2 font-semibold">পেমেন্ট মেথড</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          {[['cod', 'ক্যাশ অন ডেলিভারি'], ['bkash', 'bKash'], ['nagad', 'Nagad']].map(([v, l]) => (
            <label key={v} className={`cursor-pointer rounded-lg border p-3 text-sm ${f.paymentMethod === v ? 'border-primary bg-primary/5' : 'border-slate-200'}`}>
              <input type="radio" className="mr-2" checked={f.paymentMethod === v} onChange={() => setF({ ...f, paymentMethod: v })} />{l}
            </label>
          ))}
        </div>
        {f.paymentMethod !== 'cod' && (
          <div className="space-y-2 rounded-lg bg-slate-50 p-3 text-sm">
            <p>আপনার <b>{f.paymentMethod === 'bkash' ? 'bKash' : 'Nagad'}</b> থেকে <b>Send Money</b> করুন: <b className="select-all text-primary">{payNumber}</b></p>
            <p>পরিমাণ: <b>{tk(subtotal + delivery)}</b> — তারপর নিচে Transaction ID দিন।</p>
            <input required placeholder="Transaction ID (TrxID)" value={f.trxId} onChange={set('trxId')} className="input uppercase" />
          </div>
        )}
        <textarea rows={2} placeholder="অর্ডার নোট (ঐচ্ছিক)" value={f.note} onChange={set('note')} className="input" />
      </div>
      <div className="md:col-span-2">
        <div className="sticky top-32 rounded-xl border border-slate-200 p-4">
          <h2 className="mb-3 font-semibold">অর্ডার সামারি</h2>
          <div className="max-h-60 space-y-2 overflow-y-auto">
            {items.map((i) => (
              <div key={i.key} className="flex items-center gap-2 text-sm">
                <SafeImg src={i.image} alt={i.name} className="h-10 w-10 rounded object-cover" />
                <span className="line-clamp-1 flex-1">{i.name} × {i.qty}</span><span>{tk(i.price * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between"><span>সাবটোটাল</span><span>{tk(subtotal)}</span></div>
            <div className="flex justify-between"><span>ডেলিভারি চার্জ</span><span>{tk(delivery)}</span></div>
            <div className="flex justify-between text-base font-bold"><span>মোট</span><span>{tk(subtotal + delivery)}</span></div>
          </div>
          {err && <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-600">{err}</p>}
          <button disabled={busy} className="btn-solid mt-4 w-full py-3 text-sm disabled:opacity-60">{busy ? 'অপেক্ষা করুন...' : 'অর্ডার কনফার্ম করুন'}</button>
        </div>
      </div>
    </form>
  );
}
