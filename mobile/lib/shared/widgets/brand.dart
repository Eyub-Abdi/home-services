import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../core/theme/app_colors.dart';

/// The Zanzibar wordmark: a navy "Zanzibar" set in the EB Garamond display
/// serif with an ochre location dot, echoing the property/coastal identity.
/// Used on auth screens.
class ZanzibarWordmark extends StatelessWidget {
  const ZanzibarWordmark({super.key, this.size = 30, this.onDark = false});

  final double size;
  final bool onDark;

  @override
  Widget build(BuildContext context) {
    final ink = onDark ? AppColors.onPrimary : AppColors.primary;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(Icons.location_on_rounded, color: AppColors.accent, size: size * 1.05),
        const SizedBox(width: 6),
        Text(
          'Zanzibar',
          style: GoogleFonts.ebGaramond(
            textStyle: TextStyle(
              fontSize: size,
              fontWeight: FontWeight.w600,
              color: ink,
              letterSpacing: -0.5,
            ),
          ),
        ),
      ],
    );
  }
}

/// A rounded brand logo mark (used as an avatar/app icon stand-in).
class BrandMark extends StatelessWidget {
  const BrandMark({super.key, this.size = 64});

  final double size;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: AppColors.primary,
        borderRadius: BorderRadius.circular(size * 0.28),
      ),
      alignment: Alignment.center,
      child: Icon(Icons.location_on_rounded,
          color: AppColors.accent, size: size * 0.55),
    );
  }
}
