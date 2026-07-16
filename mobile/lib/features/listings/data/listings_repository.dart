import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/network/dio_client.dart';
import '../../../shared/models/enums.dart';
import '../../../shared/models/listing.dart';
import '../../../shared/models/paginated.dart';

/// Read-only access to the public (approved) property listings.
class ListingsRepository {
  ListingsRepository(this._dio);

  final Dio _dio;

  Future<Paginated<Listing>> list({
    int page = 1,
    int pageSize = 12,
    String? search,
    ListingType? type,
    String? area,
  }) async {
    try {
      final res = await _dio.get('/public/listings', queryParameters: {
        'page': page,
        'pageSize': pageSize,
        if (search != null && search.isNotEmpty) 'search': search,
        if (type != null) 'listingType': type.name,
        if (area != null && area.isNotEmpty) 'area': area,
      });
      return Paginated.fromJson(
          (res.data as Map).cast<String, dynamic>(), Listing.fromJson);
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  Future<Listing> getById(String id) async {
    try {
      final res = await _dio.get('/public/listings/$id');
      return Listing.fromJson((res.data as Map).cast<String, dynamic>());
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }
}

final listingsRepositoryProvider = Provider<ListingsRepository>(
  (ref) => ListingsRepository(ref.watch(dioProvider)),
);
