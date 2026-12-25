import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../core/theme/app_theme.dart';
import '../../providers/auth_provider.dart';
import '../../providers/cart_provider.dart';
import '../cart/cart_screen.dart';
import '../catalog/catalog_screen.dart';
import '../home/home_screen.dart';
import '../notifications/notifications_screen.dart';
import '../orders/orders_screen.dart';
import '../profile/profile_screen.dart';
import '../../widgets/aqua_chatbot_sheet.dart';

class MainShell extends StatefulWidget {
  const MainShell({super.key});

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _index = 0;
  String _catalogCategory = 'All';

  void _openCatalog(String category) {
    setState(() {
      _catalogCategory = category;
      _index = 1;
    });
  }

  @override
  Widget build(BuildContext context) {
    final cartUnits = context.watch<CartProvider>().totalUnits;
    final auth = context.watch<AuthProvider>();

    final screens = [
      HomeScreen(onSelectCategory: _openCatalog),
      CatalogScreen(initialCategory: _catalogCategory),
      const CartScreen(),
      const OrdersScreen(),
      const ProfileScreen(),
    ];

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(4),
              width: 34,
              height: 34,
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: VELORAColors.border),
              ),
              child: Image.asset('assets/images/velora_logo.png', fit: BoxFit.contain),
            ),
            const SizedBox(width: 10),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('VELORA', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 16, letterSpacing: 0.8)),
                Text(
                  auth.isApprovedDealer ? 'Velora Dealer Portal' : 'Velora Water Systems',
                  style: const TextStyle(fontSize: 10.5, color: VELORAColors.aqua, fontWeight: FontWeight.w700),
                ),
              ],
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            onPressed: () {
              Navigator.push(context, MaterialPageRoute(builder: (_) => const NotificationsScreen()));
            },
          ),
        ],
      ),
      body: AnimatedSwitcher(
        duration: const Duration(milliseconds: 220),
        child: screens[_index],
      ),
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: VELORAColors.navy,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.auto_awesome, color: VELORAColors.turquoise),
        label: const Text('Velora AI', style: TextStyle(fontWeight: FontWeight.w700)),
        onPressed: () {
          showModalBottomSheet(
            context: context,
            isScrollControlled: true,
            shape: const RoundedRectangleBorder(
              borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
            ),
            builder: (_) => AquaChatbotSheet(isApprovedDealer: auth.isApprovedDealer),
          );
        },
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) => setState(() => _index = i),
        backgroundColor: Colors.white,
        indicatorColor: VELORAColors.aqua.withValues(alpha: 0.14),
        destinations: [
          const NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'Home'),
          const NavigationDestination(icon: Icon(Icons.grid_view_outlined), selectedIcon: Icon(Icons.grid_view), label: 'Catalog'),
          NavigationDestination(
            icon: Badge(
              isLabelVisible: cartUnits > 0,
              label: Text('$cartUnits'),
              child: const Icon(Icons.shopping_cart_outlined),
            ),
            selectedIcon: const Icon(Icons.shopping_cart),
            label: 'Cart',
          ),
          const NavigationDestination(icon: Icon(Icons.local_shipping_outlined), selectedIcon: Icon(Icons.local_shipping), label: 'Orders'),
          const NavigationDestination(icon: Icon(Icons.person_outline), selectedIcon: Icon(Icons.person), label: 'Profile'),
        ],
      ),
    );
  }
}

