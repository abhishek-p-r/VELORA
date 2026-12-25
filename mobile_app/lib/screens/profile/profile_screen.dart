import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/theme/app_theme.dart';
import '../../providers/auth_provider.dart';
import '../../widgets/status_badge.dart';
import '../auth/login_screen.dart';
import '../service/service_booking_screen.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();

    if (!auth.isSignedIn) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.account_circle_outlined, size: 72, color: VELORAColors.navy),
              const SizedBox(height: 12),
              const Text('Sign in to your VELORA Account', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
              const SizedBox(height: 6),
              const Text('Manage orders, dealer wholesale access, saved OSM addresses, and AMC service bookings.', textAlign: TextAlign.center, style: TextStyle(color: VELORAColors.textSecondary)),
              const SizedBox(height: 18),
              ElevatedButton(
                onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const LoginScreen())),
                child: const Text('Customer / Dealer Sign In'),
              ),
            ],
          ),
        ),
      );
    }

    final user = auth.user!;
    final dealer = auth.dealerProfile;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(18),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 28,
                  backgroundColor: VELORAColors.navy,
                  foregroundColor: Colors.white,
                  child: Text(user.name.isNotEmpty ? user.name[0].toUpperCase() : 'C', style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(user.name, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
                      Text(user.email, style: const TextStyle(color: VELORAColors.textSecondary, fontSize: 13)),
                      Text(user.phone, style: const TextStyle(color: VELORAColors.textSecondary, fontSize: 13)),
                    ],
                  ),
                ),
                StatusBadge.fromStatus(user.role),
              ],
            ),
          ),
        ),
        if (dealer != null) ...[
          const SizedBox(height: 12),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Dealer Wholesale Account', style: TextStyle(fontWeight: FontWeight.w800)),
                      StatusBadge.fromStatus(dealer.status),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text('Business: ${dealer.businessName}'),
                  Text('GSTIN: ${dealer.gstNumber}'),
                  Text('Location: ${dealer.city}, ${dealer.state}'),
                ],
              ),
            ),
          ),
        ],
        const SizedBox(height: 14),
        Card(
          child: Column(
            children: [
              ListTile(
                leading: const Icon(Icons.build_circle_outlined, color: VELORAColors.aqua),
                title: const Text('Book Installation / AMC Service'),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const ServiceBookingScreen())),
              ),
              const Divider(height: 1),
              ListTile(
                leading: const Icon(Icons.logout, color: VELORAColors.danger),
                title: const Text('Sign Out', style: TextStyle(color: VELORAColors.danger, fontWeight: FontWeight.w700)),
                onTap: () => auth.logout(),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

