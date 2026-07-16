import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/network/dio_client.dart';
import '../../../shared/models/enums.dart';
import '../../../shared/models/fundi.dart';
import '../../../shared/models/paginated.dart';
import '../../../shared/models/service_item.dart';

/// Read-only access to the public (verified) fundi directory.
class FundisRepository {
  FundisRepository(this._dio);

  final Dio _dio;

  Future<Paginated<Fundi>> list({
    int page = 1,
    int pageSize = 12,
    String? search,
    Trade? trade,
    String? area,
    String? service,
  }) async {
    try {
      final res = await _dio.get('/public/fundis', queryParameters: {
        'page': page,
        'pageSize': pageSize,
        if (search != null && search.isNotEmpty) 'search': search,
        if (trade != null) 'trade': trade.wire,
        if (area != null && area.isNotEmpty) 'area': area,
        if (service != null && service.isNotEmpty) 'service': service,
      });
      return Paginated.fromJson(
          (res.data as Map).cast<String, dynamic>(), Fundi.fromJson);
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  /// Distinct services offered across verified fundis (service-first browse).
  Future<List<ServiceItem>> listServices() async {
    try {
      final res = await _dio.get('/public/services');
      return (res.data as List)
          .whereType<Map>()
          .map((e) => ServiceItem.fromJson(e.cast<String, dynamic>()))
          .toList();
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  Future<Fundi> getById(String id) async {
    try {
      final res = await _dio.get('/public/fundis/$id');
      return Fundi.fromJson((res.data as Map).cast<String, dynamic>());
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }
}

final fundisRepositoryProvider = Provider<FundisRepository>(
  (ref) => FundisRepository(ref.watch(dioProvider)),
);
