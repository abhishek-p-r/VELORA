import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { calculateOrderQuote, resolveEffectiveRole } from '../src/services/pricingService.js';
import { verifyRazorpaySignature } from '../src/services/razorpayService.js';

const sampleProducts = new Map([
  [
    'calif-001',
    {
      id: 'calif-001',
      sku: 'CF-RO-001',
      name: 'Califnco AquaShield Pro 12L RO+UV+UF',
      category: 'RO Water Purifiers',
      customerPrice: 14999,
      dealerPrice: 10999,
      minOrderQty: 3,
      stock: 50,
      isActive: true,
    },
  ],
]);

test('resolveEffectiveRole grants dealer pricing ONLY when approved', () => {
  assert.equal(resolveEffectiveRole({ role: 'customer' }, null), 'customer');
  assert.equal(resolveEffectiveRole({ role: 'dealer' }, { status: 'pending' }), 'customer');
  assert.equal(resolveEffectiveRole({ role: 'dealer' }, { status: 'rejected' }), 'customer');
  assert.equal(resolveEffectiveRole({ role: 'dealer' }, { status: 'approved' }), 'dealer');
});

test('calculateOrderQuote enforces customer retail price and coupon cap', () => {
  const quote = calculateOrderQuote({
    requestedItems: [{ productId: 'calif-001', quantity: 1 }],
    productMap: sampleProducts,
    effectiveRole: 'customer',
    couponRecord: {
      code: 'PURE10',
      discountPercent: 10,
      maxDiscount: 2000,
      minOrderAmount: 2500,
      isActive: true,
      expiresAt: '2029-01-01T00:00:00Z',
    },
  });

  assert.equal(quote.subtotal, 14999);
  assert.equal(quote.discountAmount, 1500);
  assert.equal(quote.shippingFee, 0);
  assert.equal(quote.items[0].unitPrice, 14999);
});

test('calculateOrderQuote enforces dealer MOQ and applies dealer wholesale price', () => {
  assert.throws(
    () =>
      calculateOrderQuote({
        requestedItems: [{ productId: 'calif-001', quantity: 2 }],
        productMap: sampleProducts,
        effectiveRole: 'dealer',
      }),
    /Minimum order quantity/
  );

  const dealerQuote = calculateOrderQuote({
    requestedItems: [{ productId: 'calif-001', quantity: 3 }],
    productMap: sampleProducts,
    effectiveRole: 'dealer',
  });
  assert.equal(dealerQuote.items[0].unitPrice, 10999);
  assert.equal(dealerQuote.subtotal, 32997);
});

test('verifyRazorpaySignature validates authentic HMAC-SHA256 signatures and rejects tampered ones', () => {
  const secret = 'rzp_test_secret_123';
  const rzpOrderId = 'order_Test123';
  const rzpPaymentId = 'pay_Test456';
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${rzpOrderId}|${rzpPaymentId}`)
    .digest('hex');

  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPaymentId,
      razorpaySignature: sig,
      keySecret: secret,
    }),
    true
  );

  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPaymentId,
      razorpaySignature: 'tampered_sig',
      keySecret: secret,
    }),
    false
  );
});
