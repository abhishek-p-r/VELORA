import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/formatters.dart';
import '../../models/order_model.dart';
import '../../services/firebase_service.dart';
import '../../widgets/status_badge.dart';

class OrderTrackingScreen extends StatelessWidget {
  final String orderId;
  const OrderTrackingScreen({super.key, required this.orderId});

  static const _steps = ['PLACED', 'CONFIRMED', 'DISPATCHED', 'DELIVERED'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Order $orderId')),
      body: !FirebaseService.isReady
          ? const Center(child: Text('Firebase not configured.'))
          : StreamBuilder<DocumentSnapshot<Map<String, dynamic>>>(
              stream: FirebaseService.db.collection('orders').doc(orderId).snapshots(),
              builder: (context, snap) {
                if (!snap.hasData || !snap.data!.exists) {
                  return const Center(child: CircularProgressIndicator());
                }
                final order = OrderModel.fromMap(snap.data!.data()!);
                final activeStep = _steps.indexOf(order.status.toUpperCase());

                return ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(order.orderId, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                                StatusBadge.fromStatus(order.paymentStatus),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Text('Placed: ${Formatters.dateTime(order.createdAt)}', style: const TextStyle(color: VELORAColors.textSecondary, fontSize: 12.5)),
                            if (order.razorpayPaymentId != null)
                              Text('Razorpay ID: ${order.razorpayPaymentId}', style: const TextStyle(color: VELORAColors.textSecondary, fontSize: 12.5)),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Live Shipment Timeline', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
                            const SizedBox(height: 12),
                            if (order.status == 'CANCELLED')
                              const ListTile(
                                leading: Icon(Icons.cancel, color: VELORAColors.danger),
                                title: Text('Order Cancelled', style: TextStyle(color: VELORAColors.danger, fontWeight: FontWeight.w700)),
                              )
                            else
                              ...List.generate(_steps.length, (i) {
                                final reached = i <= activeStep;
                                return ListTile(
                                  dense: true,
                                  leading: Icon(
                                    reached ? Icons.check_circle : Icons.radio_button_unchecked,
                                    color: reached ? VELORAColors.turquoise : VELORAColors.border,
                                  ),
                                  title: Text(
                                    _steps[i],
                                    style: TextStyle(
                                      fontWeight: reached ? FontWeight.w800 : FontWeight.w500,
                                      color: reached ? VELORAColors.navy : VELORAColors.textSecondary,
                                    ),
                                  ),
                                );
                              }),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Items', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
                            const Divider(),
                            ...order.items.map((it) => ListTile(
                                  contentPadding: EdgeInsets.zero,
                                  title: Text(it.name, style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600)),
                                  subtitle: Text('${it.quantity} × ${Formatters.currency(it.unitPrice)}'),
                                  trailing: Text(Formatters.currency(it.lineTotal), style: const TextStyle(fontWeight: FontWeight.w800)),
                                )),
                            const Divider(),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                const Text('Total Paid / Payable', style: TextStyle(fontWeight: FontWeight.w800)),
                                Text(Formatters.currency(order.totalAmount), style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 16, color: VELORAColors.aqua)),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                );
              },
            ),
    );
  }
}

