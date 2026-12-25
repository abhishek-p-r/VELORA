import 'dart:convert';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/services.dart' show rootBundle;
import '../models/product.dart';
import 'firebase_service.dart';

class CatalogService {
  static List<Product>? _cachedLocalSeed;

  Future<List<Product>> loadLocalSeedProducts() async {
    if (_cachedLocalSeed != null) return _cachedLocalSeed!;
    final raw = await rootBundle.loadString('assets/data/products_seed.json');
    final decoded = jsonDecode(raw) as List<dynamic>;
    _cachedLocalSeed = decoded
        .map((e) => Product.fromMap(Map<String, dynamic>.from(e as Map)))
        .toList();
    return _cachedLocalSeed!;
  }

  Stream<List<Product>> streamProducts() {
    if (!FirebaseService.isReady) {
      return Stream.fromFuture(loadLocalSeedProducts());
    }

    return FirebaseService.db
        .collection('products')
        .where('isActive', isEqualTo: true)
        .snapshots()
        .asyncMap((snap) async {
      if (snap.docs.isEmpty) {
        // Fallback to local 55-product seed catalog until Firestore is seeded
        return loadLocalSeedProducts();
      }
      return snap.docs
          .map((d) => Product.fromMap(d.data(), docId: d.id))
          .toList()
        ..sort((a, b) => a.id.compareTo(b.id));
    });
  }

  Future<Map<String, dynamic>?> validateCouponCode(String code) async {
    final normalized = code.trim().toUpperCase();
    if (normalized.isEmpty) return null;
    if (!FirebaseService.isReady) {
      const localCoupons = {
        'PURE10': {'code': 'PURE10', 'discountPercent': 10, 'maxDiscount': 2000, 'minOrderAmount': 2500, 'isActive': true},
        'AQUA15': {'code': 'AQUA15', 'discountPercent': 15, 'maxDiscount': 3000, 'minOrderAmount': 8000, 'isActive': true},
        'FILTER20': {'code': 'FILTER20', 'discountPercent': 20, 'maxDiscount': 800, 'minOrderAmount': 1000, 'isActive': true},
        'DEALER5': {'code': 'DEALER5', 'discountPercent': 5, 'maxDiscount': 5000, 'minOrderAmount': 25000, 'isActive': true},
      };
      return localCoupons[normalized];
    }

    final doc = await FirebaseService.db.collection('coupons').doc(normalized).get();
    if (!doc.exists) return null;
    final data = doc.data()!;
    if (data['isActive'] != true) return null;
    return data;
  }
}

