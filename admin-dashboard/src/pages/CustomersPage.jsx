import { useState } from 'react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { formatDate } from '../lib/format';
import StatusBadge from '../components/StatusBadge';

export default function CustomersPage({ users }) {
  const [roleFilter, setRoleFilter] = useState('ALL');
  const filtered = users.filter((u) => roleFilter === 'ALL' || u.role === roleFilter);

  async function toggleActive(u) {
    await updateDoc(doc(db, 'users', u.uid), {
      isActive: u.isActive === false,
      updatedAt: serverTimestamp(),
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0A2540]">Customer & Account Directory</h1>
          <p className="text-sm text-slate-500">Manage registered customers, dealers, and account status.</p>
        </div>
        <div className="flex gap-2">
          {['ALL', 'customer', 'dealer', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border uppercase cursor-pointer ${
                roleFilter === r ? 'bg-[#0A2540] text-white border-[#0A2540]' : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-500 bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Email</th>
              <th className="p-3.5">Phone</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Joined</th>
              <th className="p-3.5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((u) => (
              <tr key={u.uid}>
                <td className="p-3.5 font-bold">{u.name}</td>
                <td className="p-3.5">{u.email}</td>
                <td className="p-3.5">{u.phone || '—'}</td>
                <td className="p-3.5 uppercase text-xs font-bold text-[#0099CC]">{u.role}</td>
                <td className="p-3.5">
                  <StatusBadge status={u.isActive !== false ? 'APPROVED' : 'CANCELLED'} />
                </td>
                <td className="p-3.5 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                <td className="p-3.5">
                  {u.role !== 'admin' && (
                    <button
                      onClick={() => toggleActive(u)}
                      className="px-3 py-1 rounded-lg border border-slate-200 text-xs font-bold cursor-pointer"
                    >
                      {u.isActive !== false ? 'Suspend' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
