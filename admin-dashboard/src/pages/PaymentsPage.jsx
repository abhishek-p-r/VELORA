import { formatDate, formatINR } from '../lib/format';
import StatusBadge from '../components/StatusBadge';

export default function PaymentsPage({ payments }) {
  const paidTotal = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A2540]">Payment Monitoring</h1>
          <p className="text-sm text-slate-500">Razorpay Test Mode verified transactions and Cash on Delivery ledger.</p>
        </div>
        <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Verified Settled</div>
          <div className="text-lg font-extrabold text-[#14B8A6]">{formatINR(paidTotal)}</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-3.5">Payment ID</th>
              <th className="p-3.5">Order ID</th>
              <th className="p-3.5">Method</th>
              <th className="p-3.5">Amount</th>
              <th className="p-3.5">Razorpay Ref</th>
              <th className="p-3.5">Signature</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.map((p) => (
              <tr key={p.paymentId}>
                <td className="p-3.5 font-mono text-xs font-bold">{p.paymentId}</td>
                <td className="p-3.5 font-bold text-[#0A2540]">{p.orderId}</td>
                <td className="p-3.5 text-xs font-bold">{p.method}</td>
                <td className="p-3.5 font-extrabold">{formatINR(p.amount)}</td>
                <td className="p-3.5 font-mono text-xs text-slate-500">{p.razorpayPaymentId || p.razorpayOrderId || '—'}</td>
                <td className="p-3.5 text-xs font-bold">
                  {p.razorpaySignatureVerified ? (
                    <span className="text-teal-600">HMAC Verified</span>
                  ) : (
                    <span className="text-slate-400">N/A</span>
                  )}
                </td>
                <td className="p-3.5"><StatusBadge status={p.status} /></td>
                <td className="p-3.5 text-xs text-slate-500">{formatDate(p.createdAt)}</td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-400">
                  No payment records yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
