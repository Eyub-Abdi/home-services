import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/router/app_router.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/utils/feedback.dart';
import '../../../features/my_requests/data/customer_repository.dart';
import '../../../shared/models/enums.dart';
import '../../../shared/widgets/loading_button.dart';

/// "Tell us what you want to buy" — creates a buyer lead the admin can match.
class BuyerLeadScreen extends ConsumerStatefulWidget {
  const BuyerLeadScreen({super.key});

  @override
  ConsumerState<BuyerLeadScreen> createState() => _BuyerLeadScreenState();
}

class _BuyerLeadScreenState extends ConsumerState<BuyerLeadScreen> {
  final _formKey = GlobalKey<FormState>();
  final _area = TextEditingController();
  final _budgetMin = TextEditingController();
  final _budgetMax = TextEditingController();
  final _size = TextEditingController();
  final _notes = TextEditingController();
  ListingType _type = ListingType.house;
  bool _loading = false;

  @override
  void dispose() {
    _area.dispose();
    _budgetMin.dispose();
    _budgetMax.dispose();
    _size.dispose();
    _notes.dispose();
    super.dispose();
  }

  double? _num(TextEditingController c) {
    final t = c.text.trim().replaceAll(',', '');
    if (t.isEmpty) return null;
    return double.tryParse(t);
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _loading = true);
    try {
      await ref.read(customerRepositoryProvider).submitBuyerLead(
            listingType: _type,
            areaPreference: _area.text.trim(),
            budgetMin: _num(_budgetMin),
            budgetMax: _num(_budgetMax),
            sizePreference: _size.text.trim(),
            notes: _notes.text.trim(),
          );
      ref.invalidate(myBuyerLeadsProvider);
      if (!mounted) return;
      AppFeedback.toast(context, 'Thanks — we’ll match listings for you.');
      context.go(Routes.myRequests);
    } on ApiException catch (e) {
      if (mounted) AppFeedback.toast(context, e.message, error: true);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(title: const Text('What are you looking for?')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(AppSpacing.xl),
          children: [
            Text('Tell us your ideal property and budget. Our team matches you '
                'to current and upcoming listings.',
                style: text.bodyMedium
                    ?.copyWith(color: AppColors.mutedForeground)),
            const SizedBox(height: AppSpacing.xl),
            Text('Type', style: text.titleSmall),
            const SizedBox(height: AppSpacing.sm),
            SegmentedButton<ListingType>(
              segments: const [
                ButtonSegment(
                    value: ListingType.house,
                    label: Text('House'),
                    icon: Icon(Icons.house_outlined)),
                ButtonSegment(
                    value: ListingType.land,
                    label: Text('Land'),
                    icon: Icon(Icons.landscape_outlined)),
              ],
              selected: {_type},
              onSelectionChanged: (s) => setState(() => _type = s.first),
              style: ButtonStyle(
                textStyle: WidgetStatePropertyAll(text.labelMedium),
              ),
            ),
            const SizedBox(height: AppSpacing.xl),
            TextFormField(
              controller: _area,
              textCapitalization: TextCapitalization.words,
              decoration: const InputDecoration(
                labelText: 'Preferred area',
                prefixIcon: Icon(Icons.location_on_outlined),
              ),
              validator: (v) => (v == null || v.trim().length < 2)
                  ? 'Enter a preferred area.'
                  : null,
            ),
            const SizedBox(height: AppSpacing.lg),
            Row(
              children: [
                Expanded(
                  child: TextFormField(
                    controller: _budgetMin,
                    keyboardType: TextInputType.number,
                    inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                    decoration: const InputDecoration(
                      labelText: 'Min budget',
                      prefixText: 'TZS ',
                    ),
                  ),
                ),
                const SizedBox(width: AppSpacing.md),
                Expanded(
                  child: TextFormField(
                    controller: _budgetMax,
                    keyboardType: TextInputType.number,
                    inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                    decoration: const InputDecoration(
                      labelText: 'Max budget',
                      prefixText: 'TZS ',
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: AppSpacing.lg),
            TextFormField(
              controller: _size,
              decoration: InputDecoration(
                labelText: 'Size preference (optional)',
                hintText: _type == ListingType.land ? 'e.g. 600 sqm' : 'e.g. 3 bed',
                prefixIcon: const Icon(Icons.straighten_rounded),
              ),
            ),
            const SizedBox(height: AppSpacing.lg),
            TextFormField(
              controller: _notes,
              maxLines: 3,
              maxLength: 2000,
              decoration: const InputDecoration(
                labelText: 'Anything else? (optional)',
                alignLabelWithHint: true,
              ),
            ),
            const SizedBox(height: AppSpacing.sm),
            LoadingButton(
              label: 'Submit',
              loading: _loading,
              onPressed: _submit,
            ),
          ],
        ),
      ),
    );
  }
}
