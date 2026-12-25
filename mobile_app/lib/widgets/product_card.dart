import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import '../core/theme/app_theme.dart';
import '../core/utils/formatters.dart';
import '../models/product.dart';

class ProductCard extends StatelessWidget {
  final Product product;
  final bool isApprovedDealer;
  final VoidCallback onTap;
  final VoidCallback onAdd;

  const ProductCard({
    super.key,
    required this.product,
    required this.isApprovedDealer,
    required this.onTap,
    required this.onAdd,
  });

  @override
  Widget build(BuildContext context) {
    final activePrice = product.effectivePrice(isApprovedDealer: isApprovedDealer);
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: VELORAColors.border),
          boxShadow: [
            BoxShadow(
              color: VELORAColors.navy.withValues(alpha: 0.04),
              blurRadius: 12,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Stack(
              children: [
                ClipRRect(
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(15)),
                  child: AspectRatio(
                    aspectRatio: 1.28,
                    child: CachedNetworkImage(
                      imageUrl: product.imageUrl,
                      fit: BoxFit.cover,
                      placeholder: (_, __) => Container(
                        color: VELORAColors.surfaceTint,
                        child: const Center(
                          child: Icon(Icons.water_drop_outlined, color: VELORAColors.aqua, size: 32),
                        ),
                      ),
                      errorWidget: (_, __, ___) => Container(
                        color: VELORAColors.surfaceTint,
                        child: const Center(
                          child: Icon(Icons.water_drop, color: VELORAColors.aqua, size: 36),
                        ),
                      ),
                    ),
                  ),
                ),
                Positioned(
                  top: 8,
                  left: 8,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: VELORAColors.navy.withValues(alpha: 0.88),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      product.category.split(' ').first,
                      style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w600),
                    ),
                  ),
                ),
                if (isApprovedDealer)
                  Positioned(
                    top: 8,
                    right: 8,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                      decoration: BoxDecoration(
                        color: VELORAColors.turquoise,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        'MOQ ${product.minOrderQty}',
                        style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w700),
                      ),
                    ),
                  ),
              ],
            ),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.all(10),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      product.name,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 13,
                        height: 1.25,
                        color: VELORAColors.navy,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      product.warranty,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontSize: 11, color: VELORAColors.textSecondary),
                    ),
                    const Spacer(),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                Formatters.currency(activePrice),
                                style: const TextStyle(
                                  fontWeight: FontWeight.w800,
                                  fontSize: 15,
                                  color: VELORAColors.navy,
                                ),
                              ),
                              if (isApprovedDealer)
                                Text(
                                  'MRP ${Formatters.currency(product.customerPrice)}',
                                  style: const TextStyle(
                                    fontSize: 10.5,
                                    color: VELORAColors.textSecondary,
                                    decoration: TextDecoration.lineThrough,
                                  ),
                                ),
                            ],
                          ),
                        ),
                        SizedBox(
                          height: 32,
                          width: 32,
                          child: IconButton.filled(
                            padding: EdgeInsets.zero,
                            style: IconButton.styleFrom(
                              backgroundColor: VELORAColors.aqua,
                              foregroundColor: Colors.white,
                            ),
                            onPressed: product.stock > 0 ? onAdd : null,
                            icon: const Icon(Icons.add, size: 18),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

