import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/formatters.dart';
import '../../models/product.dart';
import '../../providers/auth_provider.dart';
import '../../providers/cart_provider.dart';

class ProductDetailScreen extends StatefulWidget {
  final Product product;
  const ProductDetailScreen({super.key, required this.product});

  @override
  State<ProductDetailScreen> createState() => _ProductDetailScreenState();
}

class _ProductDetailScreenState extends State<ProductDetailScreen> {
  int _qty = 1;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final isDealer = context.read<AuthProvider>().isApprovedDealer;
    final minQty = isDealer ? widget.product.minOrderQty : 1;
    if (_qty < minQty) _qty = minQty;
  }

  @override
  Widget build(BuildContext context) {
    final isDealer = context.watch<AuthProvider>().isApprovedDealer;
    final cart = context.read<CartProvider>();
    final p = widget.product;
    final price = p.effectivePrice(isApprovedDealer: isDealer);
    final minQty = isDealer ? p.minOrderQty : 1;

    return Scaffold(
      appBar: AppBar(title: Text(p.category)),
      body: SingleChildScrollView(
        padding: const EdgeInsets.only(bottom: 24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            AspectRatio(
              aspectRatio: 1.35,
              child: CachedNetworkImage(
                imageUrl: p.imageUrl,
                fit: BoxFit.cover,
                errorWidget: (_, __, ___) => Container(
                  color: VELORAColors.surfaceTint,
                  child: const Icon(Icons.water_drop, size: 64, color: VELORAColors.aqua),
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Chip(
                        label: Text(p.sku, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700)),
                        backgroundColor: VELORAColors.surfaceTint,
                      ),
                      const SizedBox(width: 8),
                      Chip(
                        label: Text(p.stock > 0 ? 'In Stock (${p.stock})' : 'Out of Stock'),
                        backgroundColor: p.stock > 0
                            ? VELORAColors.success.withValues(alpha: 0.12)
                            : VELORAColors.danger.withValues(alpha: 0.12),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Text(
                    p.name,
                    style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: VELORAColors.navy),
                  ),
                  const SizedBox(height: 10),
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.baseline,
                    textBaseline: TextBaseline.alphabetic,
                    children: [
                      Text(
                        Formatters.currency(price),
                        style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w900, color: VELORAColors.aqua),
                      ),
                      const SizedBox(width: 10),
                      if (isDealer)
                        Text(
                          'Customer MRP ${Formatters.currency(p.customerPrice)}',
                          style: const TextStyle(
                            color: VELORAColors.textSecondary,
                            decoration: TextDecoration.lineThrough,
                          ),
                        ),
                    ],
                  ),
                  if (isDealer)
                    Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Text(
                        'Wholesale Dealer Rate • Minimum Order Quantity: ${p.minOrderQty} units',
                        style: const TextStyle(color: VELORAColors.turquoise, fontWeight: FontWeight.w700),
                      ),
                    ),
                  const SizedBox(height: 16),
                  Text(p.description, style: const TextStyle(fontSize: 14.5, height: 1.5, color: VELORAColors.textSecondary)),
                  const SizedBox(height: 20),
                  const Text(
                    'Technical Specifications',
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: VELORAColors.navy),
                  ),
                  const SizedBox(height: 10),
                  Container(
                    decoration: BoxDecoration(
                      color: VELORAColors.surfaceTint,
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: VELORAColors.border),
                    ),
                    child: Column(
                      children: [
                        _specRow('Warranty', p.warranty),
                        ...p.specs.entries.map((e) => _specRow(e.key.toUpperCase(), e.value.toString())),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
          decoration: const BoxDecoration(
            color: Colors.white,
            border: Border(top: BorderSide(color: VELORAColors.border)),
          ),
          child: Row(
            children: [
              Container(
                decoration: BoxDecoration(
                  border: Border.all(color: VELORAColors.border),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  children: [
                    IconButton(
                      onPressed: _qty > minQty ? () => setState(() => _qty--) : null,
                      icon: const Icon(Icons.remove),
                    ),
                    Text('$_qty', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                    IconButton(
                      onPressed: _qty < p.stock ? () => setState(() => _qty++) : null,
                      icon: const Icon(Icons.add),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: ElevatedButton(
                  onPressed: p.stock > 0
                      ? () {
                          final err = cart.addProduct(p, isApprovedDealer: isDealer, quantity: _qty);
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(content: Text(err ?? 'Added $_qty × ${p.name} to cart')),
                          );
                        }
                      : null,
                  child: Text('Add • ${Formatters.currency(price * _qty)}'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _specRow(String k, String v) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(k, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: VELORAColors.textSecondary)),
          ),
          Expanded(child: Text(v, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600))),
        ],
      ),
    );
  }
}

