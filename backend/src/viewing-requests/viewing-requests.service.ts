import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  Listing,
  ListingPhoto,
  ViewingRequest,
  ViewingRequestStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../uploads/storage.service';
import {
  buildPaginationMeta,
  PaginatedResult,
} from '../common/dto/pagination.dto';
import { UnauthorizedException } from '@nestjs/common';
import { CreateViewingRequestDto } from './dto/create-viewing-request.dto';
import { CreateMyViewingRequestDto } from './dto/create-my-viewing-request.dto';
import { UpdateViewingRequestDto } from './dto/update-viewing-request.dto';
import { QueryViewingRequestDto } from './dto/query-viewing-request.dto';

const SORTABLE = new Set([
  'createdAt',
  'updatedAt',
  'status',
  'customerName',
  'preferredDate',
  'scheduledDate',
]);

const STATUSES: ViewingRequestStatus[] = [
  'pending',
  'scheduled',
  'completed',
  'cancelled',
];

type ViewingWithListing = ViewingRequest & {
  listing: Listing & { photos: ListingPhoto[] };
};

const listingInclude = {
  listing: { include: { photos: { orderBy: { position: 'asc' as const } } } },
};

@Injectable()
export class ViewingRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async create(dto: CreateViewingRequestDto) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: dto.listingId },
    });
    if (!listing) throw new NotFoundException('Property not found.');

    const status = dto.status ?? 'pending';
    const request = await this.prisma.viewingRequest.create({
      data: {
        listingId: dto.listingId,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        preferredDate: dto.preferredDate,
        notes: dto.notes,
        status,
      },
      include: listingInclude,
    });
    return this.serialize(request);
  }

  async findAll(
    query: QueryViewingRequestDto,
  ): Promise<PaginatedResult<ReturnType<ViewingRequestsService['serialize']>>> {
    const { page, pageSize, search, status, listingId } = query;

    const where: Prisma.ViewingRequestWhereInput = {
      ...(status ? { status } : {}),
      ...(listingId ? { listingId } : {}),
      ...(search
        ? {
            OR: [
              { customerName: { contains: search, mode: 'insensitive' } },
              { customerPhone: { contains: search, mode: 'insensitive' } },
              { notes: { contains: search, mode: 'insensitive' } },
              { listing: { title: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const sortBy = SORTABLE.has(query.sortBy ?? '')
      ? (query.sortBy as string)
      : 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.viewingRequest.count({ where }),
      this.prisma.viewingRequest.findMany({
        where,
        include: listingInclude,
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
    const request = await this.prisma.viewingRequest.findUnique({
      where: { id },
      include: listingInclude,
    });
    if (!request) throw new NotFoundException('Viewing request not found.');
    return this.serialize(request);
  }

  async update(id: string, dto: UpdateViewingRequestDto) {
    const existing = await this.prisma.viewingRequest.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Viewing request not found.');

    if (dto.listingId && dto.listingId !== existing.listingId) {
      const listing = await this.prisma.listing.findUnique({
        where: { id: dto.listingId },
      });
      if (!listing) throw new NotFoundException('Property not found.');
    }

    // Scheduling requires a confirmed date — either already set or provided now.
    const nextStatus = dto.status ?? existing.status;
    const nextScheduled =
      dto.scheduledDate !== undefined ? dto.scheduledDate : existing.scheduledDate;
    if (nextStatus === 'scheduled' && !nextScheduled) {
      throw new BadRequestException(
        'Set a scheduled date/time before marking the viewing as scheduled.',
      );
    }

    const request = await this.prisma.viewingRequest.update({
      where: { id },
      data: {
        listingId: dto.listingId,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        preferredDate: dto.preferredDate,
        notes: dto.notes,
        status: dto.status,
        ...(dto.scheduledDate !== undefined
          ? { scheduledDate: dto.scheduledDate }
          : {}),
      },
      include: listingInclude,
    });
    return this.serialize(request);
  }

  async remove(id: string) {
    const existing = await this.prisma.viewingRequest.findUnique({
      where: { id },
    });
    if (!existing) throw new NotFoundException('Viewing request not found.');

    await this.prisma.viewingRequest.delete({ where: { id } });
    return { id, deleted: true };
  }

  // ── Customer (mobile app) ────────────────────────────────────────────────

  /** A signed-in customer asks to view a property (approved listings only). */
  async createForCustomer(customerId: string, dto: CreateMyViewingRequestDto) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });
    if (!customer) throw new UnauthorizedException('Session is no longer valid.');

    const listing = await this.prisma.listing.findUnique({
      where: { id: dto.listingId },
    });
    if (!listing || listing.status !== 'approved') {
      throw new NotFoundException('Property not found.');
    }

    const request = await this.prisma.viewingRequest.create({
      data: {
        listingId: dto.listingId,
        customerId,
        customerName: customer.name,
        customerPhone: customer.phone,
        preferredDate: dto.preferredDate,
        notes: dto.notes,
        status: 'pending',
      },
      include: listingInclude,
    });
    return this.serialize(request);
  }

  /** All of one customer's viewing requests, newest first. */
  async findAllForCustomer(customerId: string) {
    const rows = await this.prisma.viewingRequest.findMany({
      where: { customerId },
      include: listingInclude,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.serialize(r));
  }

  /** Counts grouped by status, for the dashboard and list filters. */
  async stats() {
    const grouped = await this.prisma.viewingRequest.groupBy({
      by: ['status'],
      _count: { _all: true },
    });
    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<
      ViewingRequestStatus,
      number
    >;
    let total = 0;
    for (const g of grouped) {
      byStatus[g.status] = g._count._all;
      total += g._count._all;
    }
    return { total, pending: byStatus.pending, byStatus };
  }

  private serialize(request: ViewingWithListing) {
    const { listing } = request;
    const cover = listing.photos[0];
    return {
      id: request.id,
      listingId: request.listingId,
      listing: {
        id: listing.id,
        title: listing.title,
        listingType: listing.listingType,
        area: listing.area,
        price: Number(listing.price),
        status: listing.status,
        coverUrl: cover ? this.storage.getPublicUrl(cover.key) : null,
      },
      customerName: request.customerName,
      customerPhone: request.customerPhone,
      preferredDate: request.preferredDate,
      scheduledDate: request.scheduledDate,
      notes: request.notes,
      status: request.status,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
    };
  }
}
