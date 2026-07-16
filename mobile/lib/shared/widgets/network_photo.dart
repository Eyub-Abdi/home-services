import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';

/// Cached remote image with a *branded* placeholder + fallback. Listings and
/// fundi photos are frequently absent, so the empty state has to look designed —
/// a navy gradient with a soft ochre motif — not a broken gray box.
class NetworkPhoto extends StatelessWidget {
  const NetworkPhoto({
    super.key,
    required this.url,
    this.fit = BoxFit.cover,
    this.fallbackIcon = Icons.image_outlined,
  });

  final String? url;
  final BoxFit fit;
  final IconData fallbackIcon;

  @override
  Widget build(BuildContext context) {
    if (url == null || url!.isEmpty) return _Placeholder(icon: fallbackIcon);
    return CachedNetworkImage(
      imageUrl: url!,
      fit: fit,
      fadeInDuration: const Duration(milliseconds: 250),
      placeholder: (_, _) => const _Placeholder(icon: Icons.image_outlined, dim: true),
      errorWidget: (_, _, _) => _Placeholder(icon: fallbackIcon),
    );
  }
}

class _Placeholder extends StatelessWidget {
  const _Placeholder({required this.icon, this.dim = false});

  final IconData icon;
  final bool dim;

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [AppColors.primary, AppColors.sidebar],
        ),
      ),
      child: Stack(
        fit: StackFit.expand,
        children: [
          // Soft off-centre ochre glow — the Zanzibar-stone warmth.
          Positioned(
            right: -30,
            top: -30,
            child: Container(
              width: 120,
              height: 120,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                gradient: RadialGradient(
                  colors: [
                    AppColors.accent.withValues(alpha: dim ? 0.10 : 0.22),
                    AppColors.accent.withValues(alpha: 0),
                  ],
                ),
              ),
            ),
          ),
          Center(
            child: Icon(icon,
                size: 30, color: Colors.white.withValues(alpha: 0.55)),
          ),
        ],
      ),
    );
  }
}
