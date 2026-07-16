import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/network/dio_client.dart';
import '../../../shared/models/buyer_lead.dart';
import '../../../shared/models/enums.dart';
import '../../../shared/models/fundi_request.dart';
import '../../../shared/models/viewing_request.dart';

/// All customer-scoped `/me` actions: submitting requests/leads and listing
/// the customer's own submissions.
class CustomerRepository {
  CustomerRepository(this._dio);

  final Dio _dio;

  // ── Create ──────────────────────────────────────────────────────────────
  Future<FundiRequest> requestFundi({
    required String fundiId,
    required String area,
    required String description,
    List<String> services = const [],
  }) =>
      _post(
          '/me/fundi-requests',
          {
            'fundiId': fundiId,
            'area': area,
            'description': description,
            if (services.isNotEmpty) 'services': services,
          },
          FundiRequest.fromJson);

  Future<ViewingRequest> requestViewing({
    required String listingId,
    required DateTime preferredDate,
    String? notes,
  }) =>
      _post(
          '/me/viewing-requests',
          {
            'listingId': listingId,
            'preferredDate': preferredDate.toUtc().toIso8601String(),
            if (notes != null && notes.isNotEmpty) 'notes': notes,
          },
          ViewingRequest.fromJson);

  Future<BuyerLead> submitBuyerLead({
    required ListingType listingType,
    required String areaPreference,
    double? budgetMin,
    double? budgetMax,
    String? sizePreference,
    String? notes,
  }) =>
      _post(
          '/me/buyer-leads',
          {
            'listingType': listingType.name,
            'areaPreference': areaPreference,
            if (budgetMin != null) 'budgetMin': budgetMin,
            if (budgetMax != null) 'budgetMax': budgetMax,
            if (sizePreference != null && sizePreference.isNotEmpty)
              'sizePreference': sizePreference,
            if (notes != null && notes.isNotEmpty) 'notes': notes,
          },
          BuyerLead.fromJson);

  // ── List own ────────────────────────────────────────────────────────────
  Future<List<FundiRequest>> myFundiRequests() =>
      _list('/me/fundi-requests', FundiRequest.fromJson);

  Future<List<ViewingRequest>> myViewingRequests() =>
      _list('/me/viewing-requests', ViewingRequest.fromJson);

  Future<List<BuyerLead>> myBuyerLeads() =>
      _list('/me/buyer-leads', BuyerLead.fromJson);

  Future<T> _post<T>(String path, Map<String, dynamic> body,
      T Function(Map<String, dynamic>) fromJson) async {
    try {
      final res = await _dio.post(path, data: body);
      return fromJson((res.data as Map).cast<String, dynamic>());
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  Future<List<T>> _list<T>(
      String path, T Function(Map<String, dynamic>) fromJson) async {
    try {
      final res = await _dio.get(path);
      return (res.data as List)
          .whereType<Map>()
          .map((e) => fromJson(e.cast<String, dynamic>()))
          .toList();
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }
}

final customerRepositoryProvider = Provider<CustomerRepository>(
  (ref) => CustomerRepository(ref.watch(dioProvider)),
);

// Lists of the customer's own submissions (auto-refreshable).
final myFundiRequestsProvider = FutureProvider.autoDispose<List<FundiRequest>>(
    (ref) => ref.watch(customerRepositoryProvider).myFundiRequests());

final myViewingRequestsProvider =
    FutureProvider.autoDispose<List<ViewingRequest>>(
        (ref) => ref.watch(customerRepositoryProvider).myViewingRequests());

final myBuyerLeadsProvider = FutureProvider.autoDispose<List<BuyerLead>>(
    (ref) => ref.watch(customerRepositoryProvider).myBuyerLeads());
