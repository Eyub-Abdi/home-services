import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/network/api_exception.dart';
import 'app_states.dart';
import 'loading_skeleton.dart';

/// Renders an [AsyncValue] with consistent loading / error / data states so
/// every screen honours "never a blank screen, never a silent failure"
/// without repeating the boilerplate.
class AsyncValueView<T> extends StatelessWidget {
  const AsyncValueView({
    super.key,
    required this.value,
    required this.data,
    this.onRetry,
    this.loading,
  });

  final AsyncValue<T> value;
  final Widget Function(T data) data;
  final VoidCallback? onRetry;
  final Widget? loading;

  @override
  Widget build(BuildContext context) {
    return value.when(
      skipLoadingOnRefresh: false,
      data: data,
      loading: () => loading ?? const ListSkeleton(),
      error: (err, _) => AppErrorView(
        message: err is ApiException
            ? err.message
            : 'Please check your connection and try again.',
        onRetry: onRetry,
      ),
    );
  }
}
