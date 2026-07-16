import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/app_router.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/models/buyer_lead.dart';
import '../../../shared/models/fundi_request.dart';
import '../../../shared/models/viewing_request.dart';
import '../../../shared/widgets/app_states.dart';
import '../../../shared/widgets/async_value_view.dart';
import '../../../shared/widgets/service_chips.dart';
import '../../../shared/widgets/status_badge.dart';
import '../data/customer_repository.dart';

class MyRequestsScreen extends ConsumerWidget {
  const MyRequestsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          automaticallyImplyLeading: false,
          title: const Text('My requests'),
          bottom: const TabBar(
            isScrollable: true,
            tabAlignment: TabAlignment.start,
            labelColor: AppColors.accentDark,
            unselectedLabelColor: AppColors.mutedForeground,
            indicatorColor: AppColors.accent,
            tabs: [
              Tab(text: 'Fundis'),
              Tab(text: 'Viewings'),
              Tab(text: 'Buying'),
            ],
          ),
        ),
        body: const TabBarView(
          children: [
            _FundiRequestsTab(),
            _ViewingsTab(),
            _BuyerLeadsTab(),
          ],
        ),
      ),
    );
  }
}

class _FundiRequestsTab extends ConsumerWidget {
  const _FundiRequestsTab();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(myFundiRequestsProvider);
    return AsyncValueView<List<FundiRequest>>(
      value: async,
      onRetry: () => ref.invalidate(myFundiRequestsProvider),
      data: (items) {
        if (items.isEmpty) {
          return AppEmptyState(
            icon: Icons.handyman_outlined,
            title: 'No fundi requests yet',
            message: 'Pick a service and send your first job request.',
            actionLabel: 'Find a service',
            onAction: () => context.go(Routes.fundis),
          );
        }
        return RefreshIndicator(
          color: AppColors.accent,
          onRefresh: () async => ref.invalidate(myFundiRequestsProvider),
          child: ListView.separated(
            padding: const EdgeInsets.all(AppSpacing.lg),
            itemCount: items.length,
            separatorBuilder: (_, _) => const SizedBox(height: AppSpacing.md),
            itemBuilder: (_, i) => _RequestTile(
              title: items[i].fundi.name,
              subtitle: '${items[i].fundi.trade.label} · ${items[i].area}',
              body: items[i].description,
              services: items[i].services,
              date: items[i].createdAt,
              badge: StatusBadge.fundiRequest(items[i].status),
              icon: Icons.handyman_outlined,
            ),
          ),
        );
      },
    );
  }
}

class _ViewingsTab extends ConsumerWidget {
  const _ViewingsTab();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(myViewingRequestsProvider);
    return AsyncValueView<List<ViewingRequest>>(
      value: async,
      onRetry: () => ref.invalidate(myViewingRequestsProvider),
      data: (items) {
        if (items.isEmpty) {
          return AppEmptyState(
            icon: Icons.event_outlined,
            title: 'No viewings requested',
            message: 'Find a property you like and request a viewing.',
            actionLabel: 'Browse property',
            onAction: () => context.go(Routes.browse),
          );
        }
        return RefreshIndicator(
          color: AppColors.accent,
          onRefresh: () async => ref.invalidate(myViewingRequestsProvider),
          child: ListView.separated(
            padding: const EdgeInsets.all(AppSpacing.lg),
            itemCount: items.length,
            separatorBuilder: (_, _) => const SizedBox(height: AppSpacing.md),
            itemBuilder: (_, i) {
              final v = items[i];
              final when = v.scheduledDate ?? v.preferredDate;
              return _RequestTile(
                title: v.listing.title,
                subtitle: '${v.listing.area} · ${Fmt.priceCompact(v.listing.price)}',
                body: v.scheduledDate != null
                    ? 'Scheduled for ${Fmt.dateTime(when)}'
                    : 'Preferred: ${Fmt.dateTime(when)}',
                date: v.createdAt,
                badge: StatusBadge.viewing(v.status),
                icon: Icons.event_available_outlined,
              );
            },
          ),
        );
      },
    );
  }
}

class _BuyerLeadsTab extends ConsumerWidget {
  const _BuyerLeadsTab();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(myBuyerLeadsProvider);
    return AsyncValueView<List<BuyerLead>>(
      value: async,
      onRetry: () => ref.invalidate(myBuyerLeadsProvider),
      data: (items) {
        if (items.isEmpty) {
          return AppEmptyState(
            icon: Icons.add_alert_outlined,
            title: 'No buying requests',
            message: 'Tell us what you’re looking for and we’ll match listings.',
            actionLabel: 'Tell us what you want',
            onAction: () => context.go('${Routes.browse}/buyer-lead'),
          );
        }
        return RefreshIndicator(
          color: AppColors.accent,
          onRefresh: () async => ref.invalidate(myBuyerLeadsProvider),
          child: ListView.separated(
            padding: const EdgeInsets.all(AppSpacing.lg),
            itemCount: items.length,
            separatorBuilder: (_, _) => const SizedBox(height: AppSpacing.md),
            itemBuilder: (_, i) {
              final l = items[i];
              return _RequestTile(
                title: '${l.listingType.label} in ${l.areaPreference}',
                subtitle: Fmt.budgetRange(l.budgetMin, l.budgetMax),
                body: l.sizePreference ?? l.notes ?? 'Looking to buy',
                date: l.createdAt,
                badge: StatusBadge.buyerLead(l.status),
                icon: Icons.search_rounded,
              );
            },
          ),
        );
      },
    );
  }
}

class _RequestTile extends StatelessWidget {
  const _RequestTile({
    required this.title,
    required this.subtitle,
    required this.body,
    required this.date,
    required this.badge,
    required this.icon,
    this.services = const [],
  });

  final String title;
  final String subtitle;
  final String body;
  final DateTime? date;
  final Widget badge;
  final IconData icon;
  final List<String> services;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.lg),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(icon, size: 20, color: AppColors.accentDark),
                const SizedBox(width: AppSpacing.sm),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: text.titleSmall),
                      const SizedBox(height: 2),
                      Text(subtitle,
                          style: text.bodySmall, maxLines: 1,
                          overflow: TextOverflow.ellipsis),
                    ],
                  ),
                ),
                badge,
              ],
            ),
            if (services.isNotEmpty) ...[
              const SizedBox(height: AppSpacing.md),
              ServiceChips(services: services),
            ],
            const SizedBox(height: AppSpacing.md),
            Text(body,
                style: text.bodyMedium, maxLines: 2, overflow: TextOverflow.ellipsis),
            const SizedBox(height: AppSpacing.sm),
            Text(Fmt.timeAgo(date),
                style: text.labelSmall?.copyWith(color: AppColors.mutedForeground)),
          ],
        ),
      ),
    );
  }
}
