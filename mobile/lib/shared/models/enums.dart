// Domain enums mirroring the backend Prisma enums, with display helpers.
// Parsing is tolerant: unknown strings fall back to a sensible default rather
// than throwing, so a new backend value never crashes the app.

enum ListingType {
  land,
  house;

  static ListingType parse(String? v) =>
      ListingType.values.firstWhere((e) => e.name == v, orElse: () => ListingType.land);

  String get label => this == ListingType.land ? 'Land' : 'House';
}

enum SellerType {
  owner,
  dalali;

  static SellerType parse(String? v) =>
      SellerType.values.firstWhere((e) => e.name == v, orElse: () => SellerType.owner);

  String get label => this == SellerType.owner ? 'Owner' : 'Agent (Dalali)';
}

enum ListingStatus {
  pending,
  approved,
  rejected,
  sold;

  static ListingStatus parse(String? v) => ListingStatus.values
      .firstWhere((e) => e.name == v, orElse: () => ListingStatus.pending);

  String get label => switch (this) {
        ListingStatus.pending => 'Pending',
        ListingStatus.approved => 'Available',
        ListingStatus.rejected => 'Rejected',
        ListingStatus.sold => 'Sold',
      };
}

enum FundiRequestStatus {
  pending,
  accepted,
  rejected,
  completed,
  cancelled;

  static FundiRequestStatus parse(String? v) => FundiRequestStatus.values
      .firstWhere((e) => e.name == v, orElse: () => FundiRequestStatus.pending);

  String get label => switch (this) {
        FundiRequestStatus.pending => 'Pending',
        FundiRequestStatus.accepted => 'Accepted',
        FundiRequestStatus.rejected => 'Declined',
        FundiRequestStatus.completed => 'Completed',
        FundiRequestStatus.cancelled => 'Cancelled',
      };
}

enum ViewingRequestStatus {
  pending,
  scheduled,
  completed,
  cancelled;

  static ViewingRequestStatus parse(String? v) => ViewingRequestStatus.values
      .firstWhere((e) => e.name == v, orElse: () => ViewingRequestStatus.pending);

  String get label => switch (this) {
        ViewingRequestStatus.pending => 'Pending',
        ViewingRequestStatus.scheduled => 'Scheduled',
        ViewingRequestStatus.completed => 'Completed',
        ViewingRequestStatus.cancelled => 'Cancelled',
      };
}

enum BuyerLeadStatus {
  newLead,
  matched,
  contacted,
  closed;

  static BuyerLeadStatus parse(String? v) => switch (v) {
        'new' => BuyerLeadStatus.newLead,
        'matched' => BuyerLeadStatus.matched,
        'contacted' => BuyerLeadStatus.contacted,
        'closed' => BuyerLeadStatus.closed,
        _ => BuyerLeadStatus.newLead,
      };

  String get label => switch (this) {
        BuyerLeadStatus.newLead => 'Submitted',
        BuyerLeadStatus.matched => 'Match found',
        BuyerLeadStatus.contacted => 'Contacted',
        BuyerLeadStatus.closed => 'Closed',
      };
}

/// The 15 fundi trades. `label` humanizes the snake_case backend value.
enum Trade {
  builder,
  electrician,
  plumber,
  carpenter,
  painter,
  welder,
  tiler,
  ceilingInstaller,
  aluminiumGlass,
  acTechnician,
  cctvInstaller,
  boreholeTechnician,
  architect,
  quantitySurveyor,
  interiorDesigner;

  /// The exact backend enum string (snake_case).
  String get wire => switch (this) {
        Trade.ceilingInstaller => 'ceiling_installer',
        Trade.aluminiumGlass => 'aluminium_glass',
        Trade.acTechnician => 'ac_technician',
        Trade.cctvInstaller => 'cctv_installer',
        Trade.boreholeTechnician => 'borehole_technician',
        Trade.quantitySurveyor => 'quantity_surveyor',
        Trade.interiorDesigner => 'interior_designer',
        _ => name,
      };

  static Trade parse(String? v) =>
      Trade.values.firstWhere((e) => e.wire == v, orElse: () => Trade.builder);

  String get label => switch (this) {
        Trade.builder => 'Builder',
        Trade.electrician => 'Electrician',
        Trade.plumber => 'Plumber',
        Trade.carpenter => 'Carpenter',
        Trade.painter => 'Painter',
        Trade.welder => 'Welder',
        Trade.tiler => 'Tiler',
        Trade.ceilingInstaller => 'Ceiling Installer',
        Trade.aluminiumGlass => 'Aluminium & Glass',
        Trade.acTechnician => 'AC Technician',
        Trade.cctvInstaller => 'CCTV Installer',
        Trade.boreholeTechnician => 'Borehole Technician',
        Trade.architect => 'Architect',
        Trade.quantitySurveyor => 'Quantity Surveyor',
        Trade.interiorDesigner => 'Interior Designer',
      };
}

enum UserRole {
  customer,
  fundi;

  static UserRole parse(String? v) =>
      v == 'fundi' ? UserRole.fundi : UserRole.customer;
}
