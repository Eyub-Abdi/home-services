import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma, Fundi, FundiRequest, FundiRequestStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../uploads/storage.service';
import {
  buildPaginationMeta,
  PaginatedResult,
} from '../common/dto/pagination.dto';
import { CreateRequestDto } from './dto/create-request.dto';
import { CreateMyRequestDto } from './dto/create-my-request.dto';
import { RespondRequestDto } from './dto/respond-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import { QueryRequestDto } from './dto/query-request.dto';

const SORTABLE = new Set([
  'createdAt',
  'updatedAt',
  'status',
  'customerName',
  'area',
]);

type RequestWithFundi = FundiRequest & { fundi: Fundi };

const STATUSES: FundiRequestStatus[] = [
  'pending',
  'accepted',
  'rejected',
  'completed',
  'cancelled',
];

@Injectable()
export class RequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async create(dto: CreateRequestDto) {
    // Fail early with a clear message rather than a raw FK error.
    const fundi = await this.prisma.fundi.findUnique({ where: { id: dto.fundiId } });
    if (!fundi) throw new NotFoundException('Fundi not found.');

    const status = dto.status ?? 'pending';
    const request = await this.prisma.fundiRequest.create({
      data: {
        fundiId: dto.fundiId,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        area: dto.area,
        description: dto.description,
        status,
        respondedAt: this.isResponded(status) ? new Date() : null,
      },
      include: { fundi: true },
    });
    return this.serialize(request);
  }

  async findAll(
    query: QueryRequestDto,
  ): Promise<PaginatedResult<ReturnType<RequestsService['serialize']>>> {
    const { page, pageSize, search, status, fundiId, area } = query;

    const where: Prisma.FundiRequestWhereInput = {
      ...(status ? { status } : {}),
      ...(fundiId ? { fundiId } : {}),
      ...(area ? { area: { contains: area, mode: 'insensitive' } } : {}),
      ...(search
        ? {
            OR: [
              { customerName: { contains: search, mode: 'insensitive' } },
              { customerPhone: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { area: { contains: search, mode: 'insensitive' } },
              { fundi: { name: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const sortBy = SORTABLE.has(query.sortBy ?? '')
      ? (query.sortBy as string)
      : 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.fundiRequest.count({ where }),
      this.prisma.fundiRequest.findMany({
        where,
        include: { fundi: true },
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
    const request = await this.prisma.fundiRequest.findUnique({
      where: { id },
      include: { fundi: true },
    });
    if (!request) throw new NotFoundException('Request not found.');
    return this.serialize(request);
  }

  async update(id: string, dto: UpdateRequestDto) {
    const existing = await this.prisma.fundiRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Request not found.');

    if (dto.fundiId && dto.fundiId !== existing.fundiId) {
      const fundi = await this.prisma.fundi.findUnique({ where: { id: dto.fundiId } });
      if (!fundi) throw new NotFoundException('Fundi not found.');
    }

    // Stamp respondedAt the first time the request is accepted/rejected.
    const respondedAt =
      dto.status && this.isResponded(dto.status) && !existing.respondedAt
        ? new Date()
        : undefined;

    const request = await this.prisma.fundiRequest.update({
      where: { id },
      data: { ...dto, ...(respondedAt ? { respondedAt } : {}) },
      include: { fundi: true },
    });
    return this.serialize(request);
  }

  async remove(id: string) {
    const existing = await this.prisma.fundiRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Request not found.');

    await this.prisma.fundiRequest.delete({ where: { id } });
    return { id, deleted: true };
  }

  /** Counts grouped by status, for the dashboard and list filters. */
  async stats() {
    const grouped = await this.prisma.fundiRequest.groupBy({
      by: ['status'],
      _count: { _all: true },
    });
    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<
      FundiRequestStatus,
      number
    >;
    let total = 0;
    for (const g of grouped) {
      byStatus[g.status] = g._count._all;
      total += g._count._all;
    }
    return { total, pending: byStatus.pending, byStatus };
  }

  // ── Customer (mobile app) ────────────────────────────────────────────────

  /** A signed-in customer requests a fundi. Name/phone come from the account. */
  async createForCustomer(customerId: string, dto: CreateMyRequestDto) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });
    if (!customer) throw new UnauthorizedException('Session is no longer valid.');

    const fundi = await this.prisma.fundi.findUnique({ where: { id: dto.fundiId } });
    if (!fundi) throw new NotFoundException('Fundi not found.');
    // Customers may only hire fundis the admin has verified (curated trust).
    if (!fundi.verified) {
      throw new BadRequestException('This fundi is not available for requests.');
    }

    // Keep only selected services this fundi actually offers (case-insensitive),
    // storing the fundi's canonical spelling.
    const offered = new Map(fundi.services.map((s) => [s.toLowerCase(), s]));
    const services = (dto.services ?? [])
      .map((s) => offered.get(s.trim().toLowerCase()))
      .filter((s): s is string => Boolean(s));

    const request = await this.prisma.fundiRequest.create({
      data: {
        fundiId: dto.fundiId,
        customerId,
        customerName: customer.name,
        customerPhone: customer.phone,
        area: dto.area,
        services,
        description: dto.description,
        status: 'pending',
      },
      include: { fundi: true },
    });
    return this.serialize(request);
  }

  /** All of one customer's fundi requests, newest first. */
  async findAllForCustomer(customerId: string) {
    const rows = await this.prisma.fundiRequest.findMany({
      where: { customerId },
      include: { fundi: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.serialize(r));
  }

  // ── Fundi (mobile app) ───────────────────────────────────────────────────

  /** The requests assigned to one fundi, optionally filtered by status. */
  async findAllForFundi(fundiId: string, status?: FundiRequestStatus) {
    const rows = await this.prisma.fundiRequest.findMany({
      where: { fundiId, ...(status ? { status } : {}) },
      include: { fundi: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.serialize(r));
  }

  /**
   * A fundi responds to their own request. Only a narrow set of transitions is
   * allowed: pending → accepted/rejected, and accepted → completed.
   */
  async respondAsFundi(fundiId: string, id: string, dto: RespondRequestDto) {
    const existing = await this.prisma.fundiRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Request not found.');
    if (existing.fundiId !== fundiId) {
      throw new ForbiddenException('This request is not assigned to you.');
    }

    const allowed: Record<string, FundiRequestStatus[]> = {
      pending: ['accepted', 'rejected'],
      accepted: ['completed'],
    };
    if (!allowed[existing.status]?.includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change a ${existing.status} request to ${dto.status}.`,
      );
    }

    const request = await this.prisma.fundiRequest.update({
      where: { id },
      data: {
        status: dto.status,
        ...(this.isResponded(dto.status) && !existing.respondedAt
          ? { respondedAt: new Date() }
          : {}),
      },
      include: { fundi: true },
    });
    return this.serialize(request);
  }

  private isResponded(status: FundiRequestStatus): boolean {
    return status === 'accepted' || status === 'rejected';
  }

  private serialize(request: RequestWithFundi) {
    const { fundi } = request;
    return {
      id: request.id,
      fundiId: request.fundiId,
      fundi: {
        id: fundi.id,
        name: fundi.name,
        trade: fundi.trade,
        area: fundi.area,
        phone: fundi.phone,
        photoUrl: fundi.photoKey ? this.storage.getPublicUrl(fundi.photoKey) : null,
      },
      customerName: request.customerName,
      customerPhone: request.customerPhone,
      area: request.area,
      services: request.services,
      description: request.description,
      status: request.status,
      respondedAt: request.respondedAt,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
    };
  }
}
