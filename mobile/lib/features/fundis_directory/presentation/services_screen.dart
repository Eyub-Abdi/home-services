import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/app_router.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../shared/models/service_item.dart';
import '../../../shared/widgets/app_states.dart';
import '../../../shared/widgets/async_value_view.dart';
import '../application/fundis_providers.dart';

/// Service-first browse: the customer picks *what needs doing*, then sees the
/// verified fundis who offer it.
class ServicesScreen extends ConsumerStatefulWidget {
  const ServicesScreen({super.key});

  @override
  ConsumerState<ServicesScreen> createState() => _ServicesScreenState();
}

class _ServicesScreenState extends ConsumerState<ServicesScreen> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final async = ref.watch(servicesListProvider);
    final text = Theme.of(context).textTheme;

    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(
                  AppSpacing.lg, AppSpacing.lg, AppSpacing.lg, AppSpacing.sm),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('What do you need done?', style: text.headlineSmall),
                  const SizedBox(height: AppSpacing.xs),
                  Text('Pick a service — we’ll show verified fundis who do it.',
                      style: text.bodySmall),
                  const SizedBox(height: AppSpacing.md),
                  TextField(
                    onChanged: (v) => setState(() => _query = v.trim().toLowerCase()),
                    decoration: const InputDecoration(
                      hintText: 'Search services…',
                      prefixIcon: Icon(Icons.search_rounded),
                      contentPadding:
                          EdgeInsets.symmetric(vertical: 0, horizontal: 16),
                    ),
                  ),
                ],
              ),
            ),
            Expanded(
              child: AsyncValueView<List<ServiceItem>>(
                value: async,
                onRetry: () => ref.invalidate(servicesListProvider),
                data: (all) {
                  final services = _query.isEmpty
                      ? all
                      : all
                          .where((s) => s.name.toLowerCase().contains(_query))
                          .toList();
                  if (services.isEmpty) {
                    return AppEmptyState(
                      icon: Icons.home_repair_service_outlined,
                      title: all.isEmpty ? 'No services yet' : 'No matches',
                      message: all.isEmpty
                          ? 'Verified fundis and their services will appear here.'
                          : 'Try a different search.',
                    );
                  }
                  return RefreshIndicator(
                    color: AppColors.accent,
                    onRefresh: () async => ref.invalidate(servicesListProvider),
                    child: ListView.separated(
                      padding: const EdgeInsets.fromLTRB(AppSpacing.lg,
                          AppSpacing.sm, AppSpacing.lg, AppSpacing.xxl),
                      itemCount: services.length,
                      separatorBuilder: (_, _) =>
                          const SizedBox(height: AppSpacing.md),
                      itemBuilder: (_, i) => _ServiceTile(service: services[i]),
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ServiceTile extends StatelessWidget {
  const _ServiceTile({required this.service});

  final ServiceItem service;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Card(
      child: InkWell(
        borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
        onTap: () => context.push(
            '${Routes.fundis}/browse?service=${Uri.encodeQueryComponent(service.name)}'),
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.md),
          child: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: AppColors.accent.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
                ),
                child: Icon(serviceIcon(service.name),
                    color: AppColors.accentDark, size: 24),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(service.name,
                        style: text.titleSmall,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis),
                    const SizedBox(height: 2),
                    Text(
                      '${service.count} ${service.count == 1 ? 'fundi' : 'fundis'} available',
                      style: text.bodySmall,
                    ),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right_rounded,
                  color: AppColors.mutedForeground),
            ],
          ),
        ),
      ),
    );
  }
}

/// Best-effort icon for a free-text service name, matched on keywords.
IconData serviceIcon(String name) {
  final n = name.toLowerCase();
  bool has(List<String> keys) => keys.any(n.contains);
  if (has(['wir', 'electric', 'solar', 'invert', 'light', 'socket'])) {
    return Icons.electrical_services_rounded;
  }
  if (has(['plumb', 'pipe', 'water', 'tank', 'bathroom', 'leak', 'borehole'])) {
    return Icons.plumbing_rounded;
  }
  if (has(['paint', 'plaster', 'palasta', 'coat', 'finish'])) {
    return Icons.format_paint_rounded;
  }
  if (has(['tile', 'vigae'])) return Icons.grid_view_rounded;
  if (has(['foundation', 'msingi', 'block', 'concrete', 'slab', 'restoration', 'stone'])) {
    return Icons.foundation_rounded;
  }
  if (has(['pool'])) return Icons.pool_rounded;
  if (has(['weld'])) return Icons.construction_rounded;
  if (has(['door', 'furnitur', 'wood', 'roof', 'ceiling', 'deck', 'window', 'wardrobe', 'cabinet'])) {
    return Icons.carpenter_rounded;
  }
  return Icons.handyman_rounded;
}
