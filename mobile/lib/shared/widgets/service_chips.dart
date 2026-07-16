import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_spacing.dart';

/// A compact wrap of small ochre-tinted service tags, used on request and job
/// cards to show which services a request is for. Renders nothing when empty.
class ServiceChips extends StatelessWidget {
  const ServiceChips({super.key, required this.services});

  final List<String> services;

  @override
  Widget build(BuildContext context) {
    if (services.isEmpty) return const SizedBox.shrink();
    final text = Theme.of(context).textTheme;
    return Wrap(
      spacing: AppSpacing.sm,
      runSpacing: AppSpacing.xs,
      children: [
        for (final s in services)
          Container(
            padding: const EdgeInsets.symmetric(
                horizontal: AppSpacing.sm, vertical: 3),
            decoration: BoxDecoration(
              color: AppColors.accent.withValues(alpha: 0.10),
              borderRadius: BorderRadius.circular(AppSpacing.radiusSm),
              border: Border.all(color: AppColors.accent.withValues(alpha: 0.25)),
            ),
            child: Text(s,
                style: text.labelSmall?.copyWith(
                    color: AppColors.accentDark, fontSize: 11)),
          ),
      ],
    );
  }
}
