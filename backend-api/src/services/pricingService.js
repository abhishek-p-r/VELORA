/**
 * Authoritative server-side pricing, role validation, MOQ enforcement, and coupon math.
 * Customers can never manipulate prices or access wholesale dealer rates via client payloads.
 */

export function resolveEffectiveRole(userRecord, dealerRecord) {
  if (
    userRecord?.role === 'dealer' &&
    dealerRecord?.status === 'approved'
  ) {
    return 'dealer';
  }
  return 'customer';
}

export function calculateOrderQuote({
  requestedItems,
  productMap,
  effectiveRole,
  couponRecord,
}) {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new Error('Cart must contain at least one item.');
  }

  let subtotal = 0;
  const normalizedItems = [];

  for (const reqItem of requestedItems) {
    const qty = Number(reqItem.quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error(`Invalid quantity for product ${reqItem.productId}.`);
    }

    const product = productMap.get(reqItem.productId);
    if (!product || product.isActive === false) {
      throw new Error(`Product ${reqItem.productId} is unavailable.`);
    }

    if (product.stock < qty) {
      throw new Error(`Insufficient stock for ${product.name} (available: ${product.stock}).`);
    }

    if (effectiveRole === 'dealer') {
      const moq = Number(product.minOrderQty || 1);
      if (qty < moq) {
        throw new Error(
          `Minimum order quantity for dealer purchase of "${product.name}" is ${moq} units.`
        );
      }
    }

    const unitPrice =
      effectiveRole === 'dealer'
        ? Number(product.dealerPrice)
        : Number(product.customerPrice);

    const lineTotal = Math.round(unitPrice * qty);
    subtotal += lineTotal;

    normalizedItems.push({
      productId: product.id,
      sku: product.sku || '',
      name: product.name,
      category: product.category,
      imageUrl: product.imageUrl || '',
      quantity: qty,
      unitPrice,
      lineTotal,
    });
  }

  let discountAmount = 0;
  let appliedCoupon = null;

  if (couponRecord) {
    const now = Date.now();
    const expiry = couponRecord.expiresAt ? Date.parse(couponRecord.expiresAt) : Infinity;
    if (!couponRecord.isActive || now > expiry) {
      throw new Error('Coupon is expired or inactive.');
    }
    if (subtotal < Number(couponRecord.minOrderAmount || 0)) {
      throw new Error(
        `Minimum order of ₹${couponRecord.minOrderAmount} required for coupon ${couponRecord.code}.`
      );
    }
    const rawDiscount = (subtotal * Number(couponRecord.discountPercent)) / 100;
    discountAmount = Math.min(
      Math.round(rawDiscount),
      Number(couponRecord.maxDiscount || rawDiscount)
    );
    appliedCoupon = couponRecord.code;
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(taxableAmount * 0.18); // 18% GST
  const shippingFee = effectiveRole === 'dealer' ? 0 : taxableAmount >= 5000 ? 0 : 199;
  const totalAmount = taxableAmount + taxAmount + shippingFee;

  return {
    orderType: effectiveRole,
    items: normalizedItems,
    subtotal,
    discountAmount,
    couponCode: appliedCoupon,
    taxAmount,
    shippingFee,
    totalAmount,
  };
}
