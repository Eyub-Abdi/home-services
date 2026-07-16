/// Accumulated state for an infinitely-scrolling, filtered list.
class PagedState<T> {
  const PagedState({
    this.items = const [],
    this.page = 1,
    this.hasMore = false,
    this.loadingMore = false,
    this.total = 0,
  });

  final List<T> items;
  final int page;
  final bool hasMore;
  final bool loadingMore;
  final int total;

  PagedState<T> copyWith({
    List<T>? items,
    int? page,
    bool? hasMore,
    bool? loadingMore,
    int? total,
  }) =>
      PagedState<T>(
        items: items ?? this.items,
        page: page ?? this.page,
        hasMore: hasMore ?? this.hasMore,
        loadingMore: loadingMore ?? this.loadingMore,
        total: total ?? this.total,
      );
}
