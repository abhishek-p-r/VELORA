import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/formatters.dart';
import '../../providers/auth_provider.dart';
import '../../providers/cart_provider.dart';
import '../../services/catalog_service.dart';
import '../auth/login_screen.dart';
import '../checkout/checkout_screen.dart';

class CartScreen extends StatefulWidget {
  const CartScreen({super.key});

  @override
  State<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends State<CartScreen> {
  final _couponCtrl = TextEditingController();
  bool _applyingCoupon = false;

  @override
  void dispose() {
    _couponCtrl.dispose();
    super.dispose();
  }

  Future<void> _applyCoupon(bool isDealer) async {
    final code = _couponCtrl.text.trim();
    if (code.isEmpty) return;
    setState(() => _applyingCoupon = true);
    try {
      final coupon = await CatalogService().validateCouponCode(code);
      if (!mounted) return;
      if (coupon == null) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Invalid or inactive coupon code.')),
        );
        return;
      }
      final err = context.read<CartProvider>().applyCoupon(coupon, isApprovedDealer: isDealer);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(err ?? 'Coupon ${coupon['code']} applied!')),
      );
    } finally {
      if (mounted) setState(() => _applyingCoupon = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final cart = context.watch<CartProvider>();
    final isDealer = auth.isApprovedDealer;

    if (cart.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.shopping_bag_outlined, size: 64, color: VELORAColors.aqua),
              const SizedBox(height: 12),
              const Text('Your Velora Cart is Empty', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
              const SizedBox(height: 6),
              const Text(
                'Explore RO/UV purifiers, dispensers, pumps, and genuine spare filters.',
                textAlign: TextAlign.center,
                style: TextStyle(color: VELORAColors.textSecondary),
              ),
            ],
          ),
        ),
      );
    }

    final sub = cart.subtotal(isApprovedDealer: isDealer);
    final disc = cart.discountAmount(isApprovedDealer: isDealer);
    final tax = cart.taxAmount(isApprovedDealer: isDealer);
    final ship = cart.shippingFee(isApprovedDealer: isDealer);
    final total = cart.grandTotal(isApprovedDealer: isDealer);

    return Column(
      children: [
        Expanded(
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              if (isDealer)
                Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: VELORAColors.turquoise.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Text(
                    'Wholesale Dealer Pricing Active • MOQ rules enforced per SKU.',
                    style: TextStyle(fontWeight: FontWeight.w700, color: VELORAColors.navy, fontSize: 12.5),
                  ),
                ),
              ...cart.items.map((item) {
                final unit = item.product.effectivePrice(isApprovedDealer: isDealer);
                return Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Row(
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(10),
                          child: Image.network(
                            item.product.imageUrl,
                            width: 64,
                            height: 64,
                            fit: BoxFit.cover,
                            errorBuilder: (_, __, ___) => Container(
                              width: 64,
                              height: 64,
                              color: VELORAColors.surfaceTint,
                              child: const Icon(Icons.water_drop, color: VELORAColors.aqua),
                            ),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(item.product.name, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5)),
                              const SizedBox(height: 4),
                              Text('${Formatters.currency(unit)} × ${item.quantity}', style: const TextStyle(color: VELORAColors.textSecondary, fontSize: 12.5)),
                              if (isDealer)
                                Text('MOQ: ${item.product.minOrderQty}', style: const TextStyle(fontSize: 11, color: VELORAColors.turquoise, fontWeight: FontWeight.w700)),
                            ],
                          ),
                        ),
                        Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            IconButton(
                              icon: const Icon(Icons.remove_circle_outline),
                              onPressed: () {
                                final err = cart.updateQuantity(item.product.id, item.quantity - 1, isApprovedDealer: isDealer);
                                if (err != null) {
                                  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(err)));
                                }
                              },
                            ),
                            Text('${item.quantity}', style: const TextStyle(fontWeight: FontWeight.w800)),
                            IconButton(
                              icon: const Icon(Icons.add_circle_outline),
                              onPressed: () {
                                final err = cart.updateQuantity(item.product.id, item.quantity + 1, isApprovedDealer: isDealer);
                                if (err != null) {
                                  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(err)));
                                }
                              },
                            ),
                            IconButton(
                              icon: const Icon(Icons.delete_outline, color: VELORAColors.danger),
                              onPressed: () => cart.removeItem(item.product.id),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                );
              }),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _couponCtrl,
                      decoration: const InputDecoration(
                        hintText: 'Promo code (e.g. PURE10, AQUA15)',
                        isDense: true,
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(minimumSize: const Size(96, 46)),
                    onPressed: _applyingCoupon ? null : () => _applyCoupon(isDealer),
                    child: const Text('Apply'),
                  ),
                ],
              ),
              if (cart.appliedCoupon != null)
                Padding(
                  padding: const EdgeInsets.only(top: 6),
                  child: Row(
                    children: [
                      Text(
                        'Applied ${cart.appliedCoupon!['code']} (-${Formatters.currency(disc)})',
                        style: const TextStyle(color: VELORAColors.success, fontWeight: FontWeight.w700),
                      ),
                      TextButton(
                        onPressed: cart.removeCoupon,
                        child: const Text('Remove'),
                      ),
                    ],
                  ),
                ),
              const SizedBox(height: 14),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    children: [
                      _row('Subtotal', Formatters.currency(sub)),
                      if (disc > 0) _row('Coupon Discount', '- ${Formatters.currency(disc)}', valueColor: VELORAColors.success),
                      _row('GST (18%)', Formatters.currency(tax)),
                      _row('Shipping', ship == 0 ? 'FREE' : Formatters.currency(ship)),
                      const Divider(),
                      _row('Total Payable', Formatters.currency(total), bold: true),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
        SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: ElevatedButton(
              onPressed: () {
                if (!auth.isSignedIn) {
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const LoginScreen()));
                  return;
                }
                Navigator.push(context, MaterialPageRoute(builder: (_) => const CheckoutScreen()));
              },
              child: Text(auth.isSignedIn ? 'Proceed to Checkout • ${Formatters.currency(total)}' : 'Sign In to Checkout'),
            ),
          ),
        ),
      ],
    );
  }

  Widget _row(String k, String v, {bool bold = false, Color? valueColor}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(k, style: TextStyle(fontWeight: bold ? FontWeight.w800 : FontWeight.w500, fontSize: bold ? 15 : 13.5)),
          Text(
            v,
            style: TextStyle(
              fontWeight: bold ? FontWeight.w900 : FontWeight.w700,
              fontSize: bold ? 16 : 13.5,
              color: valueColor ?? VELORAColors.navy,
            ),
          ),
        ],
      ),
    );
  }
}

