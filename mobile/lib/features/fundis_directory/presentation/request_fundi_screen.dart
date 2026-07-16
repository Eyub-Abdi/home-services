import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/utils/feedback.dart';
import '../../../features/my_requests/data/customer_repository.dart';
import '../../../shared/widgets/loading_button.dart';
import '../application/fundis_providers.dart';

class RequestFundiScreen extends ConsumerStatefulWidget {
  const RequestFundiScreen({super.key, required this.fundiId});

  final String fundiId;

  @override
  ConsumerState<RequestFundiScreen> createState() => _RequestFundiScreenState();
}

class _RequestFundiScreenState extends ConsumerState<RequestFundiScreen> {
  final _formKey = GlobalKey<FormState>();
  final _area = TextEditingController();
  final _description = TextEditingController();
  final Set<String> _selectedServices = {};
  bool _loading = false;

  @override
  void dispose() {
    _area.dispose();
    _description.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    try {
      await ref.read(customerRepositoryProvider).requestFundi(
            fundiId: widget.fundiId,
            area: _area.text.trim(),
            description: _description.text.trim(),
            services: _selectedServices.toList(),
          );
      ref.invalidate(myFundiRequestsProvider);
      if (!mounted) return;
      AppFeedback.toast(context, 'Request sent to the fundi.');
      context.pop();
    } on ApiException catch (e) {
      if (mounted) AppFeedback.toast(context, e.message, error: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    final fundi = ref.watch(fundiDetailProvider(widget.fundiId)).valueOrNull;

    return Scaffold(
      appBar: AppBar(title: const Text('Request a fundi')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(AppSpacing.xl),
          children: [
            if (fundi != null) ...[
              Text('Requesting', style: text.bodySmall),
              const SizedBox(height: 2),
              Text('${fundi.name} · ${fundi.trade.label}',
                  style: text.titleMedium),
              const SizedBox(height: AppSpacing.xl),
            ],
            if (fundi != null && fundi.services.isNotEmpty) ...[
              Text('Which services do you need?', style: text.titleSmall),
              const SizedBox(height: AppSpacing.xs),
              Text('Select one or more.',
                  style: text.bodySmall
                      ?.copyWith(color: AppColors.mutedForeground)),
              const SizedBox(height: AppSpacing.md),
              Wrap(
                spacing: AppSpacing.sm,
                runSpacing: AppSpacing.sm,
                children: [
                  for (final s in fundi.services)
                    FilterChip(
                      label: Text(s),
                      selected: _selectedServices.contains(s),
                      showCheckmark: true,
                      onSelected: (sel) => setState(() {
                        if (sel) {
                          _selectedServices.add(s);
                        } else {
                          _selectedServices.remove(s);
                        }
                      }),
                      labelStyle: text.labelMedium?.copyWith(
                        color: _selectedServices.contains(s)
                            ? AppColors.onPrimary
                            : AppColors.foreground,
                      ),
                    ),
                ],
              ),
              const SizedBox(height: AppSpacing.xl),
            ],
            Text('Where is the job?', style: text.titleSmall),
            const SizedBox(height: AppSpacing.sm),
            TextFormField(
              controller: _area,
              textCapitalization: TextCapitalization.words,
              decoration: const InputDecoration(
                labelText: 'Area / neighbourhood',
                prefixIcon: Icon(Icons.location_on_outlined),
              ),
              validator: (v) =>
                  (v == null || v.trim().length < 2) ? 'Enter the job area.' : null,
            ),
            const SizedBox(height: AppSpacing.xl),
            Text('What needs doing?', style: text.titleSmall),
            const SizedBox(height: AppSpacing.sm),
            TextFormField(
              controller: _description,
              maxLines: 5,
              maxLength: 2000,
              decoration: const InputDecoration(
                hintText: 'Describe the work — the more detail, the better…',
                alignLabelWithHint: true,
              ),
              validator: (v) => (v == null || v.trim().length < 10)
                  ? 'Please describe the job (at least 10 characters).'
                  : null,
            ),
            const SizedBox(height: AppSpacing.sm),
            Container(
              padding: const EdgeInsets.all(AppSpacing.md),
              decoration: BoxDecoration(
                color: AppColors.surfaceAlt,
                borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
              ),
              child: Row(
                children: [
                  const Icon(Icons.info_outline_rounded,
                      size: 18, color: AppColors.mutedForeground),
                  const SizedBox(width: AppSpacing.sm),
                  Expanded(
                    child: Text(
                      'Your name and phone from your profile are shared with the '
                      'fundi so they can reach you.',
                      style: text.bodySmall,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: AppSpacing.lg),
            LoadingButton(
              label: 'Send request',
              loading: _loading,
              onPressed: _submit,
            ),
          ],
        ),
      ),
    );
  }
}
