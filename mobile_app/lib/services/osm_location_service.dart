import 'dart:convert';
import 'package:http/http.dart' as http;

class OsmPlaceResult {
  final String displayName;
  final String street;
  final String city;
  final String state;
  final String pincode;
  final double lat;
  final double lng;

  const OsmPlaceResult({
    required this.displayName,
    required this.street,
    required this.city,
    required this.state,
    required this.pincode,
    required this.lat,
    required this.lng,
  });
}

class OsmLocationService {
  static const _headers = {
    'User-Agent': 'VELORAVeloraApp/1.0 (support@VELORA.example)',
    'Accept': 'application/json',
  };

  Future<OsmPlaceResult> reverseGeocode(double lat, double lng) async {
    final uri = Uri.parse(
      'https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=$lat&lon=$lng&addressdetails=1',
    );
    final resp = await http.get(uri, headers: _headers);
    if (resp.statusCode != 200) {
      throw Exception('OpenStreetMap lookup failed (${resp.statusCode}).');
    }
    final data = jsonDecode(resp.body) as Map<String, dynamic>;
    final addr = Map<String, dynamic>.from(data['address'] ?? const {});
    return OsmPlaceResult(
      displayName: data['display_name']?.toString() ?? '$lat, $lng',
      street: [addr['road'], addr['suburb'], addr['neighbourhood']]
          .where((e) => e != null && e.toString().isNotEmpty)
          .join(', '),
      city: (addr['city'] ?? addr['town'] ?? addr['village'] ?? addr['state_district'] ?? '').toString(),
      state: (addr['state'] ?? '').toString(),
      pincode: (addr['postcode'] ?? '').toString(),
      lat: lat,
      lng: lng,
    );
  }

  Future<List<OsmPlaceResult>> searchPlaces(String query) async {
    if (query.trim().length < 3) return [];
    final uri = Uri.parse(
      'https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&q=${Uri.encodeComponent(query)}',
    );
    final resp = await http.get(uri, headers: _headers);
    if (resp.statusCode != 200) return [];
    final list = jsonDecode(resp.body) as List<dynamic>;
    return list.map((raw) {
      final data = Map<String, dynamic>.from(raw as Map);
      final addr = Map<String, dynamic>.from(data['address'] ?? const {});
      return OsmPlaceResult(
        displayName: data['display_name']?.toString() ?? '',
        street: (addr['road'] ?? addr['suburb'] ?? '').toString(),
        city: (addr['city'] ?? addr['town'] ?? addr['village'] ?? '').toString(),
        state: (addr['state'] ?? '').toString(),
        pincode: (addr['postcode'] ?? '').toString(),
        lat: double.tryParse(data['lat']?.toString() ?? '') ?? 13.0827,
        lng: double.tryParse(data['lon']?.toString() ?? '') ?? 80.2707,
      );
    }).toList();
  }
}

