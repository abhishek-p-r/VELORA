import 'package:cloud_firestore/cloud_firestore.dart';

class OrderLineItem {
  final String productId;
  final String name;
  final String category;
  final String imageUrl;
  final int quantity;
  final double unitPrice;
  final double lineTotal;

  const OrderLineItem({
    required this.productId,
    required this.name,
    required this.category,
    required this.imageUrl,
    required this.quantity,
    required this.unitPrice,
    required this.lineTotal,
  });

  factory OrderLineItem.fromMap(Map<String, dynamic> map) {
    return OrderLineItem(
      productId: map['productId']?.toString() ?? '',
      name: map['name']?.toString() ?? '',
      category: map['category']?.toString() ?? '',
      imageUrl: map['imageUrl']?.toString() ?? '',
      quantity: (map['quantity'] as num?)?.toInt() ?? 1,
      unitPrice: (map['unitPrice'] as num?)?.toDouble() ?? 0,
      lineTotal: (map['lineTotal'] as num?)?.toDouble() ?? 0,
    );
  }
}

class OrderModel {
  final String orderId;
  final String userId;
  final String orderType; // 'customer' | 'dealer'
  final List<OrderLineItem> items;
  final double subtotal;
  final double discountAmount;
  final double taxAmount;
  final double shippingFee;
  final double totalAmount;
  final String? couponCode;
  final String status; // PLACED | CONFIRMED | DISPATCHED | DELIVERED | CANCELLED
  final String paymentStatus; // PENDING | PAID | FAILED | COD_PENDING
  final String paymentMethod;
  final String? razorpayPaymentId;
  final Map<String, dynamic> deliveryAddress;
  final DateTime? createdAt;

  const OrderModel({
    required this.orderId,
    required this.userId,
    required this.orderType,
    required this.items,
    required this.subtotal,
    required this.discountAmount,
    required this.taxAmount,
    required this.shippingFee,
    required this.totalAmount,
    this.couponCode,
    required this.status,
    required this.paymentStatus,
    required this.paymentMethod,
    this.razorpayPaymentId,
    required this.deliveryAddress,
    this.createdAt,
  });

  factory OrderModel.fromMap(Map<String, dynamic> map) {
    final rawItems = (map['items'] as List?) ?? const [];
    final ts = map['createdAt'];
    DateTime? parsedDate;
    if (ts is Timestamp) parsedDate = ts.toDate();

    return OrderModel(
      orderId: map['orderId']?.toString() ?? '',
      userId: map['userId']?.toString() ?? '',
      orderType: map['orderType']?.toString() ?? 'customer',
      items: rawItems
          .map((e) => OrderLineItem.fromMap(Map<String, dynamic>.from(e as Map)))
          .toList(),
      subtotal: (map['subtotal'] as num?)?.toDouble() ?? 0,
      discountAmount: (map['discountAmount'] as num?)?.toDouble() ?? 0,
      taxAmount: (map['taxAmount'] as num?)?.toDouble() ?? 0,
      shippingFee: (map['shippingFee'] as num?)?.toDouble() ?? 0,
      totalAmount: (map['totalAmount'] as num?)?.toDouble() ?? 0,
      couponCode: map['couponCode']?.toString(),
      status: map['status']?.toString() ?? 'PLACED',
      paymentStatus: map['paymentStatus']?.toString() ?? 'PENDING',
      paymentMethod: map['paymentMethod']?.toString() ?? 'COD',
      razorpayPaymentId: map['razorpayPaymentId']?.toString(),
      deliveryAddress: Map<String, dynamic>.from(map['deliveryAddress'] ?? const {}),
      createdAt: parsedDate,
    );
  }
}

