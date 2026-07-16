import 'package:intl/intl.dart';

/// Shared display formatting: prices in Tanzanian Shillings, dates, and
/// relative "time ago" labels. Prices use grouped digits and no decimals
/// (property values are large, round figures).
class Fmt {
  const Fmt._();

  static final _price = NumberFormat.decimalPattern('en');
  static final _dateFull = DateFormat('d MMM yyyy');
  static final _dateTime = DateFormat('d MMM yyyy, h:mm a');

  static String price(double value) => 'TZS ${_price.format(value)}';

  /// Compact price for tight spaces: TZS 185M / 74.5M / 620K.
  static String priceCompact(double value) {
    if (value >= 1e9) return 'TZS ${_trim(value / 1e9)}B';
    if (value >= 1e6) return 'TZS ${_trim(value / 1e6)}M';
    if (value >= 1e3) return 'TZS ${_trim(value / 1e3)}K';
    return 'TZS ${value.toStringAsFixed(0)}';
  }

  static String _trim(double v) {
    final s = v.toStringAsFixed(1);
    return s.endsWith('.0') ? s.substring(0, s.length - 2) : s;
  }

  static String date(DateTime? d) => d == null ? '—' : _dateFull.format(d);
  static String dateTime(DateTime? d) => d == null ? '—' : _dateTime.format(d);

  static String timeAgo(DateTime? d) {
    if (d == null) return '';
    final diff = DateTime.now().difference(d);
    if (diff.inSeconds < 60) return 'just now';
    if (diff.inMinutes < 60) return '${diff.inMinutes}m ago';
    if (diff.inHours < 24) return '${diff.inHours}h ago';
    if (diff.inDays < 7) return '${diff.inDays}d ago';
    return _dateFull.format(d);
  }

  static String budgetRange(double? min, double? max) {
    if (min == null && max == null) return 'Any budget';
    if (min != null && max != null) {
      return '${priceCompact(min)} – ${priceCompact(max)}';
    }
    if (max != null) return 'Up to ${priceCompact(max)}';
    return 'From ${priceCompact(min!)}';
  }
}
