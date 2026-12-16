'use client';
import { useState } from 'react';
import { X } from 'lucide-react';

export default function AuthModal({ onClose, onDone }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', phone: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const reg = mode === 'register';
  const field = (k, props) => <input required value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="input !text-base" {...props} />;

  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const r = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, mode }) });
      const d = await r.json();
      if (r.ok) return onDone(d.user);
      setErr(d.error);
    } catch { setErr('সংযোগে সমস্যা, আবার চেষ্টা করুন'); }
    setBusy(false);
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="relative max-h-full w-full max-w-sm space-y-3 overflow-y-auto rounded-2xl bg-white p-6">
        <button type="button" aria-label="Close" onClick={onClose} className="absolute right-3 top-3"><X size={18} /></button>
        <h2 className="text-lg font-semibold">{reg ? 'নতুন অ্যাকাউন্ট খুলুন' : 'লগইন করুন'}</h2>
        {reg && field('name', { placeholder: 'আপনার নাম' })}
        {field('phone', { placeholder: '01XXXXXXXXX', inputMode: 'numeric' })}
        {field('password', { placeholder: 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)', type: 'password', minLength: 6 })}
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button disabled={busy} className="btn-solid w-full py-2.5 text-sm disabled:opacity-60">{busy ? 'অপেক্ষা করুন...' : reg ? 'রেজিস্টার' : 'লগইন'}</button>
        <button type="button" onClick={() => { setMode(reg ? 'login' : 'register'); setErr(''); }} className="w-full text-sm text-primary">{reg ? 'অ্যাকাউন্ট আছে? লগইন করুন' : 'অ্যাকাউন্ট নেই? রেজিস্টার করুন'}</button>
      </form>
    </div>
  );
}
