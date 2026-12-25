class DealerProfile {
  final String uid;
  final String businessName;
  final String ownerName;
  final String gstNumber;
  final String email;
  final String phone;
  final String city;
  final String state;
  final String status; // 'pending' | 'approved' | 'rejected'

  const DealerProfile({
    required this.uid,
    required this.businessName,
    required this.ownerName,
    required this.gstNumber,
    required this.email,
    required this.phone,
    required this.city,
    required this.state,
    required this.status,
  });

  bool get isApproved => status == 'approved';

  factory DealerProfile.fromMap(Map<String, dynamic> map) {
    return DealerProfile(
      uid: map['uid']?.toString() ?? '',
      businessName: map['businessName']?.toString() ?? '',
      ownerName: map['ownerName']?.toString() ?? '',
      gstNumber: map['gstNumber']?.toString() ?? '',
      email: map['email']?.toString() ?? '',
      phone: map['phone']?.toString() ?? '',
      city: map['city']?.toString() ?? '',
      state: map['state']?.toString() ?? '',
      status: map['status']?.toString() ?? 'pending',
    );
  }

  Map<String, dynamic> toMap() => {
        'uid': uid,
        'businessName': businessName,
        'ownerName': ownerName,
        'gstNumber': gstNumber,
        'email': email,
        'phone': phone,
        'city': city,
        'state': state,
        'status': status,
      };
}

