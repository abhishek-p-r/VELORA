import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:geolocator/geolocator.dart';
import 'package:latlong2/latlong.dart';
import '../../core/theme/app_theme.dart';
import '../../services/osm_location_service.dart';

class OsmMapPickerScreen extends StatefulWidget {
  const OsmMapPickerScreen({super.key});

  @override
  State<OsmMapPickerScreen> createState() => _OsmMapPickerScreenState();
}

class _OsmMapPickerScreenState extends State<OsmMapPickerScreen> {
  final _mapController = MapController();
  final _searchCtrl = TextEditingController();
  final _osmService = OsmLocationService();

  LatLng _selected = const LatLng(13.0213, 80.2231); // Saidapet, Chennai default
  OsmPlaceResult? _resolvedPlace;
  List<OsmPlaceResult> _searchResults = [];
  bool _loadingPlace = false;

  @override
  void initState() {
    super.initState();
    _reverseLookup(_selected);
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _reverseLookup(LatLng point) async {
    setState(() {
      _selected = point;
      _loadingPlace = true;
    });
    try {
      final res = await _osmService.reverseGeocode(point.latitude, point.longitude);
      if (mounted) setState(() => _resolvedPlace = res);
    } catch (_) {
      if (mounted) {
        setState(() {
          _resolvedPlace = OsmPlaceResult(
            displayName: 'Pinned (${point.latitude.toStringAsFixed(4)}, ${point.longitude.toStringAsFixed(4)})',
            street: '',
            city: '',
            state: '',
            pincode: '',
            lat: point.latitude,
            lng: point.longitude,
          );
        });
      }
    } finally {
      if (mounted) setState(() => _loadingPlace = false);
    }
  }

  Future<void> _useCurrentGps() async {
    try {
      var perm = await Geolocator.checkPermission();
      if (perm == LocationPermission.denied) {
        perm = await Geolocator.requestPermission();
      }
      if (perm == LocationPermission.denied || perm == LocationPermission.deniedForever) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Location permission denied. Tap anywhere on the map instead.')),
          );
        }
        return;
      }
      final pos = await Geolocator.getCurrentPosition();
      final next = LatLng(pos.latitude, pos.longitude);
      _mapController.move(next, 15);
      await _reverseLookup(next);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('GPS error: $e')));
      }
    }
  }

  Future<void> _search(String query) async {
    final results = await _osmService.searchPlaces(query);
    if (mounted) setState(() => _searchResults = results);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Pin Delivery Location (OpenStreetMap)'),
        actions: [
          IconButton(
            tooltip: 'Use GPS',
            onPressed: _useCurrentGps,
            icon: const Icon(Icons.my_location),
          ),
        ],
      ),
      body: Stack(
        children: [
          FlutterMap(
            mapController: _mapController,
            options: MapOptions(
              initialCenter: _selected,
              initialZoom: 14,
              onTap: (_, latLng) => _reverseLookup(latLng),
            ),
            children: [
              TileLayer(
                urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                userAgentPackageName: 'com.VELORA.Velora',
              ),
              MarkerLayer(
                markers: [
                  Marker(
                    point: _selected,
                    width: 44,
                    height: 44,
                    child: const Icon(Icons.location_on, color: VELORAColors.navy, size: 42),
                  ),
                ],
              ),
            ],
          ),
          Positioned(
            top: 12,
            left: 12,
            right: 12,
            child: Column(
              children: [
                Material(
                  elevation: 3,
                  borderRadius: BorderRadius.circular(12),
                  child: TextField(
                    controller: _searchCtrl,
                    decoration: InputDecoration(
                      hintText: 'Search area, street or city...',
                      prefixIcon: const Icon(Icons.search),
                      suffixIcon: IconButton(
                        icon: const Icon(Icons.send),
                        onPressed: () => _search(_searchCtrl.text),
                      ),
                    ),
                    onSubmitted: _search,
                  ),
                ),
                if (_searchResults.isNotEmpty)
                  Container(
                    margin: const EdgeInsets.only(top: 6),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(12),
                      boxShadow: const [BoxShadow(blurRadius: 8, color: Colors.black12)],
                    ),
                    child: Column(
                      children: _searchResults
                          .map((r) => ListTile(
                                dense: true,
                                title: Text(r.displayName, maxLines: 2, overflow: TextOverflow.ellipsis),
                                onTap: () {
                                  final pt = LatLng(r.lat, r.lng);
                                  _mapController.move(pt, 15);
                                  setState(() {
                                    _selected = pt;
                                    _resolvedPlace = r;
                                    _searchResults = [];
                                  });
                                },
                              ))
                          .toList(),
                    ),
                  ),
              ],
            ),
          ),
          Positioned(
            bottom: 0,
            left: 0,
            right: 0,
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
                boxShadow: [BoxShadow(blurRadius: 14, color: Colors.black12)],
              ),
              child: SafeArea(
                top: false,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Selected Address', style: TextStyle(fontWeight: FontWeight.w800, color: VELORAColors.navy)),
                    const SizedBox(height: 6),
                    _loadingPlace
                        ? const LinearProgressIndicator()
                        : Text(
                            _resolvedPlace?.displayName ?? 'Tap map to pin location',
                            maxLines: 3,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontSize: 13, color: VELORAColors.textSecondary),
                          ),
                    const SizedBox(height: 12),
                    ElevatedButton(
                      onPressed: _resolvedPlace == null ? null : () => Navigator.pop(context, _resolvedPlace),
                      child: const Text('Confirm Map Location'),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

