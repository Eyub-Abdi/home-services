import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/router/app_router.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/theme/app_spacing.dart';
import '../../../../shared/models/fundi.dart';
import '../../../../shared/widgets/network_photo.dart';

/// A verified-fundi row: avatar, name + verified tick, trade, area/experience,
/// and a short preview of the services they offer. Tapping opens the profile.
class FundiCard extends StatelessWidget {
  const FundiCard({super.key, required this.fundi});

  final Fundi fundi;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Card(
      child: InkWell(
        borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
        onTap: () => context.push('${Routes.fundis}/fundi/${fundi.id}'),
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.md),
          child: Row(
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
                child: SizedBox(
                  width: 60,
                  height: 60,
                  child: NetworkPhoto(
                    url: fundi.photoUrl,
                    fallbackIcon: Icons.person_outline_rounded,
                  ),
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Flexible(
                          child: Text(fundi.name,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: text.titleSmall),
                        ),
                        if (fundi.verified) ...[
                          const SizedBox(width: 4),
                          const Icon(Icons.verified_rounded,
                              size: 16, color: AppColors.success),
                        ],
                      ],
                    ),
                    const SizedBox(height: 2),
                    Text(fundi.trade.label,
                        style: text.bodyMedium
                            ?.copyWith(color: AppColors.accentDark)),
                    const SizedBox(height: AppSpacing.xs),
                    Row(
                      children: [
                        const Icon(Icons.location_on_outlined,
                            size: 14, color: AppColors.mutedForeground),
                        const SizedBox(width: 3),
                        Text(fundi.area, style: text.bodySmall),
                        const SizedBox(width: AppSpacing.md),
                        const Icon(Icons.work_history_outlined,
                            size: 14, color: AppColors.mutedForeground),
                        const SizedBox(width: 3),
                        Text('${fundi.yearsExperience} yrs',
                            style: text.bodySmall),
                      ],
                    ),
                    if (fundi.services.isNotEmpty) ...[
                      const SizedBox(height: AppSpacing.sm),
                      ServicePreview(services: fundi.services),
                    ],
                  ],
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              const Icon(Icons.chevron_right_rounded,
                  color: AppColors.mutedForeground),
            ],
          ),
        ),
      ),
    );
  }
}

/// A tight preview of a fundi's services: first two tags + a "+N" overflow.
class ServicePreview extends StatelessWidget {
  const ServicePreview({super.key, required this.services});

  final List<String> services;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    final shown = services.take(2).toList();
    final extra = services.length - shown.length;
    Widget chip(String label, {bool muted = false}) => Container(
          padding:
              const EdgeInsets.symmetric(horizontal: AppSpacing.sm, vertical: 3),
          decoration: BoxDecoration(
            color: muted
                ? AppColors.surfaceAlt
                : AppColors.accent.withValues(alpha: 0.10),
            borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
            border: Border.all(
                color: muted
                    ? AppColors.border
                    : AppColors.accent.withValues(alpha: 0.22)),
          ),
          child: Text(label,
              style: text.labelSmall?.copyWith(
                  fontSize: 11,
                  color:
                      muted ? AppColors.mutedForeground : AppColors.accentDark)),
        );
    return Wrap(
      spacing: AppSpacing.xs,
      runSpacing: AppSpacing.xs,
      children: [
        for (final s in shown) chip(s),
        if (extra > 0) chip('+$extra', muted: true),
      ],
    );
  }
}
