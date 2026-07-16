import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/router/app_router.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/utils/feedback.dart';
import '../../../core/utils/formatters.dart';
import '../../../features/my_requests/data/customer_repository.dart';
import '../../../shared/widgets/loading_button.dart';
import '../application/listings_providers.dart';

class RequestViewingScreen extends ConsumerStatefulWidget {
  const RequestViewingScreen({super.key, required this.listingId});

  final String listingId;

  @override
  ConsumerState<RequestViewingScreen> createState() =>
      _RequestViewingScreenState();
}

class _RequestViewingScreenState extends ConsumerState<RequestViewingScreen> {
  final _notes = TextEditingController();
  DateTime? _date;
  bool _loading = false;

  @override
  void dispose() {
    _notes.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    final now = DateTime.now();
    final date = await showDatePicker(
      context: context,
      firstDate: now,
      lastDate: now.add(const Duration(days: 120)),
      initialDate: now.add(const Duration(days: 1)),
    );
    if (date == null || !mounted) return;
    final time = await showTimePicker(
      context: context,
      initialTime: const TimeOfDay(hour: 10, minute: 0),
    );
    if (!mounted) return;
    setState(() {
      _date = DateTime(
        date.year,
        date.month,
        date.day,
        time?.hour ?? 10,
        time?.minute ?? 0,
      );
    });
  }

  Future<void> _submit() async {
    if (_date == null) {
      AppFeedback.toast(context, 'Please choose a preferred date.', error: true);
      return;
    }
    setState(() => _loading = true);
    try {
      await ref.read(customerRepositoryProvider).requestViewing(
            listingId: widget.listingId,
            preferredDate: _date!,
            notes: _notes.text.trim(),
          );
      ref.invalidate(myViewingRequestsProvider);
      if (!mounted) return;
      AppFeedback.toast(context, 'Viewing requested — we’ll be in touch.');
      context.go('${Routes.browse}/listing/${widget.listingId}');
    } on ApiException catch (e) {
      if (mounted) AppFeedback.toast(context, e.message, error: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    // Keep the detail warm so the back button works predictably.
    ref.watch(listingDetailProvider(widget.listingId));

    return Scaffold(
      appBar: AppBar(title: const Text('Request a viewing')),
      body: ListView(
        padding: const EdgeInsets.all(AppSpacing.xl),
        children: [
          Text('When would you like to visit?', style: text.titleMedium),
          const SizedBox(height: AppSpacing.sm),
          Text(
            'Pick a preferred date and time. The Zanzibar team will confirm the '
            'actual slot with the seller.',
            style: text.bodyMedium?.copyWith(color: AppColors.mutedForeground),
          ),
          const SizedBox(height: AppSpacing.xl),
          InkWell(
            onTap: _pickDate,
            borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
            child: Container(
              padding: const EdgeInsets.all(AppSpacing.lg),
              decoration: BoxDecoration(
                border: Border.all(
                    color: _date == null ? AppColors.border : AppColors.accent,
                    width: _date == null ? 1 : 2),
                borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
              ),
              child: Row(
                children: [
                  const Icon(Icons.event_outlined, color: AppColors.accentDark),
                  const SizedBox(width: AppSpacing.md),
                  Expanded(
                    child: Text(
                      _date == null ? 'Choose date & time' : Fmt.dateTime(_date),
                      style: text.bodyLarge?.copyWith(
                        color: _date == null
                            ? AppColors.mutedForeground
                            : AppColors.foreground,
                        fontWeight:
                            _date == null ? FontWeight.w400 : FontWeight.w600,
                      ),
                    ),
                  ),
                  const Icon(Icons.chevron_right_rounded,
                      color: AppColors.mutedForeground),
                ],
              ),
            ),
          ),
          const SizedBox(height: AppSpacing.lg),
          TextField(
            controller: _notes,
            maxLines: 4,
            maxLength: 1000,
            decoration: const InputDecoration(
              labelText: 'Notes (optional)',
              hintText: 'Anything you’d like us to know…',
              alignLabelWithHint: true,
            ),
          ),
          const SizedBox(height: AppSpacing.lg),
          LoadingButton(
            label: 'Submit request',
            loading: _loading,
            onPressed: _submit,
          ),
        ],
      ),
    );
  }
}
