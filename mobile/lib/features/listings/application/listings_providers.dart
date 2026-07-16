import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../shared/models/enums.dart';
import '../../../shared/models/listing.dart';
import '../../../shared/models/paged_state.dart';
import '../data/listings_repository.dart';

/// Active browse filters for property listings.
class ListingsFilter {
  const ListingsFilter({this.search = '', this.type, this.area = ''});

  final String search;
  final ListingType? type;
  final String area;

  ListingsFilter copyWith({String? search, Object? type = _unset, String? area}) =>
      ListingsFilter(
        search: search ?? this.search,
        type: type == _unset ? this.type : type as ListingType?,
        area: area ?? this.area,
      );

  bool get isActive => search.isNotEmpty || type != null || area.isNotEmpty;
}

const _unset = Object();

final listingsFilterProvider =
    StateProvider<ListingsFilter>((ref) => const ListingsFilter());

/// Paginated, filterable listings feed with infinite scroll.
class ListingsController extends AutoDisposeAsyncNotifier<PagedState<Listing>> {
  static const _pageSize = 12;

  @override
  Future<PagedState<Listing>> build() async {
    // Rebuild whenever the filter changes.
    final filter = ref.watch(listingsFilterProvider);
    final res = await ref.read(listingsRepositoryProvider).list(
          page: 1,
          pageSize: _pageSize,
          search: filter.search,
          type: filter.type,
          area: filter.area,
        );
    return PagedState<Listing>(
      items: res.data,
      page: res.page,
      hasMore: res.hasNextPage,
      total: res.total,
    );
  }

  Future<void> loadMore() async {
    final current = state.valueOrNull;
    if (current == null || !current.hasMore || current.loadingMore) return;
    state = AsyncData(current.copyWith(loadingMore: true));

    final filter = ref.read(listingsFilterProvider);
    try {
      final res = await ref.read(listingsRepositoryProvider).list(
            page: current.page + 1,
            pageSize: _pageSize,
            search: filter.search,
            type: filter.type,
            area: filter.area,
          );
      state = AsyncData(current.copyWith(
        items: [...current.items, ...res.data],
        page: res.page,
        hasMore: res.hasNextPage,
        loadingMore: false,
      ));
    } catch (_) {
      state = AsyncData(current.copyWith(loadingMore: false));
    }
  }

  Future<void> refresh() => ref.refresh(listingsControllerProvider.future);
}

final listingsControllerProvider =
    AutoDisposeAsyncNotifierProvider<ListingsController, PagedState<Listing>>(
        ListingsController.new);

/// Single listing detail.
final listingDetailProvider =
    FutureProvider.autoDispose.family<Listing, String>((ref, id) {
  return ref.watch(listingsRepositoryProvider).getById(id);
});
