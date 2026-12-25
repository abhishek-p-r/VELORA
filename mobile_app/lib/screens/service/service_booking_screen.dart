import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/constants/app_constants.dart';
import '../../core/theme/app_theme.dart';
import '../../models/service_request.dart';
import '../../providers/auth_provider.dart';
import '../../services/firebase_service.dart';
import '../../widgets/status_badge.dart';
import '../auth/login_screen.dart';

class ServiceBookingScreen extends StatefulWidget {
  const ServiceBookingScreen({super.key});

  @override
  State<ServiceBookingScreen> createState() => _ServiceBookingScreenState();
}

class _ServiceBookingScreenState extends State<ServiceBookingScreen> {
  final _formKey = GlobalKey<FormState>();
  String _serviceType = AppConstants.serviceTypes.first;
  final _productCtrl = TextEditingController(text: 'VELORA AquaShield Pro 12L RO');
  final _dateCtrl = TextEditingController(text: 'Tomorrow, 10:00 AM - 1:00 PM');
  final _addressCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();
  bool _submitting = false;

  @override
  void dispose() {
    for (final c in [_productCtrl, _dateCtrl, _addressCtrl, _notesCtrl]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _submit() async {
    final auth = context.read<AuthProvider>();
    if (!auth.isSignedIn) {
      Navigator.push(context, MaterialPageRoute(builder: (_) => const LoginScreen()));
      return;
    }
    if (!_formKey.currentState!.validate() || !FirebaseService.isReady) return;

    setState(() => _submitting = true);
    try {
      final ref = FirebaseService.db.collection('service_requests').doc();
      final reqId = 'SRV-${DateTime.now().millisecondsSinceEpoch.toString().substring(6)}';
      await ref.set({
        'docId': ref.id,
        'requestId': reqId,
        'userId': auth.user!.uid,
        'userName': auth.user!.name,
        'userPhone': auth.user!.phone,
        'productName': _productCtrl.text.trim(),
        'serviceType': _serviceType,
        'preferredDate': _dateCtrl.text.trim(),
        'address': _addressCtrl.text.trim(),
        'notes': _notesCtrl.text.trim(),
        'status': 'OPEN',
        'createdAt': FieldValue.serverTimestamp(),
        'updatedAt': FieldValue.serverTimestamp(),
      });
      if (!mounted) return;
      _notesCtrl.clear();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Service request $reqId booked!')),
      );
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();

    return Scaffold(
      appBar: AppBar(title: const Text('Purifier Service & AMC Desk')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Book Technician Visit', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: VELORAColors.navy)),
                    const SizedBox(height: 12),
                    DropdownButtonFormField<String>(
                      value: _serviceType,
                      decoration: const InputDecoration(labelText: 'Service Type'),
                      items: AppConstants.serviceTypes
                          .map((t) => DropdownMenuItem(value: t, child: Text(t.replaceAll('_', ' '))))
                          .toList(),
                      onChanged: (v) => setState(() => _serviceType = v!),
                    ),
                    const SizedBox(height: 10),
                    TextFormField(
                      controller: _productCtrl,
                      decoration: const InputDecoration(labelText: 'Purifier Model / Product'),
                      validator: (v) => (v == null || v.trim().isEmpty) ? 'Required' : null,
                    ),
                    const SizedBox(height: 10),
                    TextFormField(
                      controller: _dateCtrl,
                      decoration: const InputDecoration(labelText: 'Preferred Date & Time Slot'),
                      validator: (v) => (v == null || v.trim().isEmpty) ? 'Required' : null,
                    ),
                    const SizedBox(height: 10),
                    TextFormField(
                      controller: _addressCtrl,
                      maxLines: 2,
                      decoration: const InputDecoration(labelText: 'Service Address'),
                      validator: (v) => (v == null || v.trim().length < 5) ? 'Enter address' : null,
                    ),
                    const SizedBox(height: 10),
                    TextFormField(
                      controller: _notesCtrl,
                      decoration: const InputDecoration(labelText: 'Issue / TDS Notes (Optional)'),
                    ),
                    const SizedBox(height: 14),
                    ElevatedButton(
                      onPressed: _submitting ? null : _submit,
                      child: const Text('Submit Service Request'),
                    ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 20),
          const Text('My Service Requests', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
          const SizedBox(height: 10),
          if (auth.isSignedIn && FirebaseService.isReady)
            StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
              stream: FirebaseService.db
                  .collection('service_requests')
                  .where('userId', isEqualTo: auth.user!.uid)
                  .orderBy('createdAt', descending: true)
                  .snapshots(),
              builder: (context, snap) {
                final docs = snap.data?.docs ?? const [];
                if (docs.isEmpty) {
                  return const Text('No service bookings yet.', style: TextStyle(color: VELORAColors.textSecondary));
                }
                return Column(
                  children: docs.map((d) {
                    final sr = ServiceRequestModel.fromMap(d.data());
                    return Card(
                      margin: const EdgeInsets.only(bottom: 10),
                      child: ListTile(
                        title: Text('${sr.requestId} • ${sr.serviceType.replaceAll('_', ' ')}', style: const TextStyle(fontWeight: FontWeight.w700)),
                        subtitle: Text('${sr.productName}\nSlot: ${sr.preferredDate}${sr.technicianName != null ? '\nTech: ${sr.technicianName}' : ''}'),
                        trailing: StatusBadge.fromStatus(sr.status),
                      ),
                    );
                  }).toList(),
                );
              },
            )
          else
            const Text('Sign in to view your service tickets.', style: TextStyle(color: VELORAColors.textSecondary)),
        ],
      ),
    );
  }
}

