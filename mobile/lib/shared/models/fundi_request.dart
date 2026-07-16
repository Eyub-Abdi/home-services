import '../../core/utils/parse.dart';
import 'enums.dart';

/// Compact fundi info embedded in a request row.
class FundiSummary {
  const FundiSummary({
    required this.id,
    required this.name,
    required this.trade,
    required this.area,
    required this.phone,
    required this.photoUrl,
  });

  final String id;
  final String name;
  final Trade trade;
  final String area;
  final String phone;
  final String? photoUrl;

  factory FundiSummary.fromJson(Map<String, dynamic> json) => FundiSummary(
        id: json['id'] as String? ?? '',
        name: json['name'] as String? ?? '',
        trade: Trade.parse(json['trade'] as String?),
        area: json['area'] as String? ?? '',
        phone: json['phone'] as String? ?? '',
        photoUrl: Parse.mediaUrl(json['photoUrl']),
      );
}

class FundiRequest {
  const FundiRequest({
    required this.id,
    required this.fundi,
    required this.customerName,
    required this.customerPhone,
    required this.area,
    required this.services,
    required this.description,
    required this.status,
    required this.respondedAt,
    required this.createdAt,
  });

  final String id;
  final FundiSummary fundi;
  final String customerName;
  final String customerPhone;
  final String area;
  final List<String> services;
  final String description;
  final FundiRequestStatus status;
  final DateTime? respondedAt;
  final DateTime? createdAt;

  factory FundiRequest.fromJson(Map<String, dynamic> json) => FundiRequest(
        id: json['id'] as String? ?? '',
        fundi: FundiSummary.fromJson(
            (json['fundi'] as Map?)?.cast<String, dynamic>() ?? const {}),
        customerName: json['customerName'] as String? ?? '',
        customerPhone: json['customerPhone'] as String? ?? '',
        area: json['area'] as String? ?? '',
        services: (json['services'] as List? ?? const [])
            .whereType<String>()
            .toList(),
        description: json['description'] as String? ?? '',
        status: FundiRequestStatus.parse(json['status'] as String?),
        respondedAt: Parse.toDate(json['respondedAt']),
        createdAt: Parse.toDate(json['createdAt']),
      );
}
