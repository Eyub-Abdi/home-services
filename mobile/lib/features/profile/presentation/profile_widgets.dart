import 'package:flutter/material.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../shared/widgets/loading_button.dart';

/// Shared profile building blocks used by both the customer and fundi
/// account screens, so the two modes feel consistent.

class ProfileHeader extends StatelessWidget {
  const ProfileHeader({
    super.key,
    required this.name,
    required this.subtitle,
    required this.icon,
    this.badge,
  });

  final String name;
  final String subtitle;
  final IconData icon;
  final Widget? badge;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Row(
      children: [
        Container(
          width: 64,
          height: 64,
          decoration: BoxDecoration(
            color: AppColors.primary,
            borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
          ),
          child: Icon(icon, color: AppColors.accent, size: 30),
        ),
        const SizedBox(width: AppSpacing.lg),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(name, style: text.titleLarge, maxLines: 1, overflow: TextOverflow.ellipsis),
              const SizedBox(height: 2),
              Text(subtitle,
                  style: text.bodySmall, maxLines: 1, overflow: TextOverflow.ellipsis),
              if (badge != null) ...[const SizedBox(height: AppSpacing.sm), badge!],
            ],
          ),
        ),
      ],
    );
  }
}

class ProfileTile extends StatelessWidget {
  const ProfileTile(
      {super.key, required this.icon, required this.label, required this.value});

  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.md),
      child: Row(
        children: [
          Icon(icon, size: 20, color: AppColors.mutedForeground),
          const SizedBox(width: AppSpacing.md),
          Text(label, style: text.bodyMedium?.copyWith(color: AppColors.mutedForeground)),
          const Spacer(),
          Flexible(
            child: Text(value,
                style: text.bodyMedium?.copyWith(fontWeight: FontWeight.w600),
                textAlign: TextAlign.right,
                maxLines: 1,
                overflow: TextOverflow.ellipsis),
          ),
        ],
      ),
    );
  }
}

class ProfileAction extends StatelessWidget {
  const ProfileAction({
    super.key,
    required this.icon,
    required this.label,
    required this.onTap,
    this.destructive = false,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final bool destructive;

  @override
  Widget build(BuildContext context) {
    final color = destructive ? AppColors.destructive : AppColors.foreground;
    return Card(
      margin: const EdgeInsets.only(bottom: AppSpacing.md),
      child: ListTile(
        onTap: onTap,
        shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppSpacing.radiusLg)),
        leading: Icon(icon, color: destructive ? AppColors.destructive : AppColors.accentDark),
        title: Text(label,
            style: Theme.of(context)
                .textTheme
                .bodyLarge
                ?.copyWith(color: color, fontWeight: FontWeight.w600)),
        trailing: destructive
            ? null
            : const Icon(Icons.chevron_right_rounded, color: AppColors.mutedForeground),
      ),
    );
  }
}

/// A bottom sheet host for short edit forms. The [builder] receives a `close`
/// callback to dismiss the sheet on success.
Future<void> showAppFormSheet(
  BuildContext context, {
  required String title,
  required Widget Function(BuildContext ctx, VoidCallback close) builder,
}) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: AppColors.surface,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(AppSpacing.radiusLg)),
    ),
    builder: (ctx) {
      final bottomInset = MediaQuery.of(ctx).viewInsets.bottom;
      return Padding(
        padding: EdgeInsets.fromLTRB(
            AppSpacing.xl, AppSpacing.lg, AppSpacing.xl, AppSpacing.xl + bottomInset),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                margin: const EdgeInsets.only(bottom: AppSpacing.lg),
                decoration: BoxDecoration(
                  color: AppColors.border,
                  borderRadius: BorderRadius.circular(AppSpacing.radiusPill),
                ),
              ),
            ),
            Text(title, style: Theme.of(ctx).textTheme.titleMedium),
            const SizedBox(height: AppSpacing.lg),
            builder(ctx, () => Navigator.of(ctx).pop()),
          ],
        ),
      );
    },
  );
}

/// Reusable change-password form. [onSubmit] returns true on success.
class ChangePasswordForm extends StatefulWidget {
  const ChangePasswordForm({super.key, required this.onSubmit});

  final Future<bool> Function(String current, String next) onSubmit;

  @override
  State<ChangePasswordForm> createState() => _ChangePasswordFormState();
}

class _ChangePasswordFormState extends State<ChangePasswordForm> {
  final _formKey = GlobalKey<FormState>();
  final _current = TextEditingController();
  final _next = TextEditingController();
  bool _loading = false;

  @override
  void dispose() {
    _current.dispose();
    _next.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Form(
      key: _formKey,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          TextFormField(
            controller: _current,
            obscureText: true,
            decoration: const InputDecoration(
              labelText: 'Current password',
              prefixIcon: Icon(Icons.lock_outline_rounded),
            ),
            validator: (v) =>
                (v == null || v.isEmpty) ? 'Enter your current password.' : null,
          ),
          const SizedBox(height: AppSpacing.lg),
          TextFormField(
            controller: _next,
            obscureText: true,
            decoration: const InputDecoration(
              labelText: 'New password',
              prefixIcon: Icon(Icons.lock_reset_rounded),
            ),
            validator: (v) =>
                (v == null || v.length < 8) ? 'Use at least 8 characters.' : null,
          ),
          const SizedBox(height: AppSpacing.xl),
          LoadingButton(
            label: 'Update password',
            loading: _loading,
            onPressed: () async {
              if (!_formKey.currentState!.validate()) return;
              setState(() => _loading = true);
              await widget.onSubmit(_current.text, _next.text);
              if (mounted) setState(() => _loading = false);
            },
          ),
        ],
      ),
    );
  }
}
