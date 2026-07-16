import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/app_router.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../shared/widgets/brand.dart';

/// First screen for signed-out users. A navy welcome that shows — not just tells —
/// what's inside: a floating listing + a verified-fundi pill over a warm ochre
/// glow, then a clear value proposition and the two entry points.
class LandingScreen extends StatelessWidget {
  const LandingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Scaffold(
      backgroundColor: AppColors.sidebar,
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [AppColors.primary, AppColors.sidebar],
          ),
        ),
        child: Stack(
          children: [
            // Warm Zanzibar-stone glow, upper right.
            Positioned(
              top: -80,
              right: -60,
              child: _Glow(size: 320, color: AppColors.accent.withValues(alpha: 0.30)),
            ),
            Positioned(
              bottom: 40,
              left: -90,
              child: _Glow(size: 240, color: AppColors.primary.withValues(alpha: 0.5)),
            ),
            SafeArea(
              child: LayoutBuilder(
                builder: (context, constraints) => SingleChildScrollView(
                  child: ConstrainedBox(
                    constraints: BoxConstraints(minHeight: constraints.maxHeight),
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(
                          AppSpacing.xl, AppSpacing.xl, AppSpacing.xl, AppSpacing.xl),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const ZanzibarWordmark(size: 22, onDark: true),
                          const SizedBox(height: AppSpacing.xxl),
                          const _HeroPreview(),
                          const SizedBox(height: AppSpacing.xxl),
                          Text(
                            'Land, homes &\ntrusted fundis',
                            style: text.headlineSmall?.copyWith(
                              color: Colors.white,
                              fontSize: 34,
                              height: 1.12,
                              fontWeight: FontWeight.w700,
                              letterSpacing: -0.5,
                            ),
                          ),
                          const SizedBox(height: AppSpacing.md),
                          Text(
                            'Browse verified property for sale across Zanzibar and '
                            'hire skilled fundis for any job — all in one place.',
                            style: text.bodyLarge?.copyWith(
                              color: Colors.white.withValues(alpha: 0.72),
                              height: 1.5,
                            ),
                          ),
                          const SizedBox(height: AppSpacing.xl),
                          Row(
                            children: const [
                              _TrustPoint(icon: Icons.verified_outlined, label: 'Verified'),
                              SizedBox(width: AppSpacing.sm),
                              _TrustPoint(icon: Icons.handshake_outlined, label: 'No middlemen'),
                              SizedBox(width: AppSpacing.sm),
                              _TrustPoint(icon: Icons.place_outlined, label: 'Local'),
                            ],
                          ),
                          const SizedBox(height: AppSpacing.xxl),
                          FilledButton(
                            onPressed: () => context.go(Routes.customerRegister),
                            style: FilledButton.styleFrom(
                              backgroundColor: AppColors.accent,
                              foregroundColor: AppColors.onAccent,
                              minimumSize: const Size.fromHeight(54),
                            ),
                            child: const Text('Get started'),
                          ),
                          const SizedBox(height: AppSpacing.md),
                          OutlinedButton(
                            onPressed: () => context.go(Routes.customerLogin),
                            style: OutlinedButton.styleFrom(
                              foregroundColor: Colors.white,
                              side: BorderSide(
                                  color: Colors.white.withValues(alpha: 0.35)),
                              minimumSize: const Size.fromHeight(54),
                            ),
                            child: const Text('I already have an account'),
                          ),
                          const SizedBox(height: AppSpacing.lg),
                          Center(
                            child: TextButton.icon(
                              onPressed: () => context.go(Routes.fundiLogin),
                              style: TextButton.styleFrom(
                                  foregroundColor: AppColors.accent),
                              icon: const Icon(Icons.handyman_outlined, size: 18),
                              label: const Text('I’m a fundi — sign in'),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _Glow extends StatelessWidget {
  const _Glow({required this.size, required this.color});
  final double size;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        gradient: RadialGradient(colors: [color, color.withValues(alpha: 0)]),
      ),
    );
  }
}

/// A small, realistic content preview: a property card with an overlapping
/// verified-fundi pill — communicates the product at a glance.
class _HeroPreview extends StatelessWidget {
  const _HeroPreview();

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return SizedBox(
      height: 208,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          // Property card
          Positioned(
            left: 0,
            right: 24,
            top: 0,
            child: Container(
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.25),
                    blurRadius: 30,
                    offset: const Offset(0, 16),
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  ClipRRect(
                    borderRadius: const BorderRadius.vertical(
                        top: Radius.circular(AppSpacing.radiusLg)),
                    child: SizedBox(
                      height: 96,
                      width: double.infinity,
                      child: DecoratedBox(
                        decoration: const BoxDecoration(
                          gradient: LinearGradient(
                            begin: Alignment.topLeft,
                            end: Alignment.bottomRight,
                            colors: [Color(0xFF243657), AppColors.sidebar],
                          ),
                        ),
                        child: Stack(
                          children: [
                            Positioned(
                              right: -20,
                              top: -20,
                              child: _Glow(
                                  size: 90,
                                  color: AppColors.accent.withValues(alpha: 0.5)),
                            ),
                            Padding(
                              padding: const EdgeInsets.all(AppSpacing.md),
                              child: Align(
                                alignment: Alignment.topLeft,
                                child: Container(
                                  padding: const EdgeInsets.symmetric(
                                      horizontal: 10, vertical: 3),
                                  decoration: BoxDecoration(
                                    color: Colors.white,
                                    borderRadius: BorderRadius.circular(
                                        AppSpacing.radiusPill),
                                  ),
                                  child: Text('Land',
                                      style: text.labelSmall?.copyWith(
                                          color: AppColors.primary)),
                                ),
                              ),
                            ),
                            const Positioned(
                              right: 12,
                              bottom: 12,
                              child: Icon(Icons.landscape_rounded,
                                  color: Colors.white38, size: 30),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.all(AppSpacing.md),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Beachfront plot, Paje',
                            style: text.titleSmall, maxLines: 1),
                        const SizedBox(height: 3),
                        Text('TZS 185,000,000',
                            style: text.titleSmall?.copyWith(
                                color: AppColors.accentDark,
                                fontWeight: FontWeight.w700)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          // Verified fundi pill, overlapping bottom-right
          Positioned(
            right: 0,
            bottom: 0,
            child: Container(
              padding: const EdgeInsets.fromLTRB(6, 6, AppSpacing.md, 6),
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: BorderRadius.circular(AppSpacing.radiusPill),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.25),
                    blurRadius: 20,
                    offset: const Offset(0, 8),
                  ),
                ],
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 34,
                    height: 34,
                    decoration: const BoxDecoration(
                      color: AppColors.primary,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.handyman_rounded,
                        color: AppColors.accent, size: 18),
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Row(
                        children: [
                          Text('Juma · Builder', style: text.labelMedium),
                          const SizedBox(width: 3),
                          const Icon(Icons.verified_rounded,
                              size: 13, color: AppColors.success),
                        ],
                      ),
                      Text('Stone Town',
                          style: text.labelSmall
                              ?.copyWith(color: AppColors.mutedForeground)),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _TrustPoint extends StatelessWidget {
  const _TrustPoint({required this.icon, required this.label});
  final IconData icon;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(
          horizontal: AppSpacing.md, vertical: AppSpacing.sm),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(AppSpacing.radiusPill),
        border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 15, color: AppColors.accent),
          const SizedBox(width: 5),
          Text(label,
              style: Theme.of(context).textTheme.labelSmall?.copyWith(
                  color: Colors.white.withValues(alpha: 0.85))),
        ],
      ),
    );
  }
}
