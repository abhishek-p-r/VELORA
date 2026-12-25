import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Droplets,
  ShieldCheck,
  Search,
  Sparkles,
  Wrench,
  Store,
  CheckCircle2,
  ArrowRight,
  SlidersHorizontal,
  Award,
  Truck,
} from 'lucide-react';
import seedProducts from '../data/products_seed.json';
import { formatINR } from '../lib/format';

const CATEGORIES = [
  'All',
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

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [tdsRange, setTdsRange] = useState('all'); // 'all' | 'high' | 'low'
  const [dealerView, setDealerView] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);

  const filteredProducts = useMemo(() => {
    return seedProducts.filter((p) => {
      const catOk = selectedCategory === 'All' || p.category === selectedCategory;
      const q = search.trim().toLowerCase();
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      const tdsOk =
        tdsRange === 'all' ||
        (tdsRange === 'high' && p.category === 'RO Water Purifiers') ||
        (tdsRange === 'low' && (p.category === 'UV Water Purifiers' || p.category === 'UF Water Purifiers'));
      return catOk && searchOk && tdsOk;
    });
  }, [selectedCategory, search, tdsRange]);

  return (
    <div className="min-h-screen bg-white text-[#0A2540]">
      {/* Top Commercial Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/velora-logo.png"
              alt="VELORA Logo"
              className="h-9 sm:h-10 w-auto shrink-0 object-contain"
            />
            <div className="hidden sm:block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider border-l border-slate-200 pl-2.5">
              Pure Water Engineering
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600 whitespace-nowrap">
            <a href="#catalog" className="hover:text-[#0099CC] transition">Purifiers &amp; Spares</a>
            <a href="#tds-finder" className="hover:text-[#0099CC] transition">TDS Finder</a>
            <a href="#dealer-network" className="hover:text-[#0099CC] transition">Dealer B2B</a>
            <a href="#service-amc" className="hover:text-[#0099CC] transition">AMC &amp; Service</a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 whitespace-nowrap">
            <button
              onClick={() => setDealerView((v) => !v)}
              className={`px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition cursor-pointer ${
                dealerView
                  ? 'bg-[#14B8A6] text-white border-[#14B8A6]'
                  : 'bg-slate-50 text-[#0A2540] border-slate-200 hover:border-[#0099CC]'
              }`}
            >
              {dealerView ? 'Dealer: ON' : 'Dealer Rates'}
            </button>
            <Link
              to="/admin"
              className="px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-[#0A2540] hover:bg-[#13385D] text-white text-[11px] sm:text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
            >
              <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#14B8A6]" />
              Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F4FAFC] via-white to-[#E8F7FA] border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0A2540]/5 border border-[#0099CC]/25 text-xs font-extrabold text-[#0099CC]">
              <Sparkles className="h-3.5 w-3.5 text-[#14B8A6]" />
              VELORA WATER SYSTEMS • B2C &amp; B2B WATER PURIFICATION PLATFORM
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0A2540] leading-[1.12]">
              Crystal-Clear Water. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0099CC] to-[#14B8A6]">
                Engineered for Every TDS.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Explore 55+ commercial-grade RO, UV, UF water purifiers, hot/cold dispensers, booster pumps,
              and genuine NSF-grade membranes—backed by instant OpenStreetMap delivery, Razorpay verified checkout,
              and dedicated Dealer Wholesale pricing.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#catalog"
                className="px-6 py-3.5 rounded-2xl bg-[#0A2540] hover:bg-[#13385D] text-white text-sm font-bold flex items-center gap-2 shadow-lg shadow-[#0A2540]/15 transition"
              >
                Explore 55+ Products <ArrowRight className="h-4 w-4 text-[#14B8A6]" />
              </a>
              <Link
                to="/admin"
                className="px-6 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-[#0A2540] border border-slate-200 text-sm font-bold flex items-center gap-2 transition"
              >
                Open Live Admin Console
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg">
              {[
                { val: '55+', lbl: 'Purifier SKUs' },
                { val: '8-Stage', lbl: 'RO + Copper + pH' },
                { val: 'Up to 35%', lbl: 'Dealer Margin' },
              ].map((s) => (
                <div key={s.lbl} className="bg-white/90 rounded-2xl p-3 border border-slate-200/80">
                  <div className="text-xl font-extrabold text-[#0099CC]">{s.val}</div>
                  <div className="text-xs font-semibold text-slate-500">{s.lbl}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative bg-gradient-to-br from-[#0A2540] to-[#0E3A63] rounded-3xl p-6 text-white shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full bg-[#14B8A6] text-[11px] font-extrabold">
                  FLAGSHIP BESTSELLER
                </span>
                <span className="text-xs text-sky-200 font-semibold">SKU: CF-RO-001</span>
              </div>
              <img
                src={seedProducts[0].imageUrl}
                alt={seedProducts[0].name}
                className="w-full h-56 object-cover rounded-2xl mb-4 border border-white/10"
              />
              <h2 className="text-lg font-extrabold">{seedProducts[0].name}</h2>
              <p className="text-xs text-sky-100/90 mt-1 line-clamp-2">{seedProducts[0].description}</p>
              <div className="mt-4 pt-4 border-t border-white/15 flex items-center justify-between">
                <div>
                  <div className="text-xs text-sky-200">
                    {dealerView ? `Wholesale (MOQ ${seedProducts[0].minOrderQty})` : 'Customer Price'}
                  </div>
                  <div className="text-2xl font-extrabold text-[#14B8A6]">
                    {formatINR(dealerView ? seedProducts[0].dealerPrice : seedProducts[0].customerPrice)}
                  </div>
                </div>
                <button
                  onClick={() => setActiveProduct(seedProducts[0])}
                  className="px-4 py-2.5 rounded-xl bg-white text-[#0A2540] text-xs font-extrabold cursor-pointer hover:bg-sky-50"
                >
                  View Specs
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Award, title: 'ISO & NSF Grade Filters', desc: '0.0001-micron TFC membranes & food-grade SS-304 tanks' },
          { icon: Truck, title: 'OpenStreetMap Delivery', desc: 'Pin exact doorstep delivery with free installation' },
          { icon: ShieldCheck, title: 'Razorpay Verified Checkout', desc: 'HMAC-SHA256 verified payments & Cash on Delivery' },
          { icon: Wrench, title: '24/7 AMC & Service Desk', desc: 'Instant technician dispatch for filter & membrane care' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="p-4 rounded-2xl bg-[#F8FBFD] border border-slate-200/80 flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#0A2540] text-[#14B8A6] shrink-0">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm text-[#0A2540]">{title}</div>
              <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{desc}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Interactive TDS Water Finder */}
      <section id="tds-finder" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-gradient-to-r from-[#0A2540] to-[#0099CC] rounded-3xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#14B8A6] uppercase tracking-wider">
              <SlidersHorizontal className="h-4 w-4" /> Smart Water Purity Filter
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-1">Match Your Water Source</h2>
            <p className="text-xs sm:text-sm text-sky-100 mt-1">
              Filter our catalog instantly for Borewell (High TDS) or Municipal (Low TDS) water.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Systems (55)' },
              { id: 'high', label: 'Borewell / >500 ppm (RO)' },
              { id: 'low', label: 'Municipal / <300 ppm (UV/UF)' },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  setTdsRange(opt.id);
                  setSelectedCategory('All');
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  tdsRange === opt.id
                    ? 'bg-[#14B8A6] text-white shadow'
                    : 'bg-white/15 hover:bg-white/25 text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main 55-Product Storefront Catalog */}
      <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#0A2540]">
              VELORA Product Catalog ({filteredProducts.length})
            </h2>
            <p className="text-sm text-slate-500">
              {dealerView
                ? 'Showing wholesale B2B dealer pricing & Minimum Order Quantities (MOQ).'
                : 'Showing customer MRP pricing. Toggle "Preview Dealer Rates" above to compare B2B margins.'}
            </p>
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search RO, UV, pumps, membranes..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-[#F8FBFD] text-sm focus:outline-none focus:border-[#0099CC]"
            />
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setTdsRange('all');
              }}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#0A2540] text-white border-[#0A2540]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-[#0099CC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((p) => {
            const activePrice = dealerView ? p.dealerPrice : p.customerPrice;
            return (
              <div
                key={p.id}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:border-[#0099CC]/40 transition flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#0A2540]/90 text-white text-[10px] font-bold">
                    {p.category}
                  </span>
                  {dealerView && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#14B8A6] text-white text-[10px] font-extrabold">
                      MOQ {p.minOrderQty}
                    </span>
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="text-[11px] font-bold text-[#0099CC]">{p.sku}</div>
                  <h3 className="font-extrabold text-sm text-[#0A2540] mt-0.5 line-clamp-2">{p.name}</h3>
                  <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 flex-1">{p.description}</p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-lg font-extrabold text-[#0A2540]">{formatINR(activePrice)}</div>
                      {dealerView ? (
                        <div className="text-[11px] text-slate-400 line-through">MRP {formatINR(p.customerPrice)}</div>
                      ) : (
                        <div className="text-[11px] text-teal-600 font-semibold">{p.warranty}</div>
                      )}
                    </div>
                    <button
                      onClick={() => setActiveProduct(p)}
                      className="px-3.5 py-2 rounded-xl bg-[#F4FAFC] hover:bg-[#0A2540] text-[#0A2540] hover:text-white text-xs font-extrabold border border-slate-200 transition cursor-pointer"
                    >
                      Specs
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dealer & Service CTA Banner */}
      <section id="dealer-network" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 grid md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#0A2540] text-white p-7 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#14B8A6]">
            <Store className="h-4 w-4" /> B2B WHOLESALE NETWORK
          </div>
          <h3 className="text-2xl font-extrabold">Partner as a VELORA WATER SYSTEMS Dealer</h3>
          <p className="text-sm text-sky-100 leading-relaxed">
            Register with your GSTIN inside the Flutter mobile app. Once approved in the Admin Console, unlock
            wholesale pricing on all 55+ purifiers, pumps, and membranes with bulk MOQ ordering.
          </p>
          <ul className="space-y-1.5 text-xs text-sky-100 pt-1">
            <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#14B8A6]" /> Backend-enforced role pricing &amp; MOQ validation</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#14B8A6]" /> Zero shipping fee on bulk dealer orders</li>
          </ul>
        </div>

        <div id="service-amc" className="rounded-3xl bg-[#F4FAFC] border border-slate-200 p-7 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#0099CC]">
            <Wrench className="h-4 w-4" /> VELORA CARE &amp; AMC
          </div>
          <h3 className="text-2xl font-extrabold text-[#0A2540]">Installation, Filter Change &amp; AMC</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Book certified water technicians directly from your phone, get SMS/Email/FCM updates, and track
            service completion in real time from the Admin Service Desk.
          </p>
          <div className="pt-2">
            <Link
              to="/admin/service"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0099CC] hover:bg-[#0082B0] text-white text-xs font-bold transition"
            >
              Inspect Admin Service Desk <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} <strong>VELORA WATER SYSTEMS</strong> • Independent Water Purifier E-Commerce Platform
      </footer>

      {/* Product Specification Modal */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl">
            <img src={activeProduct.imageUrl} alt={activeProduct.name} className="w-full h-52 object-cover" />
            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0099CC]">{activeProduct.category} • {activeProduct.sku}</span>
                <button onClick={() => setActiveProduct(null)} className="text-xs font-bold text-slate-500 cursor-pointer">Close</button>
              </div>
              <h3 className="text-xl font-extrabold text-[#0A2540]">{activeProduct.name}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{activeProduct.description}</p>
              <div className="bg-[#F8FBFD] rounded-2xl p-3.5 border border-slate-200 text-xs space-y-1.5">
                <div><strong>Warranty:</strong> {activeProduct.warranty}</div>
                {Object.entries(activeProduct.specs || {}).map(([k, v]) => (
                  <div key={k}><strong className="uppercase">{k}:</strong> {String(v)}</div>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2">
                <div>
                  <div className="text-xs text-slate-500">Customer: <strong>{formatINR(activeProduct.customerPrice)}</strong></div>
                  <div className="text-xs text-[#14B8A6] font-bold">
                    Dealer: {formatINR(activeProduct.dealerPrice)} (MOQ {activeProduct.minOrderQty})
                  </div>
                </div>
                <Link
                  to="/admin/products"
                  className="px-4 py-2 rounded-xl bg-[#0A2540] text-white text-xs font-bold"
                >
                  Manage in Admin
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

