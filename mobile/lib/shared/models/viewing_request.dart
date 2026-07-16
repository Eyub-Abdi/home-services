import '../../core/utils/parse.dart';
import 'enums.dart';

/// Compact listing info embedded in a viewing-request row.
class ListingSummary {
  const ListingSummary({
    required this.id,
    required this.title,
    required this.listingType,
    required this.area,
    required this.price,
    required this.coverUrl,
  });

  final String id;
  final String title;
  final ListingType listingType;
  final String area;
  final double price;
  final String? coverUrl;

  factory ListingSummary.fromJson(Map<String, dynamic> json) => ListingSummary(
        id: json['id'] as String? ?? '',
        title: json['title'] as String? ?? '',
        listingType: ListingType.parse(json['listingType'] as String?),
        area: json['area'] as String? ?? '',
        price: Parse.toDouble(json['price']),
        coverUrl: Parse.mediaUrl(json['coverUrl']),
      );
}

class ViewingRequest {
  const ViewingRequest({
    required this.id,
    required this.listing,
    required this.preferredDate,
    required this.scheduledDate,
    required this.notes,
    required this.status,
    required this.createdAt,
  });

  final String id;
  final ListingSummary listing;
  final DateTime? preferredDate;
  final DateTime? scheduledDate;
  final String? notes;
  final ViewingRequestStatus status;
  final DateTime? createdAt;

  factory ViewingRequest.fromJson(Map<String, dynamic> json) => ViewingRequest(
        id: json['id'] as String? ?? '',
        listing: ListingSummary.fromJson(
            (json['listing'] as Map?)?.cast<String, dynamic>() ?? const {}),
        preferredDate: Parse.toDate(json['preferredDate']),
        scheduledDate: Parse.toDate(json['scheduledDate']),
        notes: json['notes'] as String?,
        status: ViewingRequestStatus.parse(json['status'] as String?),
        createdAt: Parse.toDate(json['createdAt']),
      );
}
