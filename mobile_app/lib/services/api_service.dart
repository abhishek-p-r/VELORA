import 'dart:convert';
import 'package:http/http.dart' as http;
import '../core/constants/app_constants.dart';
import 'firebase_service.dart';

class ApiService {
  static String get _baseUrl => AppConstants.backendApiUrl;

  Future<String> _idToken() async {
    final user = FirebaseService.auth.currentUser;
    if (user == null) {
      throw Exception('You must be signed in to place an order.');
    }
    final token = await user.getIdToken();
    if (token == null) {
      throw Exception('Unable to retrieve Firebase auth token.');
    }
    return token;
  }

  Future<Map<String, dynamic>> createOrder({
    required List<Map<String, dynamic>> items,
    required Map<String, dynamic> deliveryAddress,
    required String paymentMethod,
    String? couponCode,
  }) async {
    final token = await _idToken();
    final resp = await http.post(
      Uri.parse('$_baseUrl/api/orders/create'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode({
        'items': items,
        'deliveryAddress': deliveryAddress,
        'paymentMethod': paymentMethod,
        if (couponCode != null && couponCode.isNotEmpty) 'couponCode': couponCode,
      }),
    );

    final body = jsonDecode(resp.body) as Map<String, dynamic>;
    if (resp.statusCode >= 400) {
      throw Exception(body['error'] ?? 'Failed to create order.');
    }
    return body;
  }

  Future<Map<String, dynamic>> verifyRazorpayPayment({
    required String orderId,
    required String razorpayOrderId,
    required String razorpayPaymentId,
    required String razorpaySignature,
  }) async {
    final token = await _idToken();
    final resp = await http.post(
      Uri.parse('$_baseUrl/api/payments/verify'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode({
        'orderId': orderId,
        'razorpayOrderId': razorpayOrderId,
        'razorpayPaymentId': razorpayPaymentId,
        'razorpaySignature': razorpaySignature,
      }),
    );

    final body = jsonDecode(resp.body) as Map<String, dynamic>;
    if (resp.statusCode >= 400) {
      throw Exception(body['error'] ?? 'Payment verification failed.');
    }
    return body;
  }

  Future<void> reportPaymentFailure({
    required String orderId,
    required String reason,
  }) async {
    final token = await _idToken();
    await http.post(
      Uri.parse('$_baseUrl/api/payments/fail'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: jsonEncode({'orderId': orderId, 'reason': reason}),
    );
  }
}

