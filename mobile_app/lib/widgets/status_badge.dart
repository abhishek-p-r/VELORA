import 'package:flutter/material.dart';
import '../core/theme/app_theme.dart';

class StatusBadge extends StatelessWidget {
  final String label;
  final Color color;

  const StatusBadge({super.key, required this.label, required this.color});

  factory StatusBadge.fromStatus(String status) {
    final s = status.toUpperCase();
    Color c = VELORAColors.aqua;
    if (s == 'DELIVERED' || s == 'PAID' || s == 'APPROVED' || s == 'COMPLETED') {
      c = VELORAColors.success;
    } else if (s == 'PENDING' || s == 'PLACED' || s == 'OPEN' || s == 'COD_PENDING') {
      c = VELORAColors.warning;
    } else if (s == 'FAILED' || s == 'CANCELLED' || s == 'REJECTED') {
      c = VELORAColors.danger;
    }
    return StatusBadge(label: s.replaceAll('_', ' '), color: c);
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: color.withValues(alpha: 0.35)),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: color,
          fontSize: 11,
          fontWeight: FontWeight.w700,
          letterSpacing: 0.3,
        ),
      ),
    );
  }
}

