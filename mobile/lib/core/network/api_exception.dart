import 'package:dio/dio.dart';

/// A normalized error surfaced to the UI.
///
/// The NestJS backend returns a consistent envelope:
/// `{ statusCode, error, message, details?, path, timestamp }`.
/// This turns any Dio failure (including no-connection) into one friendly
/// [message] plus optional field-level [details].
class ApiException implements Exception {
  ApiException(this.message, {this.statusCode, this.details = const []});

  final String message;
  final int? statusCode;
  final List<String> details;

  bool get isUnauthorized => statusCode == 401;
  bool get isForbidden => statusCode == 403;

  factory ApiException.fromDio(DioException e) {
    // Connection-level problems never reach the server.
    switch (e.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return ApiException('The connection timed out. Please try again.');
      case DioExceptionType.connectionError:
        return ApiException(
          'Can’t reach the server. Check your connection and try again.',
        );
      default:
        break;
    }

    final response = e.response;
    final status = response?.statusCode;
    final data = response?.data;

    if (data is Map) {
      final rawMessage = data['message'];
      final message = rawMessage is String
          ? rawMessage
          : 'Something went wrong. Please try again.';
      final rawDetails = data['details'];
      final details = rawDetails is List
          ? rawDetails.map((d) => d.toString()).toList()
          : <String>[];
      return ApiException(message, statusCode: status, details: details);
    }

    return ApiException(
      'Something went wrong. Please try again.',
      statusCode: status,
    );
  }

  @override
  String toString() => message;
}
