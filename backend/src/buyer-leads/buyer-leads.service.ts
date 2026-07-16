import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma, BuyerLead, BuyerLeadStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  buildPaginationMeta,
  PaginatedResult,
} from '../common/dto/pagination.dto';
import { CreateBuyerLeadDto } from './dto/create-buyer-lead.dto';
import { CreateMyBuyerLeadDto } from './dto/create-my-buyer-lead.dto';
import { UpdateBuyerLeadDto } from './dto/update-buyer-lead.dto';
import { QueryBuyerLeadDto } from './dto/query-buyer-lead.dto';

const SORTABLE = new Set([
  'createdAt',
  'updatedAt',
  'status',
  'customerName',
  'budgetMax',
]);

const STATUSES: BuyerLeadStatus[] = ['new', 'matched', 'contacted', 'closed'];

@Injectable()
export class BuyerLeadsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBuyerLeadDto) {
    const lead = await this.prisma.buyerLead.create({
      data: {
        listingType: dto.listingType,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        areaPreference: dto.areaPreference,
        budgetMin: dto.budgetMin ?? null,
        budgetMax: dto.budgetMax ?? null,
        sizePreference: dto.sizePreference,
        notes: dto.notes,
        status: dto.status ?? 'new',
      },
    });
    return this.serialize(lead);
  }

  async findAll(
    query: QueryBuyerLeadDto,
  ): Promise<PaginatedResult<ReturnType<BuyerLeadsService['serialize']>>> {
    const { page, pageSize, search, status, listingType, area } = query;

    const where: Prisma.BuyerLeadWhereInput = {
      ...(status ? { status } : {}),
      ...(listingType ? { listingType } : {}),
      ...(area
        ? { areaPreference: { contains: area, mode: 'insensitive' } }
        : {}),
      ...(search
        ? {
            OR: [
              { customerName: { contains: search, mode: 'insensitive' } },
              { customerPhone: { contains: search, mode: 'insensitive' } },
              { areaPreference: { contains: search, mode: 'insensitive' } },
              { sizePreference: { contains: search, mode: 'insensitive' } },
              { notes: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const sortBy = SORTABLE.has(query.sortBy ?? '')
      ? (query.sortBy as string)
      : 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.buyerLead.count({ where }),
      this.prisma.buyerLead.findMany({
        where,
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
    const lead = await this.prisma.buyerLead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundException('Buyer lead not found.');
    return this.serialize(lead);
  }

  async update(id: string, dto: UpdateBuyerLeadDto) {
    const existing = await this.prisma.buyerLead.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Buyer lead not found.');

    const lead = await this.prisma.buyerLead.update({
      where: { id },
      data: {
        listingType: dto.listingType,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        areaPreference: dto.areaPreference,
        ...(dto.budgetMin !== undefined ? { budgetMin: dto.budgetMin } : {}),
        ...(dto.budgetMax !== undefined ? { budgetMax: dto.budgetMax } : {}),
        sizePreference: dto.sizePreference,
        notes: dto.notes,
        status: dto.status,
      },
    });
    return this.serialize(lead);
  }

  async remove(id: string) {
    const existing = await this.prisma.buyerLead.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Buyer lead not found.');

    await this.prisma.buyerLead.delete({ where: { id } });
    return { id, deleted: true };
  }

  // ── Customer (mobile app) ────────────────────────────────────────────────

  /** A signed-in customer submits a buyer lead. Name/phone come from account. */
  async createForCustomer(customerId: string, dto: CreateMyBuyerLeadDto) {
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });
    if (!customer) throw new UnauthorizedException('Session is no longer valid.');

    const lead = await this.prisma.buyerLead.create({
      data: {
        listingType: dto.listingType,
        customerId,
        customerName: customer.name,
        customerPhone: customer.phone,
        areaPreference: dto.areaPreference,
        budgetMin: dto.budgetMin ?? null,
        budgetMax: dto.budgetMax ?? null,
        sizePreference: dto.sizePreference,
        notes: dto.notes,
        status: 'new',
      },
    });
    return this.serialize(lead);
  }

  /** All of one customer's buyer leads, newest first. */
  async findAllForCustomer(customerId: string) {
    const rows = await this.prisma.buyerLead.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((r) => this.serialize(r));
  }

  /** Counts grouped by status, for the dashboard and list filters. */
  async stats() {
    const grouped = await this.prisma.buyerLead.groupBy({
      by: ['status'],
      _count: { _all: true },
    });
    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<
      BuyerLeadStatus,
      number
    >;
    let total = 0;
    for (const g of grouped) {
      byStatus[g.status] = g._count._all;
      total += g._count._all;
    }
    return { total, new: byStatus.new, byStatus };
  }

  private serialize(lead: BuyerLead) {
    return {
      id: lead.id,
      listingType: lead.listingType,
      customerName: lead.customerName,
      customerPhone: lead.customerPhone,
      areaPreference: lead.areaPreference,
      budgetMin: lead.budgetMin !== null ? Number(lead.budgetMin) : null,
      budgetMax: lead.budgetMax !== null ? Number(lead.budgetMax) : null,
      sizePreference: lead.sizePreference,
      notes: lead.notes,
      status: lead.status,
      createdAt: lead.createdAt,
      updatedAt: lead.updatedAt,
    };
  }
}
