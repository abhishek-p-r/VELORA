class DeliveryAddress {
  final String id;
  final String label;
  final String recipientName;
  final String phone;
  final String fullAddress;
  final String city;
  final String state;
  final String pincode;
  final double lat;
  final double lng;
  final bool isDefault;

  const DeliveryAddress({
    required this.id,
    required this.label,
    required this.recipientName,
    required this.phone,
    required this.fullAddress,
    required this.city,
    required this.state,
    required this.pincode,
    required this.lat,
    required this.lng,
    this.isDefault = false,
  });

  factory DeliveryAddress.fromMap(Map<String, dynamic> map, {String? docId}) {
    return DeliveryAddress(
      id: docId ?? map['id']?.toString() ?? '',
      label: map['label']?.toString() ?? 'Home',
      recipientName: map['recipientName']?.toString() ?? '',
      phone: map['phone']?.toString() ?? '',
      fullAddress: map['fullAddress']?.toString() ?? '',
      city: map['city']?.toString() ?? '',
      state: map['state']?.toString() ?? '',
      pincode: map['pincode']?.toString() ?? '',
      lat: (map['lat'] as num?)?.toDouble() ?? 13.0827,
      lng: (map['lng'] as num?)?.toDouble() ?? 80.2707,
      isDefault: map['isDefault'] == true,
    );
  }

  Map<String, dynamic> toMap() => {
        'id': id,
        'label': label,
        'recipientName': recipientName,
        'phone': phone,
        'fullAddress': fullAddress,
        'city': city,
        'state': state,
        'pincode': pincode,
        'lat': lat,
        'lng': lng,
        'isDefault': isDefault,
      };
}

