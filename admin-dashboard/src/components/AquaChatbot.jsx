import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X, Send, Sparkles, Droplets } from 'lucide-react';
import seedProducts from '../data/products_seed.json';
import { formatINR } from '../lib/format';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:4000';

const QUICK_PROMPTS = [
  'Best RO for borewell water (high TDS)?',
  'Show wholesale dealer pricing & MOQ',
  'Any active promo coupon codes?',
  'Book RO installation or AMC service',
];

function buildLocalCatalogReply(query) {
  const q = query.toLowerCase();

  if (q.includes('coupon') || q.includes('discount') || q.includes('promo') || q.includes('offer')) {
    return {
      text: 'Active VELORA WATER SYSTEMS promo codes:\n• PURE10 — 10% off (min ₹2,500)\n• AQUA15 — 15% off RO/UV systems (min ₹8,000)\n• FILTER20 — 20% off filters & membranes (min ₹1,000)\n• DEALER5 — Extra 5% bulk dealer rebate (min ₹25,000)',
      products: [],
    };
  }

  if (q.includes('dealer') || q.includes('wholesale') || q.includes('bulk') || q.includes('moq')) {
    const sample = seedProducts.slice(0, 3);
    return {
      text: 'Authorized VELORA WATER SYSTEMS Dealers unlock 22%–35% wholesale savings with zero shipping fees once approved by Admin. Here are sample dealer rates & Minimum Order Quantities (MOQ):',
      products: sample.map((p) => ({ ...p, highlightDealer: true })),
    };
  }

  if (q.includes('service') || q.includes('amc') || q.includes('install') || q.includes('repair')) {
    return {
      text: 'You can book Installation, Filter Change, AMC, or Repair directly in the VELORA Mobile App under "Book Service". Technicians cover Chennai, Bengaluru & pan-India zones with live ticket tracking.',
      products: [],
    };
  }

  if (q.includes('borewell') || q.includes('tds') || q.includes('hard') || q.includes('ro')) {
    const ro = seedProducts.filter((p) => p.category === 'RO Water Purifiers').slice(0, 3);
    return {
      text: 'For borewell or high-TDS water (500–3000 ppm), I recommend our multi-stage RO + UV + Alkaline systems:',
      products: ro,
    };
  }

  if (q.includes('uv') || q.includes('municipal') || q.includes('low tds')) {
    const uv = seedProducts.filter((p) => p.category === 'UV Water Purifiers').slice(0, 3);
    return {
      text: 'For municipal water (< 300 ppm TDS), UV + UF purification preserves natural minerals while eliminating 99.99% pathogens:',
      products: uv,
    };
  }

  if (q.includes('dispenser') || q.includes('office') || q.includes('hot') || q.includes('cold')) {
    const disp = seedProducts.filter((p) => p.category === 'Water Dispensers').slice(0, 3);
    return {
      text: 'Top VELORA WATER SYSTEMS Hot & Cold Water Dispensers for homes and offices:',
      products: disp,
    };
  }

  // Keyword match across all 55 products
  const words = q.split(/\s+/).filter((w) => w.length > 2);
  const matched = seedProducts
    .filter((p) =>
      words.some(
        (w) =>
          p.name.toLowerCase().includes(w) ||
          p.category.toLowerCase().includes(w) ||
          p.description.toLowerCase().includes(w)
      )
    )
    .slice(0, 3);

  if (matched.length > 0) {
    return {
      text: `Here are the top VELORA matches for "${query}":`,
      products: matched,
    };
  }

  return {
    text: 'I can help you pick the right RO/UV purifier by TDS level, check dealer wholesale rates & MOQ, find spare filters, or share promo coupons. Try asking about borewell RO purifiers, dispensers, or dealer pricing!',
    products: seedProducts.slice(0, 2),
  };
}

export default function AquaChatbot() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hi! I am Velora AI, your Velora Water Purity Advisor. Ask me about RO/UV purifiers, TDS recommendations, dealer wholesale pricing, or coupons.',
      products: [],
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  async function sendMessage(textToSend) {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    const userMsg = { id: Date.now(), sender: 'user', text: trimmed, products: [] };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const resp = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: Date.now() + 1,
              sender: 'bot',
              text: data.reply,
              products: data.products || [],
            },
          ]);
          setLoading(false);
          return;
        }
      }
    } catch {
      // Fall back smoothly to local catalog-grounded intelligence if API is offline
    }

    const local = buildLocalCatalogReply(trimmed);
    setMessages((prev) => [
      ...prev,
      { id: Date.now() + 1, sender: 'bot', text: local.text, products: local.products },
    ]);
    setLoading(false);
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div className="w-[calc(100vw-2rem)] sm:w-[360px] h-[72vh] max-h-[500px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          <div className="bg-gradient-to-r from-[#0A2540] to-[#0099CC] text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#14B8A6] flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-extrabold text-sm">Velora AI Assistant</div>
                <div className="text-[11px] text-sky-100">Velora Water &amp; Dealer Support</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F8FBFD]">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-[#0A2540] text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-[#0A2540] rounded-bl-sm shadow-2xs'
                  }`}
                >
                  {m.text}
                </div>
                {m.products?.length > 0 && (
                  <div className="mt-2 space-y-1.5 w-[88%]">
                    {m.products.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white border border-slate-200 rounded-xl p-2 flex items-center gap-2.5 shadow-2xs"
                      >
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-10 w-10 shrink-0 rounded-lg object-cover bg-slate-100"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11.5px] font-bold text-[#0A2540] truncate">{p.name}</div>
                          <div className="text-[11px] font-extrabold text-[#0099CC]">
                            {p.highlightDealer
                              ? `Dealer: ${formatINR(p.dealerPrice)} (MOQ ${p.minOrderQty})`
                              : `${formatINR(p.customerPrice)} • ${p.warranty}`}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && <div className="text-xs text-slate-400 px-2">Velora AI is thinking...</div>}
            <div ref={endRef} />
          </div>

          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 text-[#0A2540] text-[10.5px] font-semibold border border-sky-200 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about TDS, RO, dealer MOQ..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#0099CC]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-[#0A2540] hover:bg-[#14395E] text-white disabled:opacity-40 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-[#0A2540] to-[#0099CC] text-white shadow-xl hover:scale-105 transition cursor-pointer"
        >
          <Droplets className="h-5 w-5 text-[#14B8A6]" />
          <span className="text-xs font-extrabold tracking-wide">Ask Velora AI</span>
          <MessageCircle className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

