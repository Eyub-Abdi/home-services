import '../../core/utils/parse.dart';
import 'enums.dart';

class ListingPhoto {
  const ListingPhoto({required this.id, required this.url, required this.position});

  final String id;
  final String url;
  final int position;

  factory ListingPhoto.fromJson(Map<String, dynamic> json) => ListingPhoto(
        id: json['id'] as String? ?? '',
        url: Parse.mediaUrl(json['url']) ?? '',
        position: Parse.toInt(json['position']),
      );
}

class Listing {
  const Listing({
    required this.id,
    required this.listingType,
    required this.title,
    required this.price,
    required this.priceNegotiable,
    required this.area,
    required this.size,
    required this.description,
    required this.sellerType,
    required this.contactName,
    required this.contactPhone,
    required this.status,
    required this.photos,
  });

  final String id;
  final ListingType listingType;
  final String title;
  final double price;
  final bool priceNegotiable;
  final String area;
  final String size;
  final String description;
  final SellerType sellerType;
  final String contactName;
  final String contactPhone;
  final ListingStatus status;
  final List<ListingPhoto> photos;

  String? get coverUrl => photos.isNotEmpty ? photos.first.url : null;

  factory Listing.fromJson(Map<String, dynamic> json) => Listing(
        id: json['id'] as String? ?? '',
        listingType: ListingType.parse(json['listingType'] as String?),
        title: json['title'] as String? ?? '',
        price: Parse.toDouble(json['price']),
        priceNegotiable: json['priceNegotiable'] as bool? ?? false,
        area: json['area'] as String? ?? '',
        size: json['size'] as String? ?? '',
        description: json['description'] as String? ?? '',
        sellerType: SellerType.parse(json['sellerType'] as String?),
        contactName: json['contactName'] as String? ?? '',
        contactPhone: json['contactPhone'] as String? ?? '',
        status: ListingStatus.parse(json['status'] as String?),
        photos: (json['photos'] as List? ?? const [])
            .whereType<Map>()
            .map((e) => ListingPhoto.fromJson(e.cast<String, dynamic>()))
            .toList(),
      );
}
