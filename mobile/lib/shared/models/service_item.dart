import 'enums.dart';

/// An aggregated service offered across verified fundis, for the service-first
/// browse. `count` is how many fundis provide it; `trades` are the trades it
/// spans (used to pick a representative icon).
class ServiceItem {
  const ServiceItem({
    required this.name,
    required this.count,
    required this.trades,
  });

  final String name;
  final int count;
  final List<Trade> trades;

  factory ServiceItem.fromJson(Map<String, dynamic> json) => ServiceItem(
        name: json['name'] as String? ?? '',
        count: (json['count'] as num?)?.toInt() ?? 0,
        trades: (json['trades'] as List? ?? const [])
            .whereType<String>()
            .map(Trade.parse)
            .toList(),
      );
}
