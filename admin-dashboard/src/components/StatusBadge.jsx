const STYLES = {
  DELIVERED: 'bg-teal-50 text-teal-700 border-teal-200',
  PAID: 'bg-teal-50 text-teal-700 border-teal-200',
  APPROVED: 'bg-teal-50 text-teal-700 border-teal-200',
  COMPLETED: 'bg-teal-50 text-teal-700 border-teal-200',
  CONFIRMED: 'bg-sky-50 text-sky-700 border-sky-200',
  DISPATCHED: 'bg-sky-50 text-sky-700 border-sky-200',
  SCHEDULED: 'bg-sky-50 text-sky-700 border-sky-200',
  PLACED: 'bg-amber-50 text-amber-700 border-amber-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  COD_PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  OPEN: 'bg-amber-50 text-amber-700 border-amber-200',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  CANCELLED: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function StatusBadge({ status }) {
  const key = String(status || 'PENDING').toUpperCase();
  const cls = STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${cls}`}>
      {key.replaceAll('_', ' ')}
    </span>
  );
}
