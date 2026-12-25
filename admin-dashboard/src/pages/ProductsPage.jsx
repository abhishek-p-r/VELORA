import { useState } from 'react';
import { doc, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { Plus, Upload, Database } from 'lucide-react';
import { db } from '../lib/firebase';
import { formatINR } from '../lib/format';
import { uploadToCloudinary } from '../lib/notifyApi';
import seedProducts from '../data/products_seed.json';

const CATEGORIES = [
  'RO Water Purifiers',
  'UV Water Purifiers',
  'UF Water Purifiers',
  'Water Dispensers',
  'Water Pumps',
  'RO Membranes',
  'Sediment Filters',
  'Carbon Filters',
  'Pre-Filters',
  'Spare Parts',
];

export default function ProductsPage({ products }) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [uploading, setUploading] = useState(false);

  const filtered = products.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase())
  );

  async function handleSeedAll() {
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      for (const p of seedProducts) {
        batch.set(
          doc(db, 'products', p.id),
          { ...p, createdAt: serverTimestamp(), updatedAt: serverTimestamp() },
          { merge: true }
        );
      }
      await batch.commit();
      alert(`Seeded ${seedProducts.length} Velora products into Firestore!`);
    } catch (err) {
      alert(err.message);
    } finally {
      setSeeding(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    const id = editing.id || `calif-${Date.now().toString(36)}`;
    const payload = {
      ...editing,
      id,
      customerPrice: Number(editing.customerPrice),
      dealerPrice: Number(editing.dealerPrice),
      minOrderQty: Number(editing.minOrderQty || 1),
      stock: Number(editing.stock || 0),
      isActive: editing.isActive !== false,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'products', id), payload, { merge: true });
    setEditing(null);
  }

  async function handleCloudinaryFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setEditing((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function quickUpdateStock(p, delta) {
    await updateDoc(doc(db, 'products', p.id), {
      stock: Math.max(0, Number(p.stock || 0) + delta),
      updatedAt: serverTimestamp(),
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A2540]">Water Purifier Catalog ({products.length})</h1>
          <p className="text-sm text-slate-500">Manage customer MRP, dealer wholesale pricing, MOQ, stock & Cloudinary imagery.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSeedAll}
            disabled={seeding}
            className="px-4 py-2 rounded-xl border border-[#0099CC] text-[#0099CC] text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Database className="h-4 w-4" />
            {seeding ? 'Seeding...' : 'Seed 55 Products'}
          </button>
          <button
            onClick={() =>
              setEditing({
                name: '',
                sku: '',
                category: CATEGORIES[0],
                description: '',
                imageUrl: '',
                customerPrice: 12999,
                dealerPrice: 9999,
                minOrderQty: 3,
                stock: 50,
                warranty: '2 Years Comprehensive',
                isActive: true,
              })
            }
            className="px-4 py-2 rounded-xl bg-[#0A2540] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Product
          </button>
        </div>
      </div>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by product name, SKU, or category..."
        className="w-full max-w-md px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
      />

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Customer MRP</th>
              <th className="p-3.5">Dealer Price (MOQ)</th>
              <th className="p-3.5">Stock</th>
              <th className="p-3.5">Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="p-3.5 flex items-center gap-3">
                  <img src={p.imageUrl} alt={p.name} className="h-11 w-11 shrink-0 rounded-lg object-cover bg-slate-100" />
                  <div>
                    <div className="font-bold text-[#0A2540]">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.sku} • {p.warranty}</div>
                  </div>
                </td>
                <td className="p-3.5 text-xs font-semibold">{p.category}</td>
                <td className="p-3.5 font-bold">{formatINR(p.customerPrice)}</td>
                <td className="p-3.5 font-bold text-[#14B8A6]">
                  {formatINR(p.dealerPrice)} <span className="text-xs text-slate-400">(MOQ {p.minOrderQty})</span>
                </td>
                <td className="p-3.5">
                  <div className="flex items-center gap-2">
                    <button onClick={() => quickUpdateStock(p, -5)} className="px-2 py-0.5 rounded bg-slate-100 text-xs font-bold cursor-pointer">-5</button>
                    <span className="font-bold w-8 text-center">{p.stock}</span>
                    <button onClick={() => quickUpdateStock(p, 10)} className="px-2 py-0.5 rounded bg-slate-100 text-xs font-bold cursor-pointer">+10</button>
                  </div>
                </td>
                <td className="p-3.5">
                  <button
                    onClick={() => setEditing(p)}
                    className="px-3 py-1 rounded-lg border border-slate-200 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSave} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-extrabold">{editing.id ? 'Edit Product' : 'Add Product'}</h3>
            <input required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Product Name" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input required value={editing.sku} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} placeholder="SKU" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              <select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" required value={editing.customerPrice} onChange={(e) => setEditing({ ...editing, customerPrice: e.target.value })} placeholder="Customer Price" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              <input type="number" required value={editing.dealerPrice} onChange={(e) => setEditing({ ...editing, dealerPrice: e.target.value })} placeholder="Dealer Price" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="number" required value={editing.minOrderQty} onChange={(e) => setEditing({ ...editing, minOrderQty: e.target.value })} placeholder="Dealer MOQ" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              <input type="number" required value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: e.target.value })} placeholder="Stock" className="px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <input value={editing.warranty} onChange={(e) => setEditing({ ...editing, warranty: e.target.value })} placeholder="Warranty" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            <div className="flex gap-2 items-center">
              <input required value={editing.imageUrl} onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })} placeholder="Image URL (Cloudinary)" className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              <label className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
                <Upload className="h-3.5 w-3.5" /> {uploading ? '...' : 'Upload'}
                <input type="file" accept="image/*" className="hidden" onChange={handleCloudinaryFile} />
              </label>
            </div>
            <textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Description" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#0A2540] text-white text-xs font-bold cursor-pointer">Save Product</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

