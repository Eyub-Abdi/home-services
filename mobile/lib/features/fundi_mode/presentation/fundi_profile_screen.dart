import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/utils/feedback.dart';
import '../../../features/auth/application/auth_controller.dart';
import '../../../features/auth/data/auth_repository.dart';
import '../../../features/profile/presentation/profile_widgets.dart';
import '../../../shared/models/enums.dart';
import '../../../shared/models/fundi.dart';
import '../../../shared/widgets/async_value_view.dart';
import '../../../shared/widgets/loading_button.dart';
import '../application/fundi_providers.dart';
import '../data/fundi_repository.dart';

class FundiProfileScreen extends ConsumerWidget {
  const FundiProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final async = ref.watch(fundiProfileProvider);
    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: false,
        title: const Text('My profile'),
      ),
      body: AsyncValueView<Fundi>(
        value: async,
        onRetry: () => ref.invalidate(fundiProfileProvider),
        loading: const _ProfileLoading(),
        data: (fundi) => ListView(
          padding: const EdgeInsets.all(AppSpacing.lg),
          children: [
            ProfileHeader(
              name: fundi.name,
              subtitle: fundi.trade.label,
              icon: Icons.handyman_rounded,
              badge: fundi.verified
                  ? const _VerifiedBadge()
                  : null,
            ),
            const SizedBox(height: AppSpacing.xl),
            ProfileTile(
                icon: Icons.work_outline_rounded,
                label: 'Trade',
                value: fundi.trade.label),
            ProfileTile(
                icon: Icons.location_on_outlined,
                label: 'Area',
                value: fundi.area),
            ProfileTile(
                icon: Icons.phone_outlined, label: 'Phone', value: fundi.phone),
            ProfileTile(
                icon: Icons.work_history_outlined,
                label: 'Experience',
                value: '${fundi.yearsExperience} years'),
            const SizedBox(height: AppSpacing.lg),
            Text('Services you offer', style: Theme.of(context).textTheme.titleSmall),
            const SizedBox(height: AppSpacing.sm),
            if (fundi.services.isEmpty)
              Text('None added yet — tap “Edit services” to list what you do.',
                  style: Theme.of(context)
                      .textTheme
                      .bodySmall
                      ?.copyWith(color: AppColors.mutedForeground))
            else
              Wrap(
                spacing: AppSpacing.sm,
                runSpacing: AppSpacing.sm,
                children: [
                  for (final s in fundi.services)
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: AppSpacing.md, vertical: AppSpacing.sm),
                      decoration: BoxDecoration(
                        color: AppColors.accent.withValues(alpha: 0.10),
                        borderRadius:
                            BorderRadius.circular(AppSpacing.radiusPill),
                        border: Border.all(
                            color: AppColors.accent.withValues(alpha: 0.30)),
                      ),
                      child: Text(s,
                          style: Theme.of(context)
                              .textTheme
                              .labelMedium
                              ?.copyWith(color: AppColors.accentDark)),
                    ),
                ],
              ),
            if (fundi.notes != null && fundi.notes!.isNotEmpty) ...[
              const SizedBox(height: AppSpacing.lg),
              Text('About', style: Theme.of(context).textTheme.titleSmall),
              const SizedBox(height: AppSpacing.xs),
              Text(fundi.notes!,
                  style: Theme.of(context).textTheme.bodyMedium),
            ],
            const SizedBox(height: AppSpacing.xl),
            Text('Your trade, area and verification are managed by the Zanzibar '
                'team. You can update your services, phone and about text.',
                style: Theme.of(context)
                    .textTheme
                    .bodySmall
                    ?.copyWith(color: AppColors.mutedForeground)),
            const SizedBox(height: AppSpacing.lg),
            ProfileAction(
              icon: Icons.edit_outlined,
              label: 'Edit services & profile',
              onTap: () => _edit(context, ref, fundi),
            ),
            ProfileAction(
              icon: Icons.lock_outline_rounded,
              label: 'Change password',
              onTap: () => _changePassword(context, ref),
            ),
            const SizedBox(height: AppSpacing.md),
            ProfileAction(
              icon: Icons.logout_rounded,
              label: 'Sign out',
              destructive: true,
              onTap: () async {
                final ok = await AppFeedback.confirm(
                  context,
                  title: 'Sign out?',
                  message: 'You’ll need to sign in again to see your jobs.',
                  confirmLabel: 'Sign out',
                  destructive: true,
                );
                if (ok) ref.read(authControllerProvider.notifier).logout();
              },
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _edit(BuildContext context, WidgetRef ref, Fundi fundi) async {
    final phoneCtrl = TextEditingController(text: fundi.phone);
    final notesCtrl = TextEditingController(text: fundi.notes ?? '');
    await showAppFormSheet(
      context,
      title: 'Edit profile',
      builder: (ctx, close) => _FundiEditForm(
        phoneCtrl: phoneCtrl,
        notesCtrl: notesCtrl,
        initialServices: fundi.services,
        onSubmit: (phone, notes, services) async {
          try {
            await ref.read(fundiRepositoryProvider).updateProfile(
                  phone: phone,
                  notes: notes,
                  services: services,
                );
            ref.invalidate(fundiProfileProvider);
            if (ctx.mounted) {
              AppFeedback.toast(ctx, 'Profile updated.');
              close();
            }
            return true;
          } on ApiException catch (e) {
            if (ctx.mounted) AppFeedback.toast(ctx, e.message, error: true);
            return false;
          }
        },
      ),
    );
  }

  Future<void> _changePassword(BuildContext context, WidgetRef ref) async {
    await showAppFormSheet(
      context,
      title: 'Change password',
      builder: (ctx, close) => ChangePasswordForm(
        onSubmit: (current, next) async {
          try {
            await ref.read(authRepositoryProvider).changePassword(
                  role: UserRole.fundi,
                  currentPassword: current,
                  newPassword: next,
                );
            if (ctx.mounted) {
              AppFeedback.toast(ctx, 'Password changed.');
              close();
            }
            return true;
          } on ApiException catch (e) {
            if (ctx.mounted) AppFeedback.toast(ctx, e.message, error: true);
            return false;
          }
        },
      ),
    );
  }
}

class _VerifiedBadge extends StatelessWidget {
  const _VerifiedBadge();

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        const Icon(Icons.verified_rounded, size: 16, color: AppColors.success),
        const SizedBox(width: 4),
        Text('Verified',
            style: Theme.of(context)
                .textTheme
                .labelSmall
                ?.copyWith(color: AppColors.success)),
      ],
    );
  }
}

class _FundiEditForm extends StatefulWidget {
  const _FundiEditForm({
    required this.phoneCtrl,
    required this.notesCtrl,
    required this.initialServices,
    required this.onSubmit,
  });

  final TextEditingController phoneCtrl;
  final TextEditingController notesCtrl;
  final List<String> initialServices;
  final Future<bool> Function(String phone, String notes, List<String> services)
      onSubmit;

  @override
  State<_FundiEditForm> createState() => _FundiEditFormState();
}

class _FundiEditFormState extends State<_FundiEditForm> {
  late final List<String> _services = [...widget.initialServices];
  final _serviceInput = TextEditingController();
  bool _loading = false;

  @override
  void dispose() {
    _serviceInput.dispose();
    super.dispose();
  }

  void _addService() {
    final value = _serviceInput.text.trim();
    if (value.isEmpty) return;
    final exists = _services.any((s) => s.toLowerCase() == value.toLowerCase());
    if (!exists && _services.length < 30) {
      setState(() => _services.add(value));
    }
    _serviceInput.clear();
  }

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Services you offer', style: text.titleSmall),
        const SizedBox(height: AppSpacing.xs),
        Text('Add the specific jobs you do (e.g. Foundation, Palasta, Tiling).',
            style: text.bodySmall?.copyWith(color: AppColors.mutedForeground)),
        const SizedBox(height: AppSpacing.md),
        if (_services.isNotEmpty)
          Wrap(
            spacing: AppSpacing.sm,
            runSpacing: AppSpacing.sm,
            children: [
              for (final s in _services)
                InputChip(
                  label: Text(s),
                  onDeleted: () => setState(() => _services.remove(s)),
                  deleteIcon: const Icon(Icons.close_rounded, size: 16),
                ),
            ],
          ),
        const SizedBox(height: AppSpacing.sm),
        TextField(
          controller: _serviceInput,
          textInputAction: TextInputAction.done,
          onSubmitted: (_) => _addService(),
          decoration: InputDecoration(
            hintText: 'Add a service…',
            prefixIcon: const Icon(Icons.add_rounded),
            suffixIcon: TextButton(onPressed: _addService, child: const Text('Add')),
          ),
        ),
        const SizedBox(height: AppSpacing.lg),
        TextField(
          controller: widget.phoneCtrl,
          keyboardType: TextInputType.phone,
          decoration: const InputDecoration(
            labelText: 'Phone number',
            prefixIcon: Icon(Icons.phone_outlined),
          ),
        ),
        const SizedBox(height: AppSpacing.lg),
        TextField(
          controller: widget.notesCtrl,
          maxLines: 4,
          maxLength: 2000,
          decoration: const InputDecoration(
            labelText: 'About you',
            hintText: 'Your specialities, availability…',
            alignLabelWithHint: true,
          ),
        ),
        const SizedBox(height: AppSpacing.md),
        LoadingButton(
          label: 'Save changes',
          loading: _loading,
          onPressed: () async {
            setState(() => _loading = true);
            await widget.onSubmit(
              widget.phoneCtrl.text.trim(),
              widget.notesCtrl.text.trim(),
              _services,
            );
            if (mounted) setState(() => _loading = false);
          },
        ),
      ],
    );
  }
}

class _ProfileLoading extends StatelessWidget {
  const _ProfileLoading();

  @override
  Widget build(BuildContext context) {
    return const Center(
      child: SizedBox(
          height: 26, width: 26, child: CircularProgressIndicator(strokeWidth: 2.6)),
    );
  }
}
