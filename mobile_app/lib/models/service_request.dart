import 'package:cloud_firestore/cloud_firestore.dart';

class ServiceRequestModel {
  final String requestId;
  final String userId;
  final String userName;
  final String userPhone;
  final String productName;
  final String serviceType;
  final String preferredDate;
  final String address;
  final String notes;
  final String status; // OPEN | SCHEDULED | IN_PROGRESS | COMPLETED | CANCELLED
  final String? technicianName;
  final DateTime? createdAt;

  const ServiceRequestModel({
    required this.requestId,
    required this.userId,
    required this.userName,
    required this.userPhone,
    required this.productName,
    required this.serviceType,
    required this.preferredDate,
    required this.address,
    required this.notes,
    required this.status,
    this.technicianName,
    this.createdAt,
  });

  factory ServiceRequestModel.fromMap(Map<String, dynamic> map) {
    final ts = map['createdAt'];
    return ServiceRequestModel(
      requestId: map['requestId']?.toString() ?? '',
      userId: map['userId']?.toString() ?? '',
      userName: map['userName']?.toString() ?? '',
      userPhone: map['userPhone']?.toString() ?? '',
      productName: map['productName']?.toString() ?? '',
      serviceType: map['serviceType']?.toString() ?? 'INSTALLATION',
      preferredDate: map['preferredDate']?.toString() ?? '',
      address: map['address']?.toString() ?? '',
      notes: map['notes']?.toString() ?? '',
      status: map['status']?.toString() ?? 'OPEN',
      technicianName: map['technicianName']?.toString(),
      createdAt: ts is Timestamp ? ts.toDate() : null,
    );
  }
}

