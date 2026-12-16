import Link from 'next/link';
import { Phone, Mail, MapPin, Facebook, Instagram, Youtube, Twitter } from 'lucide-react';
import { waLink } from '@/lib/utils';

const TikTok = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d="M19.6 6.7a5.4 5.4 0 0 1-3.3-1.1 5.4 5.4 0 0 1-2-3.1h-3.4v12.6a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.1a6.1 6.1 0 0 0-.8-.1 6 6 0 1 0 6 6V9a8.8 8.8 0 0 0 5.2 1.7V7.3c-.3 0-.6-.1-.9-.2v-.4Z" /></svg>
);
const WhatsApp = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d="M20.5 3.5A11.8 11.8 0 0 0 12 0C5.4 0 .1 5.3.1 11.9c0 2.1.6 4.1 1.6 5.9L0 24l6.4-1.7a11.9 11.9 0 0 0 5.6 1.4c6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.1-3.4-8.3Zm-8.5 18.2c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4a9.8 9.8 0 0 1-1.5-5.2C2.1 6.5 6.5 2.1 12 2.1c2.6 0 5.1 1 6.9 2.9a9.7 9.7 0 0 1 2.9 6.9c0 5.4-4.4 9.8-9.8 9.8Z" /></svg>
);

export default function Footer({ s, categories }) {
  const socials = [
    ['Facebook', s.facebook, Facebook], ['Instagram', s.instagram, Instagram], ['TikTok', s.tiktok, TikTok],
    ['YouTube', s.youtube, Youtube], ['X', s.twitter, Twitter], ['WhatsApp', waLink(s.whatsapp), WhatsApp],
  ].filter(([, url]) => url);
  return (
    <footer className="mt-10 bg-pdark text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="text-2xl font-bold">{s.siteName}</div>
          <p className="mt-2 max-w-md text-sm text-white/70">{s.footerAbout}</p>
          <ul className="mt-4 space-y-2 text-sm text-white/80">
            {s.phone && <li className="flex items-center gap-2"><Phone size={14} /> {s.phone}</li>}
            {s.email && <li className="flex items-center gap-2"><Mail size={14} /> {s.email}</li>}
            {s.address && <li className="flex items-center gap-2"><MapPin size={14} /> {s.address}</li>}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold">ক্যাটাগরি</h4>
          <ul className="space-y-1.5 text-sm text-white/70">
            {categories.slice(0, 6).map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`} className="hover:text-white">{c.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold">কাস্টমার সেবা</h4>
          <ul className="space-y-1.5 text-sm text-white/70">
            <li><Link href="/cart" className="hover:text-white">আমার কার্ট</Link></li>
            <li><Link href="/checkout" className="hover:text-white">চেকআউট</Link></li>
          </ul>
          {socials.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {socials.map(([name, url, Icon]) => (
                <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name} title={name} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"><Icon size={16} /></a>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">{s.copyright}</div>
    </footer>
  );
}
