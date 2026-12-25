import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:razorpay_flutter/razorpay_flutter.dart';
import '../../core/constants/app_constants.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/formatters.dart';
import '../../models/delivery_address.dart';
import '../../providers/auth_provider.dart';
import '../../providers/cart_provider.dart';
import '../../services/api_service.dart';
import '../../services/firebase_service.dart';
import '../../services/osm_location_service.dart';
import '../orders/order_tracking_screen.dart';
import 'osm_map_picker_screen.dart';

class CheckoutScreen extends StatefulWidget {
  const CheckoutScreen({super.key});

  @override
  State<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends State<CheckoutScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _addressCtrl = TextEditingController();
  final _cityCtrl = TextEditingController();
  final _stateCtrl = TextEditingController();
  final _pincodeCtrl = TextEditingController();

  double _lat = 13.0213;
  double _lng = 80.2231;
  String _paymentMethod = 'RAZORPAY';
  bool _submitting = false;
  String? _pendingOrderId;

  late Razorpay _razorpay;
  final _api = ApiService();

  @override
  void initState() {
    super.initState();
    final user = context.read<AuthProvider>().user;
    if (user != null) {
      _nameCtrl.text = user.name;
      _phoneCtrl.text = user.phone;
    }
    _razorpay = Razorpay();
    _razorpay.on(Razorpay.EVENT_PAYMENT_SUCCESS, _onRazorpaySuccess);
    _razorpay.on(Razorpay.EVENT_PAYMENT_ERROR, _onRazorpayError);
    _razorpay.on(Razorpay.EVENT_EXTERNAL_WALLET, (_) {});
  }

  @override
  void dispose() {
    _razorpay.clear();
    for (final c in [_nameCtrl, _phoneCtrl, _addressCtrl, _cityCtrl, _stateCtrl, _pincodeCtrl]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _pickOnOsm() async {
    final res = await Navigator.push<OsmPlaceResult>(
      context,
      MaterialPageRoute(builder: (_) => const OsmMapPickerScreen()),
    );
    if (res != null && mounted) {
      setState(() {
        _addressCtrl.text = res.displayName;
        if (res.city.isNotEmpty) _cityCtrl.text = res.city;
        if (res.state.isNotEmpty) _stateCtrl.text = res.state;
        if (res.pincode.isNotEmpty) _pincodeCtrl.text = res.pincode;
        _lat = res.lat;
        _lng = res.lng;
      });
    }
  }

  Future<void> _saveAddressIfDesired() async {
    final uid = context.read<AuthProvider>().user?.uid;
    if (uid == null || !FirebaseService.isReady) return;
    final ref = FirebaseService.db.collection('users').doc(uid).collection('addresses').doc();
    await ref.set({
      'id': ref.id,
      'label': 'Delivery',
      'recipientName': _nameCtrl.text.trim(),
      'phone': _phoneCtrl.text.trim(),
      'fullAddress': _addressCtrl.text.trim(),
      'city': _cityCtrl.text.trim(),
      'state': _stateCtrl.text.trim(),
      'pincode': _pincodeCtrl.text.trim(),
      'lat': _lat,
      'lng': _lng,
      'isDefault': true,
      'createdAt': FieldValue.serverTimestamp(),
    });
  }

  Future<void> _placeOrder() async {
    if (!_formKey.currentState!.validate()) return;
    final cart = context.read<CartProvider>();
    final auth = context.read<AuthProvider>();

    setState(() => _submitting = true);
    try {
      await _saveAddressIfDesired();
      final addressPayload = {
        'recipientName': _nameCtrl.text.trim(),
        'phone': _phoneCtrl.text.trim(),
        'fullAddress': _addressCtrl.text.trim(),
        'city': _cityCtrl.text.trim(),
        'state': _stateCtrl.text.trim(),
        'pincode': _pincodeCtrl.text.trim(),
        'lat': _lat,
        'lng': _lng,
      };

      final created = await _api.createOrder(
        items: cart.items.map((e) => e.toOrderItemPayload()).toList(),
        deliveryAddress: addressPayload,
        paymentMethod: _paymentMethod,
        couponCode: cart.appliedCoupon?['code']?.toString(),
      );

      final orderId = created['orderId'].toString();
      _pendingOrderId = orderId;

      if (_paymentMethod == 'COD') {
        cart.clearCart();
        if (!mounted) return;
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(builder: (_) => OrderTrackingScreen(orderId: orderId)),
        );
        return;
      }

      final keyId = (created['keyId'] ?? AppConstants.razorpayKeyId).toString();
      if (keyId.isEmpty) {
        throw Exception('Razorpay Test Key ID not configured on backend or app.');
      }

      _razorpay.open({
        'key': keyId,
        'amount': created['amountPaise'],
        'order_id': created['razorpayOrderId'],
        'name': 'VELORA',
        'description': 'Order $orderId',
        'prefill': {
          'contact': _phoneCtrl.text.trim(),
          'email': auth.user?.email ?? '',
        },
        'theme': {'color': '#0A2540'},
      });
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Order error: $e')));
      }
      setState(() => _submitting = false);
    }
  }

  Future<void> _onRazorpaySuccess(PaymentSuccessResponse response) async {
    try {
      final orderId = _pendingOrderId!;
      await _api.verifyRazorpayPayment(
        orderId: orderId,
        razorpayOrderId: response.orderId ?? '',
        razorpayPaymentId: response.paymentId ?? '',
        razorpaySignature: response.signature ?? '',
      );
      if (!mounted) return;
      context.read<CartProvider>().clearCart();
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (_) => OrderTrackingScreen(orderId: orderId)),
      );
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Payment verification failed: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  Future<void> _onRazorpayError(PaymentFailureResponse response) async {
    if (_pendingOrderId != null) {
      try {
        await _api.reportPaymentFailure(
          orderId: _pendingOrderId!,
          reason: response.message ?? 'Payment cancelled (${response.code})',
        );
      } catch (_) {}
    }
    if (mounted) {
      setState(() => _submitting = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Payment failed: ${response.message ?? 'Cancelled'}')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final cart = context.watch<CartProvider>();
    final isDealer = auth.isApprovedDealer;
    final total = cart.grandTotal(isApprovedDealer: isDealer);

    return Scaffold(
      appBar: AppBar(title: const Text('Checkout')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (FirebaseService.isReady && auth.user != null)
                StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
                  stream: FirebaseService.db
                      .collection('users')
                      .doc(auth.user!.uid)
                      .collection('addresses')
                      .limit(3)
                      .snapshots(),
                  builder: (context, snap) {
                    final docs = snap.data?.docs ?? const [];
                    if (docs.isEmpty) return const SizedBox.shrink();
                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Saved Addresses', style: TextStyle(fontWeight: FontWeight.w800)),
                        const SizedBox(height: 8),
                        SizedBox(
                          height: 44,
                          child: ListView.separated(
                            scrollDirection: Axis.horizontal,
                            itemCount: docs.length,
                            separatorBuilder: (_, __) => const SizedBox(width: 8),
                            itemBuilder: (_, idx) {
                              final addr = DeliveryAddress.fromMap(docs[idx].data(), docId: docs[idx].id);
                              return ActionChip(
                                avatar: const Icon(Icons.location_on_outlined, size: 16),
                                label: Text('${addr.city} • ${addr.pincode}'),
                                onPressed: () {
                                  setState(() {
                                    _nameCtrl.text = addr.recipientName;
                                    _phoneCtrl.text = addr.phone;
                                    _addressCtrl.text = addr.fullAddress;
                                    _cityCtrl.text = addr.city;
                                    _stateCtrl.text = addr.state;
                                    _pincodeCtrl.text = addr.pincode;
                                    _lat = addr.lat;
                                    _lng = addr.lng;
                                  });
                                },
                              );
                            },
                          ),
                        ),
                        const SizedBox(height: 14),
                      ],
                    );
                  },
                ),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Delivery Address', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                  TextButton.icon(
                    onPressed: _pickOnOsm,
                    icon: const Icon(Icons.map_outlined, size: 18),
                    label: const Text('Pick on OpenStreetMap'),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              TextFormField(
                controller: _nameCtrl,
                decoration: const InputDecoration(labelText: 'Recipient Name'),
                validator: (v) => (v == null || v.trim().isEmpty) ? 'Required' : null,
              ),
              const SizedBox(height: 10),
              TextFormField(
                controller: _phoneCtrl,
                keyboardType: TextInputType.phone,
                decoration: const InputDecoration(labelText: 'Contact Phone'),
                validator: (v) => (v == null || v.trim().length < 10) ? 'Valid phone required' : null,
              ),
              const SizedBox(height: 10),
              TextFormField(
                controller: _addressCtrl,
                maxLines: 2,
                decoration: const InputDecoration(labelText: 'Street / Flat / Landmark'),
                validator: (v) => (v == null || v.trim().length < 5) ? 'Enter complete address' : null,
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: TextFormField(
                      controller: _cityCtrl,
                      decoration: const InputDecoration(labelText: 'City'),
                      validator: (v) => (v == null || v.trim().isEmpty) ? 'Required' : null,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: TextFormField(
                      controller: _stateCtrl,
                      decoration: const InputDecoration(labelText: 'State'),
                      validator: (v) => (v == null || v.trim().isEmpty) ? 'Required' : null,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: TextFormField(
                      controller: _pincodeCtrl,
                      keyboardType: TextInputType.number,
                      decoration: const InputDecoration(labelText: 'PIN'),
                      validator: (v) => (v == null || v.trim().length < 5) ? 'Required' : null,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 20),
              const Text('Payment Method', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
              const SizedBox(height: 8),
              RadioListTile<String>(
                value: 'RAZORPAY',
                groupValue: _paymentMethod,
                onChanged: (v) => setState(() => _paymentMethod = v!),
                title: const Text('Razorpay Online (UPI / Cards / NetBanking)'),
                subtitle: const Text('Test Mode • Verified via HMAC-SHA256 backend signature'),
                secondary: const Icon(Icons.verified_user_outlined, color: VELORAColors.aqua),
              ),
              RadioListTile<String>(
                value: 'COD',
                groupValue: _paymentMethod,
                onChanged: (v) => setState(() => _paymentMethod = v!),
                title: const Text('Cash / Pay on Delivery'),
                subtitle: const Text('Pay technician or courier upon delivery'),
                secondary: const Icon(Icons.payments_outlined, color: VELORAColors.navy),
              ),
              const SizedBox(height: 20),
              ElevatedButton(
                onPressed: _submitting ? null : _placeOrder,
                child: _submitting
                    ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                    : Text('Confirm & Pay ${Formatters.currency(total)}'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

