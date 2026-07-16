import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Listing, ListingPhoto } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../uploads/storage.service';
import {
  buildPaginationMeta,
  PaginatedResult,
} from '../common/dto/pagination.dto';
import { CreateListingDto } from './dto/create-listing.dto';
import { UpdateListingDto } from './dto/update-listing.dto';
import { ModerateListingDto } from './dto/moderate-listing.dto';
import { QueryListingDto } from './dto/query-listing.dto';

const SORTABLE = new Set([
  'createdAt',
  'updatedAt',
  'price',
  'title',
  'area',
  'status',
]);

type ListingWithPhotos = Listing & { photos: ListingPhoto[] };

@Injectable()
export class ListingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async create(dto: CreateListingDto) {
    const { photos, ...data } = dto;
    const listing = await this.prisma.listing.create({
      data: {
        ...data,
        photos: photos?.length
          ? {
              create: photos.map((key, index) => ({ key, position: index })),
            }
          : undefined,
      },
      include: { photos: { orderBy: { position: 'asc' } } },
    });
    return this.serialize(listing);
  }

  async findAll(
    query: QueryListingDto,
  ): Promise<PaginatedResult<ReturnType<ListingsService['serialize']>>> {
    const { page, pageSize, search, listingType, status, area } = query;

    const where: Prisma.ListingWhereInput = {
      ...(listingType ? { listingType } : {}),
      ...(status ? { status } : {}),
      ...(area ? { area: { contains: area, mode: 'insensitive' } } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { area: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { contactName: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const sortBy = SORTABLE.has(query.sortBy ?? '')
      ? (query.sortBy as string)
      : 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.listing.count({ where }),
      this.prisma.listing.findMany({
        where,
        include: { photos: { orderBy: { position: 'asc' } } },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return {
      data: rows.map((r) => this.serialize(r)),
      meta: buildPaginationMeta(total, page, pageSize),
    };
  }

  async findOne(id: string) {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
      include: { photos: { orderBy: { position: 'asc' } } },
    });
    if (!listing) throw new NotFoundException('Listing not found.');
    return this.serialize(listing);
  }

  async update(id: string, dto: UpdateListingDto) {
    const existing = await this.prisma.listing.findUnique({
      where: { id },
      include: { photos: true },
    });
    if (!existing) throw new NotFoundException('Listing not found.');

    const { photos, ...data } = dto;

    const listing = await this.prisma.$transaction(async (tx) => {
      if (photos) {
        // Replace the full photo set. Remove files no longer referenced.
        const keptKeys = new Set(photos);
        const removed = existing.photos.filter((p) => !keptKeys.has(p.key));
        await tx.listingPhoto.deleteMany({ where: { listingId: id } });
        await tx.listingPhoto.createMany({
          data: photos.map((key, index) => ({
            listingId: id,
            key,
            position: index,
          })),
        });
        // Delete orphaned files after the DB commit succeeds (best-effort).
        await Promise.all(removed.map((p) => this.storage.remove(p.key)));
      }

      return tx.listing.update({
        where: { id },
        data,
        include: { photos: { orderBy: { position: 'asc' } } },
      });
    });

    return this.serialize(listing);
  }

  /**
   * Move a listing along the moderation pipeline (approve / reject / mark sold /
   * send back to pending). A rejection must carry a reason; every other status
   * clears any previous reason.
   */
  async moderate(id: string, dto: ModerateListingDto) {
    const existing = await this.prisma.listing.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Listing not found.');

    const rejecting = dto.status === 'rejected';
    if (rejecting && !dto.rejectionReason?.trim()) {
      throw new BadRequestException('A rejection reason is required.');
    }

    const listing = await this.prisma.listing.update({
      where: { id },
      data: {
        status: dto.status,
        rejectionReason: rejecting ? dto.rejectionReason!.trim() : null,
      },
      include: { photos: { orderBy: { position: 'asc' } } },
    });
    return this.serialize(listing);
  }

  async remove(id: string) {
    const existing = await this.prisma.listing.findUnique({
      where: { id },
      include: { photos: true },
    });
    if (!existing) throw new NotFoundException('Listing not found.');

    await this.prisma.listing.delete({ where: { id } });
    await Promise.all(existing.photos.map((p) => this.storage.remove(p.key)));
    return { id, deleted: true };
  }

  /** Aggregate counts for the dashboard home. */
  async stats() {
    const [total, pending, approved, rejected, sold, land, house] =
      await this.prisma.$transaction([
        this.prisma.listing.count(),
        this.prisma.listing.count({ where: { status: 'pending' } }),
        this.prisma.listing.count({ where: { status: 'approved' } }),
        this.prisma.listing.count({ where: { status: 'rejected' } }),
        this.prisma.listing.count({ where: { status: 'sold' } }),
        this.prisma.listing.count({ where: { listingType: 'land' } }),
        this.prisma.listing.count({ where: { listingType: 'house' } }),
      ]);
    return {
      total,
      pending,
      approved,
      rejected,
      sold,
      byType: { land, house },
    };
  }

  /** Shape a DB row for the API: number price + resolved photo URLs. */
  private serialize(listing: ListingWithPhotos) {
    return {
      id: listing.id,
      listingType: listing.listingType,
      title: listing.title,
      price: Number(listing.price),
      priceNegotiable: listing.priceNegotiable,
      area: listing.area,
      size: listing.size,
      description: listing.description,
      sellerType: listing.sellerType,
      contactName: listing.contactName,
      contactPhone: listing.contactPhone,
      status: listing.status,
      rejectionReason: listing.rejectionReason,
      photos: listing.photos.map((p) => ({
        id: p.id,
        key: p.key,
        position: p.position,
        url: this.storage.getPublicUrl(p.key),
      })),
      createdAt: listing.createdAt,
      updatedAt: listing.updatedAt,
    };
  }
}
