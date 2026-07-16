import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/utils/feedback.dart';
import '../../../core/utils/formatters.dart';
import '../../../features/auth/application/auth_controller.dart';
import '../../../shared/models/enums.dart';
import '../../../shared/models/fundi_request.dart';
import '../../../shared/widgets/app_states.dart';
import '../../../shared/widgets/async_value_view.dart';
import '../../../shared/widgets/service_chips.dart';
import '../../../shared/widgets/status_badge.dart';
import '../application/fundi_providers.dart';
import '../data/fundi_repository.dart';

class FundiJobsScreen extends ConsumerWidget {
  const FundiJobsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(currentUserProvider);
    final buckets = ref.watch(fundiJobBucketsProvider);

    return DefaultTabController(
      length: 3,
      child: Scaffold(
        appBar: AppBar(
          automaticallyImplyLeading: false,
          title: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Jobs'),
              if (user != null)
                Text('Hi, ${user.name.split(' ').first}',
                    style: Theme.of(context).textTheme.bodySmall),
            ],
          ),
          bottom: TabBar(
            labelColor: AppColors.accentDark,
            unselectedLabelColor: AppColors.mutedForeground,
            indicatorColor: AppColors.accent,
            tabs: [
              _CountTab(label: 'Incoming', count: buckets.valueOrNull?.incoming.length),
              _CountTab(label: 'Active', count: buckets.valueOrNull?.active.length),
              const Tab(text: 'History'),
            ],
          ),
        ),
        body: AsyncValueView<FundiJobBuckets>(
          value: buckets,
          onRetry: () => ref.invalidate(fundiRequestsProvider),
          data: (b) => TabBarView(
            children: [
              _JobList(
                jobs: b.incoming,
                emptyIcon: Icons.inbox_outlined,
                emptyTitle: 'No new requests',
                emptyMessage: 'New job requests from customers will appear here.',
                variant: _JobVariant.incoming,
              ),
              _JobList(
                jobs: b.active,
                emptyIcon: Icons.build_outlined,
                emptyTitle: 'No active jobs',
                emptyMessage: 'Jobs you accept will show here until completed.',
                variant: _JobVariant.active,
              ),
              _JobList(
                jobs: b.history,
                emptyIcon: Icons.history_rounded,
                emptyTitle: 'Nothing yet',
                emptyMessage: 'Completed and declined jobs are kept here.',
                variant: _JobVariant.history,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _CountTab extends StatelessWidget {
  const _CountTab({required this.label, required this.count});
  final String label;
  final int? count;

  @override
  Widget build(BuildContext context) {
    return Tab(
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(label),
          if (count != null && count! > 0) ...[
            const SizedBox(width: 6),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 1),
              decoration: BoxDecoration(
                color: AppColors.accent,
                borderRadius: BorderRadius.circular(AppSpacing.radiusPill),
              ),
              child: Text('$count',
                  style: Theme.of(context)
                      .textTheme
                      .labelSmall
                      ?.copyWith(color: AppColors.onAccent, fontSize: 11)),
            ),
          ],
        ],
      ),
    );
  }
}

enum _JobVariant { incoming, active, history }

class _JobList extends ConsumerWidget {
  const _JobList({
    required this.jobs,
    required this.emptyIcon,
    required this.emptyTitle,
    required this.emptyMessage,
    required this.variant,
  });

  final List<FundiRequest> jobs;
  final IconData emptyIcon;
  final String emptyTitle;
  final String emptyMessage;
  final _JobVariant variant;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (jobs.isEmpty) {
      return AppEmptyState(
          icon: emptyIcon, title: emptyTitle, message: emptyMessage);
    }
    return RefreshIndicator(
      color: AppColors.accent,
      onRefresh: () async => ref.invalidate(fundiRequestsProvider),
      child: ListView.separated(
        padding: const EdgeInsets.all(AppSpacing.lg),
        itemCount: jobs.length,
        separatorBuilder: (_, _) => const SizedBox(height: AppSpacing.md),
        itemBuilder: (_, i) => _JobCard(job: jobs[i], variant: variant),
      ),
    );
  }
}

class _JobCard extends ConsumerStatefulWidget {
  const _JobCard({required this.job, required this.variant});
  final FundiRequest job;
  final _JobVariant variant;

  @override
  ConsumerState<_JobCard> createState() => _JobCardState();
}

class _JobCardState extends ConsumerState<_JobCard> {
  bool _busy = false;

  Future<void> _respond(FundiRequestStatus status, String confirmVerb) async {
    final ok = await AppFeedback.confirm(
      context,
      title: '$confirmVerb this job?',
      message: status == FundiRequestStatus.rejected
          ? 'The customer will see that you declined.'
          : status == FundiRequestStatus.completed
              ? 'Mark this job as completed?'
              : 'The customer will be notified you accepted.',
      confirmLabel: confirmVerb,
      destructive: status == FundiRequestStatus.rejected,
    );
    if (!ok) return;
    setState(() => _busy = true);
    try {
      await ref.read(fundiRepositoryProvider).respond(widget.job.id, status);
      ref.invalidate(fundiRequestsProvider);
      if (mounted) AppFeedback.toast(context, 'Job ${status.label.toLowerCase()}.');
    } on ApiException catch (e) {
      if (mounted) AppFeedback.toast(context, e.message, error: true);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    final job = widget.job;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(AppSpacing.lg),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(job.customerName, style: text.titleSmall),
                ),
                StatusBadge.fundiRequest(job.status),
              ],
            ),
            const SizedBox(height: AppSpacing.xs),
            Row(
              children: [
                const Icon(Icons.location_on_outlined,
                    size: 14, color: AppColors.mutedForeground),
                const SizedBox(width: 3),
                Text(job.area, style: text.bodySmall),
                const SizedBox(width: AppSpacing.md),
                const Icon(Icons.schedule_rounded,
                    size: 14, color: AppColors.mutedForeground),
                const SizedBox(width: 3),
                Text(Fmt.timeAgo(job.createdAt), style: text.bodySmall),
              ],
            ),
            if (job.services.isNotEmpty) ...[
              const SizedBox(height: AppSpacing.md),
              ServiceChips(services: job.services),
            ],
            const SizedBox(height: AppSpacing.md),
            Text(job.description, style: text.bodyMedium),
            const SizedBox(height: AppSpacing.md),
            Container(
              padding: const EdgeInsets.all(AppSpacing.md),
              decoration: BoxDecoration(
                color: AppColors.surfaceAlt,
                borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
              ),
              child: Row(
                children: [
                  const Icon(Icons.phone_outlined,
                      size: 18, color: AppColors.accentDark),
                  const SizedBox(width: AppSpacing.sm),
                  Text(job.customerPhone,
                      style: text.bodyMedium
                          ?.copyWith(fontWeight: FontWeight.w600)),
                ],
              ),
            ),
            if (widget.variant != _JobVariant.history) ...[
              const SizedBox(height: AppSpacing.md),
              _actions(),
            ],
          ],
        ),
      ),
    );
  }

  Widget _actions() {
    if (_busy) {
      return const Padding(
        padding: EdgeInsets.all(AppSpacing.sm),
        child: Center(
            child: SizedBox(
                height: 22, width: 22, child: CircularProgressIndicator(strokeWidth: 2.4))),
      );
    }
    if (widget.variant == _JobVariant.incoming) {
      return Row(
        children: [
          Expanded(
            child: OutlinedButton(
              onPressed: () =>
                  _respond(FundiRequestStatus.rejected, 'Decline'),
              style: OutlinedButton.styleFrom(
                foregroundColor: AppColors.destructive,
                side: const BorderSide(color: AppColors.destructive),
                minimumSize: const Size(0, 46),
              ),
              child: const Text('Decline'),
            ),
          ),
          const SizedBox(width: AppSpacing.md),
          Expanded(
            child: FilledButton(
              onPressed: () =>
                  _respond(FundiRequestStatus.accepted, 'Accept'),
              style: FilledButton.styleFrom(minimumSize: const Size(0, 46)),
              child: const Text('Accept'),
            ),
          ),
        ],
      );
    }
    // active → complete
    return SizedBox(
      width: double.infinity,
      child: FilledButton.icon(
        onPressed: () => _respond(FundiRequestStatus.completed, 'Complete'),
        style: FilledButton.styleFrom(
          backgroundColor: AppColors.success,
          minimumSize: const Size(0, 46),
        ),
        icon: const Icon(Icons.check_circle_outline_rounded, size: 20),
        label: const Text('Mark as completed'),
      ),
    );
  }
}
