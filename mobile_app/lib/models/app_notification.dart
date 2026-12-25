import 'package:cloud_firestore/cloud_firestore.dart';

class AppNotification {
  final String id;
  final String title;
  final String body;
  final String type;
  final String? orderId;
  final bool read;
  final DateTime? createdAt;

  const AppNotification({
    required this.id,
    required this.title,
    required this.body,
    required this.type,
    this.orderId,
    required this.read,
    this.createdAt,
  });

  factory AppNotification.fromMap(Map<String, dynamic> map, {String? docId}) {
    final ts = map['createdAt'];
    return AppNotification(
      id: docId ?? map['id']?.toString() ?? '',
      title: map['title']?.toString() ?? '',
      body: map['body']?.toString() ?? '',
      type: map['type']?.toString() ?? 'GENERAL',
      orderId: map['orderId']?.toString(),
      read: map['read'] == true,
      createdAt: ts is Timestamp ? ts.toDate() : null,
    );
  }
}

