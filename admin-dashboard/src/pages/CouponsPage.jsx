import { useState } from 'react';
import { doc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { Plus, Ticket } from 'lucide-react';
import { db } from '../lib/firebase';
import seedCoupons from '../data/coupons_seed.json';

export default function CouponsPage({ coupons }) {
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    code: '',
    title: '',
    discountPercent: 10,
    maxDiscount: 1500,
    minOrderAmount: 2000,
    expiresAt: '2027-12-31T23:59:59Z',
    isActive: true,
  });

  async function handleSeedCoupons() {
    const batch = writeBatch(db);
    for (const c of seedCoupons) {
      batch.set(doc(db, 'coupons', c.code), { ...c, updatedAt: serverTimestamp() }, { merge: true });
    }
    await batch.commit();
    alert(`Seeded ${seedCoupons.length} promotional coupons!`);
  }

  async function handleSave(e) {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    if (!code) return;
    await setDoc(
      doc(db, 'coupons', code),
      {
        ...form,
        code,
        discountPercent: Number(form.discountPercent),
        maxDiscount: Number(form.maxDiscount),
        minOrderAmount: Number(form.minOrderAmount),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    setCreating(false);
    setForm({ ...form, code: '', title: '' });
  }

  async function toggleActive(c) {
    await setDoc(
      doc(db, 'coupons', c.code),
      { isActive: !c.isActive, updatedAt: serverTimestamp() },
      { merge: true }
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A2540]">Promotional Coupons</h1>
          <p className="text-sm text-slate-500">Manage customer & dealer bulk discount codes validated at checkout.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSeedCoupons}
            className="px-4 py-2 rounded-xl border border-[#0099CC] text-[#0099CC] text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Ticket className="h-4 w-4" /> Seed Default Coupons
          </button>
          <button
            onClick={() => setCreating(true)}
            className="px-4 py-2 rounded-xl bg-[#0A2540] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> New Coupon
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-3.5">Code</th>
              <th className="p-3.5">Title</th>
              <th className="p-3.5">Discount</th>
              <th className="p-3.5">Min Order</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Toggle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {coupons.map((c) => (
              <tr key={c.code}>
                <td className="p-3.5 font-mono font-extrabold text-[#0A2540]">{c.code}</td>
                <td className="p-3.5">{c.title}</td>
                <td className="p-3.5 font-bold text-[#14B8A6]">{c.discountPercent}% (max ₹{c.maxDiscount})</td>
                <td className="p-3.5">₹{c.minOrderAmount}</td>
                <td className="p-3.5 text-xs font-bold">{c.isActive ? 'ACTIVE' : 'PAUSED'}</td>
                <td className="p-3.5">
                  <button
                    onClick={() => toggleActive(c)}
                    className="px-3 py-1 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer"
                  >
                    {c.isActive ? 'Pause' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {creating && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 shadow-xl">
            <h3 className="text-lg font-extrabold">Create Coupon</h3>
            <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Code (e.g. PURE20)" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm uppercase" />
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <input type="number" required value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: e.target.value })} placeholder="% Off" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              <input type="number" required value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} placeholder="Max ₹" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              <input type="number" required value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} placeholder="Min ₹" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCreating(false)} className="px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#0A2540] text-white text-xs font-bold cursor-pointer">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
