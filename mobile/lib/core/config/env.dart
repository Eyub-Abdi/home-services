/// Compile-time environment configuration.
///
/// Override the API base URL at build/run time, e.g.
/// `flutter run --dart-define=API_BASE_URL=http://192.168.1.20:3001/api`.
///
/// Defaults target the Android emulator, where `10.0.2.2` maps to the host
/// machine's `localhost`. For a physical device use your machine's LAN IP.
class Env {
  const Env._();

  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:3001/api',
  );

  /// Base origin used to resolve relative `/uploads/...` photo paths, derived
  /// from [apiBaseUrl] by stripping the trailing `/api`.
  static String get uploadsOrigin {
    final uri = Uri.parse(apiBaseUrl);
    return '${uri.scheme}://${uri.authority}';
  }
}
