import { prisma } from '@/lib/prisma';
import { getCustomer } from '@/lib/auth';
import { tk } from '@/lib/utils';
import Logout from '@/components/Logout';

const ST = { pending: 'অপেক্ষমাণ', confirmed: 'কনফার্ম', shipped: 'পাঠানো হয়েছে', delivered: 'ডেলিভারি সম্পন্ন', cancelled: 'বাতিল' };

export default async function Track({ searchParams }) {
  const no = String(searchParams.no || '').trim();
  const phone = String(searchParams.phone || '').trim();
  const me = await getCustomer();
  const found = no && phone ? await prisma.order.findFirst({ where: { orderNo: no, phone } }) : null;
  const mine = me ? await prisma.order.findMany({ where: { customerId: me.cid }, orderBy: { id: 'desc' }, take: 20 }) : [];
  const card = (o) => (
    <div key={o.id} className="flex justify-between gap-3 rounded-xl border bg-white p-3 text-sm">
      <div><b>{o.orderNo}</b><div className="text-slate-500">{new Date(o.createdAt).toLocaleDateString('en-GB')}</div></div>
      <div className="text-right"><b>{tk(o.total)}</b><div className="text-primary">{ST[o.status] || o.status}</div></div>
    </div>
  );
  return (
    <div className="mx-auto max-w-md space-y-3 px-3 py-6">
      <h1 className="text-xl font-semibold">অর্ডার ট্র্যাক</h1>
      <form className="space-y-2">
        <input name="no" required defaultValue={no} placeholder="অর্ডার নম্বর" className="input !text-base" />
        <input name="phone" required defaultValue={phone} placeholder="মোবাইল নম্বর" className="input !text-base" />
        <button className="btn-solid w-full py-2.5 text-sm">খুঁজুন</button>
      </form>
      {found ? card(found) : no && <p className="text-sm text-red-600">এই তথ্যে কোনো অর্ডার পাওয়া যায়নি।</p>}
      {me && <><h2 className="pt-4 font-semibold">আমার অর্ডার</h2>{mine.length ? mine.map(card) : <p className="text-sm text-slate-500">লগইন করে করা অর্ডার এখানে দেখা যাবে।</p>}<Logout /></>}
    </div>
  );
}
