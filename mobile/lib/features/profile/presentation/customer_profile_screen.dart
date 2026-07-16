import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/utils/feedback.dart';
import '../../../features/auth/application/auth_controller.dart';
import '../../../features/auth/data/auth_repository.dart';
import '../../../shared/models/enums.dart';
import '../../../shared/widgets/loading_button.dart';
import 'profile_widgets.dart';

class CustomerProfileScreen extends ConsumerWidget {
  const CustomerProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(currentUserProvider);
    if (user == null) return const SizedBox.shrink();

    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: false,
        title: const Text('Account'),
      ),
      body: ListView(
        padding: const EdgeInsets.all(AppSpacing.lg),
        children: [
          ProfileHeader(
            name: user.name,
            subtitle: user.email,
            icon: Icons.person_rounded,
          ),
          const SizedBox(height: AppSpacing.xl),
          ProfileTile(
            icon: Icons.badge_outlined,
            label: 'Name',
            value: user.name,
          ),
          ProfileTile(
            icon: Icons.phone_outlined,
            label: 'Phone',
            value: user.phone ?? '—',
          ),
          ProfileTile(
            icon: Icons.mail_outline_rounded,
            label: 'Email',
            value: user.email,
          ),
          const SizedBox(height: AppSpacing.xl),
          ProfileAction(
            icon: Icons.edit_outlined,
            label: 'Edit profile',
            onTap: () => _editProfile(context, ref),
          ),
          ProfileAction(
            icon: Icons.lock_outline_rounded,
            label: 'Change password',
            onTap: () => _changePassword(context, ref),
          ),
          const SizedBox(height: AppSpacing.xl),
          ProfileAction(
            icon: Icons.logout_rounded,
            label: 'Sign out',
            destructive: true,
            onTap: () async {
              final ok = await AppFeedback.confirm(
                context,
                title: 'Sign out?',
                message: 'You’ll need to sign in again to continue.',
                confirmLabel: 'Sign out',
                destructive: true,
              );
              if (ok) ref.read(authControllerProvider.notifier).logout();
            },
          ),
        ],
      ),
    );
  }

  Future<void> _editProfile(BuildContext context, WidgetRef ref) async {
    final user = ref.read(currentUserProvider)!;
    final nameCtrl = TextEditingController(text: user.name);
    final phoneCtrl = TextEditingController(text: user.phone ?? '');
    await showAppFormSheet(
      context,
      title: 'Edit profile',
      builder: (ctx, close) => _EditProfileForm(
        nameCtrl: nameCtrl,
        phoneCtrl: phoneCtrl,
        onSubmit: (name, phone) async {
          try {
            final updated = await ref
                .read(authRepositoryProvider)
                .updateCustomerProfile(name: name, phone: phone);
            ref.read(authControllerProvider.notifier).updateUser(updated);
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
                  role: UserRole.customer,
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

class _EditProfileForm extends StatefulWidget {
  const _EditProfileForm({
    required this.nameCtrl,
    required this.phoneCtrl,
    required this.onSubmit,
  });

  final TextEditingController nameCtrl;
  final TextEditingController phoneCtrl;
  final Future<bool> Function(String name, String phone) onSubmit;

  @override
  State<_EditProfileForm> createState() => _EditProfileFormState();
}

class _EditProfileFormState extends State<_EditProfileForm> {
  bool _loading = false;

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        TextField(
          controller: widget.nameCtrl,
          textCapitalization: TextCapitalization.words,
          decoration: const InputDecoration(
            labelText: 'Full name',
            prefixIcon: Icon(Icons.person_outline_rounded),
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
        const SizedBox(height: AppSpacing.xl),
        LoadingButton(
          label: 'Save changes',
          loading: _loading,
          onPressed: () async {
            setState(() => _loading = true);
            await widget.onSubmit(
                widget.nameCtrl.text.trim(), widget.phoneCtrl.text.trim());
            if (mounted) setState(() => _loading = false);
          },
        ),
      ],
    );
  }
}
