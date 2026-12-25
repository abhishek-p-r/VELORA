import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { formatDate } from '../lib/format';
import { dispatchAdminNotification } from '../lib/notifyApi';
import StatusBadge from '../components/StatusBadge';

const SERVICE_STATUSES = ['OPEN', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export default function ServiceRequestsPage({ serviceRequests }) {
  async function updateService(req, status, technicianName) {
    await updateDoc(doc(db, 'service_requests', req.docId || req.id), {
      status,
      ...(technicianName !== undefined ? { technicianName } : {}),
      updatedAt: serverTimestamp(),
    });
    await dispatchAdminNotification({
      userId: req.userId,
      title: `Service ${req.requestId} • ${status}`,
      body: `Your ${req.serviceType} request for ${req.productName} is now ${status}.${
        technicianName ? ` Technician: ${technicianName}` : ''
      }`,
      type: 'SERVICE_UPDATE',
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A2540]">Service & AMC Desk</h1>
        <p className="text-sm text-slate-500">Assign water technicians and track installation, filter change, and AMC requests.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-3.5">Ticket</th>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">Product & Service</th>
              <th className="p-3.5">Preferred Slot</th>
              <th className="p-3.5">Technician</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {serviceRequests.map((s) => (
              <tr key={s.docId || s.id}>
                <td className="p-3.5 font-extrabold text-[#0A2540]">
                  {s.requestId}
                  <div className="text-[11px] font-normal text-slate-400">{formatDate(s.createdAt)}</div>
                </td>
                <td className="p-3.5">
                  <div className="font-semibold">{s.userName}</div>
                  <div className="text-xs text-slate-500">{s.userPhone}</div>
                  <div className="text-xs text-slate-400 max-w-xs truncate">{s.address}</div>
                </td>
                <td className="p-3.5">
                  <div className="font-semibold">{s.productName}</div>
                  <div className="text-xs text-[#0099CC] font-bold">{s.serviceType}</div>
                </td>
                <td className="p-3.5 text-xs">{s.preferredDate}</td>
                <td className="p-3.5">
                  <button
                    onClick={() => {
                      const tech = prompt('Assign technician name:', s.technicianName || 'Karthik (Chennai Zone)');
                      if (tech) updateService(s, 'SCHEDULED', tech);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    {s.technicianName || 'Assign Tech'}
                  </button>
                </td>
                <td className="p-3.5 flex items-center gap-2">
                  <StatusBadge status={s.status} />
                  <select
                    value={s.status}
                    onChange={(e) => updateService(s, e.target.value)}
                    className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-bold"
                  >
                    {SERVICE_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {serviceRequests.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  No service bookings yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
