import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/network/dio_client.dart';
import '../../../shared/models/enums.dart';
import '../../../shared/models/fundi.dart';
import '../../../shared/models/fundi_request.dart';

/// Fundi-scoped calls: the jobs assigned to me, responding to them, and my
/// own (limited) profile.
class FundiRepository {
  FundiRepository(this._dio);

  final Dio _dio;

  Future<List<FundiRequest>> requests({FundiRequestStatus? status}) async {
    try {
      final res = await _dio.get('/fundi/requests', queryParameters: {
        if (status != null) 'status': status.name,
      });
      return (res.data as List)
          .whereType<Map>()
          .map((e) => FundiRequest.fromJson(e.cast<String, dynamic>()))
          .toList();
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  Future<FundiRequest> respond(String id, FundiRequestStatus status) async {
    try {
      final res = await _dio.patch('/fundi/requests/$id', data: {'status': status.name});
      return FundiRequest.fromJson((res.data as Map).cast<String, dynamic>());
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  Future<Fundi> profile() async {
    try {
      final res = await _dio.get('/fundi/profile');
      return Fundi.fromJson((res.data as Map).cast<String, dynamic>());
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  Future<Fundi> updateProfile({
    String? phone,
    String? notes,
    List<String>? services,
  }) async {
    try {
      final res = await _dio.patch('/fundi/profile', data: {
        if (phone != null) 'phone': phone,
        if (notes != null) 'notes': notes,
        if (services != null) 'services': services,
      });
      return Fundi.fromJson((res.data as Map).cast<String, dynamic>());
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }
}

final fundiRepositoryProvider = Provider<FundiRepository>(
  (ref) => FundiRepository(ref.watch(dioProvider)),
);
