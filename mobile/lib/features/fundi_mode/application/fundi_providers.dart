import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../shared/models/enums.dart';
import '../../../shared/models/fundi.dart';
import '../../../shared/models/fundi_request.dart';
import '../data/fundi_repository.dart';

/// All requests assigned to the signed-in fundi (any status), newest first.
final fundiRequestsProvider =
    FutureProvider.autoDispose<List<FundiRequest>>(
        (ref) => ref.watch(fundiRepositoryProvider).requests());

/// The fundi's own profile record.
final fundiProfileProvider = FutureProvider.autoDispose<Fundi>(
    (ref) => ref.watch(fundiRepositoryProvider).profile());

/// Buckets the requests for the three job tabs.
class FundiJobBuckets {
  const FundiJobBuckets(this.incoming, this.active, this.history);
  final List<FundiRequest> incoming; // pending
  final List<FundiRequest> active; // accepted
  final List<FundiRequest> history; // completed / rejected / cancelled
}

final fundiJobBucketsProvider = Provider.autoDispose<AsyncValue<FundiJobBuckets>>((ref) {
  return ref.watch(fundiRequestsProvider).whenData((all) {
    return FundiJobBuckets(
      all.where((r) => r.status == FundiRequestStatus.pending).toList(),
      all.where((r) => r.status == FundiRequestStatus.accepted).toList(),
      all
          .where((r) => r.status == FundiRequestStatus.completed ||
              r.status == FundiRequestStatus.rejected ||
              r.status == FundiRequestStatus.cancelled)
          .toList(),
    );
  });
});
