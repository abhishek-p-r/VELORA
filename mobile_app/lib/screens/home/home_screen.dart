import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_constants.dart';
import '../../core/theme/app_theme.dart';
import '../../models/product.dart';
import '../../providers/auth_provider.dart';
import '../../providers/cart_provider.dart';
import '../../services/catalog_service.dart';
import '../../widgets/product_card.dart';
import '../catalog/product_detail_screen.dart';
import '../service/service_booking_screen.dart';

class HomeScreen extends StatelessWidget {
  final ValueChanged<String> onSelectCategory;
  const HomeScreen({super.key, required this.onSelectCategory});

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final cart = context.read<CartProvider>();
    final isDealerApproved = auth.isApprovedDealer;

    return CustomScrollView(
      slivers: [
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (auth.isDealer && isDealerApproved && auth.dealerProfile != null)
                  Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: VELORAColors.turquoise.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: VELORAColors.turquoise.withValues(alpha: 0.35)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.verified, color: VELORAColors.turquoise),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            'Dealer Dashboard: ${auth.dealerProfile!.businessName} (${auth.dealerProfile!.gstNumber}) • Wholesale rates & MOQ active.',
                            style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: VELORAColors.navy),
                          ),
                        ),
                      ],
                    ),
                  ),
                if (auth.isDealer && !isDealerApproved)
                  Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: VELORAColors.warning.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: VELORAColors.warning.withValues(alpha: 0.4)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.hourglass_top_rounded, color: VELORAColors.warning),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            'Dealer Account Status: ${(auth.dealerProfile?.status ?? 'pending').toUpperCase()}. Wholesale pricing activates upon Admin approval.',
                            style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600),
                          ),
                        ),
                      ],
                    ),
                  ),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [VELORAColors.navy, VELORAColors.aqua],
                    ),
                    borderRadius: BorderRadius.circular(22),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.16),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(
                          isDealerApproved ? 'AUTHORIZED DEALER WHOLESALE' : 'PURE HYDRATION ENGINEERING',
                          style: const TextStyle(color: Colors.white, fontSize: 10.5, fontWeight: FontWeight.w700, letterSpacing: 0.7),
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        isDealerApproved
                            ? 'Bulk Purifier & Spare Supply at Partner Rates'
                            : 'Next-Gen RO, UV & Alkaline Purifiers',
                        style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w800, height: 1.2),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        isDealerApproved
                            ? 'Save up to 30% on wholesale lots with verified GST invoicing and zero delivery fees.'
                            : '8-stage filtration, copper & alkaline enrichment, free installation, and 24/7 AMC support.',
                        style: const TextStyle(color: Colors.white70, fontSize: 13),
                      ),
                      const SizedBox(height: 16),
                      Wrap(
                        spacing: 10,
                        runSpacing: 10,
                        children: [
                          ElevatedButton.icon(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: VELORAColors.turquoise,
                              foregroundColor: Colors.white,
                              minimumSize: const Size(0, 40),
                            ),
                            onPressed: () => onSelectCategory('All'),
                            icon: const Icon(Icons.explore_outlined, size: 18),
                            label: const Text('Browse 55+ Products'),
                          ),
                          OutlinedButton.icon(
                            style: OutlinedButton.styleFrom(
                              foregroundColor: Colors.white,
                              side: const BorderSide(color: Colors.white54),
                              minimumSize: const Size(0, 40),
                            ),
                            onPressed: () {
                              Navigator.push(
                                context,
                                MaterialPageRoute(builder: (_) => const ServiceBookingScreen()),
                              );
                            },
                            icon: const Icon(Icons.build_circle_outlined, size: 18),
                            label: const Text('Book Service'),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                const Text(
                  'Shop by Category',
                  style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: VELORAColors.navy),
                ),
                const SizedBox(height: 10),
                SizedBox(
                  height: 40,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    itemCount: AppConstants.productCategories.length,
                    separatorBuilder: (_, __) => const SizedBox(width: 8),
                    itemBuilder: (context, idx) {
                      final cat = AppConstants.productCategories[idx];
                      return ActionChip(
                        backgroundColor: VELORAColors.surfaceTint,
                        side: const BorderSide(color: VELORAColors.border),
                        label: Text(cat, style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600)),
                        onPressed: () => onSelectCategory(cat),
                      );
                    },
                  ),
                ),
                const SizedBox(height: 20),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text(
                      'Featured Water Systems',
                      style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: VELORAColors.navy),
                    ),
                    TextButton(
                      onPressed: () => onSelectCategory('All'),
                      child: const Text('See All'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
        StreamBuilder<List<Product>>(
          stream: CatalogService().streamProducts(),
          builder: (context, snap) {
            if (!snap.hasData) {
              return const SliverToBoxAdapter(
                child: Padding(
                  padding: EdgeInsets.all(40),
                  child: Center(child: CircularProgressIndicator()),
                ),
              );
            }
            final featured = snap.data!.where((p) => p.featured).take(8).toList();
            return SliverPadding(
              padding: const EdgeInsets.fromLTRB(16, 4, 16, 88),
              sliver: SliverGrid(
                gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                  maxCrossAxisExtent: 230,
                  childAspectRatio: 0.62,
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 12,
                ),
                delegate: SliverChildBuilderDelegate(
                  (context, index) {
                    final product = featured[index];
                    return ProductCard(
                      product: product,
                      isApprovedDealer: isDealerApproved,
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(builder: (_) => ProductDetailScreen(product: product)),
                        );
                      },
                      onAdd: () {
                        final msg = cart.addProduct(product, isApprovedDealer: isDealerApproved);
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            content: Text(msg ?? '${product.name} added to cart'),
                            duration: const Duration(seconds: 2),
                          ),
                        );
                      },
                    );
                  },
                  childCount: featured.length,
                ),
              ),
            );
          },
        ),
      ],
    );
  }
}

