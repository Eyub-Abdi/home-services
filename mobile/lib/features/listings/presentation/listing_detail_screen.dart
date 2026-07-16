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
import '../../../shared/widgets/network_photo.dart';
import '../../../shared/widgets/status_badge.dart';
import '../application/listings_providers.dart';

class ListingDetailScreen extends ConsumerWidget {
  const ListingDetailScreen({super.key, required this.listingId});

  final String listingId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(listingDetailProvider(listingId));
    return Scaffold(
      body: async.when(
        loading: () => const _DetailLoading(),
        error: (e, _) => Scaffold(
          appBar: AppBar(),
          body: AppErrorView(
            message: 'We couldn’t load this property.',
            onRetry: () => ref.invalidate(listingDetailProvider(listingId)),
          ),
        ),
        data: (listing) => _DetailBody(listing: listing),
      ),
      bottomNavigationBar: async.maybeWhen(
        data: (listing) => listing.status == ListingStatus.approved
            ? _ViewingBar(listing: listing)
            : null,
        orElse: () => null,
      ),
    );
  }
}

class _DetailBody extends StatelessWidget {
  const _DetailBody({required this.listing});

  final Listing listing;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return CustomScrollView(
      slivers: [
        SliverAppBar(
          expandedHeight: 280,
          pinned: true,
          backgroundColor: AppColors.primary,
          foregroundColor: Colors.white,
          flexibleSpace: FlexibleSpaceBar(
            background: _Gallery(listing: listing),
          ),
        ),
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.all(AppSpacing.xl),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    _Pill(text: listing.listingType.label),
                    const SizedBox(width: AppSpacing.sm),
                    if (listing.status != ListingStatus.approved)
                      StatusBadge.listing(listing.status),
                  ],
                ),
                const SizedBox(height: AppSpacing.md),
                Text(listing.title, style: text.headlineSmall),
                const SizedBox(height: AppSpacing.sm),
                Row(
                  children: [
                    const Icon(Icons.location_on_outlined,
                        size: 18, color: AppColors.mutedForeground),
                    const SizedBox(width: 4),
                    Text(listing.area, style: text.bodyMedium),
                  ],
                ),
                const SizedBox(height: AppSpacing.lg),
                Text(Fmt.price(listing.price),
                    style: text.displaySmall?.copyWith(color: AppColors.accentDark)),
                if (listing.priceNegotiable)
                  Text('Price negotiable',
                      style: text.bodySmall
                          ?.copyWith(color: AppColors.mutedForeground)),
                const SizedBox(height: AppSpacing.xl),
                _FactRow(
                    icon: Icons.straighten_rounded, label: 'Size', value: listing.size),
                _FactRow(
                    icon: Icons.sell_outlined,
                    label: 'Listed by',
                    value: listing.sellerType.label),
                const SizedBox(height: AppSpacing.xl),
                Text('About this property', style: text.titleSmall),
                const SizedBox(height: AppSpacing.sm),
                Text(listing.description,
                    style: text.bodyMedium
                        ?.copyWith(color: AppColors.foreground, height: 1.55)),
                const SizedBox(height: AppSpacing.xxl),
                Container(
                  padding: const EdgeInsets.all(AppSpacing.lg),
                  decoration: BoxDecoration(
                    color: AppColors.surfaceAlt,
                    borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.verified_user_outlined,
                          color: AppColors.success),
                      const SizedBox(width: AppSpacing.md),
                      Expanded(
                        child: Text(
                          'Request a viewing and the Zanzibar team will arrange it '
                          'with the seller for you.',
                          style: text.bodySmall,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 80),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _Gallery extends StatefulWidget {
  const _Gallery({required this.listing});
  final Listing listing;

  @override
  State<_Gallery> createState() => _GalleryState();
}

class _GalleryState extends State<_Gallery> {
  final _controller = PageController();
  int _page = 0;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final photos = widget.listing.photos;
    if (photos.isEmpty) {
      return NetworkPhoto(
        url: null,
        fallbackIcon: widget.listing.listingType == ListingType.land
            ? Icons.landscape_outlined
            : Icons.house_outlined,
      );
    }
    return Stack(
      fit: StackFit.expand,
      children: [
        PageView.builder(
          controller: _controller,
          onPageChanged: (i) => setState(() => _page = i),
          itemCount: photos.length,
          itemBuilder: (_, i) => NetworkPhoto(url: photos[i].url),
        ),
        if (photos.length > 1)
          Positioned(
            bottom: AppSpacing.md,
            left: 0,
            right: 0,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(photos.length, (i) {
                final active = i == _page;
                return AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  margin: const EdgeInsets.symmetric(horizontal: 3),
                  width: active ? 20 : 7,
                  height: 7,
                  decoration: BoxDecoration(
                    color: active ? AppColors.accent : Colors.white70,
                    borderRadius: BorderRadius.circular(AppSpacing.radiusPill),
                  ),
                );
              }),
            ),
          ),
      ],
    );
  }
}

class _Pill extends StatelessWidget {
  const _Pill({required this.text});
  final String text;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(
          horizontal: AppSpacing.md, vertical: AppSpacing.xs),
      decoration: BoxDecoration(
        color: AppColors.primary,
        borderRadius: BorderRadius.circular(AppSpacing.radiusPill),
      ),
      child: Text(text,
          style: Theme.of(context)
              .textTheme
              .labelSmall
              ?.copyWith(color: AppColors.onPrimary)),
    );
  }
}

class _FactRow extends StatelessWidget {
  const _FactRow({required this.icon, required this.label, required this.value});

  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.md),
      child: Row(
        children: [
          Icon(icon, size: 20, color: AppColors.mutedForeground),
          const SizedBox(width: AppSpacing.md),
          Text('$label:', style: text.bodyMedium?.copyWith(color: AppColors.mutedForeground)),
          const SizedBox(width: AppSpacing.sm),
          Expanded(
            child: Text(value,
                style: text.bodyMedium?.copyWith(fontWeight: FontWeight.w600)),
          ),
        ],
      ),
    );
  }
}

class _ViewingBar extends StatelessWidget {
  const _ViewingBar({required this.listing});
  final Listing listing;

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      minimum: const EdgeInsets.all(AppSpacing.lg),
      child: FilledButton.icon(
        onPressed: () => context.go(
            '${Routes.browse}/listing/${listing.id}/request-viewing'),
        icon: const Icon(Icons.event_available_outlined),
        label: const Text('Request a viewing'),
      ),
    );
  }
}

class _DetailLoading extends StatelessWidget {
  const _DetailLoading();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(),
      body: const Center(
        child: SizedBox(
          height: 26,
          width: 26,
          child: CircularProgressIndicator(strokeWidth: 2.6),
        ),
      ),
    );
  }
}
