import '../../core/utils/parse.dart';
import 'enums.dart';

class Fundi {
  const Fundi({
    required this.id,
    required this.name,
    required this.trade,
    required this.area,
    required this.phone,
    required this.photoUrl,
    required this.yearsExperience,
    required this.notes,
    required this.services,
    required this.verified,
  });

  final String id;
  final String name;
  final Trade trade;
  final String area;
  final String phone;
  final String? photoUrl;
  final int yearsExperience;
  final String? notes;
  final List<String> services;
  final bool verified;

  factory Fundi.fromJson(Map<String, dynamic> json) => Fundi(
        id: json['id'] as String? ?? '',
        name: json['name'] as String? ?? '',
        trade: Trade.parse(json['trade'] as String?),
        area: json['area'] as String? ?? '',
        phone: json['phone'] as String? ?? '',
        photoUrl: Parse.mediaUrl(json['photoUrl']),
        yearsExperience: Parse.toInt(json['yearsExperience']),
        notes: json['notes'] as String?,
        services: (json['services'] as List? ?? const [])
            .whereType<String>()
            .toList(),
        verified: json['verified'] as bool? ?? false,
      );
}
