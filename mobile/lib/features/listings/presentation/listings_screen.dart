import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/router/app_router.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/models/enums.dart';
import '../../../shared/models/listing.dart';
import '../../../shared/widgets/app_states.dart';
import '../../../shared/widgets/async_value_view.dart';
import '../../../shared/widgets/network_photo.dart';
import '../../../shared/widgets/status_badge.dart';
import '../application/listings_providers.dart';

class ListingsScreen extends ConsumerStatefulWidget {
  const ListingsScreen({super.key});

  @override
  ConsumerState<ListingsScreen> createState() => _ListingsScreenState();
}

class _ListingsScreenState extends ConsumerState<ListingsScreen> {
  final _scroll = ScrollController();
  final _searchCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _scroll.addListener(() {
      if (_scroll.position.pixels >= _scroll.position.maxScrollExtent - 320) {
        ref.read(listingsControllerProvider.notifier).loadMore();
      }
    });
  }

  @override
  void dispose() {
    _scroll.dispose();
    _searchCtrl.dispose();
    super.dispose();
  }

  void _setType(ListingType? type) {
    final f = ref.read(listingsFilterProvider);
    ref.read(listingsFilterProvider.notifier).state = f.copyWith(type: type);
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(listingsControllerProvider);
    final filter = ref.watch(listingsFilterProvider);
    final text = Theme.of(context).textTheme;

    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(
                  AppSpacing.lg, AppSpacing.lg, AppSpacing.lg, AppSpacing.sm),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('Property for sale', style: text.headlineSmall),
                            const SizedBox(height: AppSpacing.xs),
                            Text('Verified land & houses across Zanzibar.',
                                style: text.bodySmall),
                          ],
                        ),
                      ),
                      IconButton(
                        onPressed: () => context.go('${Routes.browse}/buyer-lead'),
                        style: IconButton.styleFrom(
                          backgroundColor: AppColors.surfaceAlt,
                          foregroundColor: AppColors.accentDark,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
                            side: const BorderSide(color: AppColors.border),
                          ),
                          padding: const EdgeInsets.all(AppSpacing.md),
                        ),
                        icon: const Icon(Icons.saved_search_rounded),
                        tooltip: 'Tell us what you’re looking for',
                      ),
                    ],
                  ),
                  const SizedBox(height: AppSpacing.md),
                  TextField(
                    controller: _searchCtrl,
                    textInputAction: TextInputAction.search,
                    onSubmitted: (v) {
                      final f = ref.read(listingsFilterProvider);
                      ref.read(listingsFilterProvider.notifier).state =
                          f.copyWith(search: v.trim());
                    },
                    decoration: InputDecoration(
                      hintText: 'Search area, title…',
                      prefixIcon: const Icon(Icons.search_rounded),
                      suffixIcon: filter.search.isNotEmpty
                          ? IconButton(
                              icon: const Icon(Icons.close_rounded),
                              onPressed: () {
                                _searchCtrl.clear();
                                final f = ref.read(listingsFilterProvider);
                                ref.read(listingsFilterProvider.notifier).state =
                                    f.copyWith(search: '');
                              },
                            )
                          : null,
                      contentPadding:
                          const EdgeInsets.symmetric(vertical: 0, horizontal: 16),
                    ),
                  ),
                  const SizedBox(height: AppSpacing.md),
                  Row(
                    children: [
                      _TypeChip(
                        label: 'All',
                        selected: filter.type == null,
                        onTap: () => _setType(null),
                      ),
                      const SizedBox(width: AppSpacing.sm),
                      _TypeChip(
                        label: 'Land',
                        selected: filter.type == ListingType.land,
                        onTap: () => _setType(ListingType.land),
                      ),
                      const SizedBox(width: AppSpacing.sm),
                      _TypeChip(
                        label: 'Houses',
                        selected: filter.type == ListingType.house,
                        onTap: () => _setType(ListingType.house),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            Expanded(
              child: AsyncValueView<dynamic>(
                value: state,
                onRetry: () => ref.invalidate(listingsControllerProvider),
                data: (paged) {
                  if (paged.items.isEmpty) {
                    return AppEmptyState(
                      icon: Icons.home_work_outlined,
                      title: 'No properties found',
                      message: filter.isActive
                          ? 'Try clearing your search or filters.'
                          : 'New listings appear here as our team adds them.',
                    );
                  }
                  return RefreshIndicator(
                    color: AppColors.accent,
                    onRefresh: () =>
                        ref.read(listingsControllerProvider.notifier).refresh(),
                    child: ListView.separated(
                      controller: _scroll,
                      padding: const EdgeInsets.fromLTRB(AppSpacing.lg,
                          AppSpacing.sm, AppSpacing.lg, AppSpacing.xxl),
                      itemCount: paged.items.length + (paged.hasMore ? 1 : 0),
                      separatorBuilder: (_, _) =>
                          const SizedBox(height: AppSpacing.md),
                      itemBuilder: (context, i) {
                        if (i >= paged.items.length) {
                          return const Padding(
                            padding: EdgeInsets.all(AppSpacing.lg),
                            child: Center(
                                child: SizedBox(
                                    height: 22,
                                    width: 22,
                                    child: CircularProgressIndicator(
                                        strokeWidth: 2.4))),
                          );
                        }
                        return _ListingCard(listing: paged.items[i]);
                      },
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

class _TypeChip extends StatelessWidget {
  const _TypeChip({required this.label, required this.selected, required this.onTap});

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return ChoiceChip(
      label: Text(label),
      selected: selected,
      onSelected: (_) => onTap(),
      showCheckmark: false,
      labelStyle: Theme.of(context).textTheme.labelMedium?.copyWith(
            color: selected ? AppColors.onPrimary : AppColors.foreground,
            fontWeight: FontWeight.w600,
          ),
    );
  }
}

class _ListingCard extends StatelessWidget {
  const _ListingCard({required this.listing});

  final Listing listing;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.go('${Routes.browse}/listing/${listing.id}'),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            AspectRatio(
              aspectRatio: 16 / 10,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  NetworkPhoto(
                    url: listing.coverUrl,
                    fallbackIcon: listing.listingType == ListingType.land
                        ? Icons.landscape_outlined
                        : Icons.house_outlined,
                  ),
                  Positioned(
                    top: AppSpacing.md,
                    left: AppSpacing.md,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: AppSpacing.md, vertical: AppSpacing.xs),
                      decoration: BoxDecoration(
                        color: AppColors.primary.withValues(alpha: 0.9),
                        borderRadius:
                            BorderRadius.circular(AppSpacing.radiusPill),
                      ),
                      child: Text(listing.listingType.label,
                          style: text.labelSmall
                              ?.copyWith(color: AppColors.onPrimary)),
                    ),
                  ),
                  if (listing.status == ListingStatus.sold)
                    Positioned(
                      top: AppSpacing.md,
                      right: AppSpacing.md,
                      child: StatusBadge.listing(listing.status),
                    ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(AppSpacing.md),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(listing.title,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: text.titleSmall),
                  const SizedBox(height: AppSpacing.xs),
                  Row(
                    children: [
                      const Icon(Icons.location_on_outlined,
                          size: 15, color: AppColors.mutedForeground),
                      const SizedBox(width: 4),
                      Text(listing.area, style: text.bodySmall),
                      const Spacer(),
                      Text(listing.size,
                          style: text.bodySmall, overflow: TextOverflow.ellipsis),
                    ],
                  ),
                  const SizedBox(height: AppSpacing.sm),
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.baseline,
                    textBaseline: TextBaseline.alphabetic,
                    children: [
                      Text(Fmt.price(listing.price),
                          style: text.titleSmall?.copyWith(
                              color: AppColors.accentDark,
                              fontWeight: FontWeight.w700)),
                      const SizedBox(width: AppSpacing.sm),
                      if (listing.priceNegotiable)
                        Text('· negotiable',
                            style: text.bodySmall
                                ?.copyWith(color: AppColors.mutedForeground)),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
