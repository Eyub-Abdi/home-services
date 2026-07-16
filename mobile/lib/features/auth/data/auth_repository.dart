import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/network/dio_client.dart';
import '../../../shared/models/enums.dart';
import '../../../shared/models/session_user.dart';

/// The result of a successful login/register: a token plus the resolved user.
typedef AuthResult = ({String token, SessionUser user});

/// All auth HTTP calls. Pure networking — token persistence and session state
/// live in the auth controller.
class AuthRepository {
  AuthRepository(this._dio);

  final Dio _dio;

  Future<AuthResult> customerLogin(String email, String password) =>
      _authCall('/auth/customer/login', {'email': email, 'password': password},
          UserRole.customer);

  Future<AuthResult> customerRegister({
    required String name,
    required String email,
    required String phone,
    required String password,
  }) =>
      _authCall(
          '/auth/customer/register',
          {'name': name, 'email': email, 'phone': phone, 'password': password},
          UserRole.customer);

  Future<AuthResult> fundiLogin(String email, String password) =>
      _authCall('/auth/fundi/login', {'email': email, 'password': password},
          UserRole.fundi);

  /// Re-fetch the current principal (used on app start to validate a stored token).
  Future<SessionUser> fetchMe(UserRole role) async {
    try {
      final path = role == UserRole.customer ? '/auth/customer/me' : '/auth/fundi/me';
      final res = await _dio.get(path);
      final json = (res.data as Map).cast<String, dynamic>();
      return role == UserRole.customer
          ? SessionUser.customer(json)
          : SessionUser.fundi(json);
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  Future<SessionUser> updateCustomerProfile({String? name, String? phone}) async {
    try {
      final res = await _dio.patch('/auth/customer/me', data: {
        if (name != null) 'name': name,
        if (phone != null) 'phone': phone,
      });
      return SessionUser.customer((res.data as Map).cast<String, dynamic>());
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  Future<void> changePassword({
    required UserRole role,
    required String currentPassword,
    required String newPassword,
  }) async {
    try {
      final path = role == UserRole.customer
          ? '/auth/customer/change-password'
          : '/auth/fundi/change-password';
      await _dio.post(path, data: {
        'currentPassword': currentPassword,
        'newPassword': newPassword,
      });
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  Future<AuthResult> _authCall(
      String path, Map<String, dynamic> body, UserRole role) async {
    try {
      final res = await _dio.post(path, data: body);
      final data = (res.data as Map).cast<String, dynamic>();
      final token = data['accessToken'] as String;
      final userJson = (data['user'] as Map).cast<String, dynamic>();
      final user = role == UserRole.customer
          ? SessionUser.customer(userJson)
          : SessionUser.fundi(userJson);
      return (token: token, user: user);
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }
}

final authRepositoryProvider = Provider<AuthRepository>(
  (ref) => AuthRepository(ref.watch(dioProvider)),
);
