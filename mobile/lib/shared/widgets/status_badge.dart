import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';
import '../../core/theme/app_spacing.dart';
import '../models/enums.dart';

/// A small pill conveying status by **label + colour** (never colour alone),
/// per the accessibility rules in PRODUCT.md.
class StatusBadge extends StatelessWidget {
  const StatusBadge({super.key, required this.label, required this.color});

  final String label;
  final Color color;

  factory StatusBadge.fundiRequest(FundiRequestStatus s) => StatusBadge(
        label: s.label,
        color: switch (s) {
          FundiRequestStatus.pending => AppColors.warning,
          FundiRequestStatus.accepted => AppColors.success,
          FundiRequestStatus.completed => AppColors.slate,
          FundiRequestStatus.rejected => AppColors.destructive,
          FundiRequestStatus.cancelled => AppColors.destructive,
        },
      );

  factory StatusBadge.viewing(ViewingRequestStatus s) => StatusBadge(
        label: s.label,
        color: switch (s) {
          ViewingRequestStatus.pending => AppColors.warning,
          ViewingRequestStatus.scheduled => AppColors.success,
          ViewingRequestStatus.completed => AppColors.slate,
          ViewingRequestStatus.cancelled => AppColors.destructive,
        },
      );

  factory StatusBadge.buyerLead(BuyerLeadStatus s) => StatusBadge(
        label: s.label,
        color: switch (s) {
          BuyerLeadStatus.newLead => AppColors.warning,
          BuyerLeadStatus.matched => AppColors.success,
          BuyerLeadStatus.contacted => AppColors.accent,
          BuyerLeadStatus.closed => AppColors.slate,
        },
      );

  factory StatusBadge.listing(ListingStatus s) => StatusBadge(
        label: s.label,
        color: switch (s) {
          ListingStatus.approved => AppColors.success,
          ListingStatus.sold => AppColors.slate,
          ListingStatus.pending => AppColors.warning,
          ListingStatus.rejected => AppColors.destructive,
        },
      );

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(
          horizontal: AppSpacing.md, vertical: AppSpacing.xs),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(AppSpacing.radiusPill),
        border: Border.all(color: color.withValues(alpha: 0.35)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 7,
            height: 7,
            decoration: BoxDecoration(color: color, shape: BoxShape.circle),
          ),
          const SizedBox(width: AppSpacing.sm),
          Text(
            label,
            style: Theme.of(context).textTheme.labelSmall?.copyWith(
                  color: color,
                  fontWeight: FontWeight.w600,
                ),
          ),
        ],
      ),
    );
  }
}
