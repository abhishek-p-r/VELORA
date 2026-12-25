import { useState } from 'react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { formatDate, formatINR } from '../lib/format';
import { dispatchAdminNotification } from '../lib/notifyApi';
import StatusBadge from '../components/StatusBadge';

const STATUSES = ['PLACED', 'CONFIRMED', 'DISPATCHED', 'DELIVERED', 'CANCELLED'];

export default function OrdersPage({ orders }) {
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [busyId, setBusyId] = useState('');

  const filtered = orders.filter((o) => filter === 'ALL' || o.status === filter);

  async function updateStatus(order, nextStatus) {
    setBusyId(order.orderId);
    try {
      await updateDoc(doc(db, 'orders', order.orderId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await dispatchAdminNotification({
        userId: order.userId,
        title: `Order ${order.orderId} • ${nextStatus}`,
        body: `Your Velora order is now ${nextStatus.toLowerCase()}.`,
        type: `ORDER_${nextStatus}`,
        orderId: order.orderId,
      });
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A2540]">Real-Time Orders</h1>
          <p className="text-sm text-slate-500">Live Firestore snapshot — new orders appear automatically without refresh.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['ALL', ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                filter === s
                  ? 'bg-[#0A2540] text-white border-[#0A2540]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-3.5">Order ID</th>
              <th className="p-3.5">Customer / Dealer</th>
              <th className="p-3.5">Items</th>
              <th className="p-3.5">Total</th>
              <th className="p-3.5">Payment</th>
              <th className="p-3.5">Fulfillment</th>
              <th className="p-3.5">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((o) => (
              <tr key={o.orderId} className="hover:bg-slate-50/70">
                <td className="p-3.5 font-extrabold text-[#0A2540]">
                  <button className="underline decoration-[#0099CC] cursor-pointer" onClick={() => setSelected(o)}>
                    {o.orderId}
                  </button>
                </td>
                <td className="p-3.5">
                  <div className="font-semibold">{o.userName}</div>
                  <div className="text-xs text-slate-500">{o.userPhone} • {o.orderType?.toUpperCase()}</div>
                </td>
                <td className="p-3.5">{o.items?.length || 0} SKUs</td>
                <td className="p-3.5 font-bold">{formatINR(o.totalAmount)}</td>
                <td className="p-3.5"><StatusBadge status={o.paymentStatus} /></td>
                <td className="p-3.5">
                  <select
                    disabled={busyId === o.orderId}
                    value={o.status}
                    onChange={(e) => updateStatus(o, e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold bg-white"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3.5 text-xs text-slate-500">{formatDate(o.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Order {selected.orderId}</h3>
              <button onClick={() => setSelected(null)} className="text-sm font-bold text-slate-500 cursor-pointer">Close</button>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
              <strong>Deliver to:</strong> {selected.deliveryAddress?.fullAddress}, {selected.deliveryAddress?.city} - {selected.deliveryAddress?.pincode}
            </div>
            <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
              {(selected.items || []).map((it) => (
                <div key={it.productId} className="py-2 flex justify-between text-sm">
                  <span>{it.name} × {it.quantity}</span>
                  <span className="font-bold">{formatINR(it.lineTotal)}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-3 flex justify-between font-extrabold text-base">
              <span>Grand Total</span>
              <span className="text-[#0099CC]">{formatINR(selected.totalAmount)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

