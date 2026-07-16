import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../shared/models/fundi.dart';
import '../../../shared/models/service_item.dart';
import '../data/fundis_repository.dart';

/// The service catalogue (aggregated from verified fundis) for the browse tab.
final servicesListProvider = FutureProvider.autoDispose<List<ServiceItem>>(
    (ref) => ref.watch(fundisRepositoryProvider).listServices());

/// The verified fundis that offer a given service.
final fundisByServiceProvider =
    FutureProvider.autoDispose.family<List<Fundi>, String>((ref, service) async {
  final res = await ref
      .watch(fundisRepositoryProvider)
      .list(service: service, pageSize: 50);
  return res.data;
});

/// A single fundi's public profile.
final fundiDetailProvider =
    FutureProvider.autoDispose.family<Fundi, String>((ref, id) {
  return ref.watch(fundisRepositoryProvider).getById(id);
});
