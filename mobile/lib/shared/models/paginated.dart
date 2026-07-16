/// Generic wrapper for the backend's paginated list envelope:
/// `{ data: [...], meta: { page, pageSize, total, totalPages, hasNextPage, ... } }`.
class Paginated<T> {
  const Paginated({
    required this.data,
    required this.page,
    required this.totalPages,
    required this.total,
    required this.hasNextPage,
  });

  final List<T> data;
  final int page;
  final int totalPages;
  final int total;
  final bool hasNextPage;

  factory Paginated.fromJson(
    Map<String, dynamic> json,
    T Function(Map<String, dynamic>) fromItem,
  ) {
    final rawData = (json['data'] as List? ?? const []);
    final meta = (json['meta'] as Map?)?.cast<String, dynamic>() ?? const {};
    return Paginated(
      data: rawData
          .whereType<Map>()
          .map((e) => fromItem(e.cast<String, dynamic>()))
          .toList(),
      page: (meta['page'] as num?)?.toInt() ?? 1,
      totalPages: (meta['totalPages'] as num?)?.toInt() ?? 1,
      total: (meta['total'] as num?)?.toInt() ?? rawData.length,
      hasNextPage: meta['hasNextPage'] as bool? ?? false,
    );
  }
}
