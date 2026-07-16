import 'package:flutter_riverpod/flutter_riverpod.dart';

/// In-memory holder for the current access token, read synchronously by the
/// Dio interceptor on every request. The auth controller keeps this in sync
/// with secure storage. [onUnauthorized] lets the network layer notify the
/// session when the server rejects the token (401) so it can force a logout.
class AuthToken {
  String? value;
  void Function()? onUnauthorized;
}

final authTokenProvider = Provider<AuthToken>((ref) => AuthToken());
