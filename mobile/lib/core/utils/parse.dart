import '../config/env.dart';

/// Small, defensive JSON parsing helpers used across the models. They never
/// throw on unexpected shapes — a malformed field degrades gracefully.
class Parse {
  const Parse._();

  static double toDouble(Object? v, [double fallback = 0]) {
    if (v is num) return v.toDouble();
    if (v is String) return double.tryParse(v) ?? fallback;
    return fallback;
  }

  static double? toDoubleOrNull(Object? v) {
    if (v is num) return v.toDouble();
    if (v is String) return double.tryParse(v);
    return null;
  }

  static int toInt(Object? v, [int fallback = 0]) {
    if (v is num) return v.toInt();
    if (v is String) return int.tryParse(v) ?? fallback;
    return fallback;
  }

  static DateTime? toDate(Object? v) {
    if (v is String) return DateTime.tryParse(v)?.toLocal();
    return null;
  }

  /// Photo URLs come back absolute from the backend, built from its
  /// `PUBLIC_BASE_URL` (often `http://localhost:3001`). On a device/emulator
  /// `localhost` won't resolve to the dev host, so rewrite it to the same
  /// origin the app is actually talking to.
  static String? mediaUrl(Object? v) {
    if (v is! String || v.isEmpty) return null;
    final origin = Uri.parse(Env.uploadsOrigin);
    final u = Uri.tryParse(v);
    if (u == null) return v;
    if (u.host == 'localhost' || u.host == '127.0.0.1') {
      return u.replace(scheme: origin.scheme, host: origin.host, port: origin.port).toString();
    }
    return v;
  }
}
