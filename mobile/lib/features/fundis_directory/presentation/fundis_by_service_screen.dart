import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../shared/models/fundi.dart';
import '../../../shared/widgets/app_states.dart';
import '../../../shared/widgets/async_value_view.dart';
import '../application/fundis_providers.dart';
import 'services_screen.dart' show serviceIcon;
import 'widgets/fundi_card.dart';

/// The verified fundis who offer a chosen service.
class FundisByServiceScreen extends ConsumerWidget {
  const FundisByServiceScreen({super.key, required this.service});

  final String service;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(fundisByServiceProvider(service));
    final text = Theme.of(context).textTheme;

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Icon(serviceIcon(service), size: 20, color: AppColors.accentDark),
            const SizedBox(width: AppSpacing.sm),
            Expanded(
              child: Text(service,
                  maxLines: 1, overflow: TextOverflow.ellipsis, style: text.titleLarge),
            ),
          ],
        ),
      ),
      body: AsyncValueView<List<Fundi>>(
        value: async,
        onRetry: () => ref.invalidate(fundisByServiceProvider(service)),
        data: (fundis) {
          if (fundis.isEmpty) {
            return AppEmptyState(
              icon: Icons.handyman_outlined,
              title: 'No fundis for this service',
              message: 'Check back soon — our team verifies new fundis regularly.',
            );
          }
          return RefreshIndicator(
            color: AppColors.accent,
            onRefresh: () async => ref.invalidate(fundisByServiceProvider(service)),
            child: ListView.separated(
              padding: const EdgeInsets.all(AppSpacing.lg),
              itemCount: fundis.length + 1,
              separatorBuilder: (_, _) => const SizedBox(height: AppSpacing.md),
              itemBuilder: (_, i) {
                if (i == 0) {
                  return Padding(
                    padding: const EdgeInsets.only(bottom: AppSpacing.xs),
                    child: Text(
                      '${fundis.length} ${fundis.length == 1 ? 'fundi offers' : 'fundis offer'} “$service”',
                      style: text.bodyMedium
                          ?.copyWith(color: AppColors.mutedForeground),
                    ),
                  );
                }
                return FundiCard(fundi: fundis[i - 1]);
              },
            ),
          );
        },
      ),
    );
  }
}
