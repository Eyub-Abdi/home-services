import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../config/env.dart';
import 'auth_token.dart';

/// Configured [Dio] instance for the whole app: base URL, JSON headers, sane
/// timeouts, a bearer-token injector, and a 401 hook that triggers logout.
final dioProvider = Provider<Dio>((ref) {
  final auth = ref.watch(authTokenProvider);

  final dio = Dio(
    BaseOptions(
      baseUrl: Env.apiBaseUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 20),
      contentType: Headers.jsonContentType,
      responseType: ResponseType.json,
      // We handle non-2xx ourselves via ApiException, but let Dio throw so the
      // repositories can catch and normalize.
      validateStatus: (status) => status != null && status >= 200 && status < 300,
    ),
  );

  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) {
        final token = auth.value;
        if (token != null && token.isNotEmpty) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        handler.next(options);
      },
      onError: (error, handler) {
        if (error.response?.statusCode == 401) {
          // Token expired or revoked — drop the session.
          auth.onUnauthorized?.call();
        }
        handler.next(error);
      },
    ),
  );

  return dio;
});
