import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class VELORAColors {
  static const Color background = Color(0xFFFFFFFF);
  static const Color surfaceTint = Color(0xFFF3F9FC);
  static const Color navy = Color(0xFF0A2540);
  static const Color navyLight = Color(0xFF163B5F);
  static const Color aqua = Color(0xFF0099CC);
  static const Color turquoise = Color(0xFF14B8A6);
  static const Color border = Color(0xFFE2EDF4);
  static const Color textPrimary = Color(0xFF0A2540);
  static const Color textSecondary = Color(0xFF52667A);
  static const Color success = Color(0xFF0D9488);
  static const Color warning = Color(0xFFD97706);
  static const Color danger = Color(0xFFDC2626);
}

class AppTheme {
  static ThemeData lightTheme() {
    final base = ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      scaffoldBackgroundColor: VELORAColors.background,
      colorScheme: const ColorScheme.light(
        primary: VELORAColors.navy,
        onPrimary: Colors.white,
        secondary: VELORAColors.aqua,
        onSecondary: Colors.white,
        tertiary: VELORAColors.turquoise,
        surface: VELORAColors.background,
        surfaceContainerHighest: VELORAColors.surfaceTint,
        onSurface: VELORAColors.textPrimary,
        outline: VELORAColors.border,
      ),
    );

    return base.copyWith(
      textTheme: GoogleFonts.plusJakartaSansTextTheme(base.textTheme).apply(
        bodyColor: VELORAColors.textPrimary,
        displayColor: VELORAColors.textPrimary,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.white,
        foregroundColor: VELORAColors.navy,
        elevation: 0,
        scrolledUnderElevation: 1,
        centerTitle: false,
      ),
      cardTheme: CardThemeData(
        color: Colors.white,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: VELORAColors.border),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: VELORAColors.surfaceTint,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: VELORAColors.border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: VELORAColors.border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: VELORAColors.aqua, width: 1.6),
        ),
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: VELORAColors.navy,
          foregroundColor: Colors.white,
          minimumSize: const Size.fromHeight(48),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          textStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15),
        ),
      ),
    );
  }
}

