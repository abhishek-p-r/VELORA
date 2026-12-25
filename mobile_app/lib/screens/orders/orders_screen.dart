import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/formatters.dart';
import '../../models/order_model.dart';
import '../../providers/auth_provider.dart';
import '../../services/firebase_service.dart';
import '../../widgets/status_badge.dart';
import 'order_tracking_screen.dart';

class OrdersScreen extends StatelessWidget {
  const OrdersScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    if (!auth.isSignedIn || !FirebaseService.isReady) {
      return const Center(child: Text('Sign in to view your orders.'));
    }

    return StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
      stream: FirebaseService.db
          .collection('orders')
          .where('userId', isEqualTo: auth.user!.uid)
          .orderBy('createdAt', descending: true)
          .snapshots(),
      builder: (context, snap) {
        if (snap.connectionState == ConnectionState.waiting) {
          return const Center(child: CircularProgressIndicator());
        }
        final docs = snap.data?.docs ?? const [];
        if (docs.isEmpty) {
          return const Center(
            child: Text('No orders yet. Your purchases will appear here in real time.'),
          );
        }

        return ListView.separated(
          padding: const EdgeInsets.all(16),
          itemCount: docs.length,
          separatorBuilder: (_, __) => const SizedBox(height: 10),
          itemBuilder: (context, idx) {
            final order = OrderModel.fromMap(docs[idx].data());
            return Card(
              child: ListTile(
                contentPadding: const EdgeInsets.all(14),
                title: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(order.orderId, style: const TextStyle(fontWeight: FontWeight.w800, color: VELORAColors.navy)),
                    StatusBadge.fromStatus(order.status),
                  ],
                ),
                subtitle: Padding(
                  padding: const EdgeInsets.only(top: 8),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('${order.items.length} SKU(s) • ${order.orderType.toUpperCase()} ORDER'),
                      const SizedBox(height: 4),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(Formatters.currency(order.totalAmount), style: const TextStyle(fontWeight: FontWeight.w800, color: VELORAColors.aqua)),
                          StatusBadge.fromStatus(order.paymentStatus),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(Formatters.dateTime(order.createdAt), style: const TextStyle(fontSize: 11.5, color: VELORAColors.textSecondary)),
                    ],
                  ),
                ),
                onTap: () {
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (_) => OrderTrackingScreen(orderId: order.orderId)),
                  );
                },
              ),
            );
          },
        );
      },
    );
  }
}

