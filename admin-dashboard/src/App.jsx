import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, doc, getDoc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './lib/firebase';
import Layout from './components/Layout';
import AquaChatbot from './components/AquaChatbot';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import OrdersPage from './pages/OrdersPage';
import DealersPage from './pages/DealersPage';
import ProductsPage from './pages/ProductsPage';
import CustomersPage from './pages/CustomersPage';
import ServiceRequestsPage from './pages/ServiceRequestsPage';
import PaymentsPage from './pages/PaymentsPage';
import CouponsPage from './pages/CouponsPage';
import {
  PREVIEW_COUPONS,
  PREVIEW_DEALERS,
  PREVIEW_ORDERS,
  PREVIEW_PAYMENTS,
  PREVIEW_PRODUCTS,
  PREVIEW_SERVICES,
  PREVIEW_USERS,
} from './data/previewData';

export default function App() {
  const [adminUser, setAdminUser] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [orders, setOrders] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);
  const [payments, setPayments] = useState([]);
  const [coupons, setCoupons] = useState([]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setCheckingAuth(false);
      return;
    }
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setAdminUser(null);
        setCheckingAuth(false);
        return;
      }
      const snap = await getDoc(doc(db, 'users', fbUser.uid));
      if (snap.exists() && snap.data().role === 'admin') {
        setAdminUser(fbUser);
      } else {
        setAdminUser(null);
      }
      setCheckingAuth(false);
    });
  }, []);

  useEffect(() => {
    if (!adminUser || !db) return;

    const unsubs = [
      onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')), (s) =>
        setOrders(s.docs.map((d) => ({ ...d.data(), orderId: d.id })))
      ),
      onSnapshot(collection(db, 'dealers'), (s) =>
        setDealers(s.docs.map((d) => ({ ...d.data(), uid: d.id })))
      ),
      onSnapshot(collection(db, 'products'), (s) =>
        setProducts(s.docs.map((d) => ({ ...d.data(), id: d.id })))
      ),
      onSnapshot(collection(db, 'users'), (s) =>
        setUsers(s.docs.map((d) => ({ ...d.data(), uid: d.id })))
      ),
      onSnapshot(query(collection(db, 'service_requests'), orderBy('createdAt', 'desc')), (s) =>
        setServiceRequests(s.docs.map((d) => ({ ...d.data(), docId: d.id })))
      ),
      onSnapshot(query(collection(db, 'payments'), orderBy('createdAt', 'desc')), (s) =>
        setPayments(s.docs.map((d) => ({ ...d.data(), paymentId: d.id })))
      ),
      onSnapshot(collection(db, 'coupons'), (s) =>
        setCoupons(s.docs.map((d) => ({ ...d.data(), code: d.id })))
      ),
    ];

    return () => unsubs.forEach((u) => u());
  }, [adminUser]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm font-bold text-[#0A2540]">
        Loading VELORA WATER SYSTEMS...
      </div>
    );
  }

  const activeOrders = previewMode ? PREVIEW_ORDERS : orders;
  const activeDealers = previewMode ? PREVIEW_DEALERS : dealers;
  const activeProducts = previewMode ? PREVIEW_PRODUCTS : products;
  const activeUsers = previewMode ? PREVIEW_USERS : users;
  const activeServices = previewMode ? PREVIEW_SERVICES : serviceRequests;
  const activePayments = previewMode ? PREVIEW_PAYMENTS : payments;
  const activeCoupons = previewMode ? PREVIEW_COUPONS : coupons;

  const liveCounts = {
    pendingOrders: activeOrders.filter((o) => o.status === 'PLACED').length,
    pendingDealers: activeDealers.filter((d) => d.status === 'pending').length,
  };

  function renderAdminRoute(element) {
    if (!adminUser && !previewMode) {
      return (
        <LoginPage
          onEnterPreview={!isFirebaseConfigured ? () => setPreviewMode(true) : null}
        />
      );
    }
    return (
      <Layout
        user={previewMode ? { email: 'preview-mode@velorapure.local' } : adminUser}
        onLogout={() => (previewMode ? setPreviewMode(false) : signOut(auth))}
        liveCounts={liveCounts}
      >
        {previewMode && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-[#0A2540]">
            Local UI Preview Mode (using the 55-product catalog &amp; sample data). Add Firebase keys to <code className="font-bold">admin-dashboard/.env</code> for live Firestore sync.
          </div>
        )}
        {element}
      </Layout>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/admin"
          element={renderAdminRoute(
            <DashboardPage
              orders={activeOrders}
              dealers={activeDealers}
              products={activeProducts}
              serviceRequests={activeServices}
            />
          )}
        />
        <Route path="/admin/orders" element={renderAdminRoute(<OrdersPage orders={activeOrders} />)} />
        <Route path="/admin/dealers" element={renderAdminRoute(<DealersPage dealers={activeDealers} />)} />
        <Route path="/admin/products" element={renderAdminRoute(<ProductsPage products={activeProducts} />)} />
        <Route path="/admin/coupons" element={renderAdminRoute(<CouponsPage coupons={activeCoupons} />)} />
        <Route path="/admin/customers" element={renderAdminRoute(<CustomersPage users={activeUsers} />)} />
        <Route path="/admin/service" element={renderAdminRoute(<ServiceRequestsPage serviceRequests={activeServices} />)} />
        <Route path="/admin/payments" element={renderAdminRoute(<PaymentsPage payments={activePayments} />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <AquaChatbot />
    </BrowserRouter>
  );
}

