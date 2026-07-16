import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/auth_token.dart';
import '../../../core/storage/secure_storage.dart';
import '../../../shared/models/enums.dart';
import '../../../shared/models/session_user.dart';
import '../data/auth_repository.dart';

/// Owns the authenticated session. `AsyncValue<SessionUser?>`:
/// - loading  → still restoring a stored session (splash)
/// - data(null) → signed out
/// - data(user) → signed in (role decides which shell to show)
class AuthController extends AsyncNotifier<SessionUser?> {
  @override
  Future<SessionUser?> build() async {
    final auth = ref.watch(authTokenProvider);
    // Let the network layer force a logout when the server rejects the token.
    auth.onUnauthorized = _handleUnauthorized;

    final storage = ref.watch(secureStorageProvider);
    final saved = await storage.readSession();
    if (saved == null) return null;

    auth.value = saved.token;
    final role = UserRole.parse(saved.role);
    try {
      return await ref.read(authRepositoryProvider).fetchMe(role);
    } catch (_) {
      // Stored token is stale/invalid — clear it and start signed out.
      auth.value = null;
      await storage.clear();
      return null;
    }
  }

  Future<void> customerLogin(String email, String password) async {
    final result = await ref
        .read(authRepositoryProvider)
        .customerLogin(email.trim(), password);
    await _persist(result);
  }

  Future<void> customerRegister({
    required String name,
    required String email,
    required String phone,
    required String password,
  }) async {
    final result = await ref.read(authRepositoryProvider).customerRegister(
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password: password,
        );
    await _persist(result);
  }

  Future<void> fundiLogin(String email, String password) async {
    final result =
        await ref.read(authRepositoryProvider).fundiLogin(email.trim(), password);
    await _persist(result);
  }

  Future<void> logout() async {
    ref.read(authTokenProvider).value = null;
    await ref.read(secureStorageProvider).clear();
    state = const AsyncData(null);
  }

  /// Reflect a profile edit in the session without a round-trip.
  void updateUser(SessionUser user) => state = AsyncData(user);

  Future<void> _persist(AuthResult result) async {
    ref.read(authTokenProvider).value = result.token;
    await ref.read(secureStorageProvider).saveSession(
          token: result.token,
          role: result.user.role.name,
        );
    state = AsyncData(result.user);
  }

  void _handleUnauthorized() {
    ref.read(authTokenProvider).value = null;
    ref.read(secureStorageProvider).clear();
    state = const AsyncData(null);
  }
}

final authControllerProvider =
    AsyncNotifierProvider<AuthController, SessionUser?>(AuthController.new);

/// Convenience: the signed-in user (or null), ignoring the loading phase.
final currentUserProvider = Provider<SessionUser?>(
  (ref) => ref.watch(authControllerProvider).valueOrNull,
);
