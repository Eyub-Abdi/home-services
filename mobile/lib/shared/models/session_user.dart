import 'enums.dart';

/// The authenticated principal for the app, unified across the customer and
/// fundi login responses. Only the fields the UI needs are kept.
class SessionUser {
  const SessionUser({
    required this.id,
    required this.name,
    required this.email,
    required this.role,
    this.phone,
    this.trade,
    this.verified,
  });

  final String id;
  final String name;
  final String email;
  final UserRole role;

  // Customer-only
  final String? phone;

  // Fundi-only
  final Trade? trade;
  final bool? verified;

  bool get isCustomer => role == UserRole.customer;
  bool get isFundi => role == UserRole.fundi;

  factory SessionUser.customer(Map<String, dynamic> json) => SessionUser(
        id: json['id'] as String? ?? '',
        name: json['name'] as String? ?? '',
        email: json['email'] as String? ?? '',
        phone: json['phone'] as String?,
        role: UserRole.customer,
      );

  factory SessionUser.fundi(Map<String, dynamic> json) => SessionUser(
        id: json['id'] as String? ?? '',
        name: json['name'] as String? ?? '',
        email: json['email'] as String? ?? '',
        phone: json['phone'] as String?,
        trade: json['trade'] != null ? Trade.parse(json['trade'] as String?) : null,
        verified: json['verified'] as bool?,
        role: UserRole.fundi,
      );

  SessionUser copyWith({String? name, String? phone}) => SessionUser(
        id: id,
        name: name ?? this.name,
        email: email,
        role: role,
        phone: phone ?? this.phone,
        trade: trade,
        verified: verified,
      );
}
