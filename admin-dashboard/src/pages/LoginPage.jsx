import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Droplets, ShieldCheck } from 'lucide-react';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';

export default function LoginPage({ onEnterPreview }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!isFirebaseConfigured) {
      setError('Firebase Web SDK env vars are not set in admin-dashboard/.env.');
      return;
    }
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const userSnap = await getDoc(doc(db, 'users', cred.user.uid));
      if (!userSnap.exists() || userSnap.data().role !== 'admin') {
        await auth.signOut();
        setError('Access denied: This account does not have role "admin" in Firestore users/{uid}.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0A2540] via-[#0F385E] to-[#0099CC] p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-12 w-12 rounded-2xl bg-[#F4FAFC] border border-slate-200 p-1.5 flex items-center justify-center">
            <img src="/favicon.png" alt="VELORA" className="h-full w-full object-contain" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#0A2540]">VELORA WATER SYSTEMS</h1>
            <p className="text-xs font-semibold text-[#0099CC]">Admin Operations &amp; Dealer Governance</p>
          </div>
        </div>

        {!isFirebaseConfigured && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
            <div>
              Firebase keys are not set yet in <code className="font-bold">admin-dashboard/.env</code>.
            </div>
            {onEnterPreview && (
              <button
                type="button"
                onClick={onEnterPreview}
                className="w-full py-2.5 rounded-xl bg-[#0099CC] hover:bg-[#0082B0] text-white font-bold text-xs transition cursor-pointer"
              >
                Launch Interactive UI Preview (55 Seed Products)
              </button>
            )}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@velorapure.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#0099CC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-[#0099CC] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#0A2540] hover:bg-[#13385D] text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4 text-[#14B8A6]" />
            {loading ? 'Verifying...' : 'Sign In to Admin Console'}
          </button>
        </form>
      </div>
    </div>
  );
}

