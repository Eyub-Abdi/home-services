import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/app_router.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../shared/models/fundi.dart';
import '../../../shared/widgets/app_states.dart';
import '../../../shared/widgets/network_photo.dart';
import '../application/fundis_providers.dart';

class FundiDetailScreen extends ConsumerWidget {
  const FundiDetailScreen({super.key, required this.fundiId});

  final String fundiId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(fundiDetailProvider(fundiId));
    return Scaffold(
      appBar: AppBar(),
      body: async.when(
        loading: () => const Center(
            child: SizedBox(
                height: 26,
                width: 26,
                child: CircularProgressIndicator(strokeWidth: 2.6))),
        error: (e, _) => AppErrorView(
          message: 'We couldn’t load this fundi.',
          onRetry: () => ref.invalidate(fundiDetailProvider(fundiId)),
        ),
        data: (fundi) => _Body(fundi: fundi),
      ),
      bottomNavigationBar: async.maybeWhen(
        data: (fundi) => SafeArea(
          minimum: const EdgeInsets.all(AppSpacing.lg),
          child: FilledButton.icon(
            onPressed: () =>
                context.push('${Routes.fundis}/fundi/${fundi.id}/request'),
            icon: const Icon(Icons.send_outlined),
            label: const Text('Request this fundi'),
          ),
        ),
        orElse: () => null,
      ),
    );
  }
}

class _Body extends StatelessWidget {
  const _Body({required this.fundi});

  final Fundi fundi;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return ListView(
      padding: const EdgeInsets.all(AppSpacing.xl),
      children: [
        Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
              child: SizedBox(
                width: 84,
                height: 84,
                child: NetworkPhoto(
                    url: fundi.photoUrl,
                    fallbackIcon: Icons.person_outline_rounded),
              ),
            ),
            const SizedBox(width: AppSpacing.lg),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(fundi.name, style: text.titleLarge),
                  const SizedBox(height: 2),
                  Text(fundi.trade.label,
                      style: text.bodyLarge
                          ?.copyWith(color: AppColors.accentDark)),
                  const SizedBox(height: AppSpacing.sm),
                  if (fundi.verified)
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.verified_rounded,
                            size: 16, color: AppColors.success),
                        const SizedBox(width: 4),
                        Text('Verified by Zanzibar',
                            style: text.labelSmall
                                ?.copyWith(color: AppColors.success)),
                      ],
                    ),
                ],
              ),
            ),
          ],
        ),
        const SizedBox(height: AppSpacing.xl),
        Row(
          children: [
            Expanded(
              child: _StatTile(
                  icon: Icons.location_on_outlined,
                  label: 'Area',
                  value: fundi.area),
            ),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: _StatTile(
                  icon: Icons.work_history_outlined,
                  label: 'Experience',
                  value: '${fundi.yearsExperience} years'),
            ),
          ],
        ),
        if (fundi.services.isNotEmpty) ...[
          const SizedBox(height: AppSpacing.xl),
          Text('Services offered', style: text.titleSmall),
          const SizedBox(height: AppSpacing.md),
          Wrap(
            spacing: AppSpacing.sm,
            runSpacing: AppSpacing.sm,
            children: [
              for (final s in fundi.services)
                Container(
                  padding: const EdgeInsets.symmetric(
                      horizontal: AppSpacing.md, vertical: AppSpacing.sm),
                  decoration: BoxDecoration(
                    color: AppColors.accent.withValues(alpha: 0.10),
                    borderRadius: BorderRadius.circular(AppSpacing.radiusPill),
                    border:
                        Border.all(color: AppColors.accent.withValues(alpha: 0.30)),
                  ),
                  child: Text(s,
                      style: text.labelMedium
                          ?.copyWith(color: AppColors.accentDark)),
                ),
            ],
          ),
        ],
        if (fundi.notes != null && fundi.notes!.isNotEmpty) ...[
          const SizedBox(height: AppSpacing.xl),
          Text('About', style: text.titleSmall),
          const SizedBox(height: AppSpacing.sm),
          Text(fundi.notes!,
              style: text.bodyMedium
                  ?.copyWith(color: AppColors.foreground, height: 1.55)),
        ],
        const SizedBox(height: AppSpacing.xl),
        Container(
          padding: const EdgeInsets.all(AppSpacing.lg),
          decoration: BoxDecoration(
            color: AppColors.surfaceAlt,
            borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
          ),
          child: Row(
            children: [
              const Icon(Icons.shield_outlined, color: AppColors.accentDark),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Text(
                  'Send a request with the job details. The fundi will accept or '
                  'decline, and you can track it under Requests.',
                  style: text.bodySmall,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 80),
      ],
    );
  }
}

class _StatTile extends StatelessWidget {
  const _StatTile(
      {required this.icon, required this.label, required this.value});

  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Container(
      padding: const EdgeInsets.all(AppSpacing.lg),
      decoration: BoxDecoration(
        border: Border.all(color: AppColors.border),
        borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 20, color: AppColors.mutedForeground),
          const SizedBox(height: AppSpacing.sm),
          Text(label, style: text.bodySmall),
          const SizedBox(height: 2),
          Text(value,
              style: text.titleSmall, maxLines: 1, overflow: TextOverflow.ellipsis),
        ],
      ),
    );
  }
}
