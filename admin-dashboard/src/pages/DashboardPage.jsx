import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { IndianRupee, ShoppingBag, Store, Wrench, Package } from 'lucide-react';
import { formatDate, formatINR } from '../lib/format';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage({ orders, dealers, products, serviceRequests }) {
  const totalRevenue = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const pendingDealers = dealers.filter((d) => d.status === 'pending').length;
  const openServices = serviceRequests.filter((s) => s.status === 'OPEN').length;
  const lowStock = products.filter((p) => Number(p.stock) < 15).length;

  // Group revenue by order status for bar chart
  const statusMap = orders.reduce((acc, o) => {
    const s = o.status || 'PLACED';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  const statusData = Object.entries(statusMap).map(([status, count]) => ({ status, count }));

  // Build chronological revenue series (last 10 orders)
  const revenueSeries = [...orders]
    .slice(0, 10)
    .reverse()
    .map((o) => ({
      name: o.orderId?.slice(-6) || 'Order',
      amount: Number(o.totalAmount || 0),
    }));

  const kpis = [
    { label: 'Gross Order Value', value: formatINR(totalRevenue), icon: IndianRupee, accent: 'bg-[#0A2540]' },
    { label: 'Live Orders', value: orders.length, icon: ShoppingBag, accent: 'bg-[#0099CC]' },
    { label: 'Pending Dealer Approvals', value: pendingDealers, icon: Store, accent: 'bg-amber-500' },
    { label: 'Open Service Tickets', value: openServices, icon: Wrench, accent: 'bg-[#14B8A6]' },
    { label: 'Active SKUs (Low Stock: ' + lowStock + ')', value: products.length, icon: Package, accent: 'bg-slate-700' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0A2540]">Executive Overview</h1>
        <p className="text-sm text-slate-500">Real-time Velora B2C & B2B Wholesale Operations</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {kpis.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{label}</span>
              <span className={`p-2 rounded-xl text-white ${accent}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div className="text-2xl font-extrabold text-[#0A2540]">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-sm font-extrabold text-[#0A2540] mb-4">Recent Order Value Trend (₹)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => formatINR(v)} />
                <Area type="monotone" dataKey="amount" stroke="#0099CC" fill="#0099CC" fillOpacity={0.18} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-sm font-extrabold text-[#0A2540] mb-4">Orders by Fulfillment Stage</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#14B8A6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="text-sm font-extrabold text-[#0A2540] mb-4">Live Incoming Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 pr-4">Order ID</th>
                <th className="py-2.5 pr-4">Buyer</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5 pr-4">Payment</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Placed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.slice(0, 8).map((o) => (
                <tr key={o.orderId}>
                  <td className="py-3 pr-4 font-bold text-[#0A2540]">{o.orderId}</td>
                  <td className="py-3 pr-4">{o.userName || o.userEmail}</td>
                  <td className="py-3 pr-4 uppercase text-xs font-bold text-[#0099CC]">{o.orderType}</td>
                  <td className="py-3 pr-4 font-bold">{formatINR(o.totalAmount)}</td>
                  <td className="py-3 pr-4"><StatusBadge status={o.paymentStatus} /></td>
                  <td className="py-3 pr-4"><StatusBadge status={o.status} /></td>
                  <td className="py-3 text-xs text-slate-500">{formatDate(o.createdAt)}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Waiting for live orders from Flutter mobile app...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

