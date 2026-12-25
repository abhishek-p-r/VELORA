import 'dart:math';
import 'package:flutter/foundation.dart';
import '../models/cart_item.dart';
import '../models/product.dart';

class CartProvider extends ChangeNotifier {
  final Map<String, CartItem> _items = {};
  Map<String, dynamic>? _appliedCoupon;

  List<CartItem> get items => _items.values.toList();
  int get totalUnits => _items.values.fold(0, (sum, item) => sum + item.quantity);
  bool get isEmpty => _items.isEmpty;
  Map<String, dynamic>? get appliedCoupon => _appliedCoupon;

  int quantityFor(String productId) => _items[productId]?.quantity ?? 0;

  String? addProduct(Product product, {required bool isApprovedDealer, int? quantity}) {
    if (product.stock <= 0) {
      return '${product.name} is currently out of stock.';
    }
    final minQty = isApprovedDealer ? product.minOrderQty : 1;
    final existing = _items[product.id];
    final targetQty = existing != null
        ? existing.quantity + (quantity ?? 1)
        : max(minQty, quantity ?? minQty);

    if (targetQty > product.stock) {
      return 'Only ${product.stock} units available in stock.';
    }
    _items[product.id] = CartItem(product: product, quantity: targetQty);
    notifyListeners();
    return null;
  }

  String? updateQuantity(String productId, int nextQty, {required bool isApprovedDealer}) {
    final existing = _items[productId];
    if (existing == null) return null;

    if (nextQty <= 0) {
      _items.remove(productId);
      notifyListeners();
      return null;
    }

    if (isApprovedDealer && nextQty < existing.product.minOrderQty) {
      return 'Dealer Minimum Order Quantity for ${existing.product.name} is ${existing.product.minOrderQty}. Remove item or increase quantity.';
    }
    if (nextQty > existing.product.stock) {
      return 'Maximum available stock is ${existing.product.stock}.';
    }
    existing.quantity = nextQty;
    notifyListeners();
    return null;
  }

  void removeItem(String productId) {
    _items.remove(productId);
    notifyListeners();
  }

  void clearCart() {
    _items.clear();
    _appliedCoupon = null;
    notifyListeners();
  }

  String? applyCoupon(Map<String, dynamic> coupon, {required bool isApprovedDealer}) {
    final sub = subtotal(isApprovedDealer: isApprovedDealer);
    final minOrder = (coupon['minOrderAmount'] as num?)?.toDouble() ?? 0;
    if (sub < minOrder) {
      return 'Minimum order of ₹${minOrder.toInt()} required for ${coupon['code']}.';
    }
    _appliedCoupon = coupon;
    notifyListeners();
    return null;
  }

  void removeCoupon() {
    _appliedCoupon = null;
    notifyListeners();
  }

  double subtotal({required bool isApprovedDealer}) {
    return _items.values.fold(
      0,
      (sum, item) => sum + item.lineTotal(isApprovedDealer: isApprovedDealer),
    );
  }

  double discountAmount({required bool isApprovedDealer}) {
    if (_appliedCoupon == null) return 0;
    final sub = subtotal(isApprovedDealer: isApprovedDealer);
    final minOrder = (_appliedCoupon!['minOrderAmount'] as num?)?.toDouble() ?? 0;
    if (sub < minOrder) return 0;
    final pct = (_appliedCoupon!['discountPercent'] as num?)?.toDouble() ?? 0;
    final maxDisc = (_appliedCoupon!['maxDiscount'] as num?)?.toDouble() ?? double.infinity;
    return min((sub * pct) / 100, maxDisc).roundToDouble();
  }

  double taxAmount({required bool isApprovedDealer}) {
    final taxable = max(0.0, subtotal(isApprovedDealer: isApprovedDealer) - discountAmount(isApprovedDealer: isApprovedDealer));
    return (taxable * 0.18).roundToDouble();
  }

  double shippingFee({required bool isApprovedDealer}) {
    if (isApprovedDealer) return 0;
    final taxable = max(0.0, subtotal(isApprovedDealer: isApprovedDealer) - discountAmount(isApprovedDealer: isApprovedDealer));
    return taxable >= 5000 ? 0 : 199;
  }

  double grandTotal({required bool isApprovedDealer}) {
    return max(0.0, subtotal(isApprovedDealer: isApprovedDealer) - discountAmount(isApprovedDealer: isApprovedDealer)) +
        taxAmount(isApprovedDealer: isApprovedDealer) +
        shippingFee(isApprovedDealer: isApprovedDealer);
  }
}

