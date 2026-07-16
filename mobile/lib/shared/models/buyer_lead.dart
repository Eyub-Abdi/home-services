import '../../core/utils/parse.dart';
import 'enums.dart';

class BuyerLead {
  const BuyerLead({
    required this.id,
    required this.listingType,
    required this.areaPreference,
    required this.budgetMin,
    required this.budgetMax,
    required this.sizePreference,
    required this.notes,
    required this.status,
    required this.createdAt,
  });

  final String id;
  final ListingType listingType;
  final String areaPreference;
  final double? budgetMin;
  final double? budgetMax;
  final String? sizePreference;
  final String? notes;
  final BuyerLeadStatus status;
  final DateTime? createdAt;

  factory BuyerLead.fromJson(Map<String, dynamic> json) => BuyerLead(
        id: json['id'] as String? ?? '',
        listingType: ListingType.parse(json['listingType'] as String?),
        areaPreference: json['areaPreference'] as String? ?? '',
        budgetMin: Parse.toDoubleOrNull(json['budgetMin']),
        budgetMax: Parse.toDoubleOrNull(json['budgetMax']),
        sizePreference: json['sizePreference'] as String?,
        notes: json['notes'] as String?,
        status: BuyerLeadStatus.parse(json['status'] as String?),
        createdAt: Parse.toDate(json['createdAt']),
      );
}
