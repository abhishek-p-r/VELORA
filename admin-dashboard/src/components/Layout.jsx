import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Droplets,
  LayoutDashboard,
  ShoppingBag,
  Store,
  Package,
  Users,
  Wrench,
  CreditCard,
  Ticket,
  LogOut,
  Radio,
  Globe,
  Menu,
  X,
} from 'lucide-react';

const navItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/dealers', label: 'Dealers', icon: Store },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/service', label: 'Service Desk', icon: Wrench },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
];

export default function Layout({ children, user, onLogout, liveCounts }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const sidebarContent = (
    <>
      <div className="p-5 border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white p-1 flex items-center justify-center shadow">
            <img src="/favicon.png" alt="VELORA" className="h-full w-full object-contain" />
          </div>
          <div>
            <div className="font-extrabold tracking-wide text-base">VELORA</div>
            <div className="text-[11px] text-sky-300 font-semibold">Admin Console</div>
          </div>
        </div>
        <button
          onClick={() => setDrawerOpen(false)}
          className="md:hidden p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin'}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                isActive
                  ? 'bg-[#0099CC] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4" />
              {label}
            </span>
            {label === 'Orders' && liveCounts?.pendingOrders > 0 && (
              <span className="bg-[#14B8A6] text-white text-[11px] px-2 py-0.5 rounded-full">
                {liveCounts.pendingOrders}
              </span>
            )}
            {label === 'Dealers' && liveCounts?.pendingDealers > 0 && (
              <span className="bg-amber-500 text-white text-[11px] px-2 py-0.5 rounded-full">
                {liveCounts.pendingDealers}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2.5">
        <div className="flex items-center gap-2 text-xs text-teal-300 font-semibold">
          <Radio className="h-3.5 w-3.5 animate-pulse" />
          Firestore Real-Time Sync Active
        </div>
        <Link
          to="/"
          onClick={() => setDrawerOpen(false)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-[#0099CC] text-xs font-bold transition"
        >
          <Globe className="h-4 w-4" /> Storefront Home
        </Link>
        <div className="text-xs text-slate-300 truncate">{user?.email}</div>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-rose-600/80 text-xs font-bold transition cursor-pointer"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FBFD]">
      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-40 bg-[#0A2540] text-white px-4 h-14 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setDrawerOpen(true)}
            className="p-1.5 rounded-lg bg-white/10 cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-extrabold text-sm tracking-wide">VELORA Admin</span>
        </div>
        <Link to="/" className="text-xs font-bold text-teal-300">Storefront</Link>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setDrawerOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] bg-[#0A2540] text-white flex flex-col h-full z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#0A2540] text-white flex-col shrink-0">
        {sidebarContent}
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}
