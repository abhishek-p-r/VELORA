import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { dispatchAdminNotification } from '../lib/notifyApi';
import StatusBadge from '../components/StatusBadge';

export default function DealersPage({ dealers }) {
  async function handleDecision(dealer, status) {
    await updateDoc(doc(db, 'dealers', dealer.uid), {
      status,
      approvedBy: auth.currentUser?.uid || 'admin',
      approvedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await dispatchAdminNotification({
      userId: dealer.uid,
      title: `Dealer Application ${status.toUpperCase()}`,
      body:
        status === 'approved'
          ? `Congratulations ${dealer.businessName}! Wholesale pricing and bulk MOQ ordering are now unlocked.`
          : `Your dealer application for ${dealer.businessName} was marked ${status}. Contact support for details.`,
      type: 'DEALER_APPROVAL',
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A2540]">Wholesale Dealer Network</h1>
        <p className="text-sm text-slate-500">Approve verified distributors to unlock wholesale pricing & MOQ bulk orders.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-3.5">Business Name</th>
              <th className="p-3.5">Owner & Contact</th>
              <th className="p-3.5">GSTIN</th>
              <th className="p-3.5">Location</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {dealers.map((d) => (
              <tr key={d.uid}>
                <td className="p-3.5 font-extrabold text-[#0A2540]">{d.businessName}</td>
                <td className="p-3.5">
                  <div className="font-semibold">{d.ownerName}</div>
                  <div className="text-xs text-slate-500">{d.email} • {d.phone}</div>
                </td>
                <td className="p-3.5 font-mono text-xs">{d.gstNumber}</td>
                <td className="p-3.5">{d.city}, {d.state}</td>
                <td className="p-3.5"><StatusBadge status={d.status} /></td>
                <td className="p-3.5 space-x-2">
                  {d.status !== 'approved' && (
                    <button
                      onClick={() => handleDecision(d, 'approved')}
                      className="px-3 py-1.5 rounded-lg bg-[#14B8A6] text-white text-xs font-bold cursor-pointer"
                    >
                      Approve
                    </button>
                  )}
                  {d.status !== 'rejected' && (
                    <button
                      onClick={() => handleDecision(d, 'rejected')}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                    >
                      Reject
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {dealers.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  No dealer applications yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

