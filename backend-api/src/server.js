import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { getDb, getFirebaseAdmin } from './firebaseAdmin.js';
import { calculateOrderQuote, resolveEffectiveRole } from './services/pricingService.js';
import { createRazorpayClient, verifyRazorpaySignature } from './services/razorpayService.js';
import { dispatchNotification } from './services/notificationService.js';

const app = express();
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*',
  })
);
app.use(express.json());

// ---- Auth Middleware ----
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing Authorization Bearer token.' });
    }
    const idToken = authHeader.slice(7);
    const decoded = await getFirebaseAdmin().auth().verifyIdToken(idToken);
    req.auth = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired Firebase ID token.' });
  }
}

async function requireAdmin(req, res, next) {
  await requireAuth(req, res, async () => {
    try {
      const userSnap = await getDb().collection('users').doc(req.auth.uid).get();
      if (!userSnap.exists || userSnap.data().role !== 'admin') {
        return res.status(403).json({ error: 'Admin privileges required.' });
      }
      next();
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  });
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'velora-water-api',
    razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    timestamp: new Date().toISOString(),
  });
});

/**
 * POST /api/chat
 * Velora AI Water Assistant: uses Groq if configured, otherwise returns smart catalog advice.
 */
app.post('/api/chat', async (req, res) => {
  const message = String(req.body?.message || '').trim();
  if (!message) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  try {
    if (process.env.GROQ_API_KEY) {
      const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content:
                'You are Velora AI, a concise water purifier advisor for VELORA Water Systems. Recommend RO for high TDS (>500 ppm), UV/UF for municipal water (<300 ppm), mention dealer wholesale MOQ pricing, and promo codes PURE10, AQUA15, FILTER20.',
            },
            { role: 'user', content: message },
          ],
          max_tokens: 220,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const reply = data?.choices?.[0]?.message?.content;
        if (reply) return res.json({ reply, provider: 'groq', products: [] });
      }
    }
    return res.json({ reply: null, provider: 'client-catalog' });
  } catch {
    return res.json({ reply: null, provider: 'client-catalog' });
  }
});

/**
 * POST /api/orders/create
 * Authoritatively computes pricing based on Firestore role (customer vs approved dealer),
 * validates MOQ & stock, creates shared orderId + paymentId, and opens Razorpay order if online.
 */
app.post('/api/orders/create', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const uid = req.auth.uid;
    const { items, couponCode, deliveryAddress, paymentMethod = 'RAZORPAY' } = req.body;

    if (!deliveryAddress?.fullAddress || !deliveryAddress?.phone) {
      return res.status(400).json({ error: 'Valid delivery address and phone are required.' });
    }

    const [userSnap, dealerSnap] = await Promise.all([
      db.collection('users').doc(uid).get(),
      db.collection('dealers').doc(uid).get(),
    ]);

    const userRecord = userSnap.exists ? userSnap.data() : { role: 'customer', email: req.auth.email };
    const dealerRecord = dealerSnap.exists ? dealerSnap.data() : null;
    const effectiveRole = resolveEffectiveRole(userRecord, dealerRecord);

    // Fetch requested products from Firestore
    const productIds = [...new Set((items || []).map((i) => i.productId))];
    if (productIds.length === 0) {
      return res.status(400).json({ error: 'No items supplied.' });
    }

    const productRefs = productIds.map((id) => db.collection('products').doc(id));
    const productSnaps = await db.getAll(...productRefs);
    const productMap = new Map();
    for (const snap of productSnaps) {
      if (snap.exists) {
        productMap.set(snap.id, { id: snap.id, ...snap.data() });
      }
    }

    let couponRecord = null;
    if (couponCode && String(couponCode).trim()) {
      const codeUpper = String(couponCode).trim().toUpperCase();
      const cSnap = await db.collection('coupons').doc(codeUpper).get();
      if (!cSnap.exists) {
        return res.status(400).json({ error: `Coupon "${codeUpper}" not found.` });
      }
      couponRecord = cSnap.data();
    }

    const quote = calculateOrderQuote({
      requestedItems: items,
      productMap,
      effectiveRole,
      couponRecord,
    });

    const orderId = `CF-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;
    const paymentId = `PAY-${orderId}`;
    const now = getFirebaseAdmin().firestore.FieldValue.serverTimestamp();

    let razorpayOrder = null;
    if (paymentMethod === 'RAZORPAY') {
      const rzp = await createRazorpayClient();
      razorpayOrder = await rzp.orders.create({
        amount: Math.round(quote.totalAmount * 100), // paise
        currency: 'INR',
        receipt: orderId,
        notes: {
          orderId,
          userId: uid,
          orderType: quote.orderType,
        },
      });
    }

    // Write Order + Payment atomically; for COD also decrement stock immediately
    await db.runTransaction(async (tx) => {
      if (paymentMethod === 'COD') {
        for (const line of quote.items) {
          const pRef = db.collection('products').doc(line.productId);
          const pSnap = await tx.get(pRef);
          const currentStock = Number(pSnap.data()?.stock || 0);
          if (currentStock < line.quantity) {
            throw new Error(`Insufficient stock for ${line.name}.`);
          }
          tx.update(pRef, { stock: currentStock - line.quantity, updatedAt: now });
        }
      }

      tx.set(db.collection('orders').doc(orderId), {
        orderId,
        userId: uid,
        userName: userRecord.name || deliveryAddress.recipientName || 'Customer',
        userEmail: userRecord.email || req.auth.email || '',
        userPhone: deliveryAddress.phone,
        ...quote,
        deliveryAddress,
        paymentMethod,
        paymentStatus: paymentMethod === 'COD' ? 'COD_PENDING' : 'PENDING',
        status: 'PLACED',
        paymentId,
        razorpayOrderId: razorpayOrder?.id || null,
        razorpayPaymentId: null,
        createdAt: now,
        updatedAt: now,
      });

      tx.set(db.collection('payments').doc(paymentId), {
        paymentId,
        orderId,
        userId: uid,
        amount: quote.totalAmount,
        currency: 'INR',
        method: paymentMethod,
        status: paymentMethod === 'COD' ? 'PENDING' : 'CREATED',
        razorpayOrderId: razorpayOrder?.id || null,
        razorpayPaymentId: null,
        razorpaySignatureVerified: false,
        createdAt: now,
        updatedAt: now,
      });
    });

    if (paymentMethod === 'COD') {
      await dispatchNotification({
        userId: uid,
        email: userRecord.email || req.auth.email,
        phone: deliveryAddress.phone,
        fcmToken: userRecord.fcmToken,
        title: `Order ${orderId} Placed`,
        body: `Your Velora COD order of ₹${quote.totalAmount} has been placed.`,
        type: 'ORDER_CONFIRMATION',
        orderId,
      });
    }

    return res.status(201).json({
      orderId,
      paymentId,
      quote,
      paymentMethod,
      razorpayOrderId: razorpayOrder?.id || null,
      amountPaise: razorpayOrder ? razorpayOrder.amount : Math.round(quote.totalAmount * 100),
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID || null,
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

/**
 * POST /api/payments/verify
 * Verifies Razorpay HMAC-SHA256 signature and atomically marks order & payment PAID.
 */
app.post('/api/payments/verify', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const valid = verifyRazorpaySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      keySecret: process.env.RAZORPAY_KEY_SECRET,
    });

    if (!valid) {
      return res.status(400).json({ error: 'Razorpay payment signature verification failed.' });
    }

    const orderRef = db.collection('orders').doc(orderId);
    const now = getFirebaseAdmin().firestore.FieldValue.serverTimestamp();
    let orderData;

    await db.runTransaction(async (tx) => {
      const orderSnap = await tx.get(orderRef);
      if (!orderSnap.exists) {
        throw new Error('Order not found.');
      }
      orderData = orderSnap.data();
      if (orderData.userId !== req.auth.uid) {
        throw new Error('Unauthorized payment verification attempt.');
      }
      if (orderData.razorpayOrderId !== razorpayOrderId) {
        throw new Error('Mismatched Razorpay order ID.');
      }
      if (orderData.paymentStatus === 'PAID') {
        return; // Idempotent
      }

      for (const line of orderData.items) {
        const pRef = db.collection('products').doc(line.productId);
        const pSnap = await tx.get(pRef);
        const currentStock = Number(pSnap.data()?.stock || 0);
        if (currentStock < line.quantity) {
          throw new Error(`Insufficient stock for ${line.name}.`);
        }
        tx.update(pRef, { stock: currentStock - line.quantity, updatedAt: now });
      }

      tx.update(orderRef, {
        paymentStatus: 'PAID',
        status: 'CONFIRMED',
        razorpayPaymentId,
        updatedAt: now,
      });

      tx.update(db.collection('payments').doc(orderData.paymentId), {
        status: 'PAID',
        razorpayPaymentId,
        razorpaySignatureVerified: true,
        updatedAt: now,
      });
    });

    const userSnap = await db.collection('users').doc(req.auth.uid).get();
    const userData = userSnap.data() || {};

    await dispatchNotification({
      userId: req.auth.uid,
      email: orderData.userEmail || userData.email,
      phone: orderData.userPhone || userData.phone,
      fcmToken: userData.fcmToken,
      title: `Payment Confirmed • ${orderId}`,
      body: `We received ₹${orderData.totalAmount} via Razorpay (${razorpayPaymentId}). Your order is confirmed!`,
      type: 'PAYMENT_CONFIRMATION',
      orderId,
    });

    return res.json({ verified: true, orderId, paymentStatus: 'PAID', status: 'CONFIRMED' });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

/**
 * POST /api/payments/fail
 * Records a failed Razorpay checkout attempt cleanly.
 */
app.post('/api/payments/fail', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const { orderId, reason } = req.body;
    const orderSnap = await db.collection('orders').doc(orderId).get();
    if (!orderSnap.exists || orderSnap.data().userId !== req.auth.uid) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    const orderData = orderSnap.data();
    const now = getFirebaseAdmin().firestore.FieldValue.serverTimestamp();
    await Promise.all([
      db.collection('orders').doc(orderId).update({
        paymentStatus: 'FAILED',
        updatedAt: now,
      }),
      db.collection('payments').doc(orderData.paymentId).update({
        status: 'FAILED',
        failureReason: String(reason || 'Payment cancelled or failed'),
        updatedAt: now,
      }),
    ]);
    return res.json({ recorded: true, orderId, paymentStatus: 'FAILED' });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

/**
 * POST /api/notifications/dispatch
 * Admin-triggered notification for order dispatch/delivery, dealer approval, or service booking.
 */
app.post('/api/notifications/dispatch', requireAdmin, async (req, res) => {
  try {
    const { userId, title, body, type, orderId } = req.body;
    const userSnap = await getDb().collection('users').doc(userId).get();
    const userData = userSnap.exists ? userSnap.data() : {};

    const results = await dispatchNotification({
      userId,
      email: userData.email,
      phone: userData.phone,
      fcmToken: userData.fcmToken,
      title,
      body,
      type,
      orderId,
    });

    return res.json({ dispatched: true, results });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

const port = Number(process.env.PORT || 4000);
if (process.env.VERCEL !== '1') {
  app.listen(port, () => {
    console.log(`Califnco AquaPure API listening on http://localhost:${port}`);
  });
}

export default app;
