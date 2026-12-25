class AppUser {
  final String uid;
  final String name;
  final String email;
  final String phone;
  final String role; // 'customer' | 'dealer' | 'admin'
  final bool isActive;
  final String? fcmToken;

  const AppUser({
    required this.uid,
    required this.name,
    required this.email,
    required this.phone,
    required this.role,
    this.isActive = true,
    this.fcmToken,
  });

  factory AppUser.fromMap(Map<String, dynamic> map) {
    return AppUser(
      uid: map['uid']?.toString() ?? '',
      name: map['name']?.toString() ?? 'User',
      email: map['email']?.toString() ?? '',
      phone: map['phone']?.toString() ?? '',
      role: map['role']?.toString() ?? 'customer',
      isActive: map['isActive'] != false,
      fcmToken: map['fcmToken']?.toString(),
    );
  }

  Map<String, dynamic> toMap() => {
        'uid': uid,
        'name': name,
        'email': email,
        'phone': phone,
        'role': role,
        'isActive': isActive,
        if (fcmToken != null) 'fcmToken': fcmToken,
      };
}

