import 'package:flutter_test/flutter_test.dart';
import 'package:zanzibar_mobile/core/utils/formatters.dart';
import 'package:zanzibar_mobile/shared/models/enums.dart';
import 'package:zanzibar_mobile/shared/models/fundi.dart';
import 'package:zanzibar_mobile/shared/models/fundi_request.dart';
import 'package:zanzibar_mobile/shared/models/listing.dart';
import 'package:zanzibar_mobile/shared/models/paginated.dart';

void main() {
  group('enums', () {
    test('Trade wire round-trips snake_case values', () {
      expect(Trade.ceilingInstaller.wire, 'ceiling_installer');
      expect(Trade.parse('ceiling_installer'), Trade.ceilingInstaller);
      expect(Trade.parse('electrician'), Trade.electrician);
    });

    test('unknown enum strings fall back instead of throwing', () {
      expect(Trade.parse('nonsense'), Trade.builder);
      expect(ListingType.parse(null), ListingType.land);
      expect(FundiRequestStatus.parse('???'), FundiRequestStatus.pending);
    });

    test('BuyerLeadStatus maps backend "new" to newLead', () {
      expect(BuyerLeadStatus.parse('new'), BuyerLeadStatus.newLead);
      expect(BuyerLeadStatus.newLead.label, 'Submitted');
    });
  });

  group('Listing.fromJson', () {
    test('parses price as number and resolves cover from photos', () {
      final listing = Listing.fromJson({
        'id': 'l1',
        'listingType': 'house',
        'title': 'Villa',
        'price': 420000000,
        'priceNegotiable': true,
        'area': 'Fumba',
        'size': '3 bed',
        'description': 'Nice',
        'sellerType': 'dalali',
        'contactName': 'Asha',
        'contactPhone': '+255',
        'status': 'approved',
        'photos': [
          {'id': 'p1', 'url': 'http://x/1.jpg', 'position': 0},
        ],
      });
      expect(listing.price, 420000000);
      expect(listing.listingType, ListingType.house);
      expect(listing.priceNegotiable, isTrue);
      expect(listing.coverUrl, 'http://x/1.jpg');
    });

    test('tolerates missing fields', () {
      final listing = Listing.fromJson({'id': 'x'});
      expect(listing.title, '');
      expect(listing.photos, isEmpty);
      expect(listing.coverUrl, isNull);
    });
  });

  test('FundiRequest parses nested fundi summary + requested services', () {
    final req = FundiRequest.fromJson({
      'id': 'r1',
      'fundi': {'id': 'f1', 'name': 'Juma', 'trade': 'builder', 'area': 'Stone Town', 'phone': '+255'},
      'customerName': 'Amina',
      'customerPhone': '+255',
      'area': 'Stone Town',
      'services': ['Plastering (Palasta)', 'Tiling'],
      'description': 'Wall repair',
      'status': 'accepted',
    });
    expect(req.fundi.name, 'Juma');
    expect(req.fundi.trade, Trade.builder);
    expect(req.status, FundiRequestStatus.accepted);
    expect(req.services, ['Plastering (Palasta)', 'Tiling']);
  });

  test('Fundi parses free-text service tags (defaults to empty)', () {
    final withServices = Fundi.fromJson({
      'id': 'f1',
      'name': 'Juma',
      'trade': 'builder',
      'area': 'Stone Town',
      'phone': '+255',
      'verified': true,
      'services': ['Foundation (Msingi)', 'Plastering (Palasta)'],
    });
    expect(withServices.services, hasLength(2));
    expect(Fundi.fromJson({'id': 'x'}).services, isEmpty);
  });

  test('Paginated reads data + meta', () {
    final page = Paginated.fromJson({
      'data': [
        {'id': 'a'},
        {'id': 'b'},
      ],
      'meta': {'page': 1, 'totalPages': 3, 'total': 30, 'hasNextPage': true},
    }, (j) => j['id'] as String);
    expect(page.data, ['a', 'b']);
    expect(page.hasNextPage, isTrue);
    expect(page.totalPages, 3);
  });

  group('Fmt', () {
    test('compact price uses B/M/K suffixes', () {
      expect(Fmt.priceCompact(185000000), 'TZS 185M');
      expect(Fmt.priceCompact(74500000), 'TZS 74.5M');
      expect(Fmt.priceCompact(620000), 'TZS 620K');
    });

    test('budget range handles open ends', () {
      expect(Fmt.budgetRange(null, null), 'Any budget');
      expect(Fmt.budgetRange(null, 200000000), 'Up to TZS 200M');
      expect(Fmt.budgetRange(100000000, null), 'From TZS 100M');
    });
  });
}
