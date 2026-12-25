import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_constants.dart';
import '../../core/theme/app_theme.dart';
import '../../models/product.dart';
import '../../providers/auth_provider.dart';
import '../../providers/cart_provider.dart';
import '../../services/catalog_service.dart';
import '../../widgets/product_card.dart';
import 'product_detail_screen.dart';

class CatalogScreen extends StatefulWidget {
  final String initialCategory;
  const CatalogScreen({super.key, this.initialCategory = 'All'});

  @override
  State<CatalogScreen> createState() => _CatalogScreenState();
}

class _CatalogScreenState extends State<CatalogScreen> {
  late String _selectedCategory;
  String _searchQuery = '';
  String _sortBy = 'featured';

  @override
  void initState() {
    super.initState();
    _selectedCategory = widget.initialCategory;
  }

  @override
  void didUpdateWidget(covariant CatalogScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.initialCategory != widget.initialCategory) {
      _selectedCategory = widget.initialCategory;
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDealerApproved = context.watch<AuthProvider>().isApprovedDealer;
    final cart = context.read<CartProvider>();

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 8),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  decoration: const InputDecoration(
                    hintText: 'Search RO, UV, membranes, pumps...',
                    prefixIcon: Icon(Icons.search),
                    isDense: true,
                  ),
                  onChanged: (v) => setState(() => _searchQuery = v.trim().toLowerCase()),
                ),
              ),
              const SizedBox(width: 8),
              PopupMenuButton<String>(
                icon: const Icon(Icons.sort, color: VELORAColors.navy),
                onSelected: (v) => setState(() => _sortBy = v),
                itemBuilder: (_) => const [
                  PopupMenuItem(value: 'featured', child: Text('Featured')),
                  PopupMenuItem(value: 'price_asc', child: Text('Price: Low to High')),
                  PopupMenuItem(value: 'price_desc', child: Text('Price: High to Low')),
                ],
              ),
            ],
          ),
        ),
        SizedBox(
          height: 44,
          child: ListView.separated(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            scrollDirection: Axis.horizontal,
            itemCount: AppConstants.productCategories.length,
            separatorBuilder: (_, __) => const SizedBox(width: 8),
            itemBuilder: (_, idx) {
              final cat = AppConstants.productCategories[idx];
              final selected = _selectedCategory == cat;
              return ChoiceChip(
                label: Text(cat),
                selected: selected,
                selectedColor: VELORAColors.navy,
                labelStyle: TextStyle(
                  color: selected ? Colors.white : VELORAColors.navy,
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                ),
                onSelected: (_) => setState(() => _selectedCategory = cat),
              );
            },
          ),
        ),
        const SizedBox(height: 8),
        Expanded(
          child: StreamBuilder<List<Product>>(
            stream: CatalogService().streamProducts(),
            builder: (context, snap) {
              if (!snap.hasData) {
                return const Center(child: CircularProgressIndicator());
              }
              var list = snap.data!.where((p) {
                final catMatch = _selectedCategory == 'All' || p.category == _selectedCategory;
                final qMatch = _searchQuery.isEmpty ||
                    p.name.toLowerCase().contains(_searchQuery) ||
                    p.category.toLowerCase().contains(_searchQuery) ||
                    p.sku.toLowerCase().contains(_searchQuery);
                return catMatch && qMatch;
              }).toList();

              if (_sortBy == 'price_asc') {
                list.sort((a, b) => a.effectivePrice(isApprovedDealer: isDealerApproved).compareTo(b.effectivePrice(isApprovedDealer: isDealerApproved)));
              } else if (_sortBy == 'price_desc') {
                list.sort((a, b) => b.effectivePrice(isApprovedDealer: isDealerApproved).compareTo(a.effectivePrice(isApprovedDealer: isDealerApproved)));
              }

              if (list.isEmpty) {
                return const Center(child: Text('No matching water purifier products found.'));
              }

              return GridView.builder(
                padding: const EdgeInsets.fromLTRB(16, 4, 16, 88),
                gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                  maxCrossAxisExtent: 230,
                  childAspectRatio: 0.62,
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 12,
                ),
                itemCount: list.length,
                itemBuilder: (context, index) {
                  final product = list[index];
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
                      final err = cart.addProduct(product, isApprovedDealer: isDealerApproved);
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text(err ?? '${product.name} added to cart')),
                      );
                    },
                  );
                },
              );
            },
          ),
        ),
      ],
    );
  }
}

