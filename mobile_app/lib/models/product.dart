class Product {
  final String id;
  final String sku;
  final String name;
  final String category;
  final String description;
  final String imageUrl;
  final double customerPrice;
  final double dealerPrice;
  final int minOrderQty;
  final int stock;
  final String warranty;
  final bool featured;
  final bool isActive;
  final Map<String, dynamic> specs;

  const Product({
    required this.id,
    required this.sku,
    required this.name,
    required this.category,
    required this.description,
    required this.imageUrl,
    required this.customerPrice,
    required this.dealerPrice,
    required this.minOrderQty,
    required this.stock,
    required this.warranty,
    required this.featured,
    required this.isActive,
    required this.specs,
  });

  double effectivePrice({required bool isApprovedDealer}) =>
      isApprovedDealer ? dealerPrice : customerPrice;

  factory Product.fromMap(Map<String, dynamic> map, {String? docId}) {
    return Product(
      id: docId ?? map['id']?.toString() ?? '',
      sku: map['sku']?.toString() ?? '',
      name: map['name']?.toString() ?? '',
      category: map['category']?.toString() ?? 'Spare Parts',
      description: map['description']?.toString() ?? '',
      imageUrl: map['imageUrl']?.toString() ?? '',
      customerPrice: (map['customerPrice'] as num?)?.toDouble() ?? 0,
      dealerPrice: (map['dealerPrice'] as num?)?.toDouble() ?? 0,
      minOrderQty: (map['minOrderQty'] as num?)?.toInt() ?? 1,
      stock: (map['stock'] as num?)?.toInt() ?? 0,
      warranty: map['warranty']?.toString() ?? '1 Year',
      featured: map['featured'] == true,
      isActive: map['isActive'] != false,
      specs: Map<String, dynamic>.from(map['specs'] ?? const {}),
    );
  }
}

