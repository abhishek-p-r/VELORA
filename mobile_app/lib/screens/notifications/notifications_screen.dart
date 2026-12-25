import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/formatters.dart';
import '../../models/app_notification.dart';
import '../../providers/auth_provider.dart';
import '../../services/firebase_service.dart';

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();

    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: !auth.isSignedIn || !FirebaseService.isReady
          ? const Center(child: Text('Sign in to view live notifications.'))
          : StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
              stream: FirebaseService.db
                  .collection('notifications')
                  .where('userId', isEqualTo: auth.user!.uid)
                  .orderBy('createdAt', descending: true)
                  .snapshots(),
              builder: (context, snap) {
                final docs = snap.data?.docs ?? const [];
                if (docs.isEmpty) {
                  return const Center(child: Text('No notifications yet.'));
                }
                return ListView.separated(
                  padding: const EdgeInsets.all(16),
                  itemCount: docs.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 8),
                  itemBuilder: (_, idx) {
                    final n = AppNotification.fromMap(docs[idx].data(), docId: docs[idx].id);
                    return Card(
                      color: n.read ? Colors.white : VELORAColors.surfaceTint,
                      child: ListTile(
                        leading: CircleAvatar(
                          backgroundColor: VELORAColors.aqua.withValues(alpha: 0.14),
                          child: const Icon(Icons.notifications_active_outlined, color: VELORAColors.aqua),
                        ),
                        title: Text(n.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                        subtitle: Text('${n.body}\n${Formatters.dateTime(n.createdAt)}'),
                        onTap: () {
                          if (!n.read) {
                            FirebaseService.db.collection('notifications').doc(n.id).update({'read': true});
                          }
                        },
                      ),
                    );
                  },
                );
              },
            ),
    );
  }
}

