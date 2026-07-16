import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Fundi, Trade } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../uploads/storage.service';
import {
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import {
  buildPaginationMeta,
  PaginatedResult,
} from '../common/dto/pagination.dto';
import { CreateFundiDto } from './dto/create-fundi.dto';
import { UpdateFundiDto } from './dto/update-fundi.dto';
import { UpdateFundiProfileDto } from './dto/update-fundi-profile.dto';
import { VerifyFundiDto } from './dto/verify-fundi.dto';
import { SetFundiAccountDto } from './dto/set-fundi-account.dto';
import { QueryFundiDto } from './dto/query-fundi.dto';

const SORTABLE = new Set([
  'createdAt',
  'updatedAt',
  'name',
  'trade',
  'area',
  'yearsExperience',
]);

@Injectable()
export class FundisService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async create(dto: CreateFundiDto) {
    const { services, ...rest } = dto;
    const fundi = await this.prisma.fundi.create({
      data: {
        ...rest,
        ...(services ? { services: this.cleanServices(services) } : {}),
      },
    });
    return this.serialize(fundi);
  }

  /** Trim, drop empties, and de-duplicate a free-text service tag list. */
  private cleanServices(services: string[]): string[] {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const s of services) {
      const trimmed = s.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !seen.has(key)) {
        seen.add(key);
        out.push(trimmed);
      }
    }
    return out;
  }

  async findAll(
    query: QueryFundiDto,
  ): Promise<PaginatedResult<ReturnType<FundisService['serialize']>>> {
    const { page, pageSize, search, trade, area, verified, service } = query;

    const where: Prisma.FundiWhereInput = {
      ...(trade ? { trade } : {}),
      ...(verified !== undefined ? { verified } : {}),
      ...(service ? { services: { has: service } } : {}),
      ...(area ? { area: { contains: area, mode: 'insensitive' } } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { area: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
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
      this.prisma.fundi.count({ where }),
      this.prisma.fundi.findMany({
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
    const fundi = await this.prisma.fundi.findUnique({ where: { id } });
    if (!fundi) throw new NotFoundException('Fundi not found.');
    return this.serialize(fundi);
  }

  async update(id: string, dto: UpdateFundiDto) {
    const existing = await this.prisma.fundi.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Fundi not found.');

    const { services, ...rest } = dto;
    const fundi = await this.prisma.fundi.update({
      where: { id },
      data: {
        ...rest,
        ...(services !== undefined
          ? { services: this.cleanServices(services) }
          : {}),
      },
    });

    // If the photo changed, clean up the old file.
    if (
      dto.photoKey !== undefined &&
      existing.photoKey &&
      existing.photoKey !== dto.photoKey
    ) {
      await this.storage.remove(existing.photoKey);
    }
    return this.serialize(fundi);
  }

  /** Verify or un-verify a fundi, stamping `verifiedAt` when turning it on. */
  async setVerification(id: string, dto: VerifyFundiDto) {
    const existing = await this.prisma.fundi.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Fundi not found.');

    const fundi = await this.prisma.fundi.update({
      where: { id },
      data: {
        verified: dto.verified,
        verifiedAt: dto.verified ? (existing.verifiedAt ?? new Date()) : null,
      },
    });
    return this.serialize(fundi);
  }

  async remove(id: string) {
    const existing = await this.prisma.fundi.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Fundi not found.');

    await this.prisma.fundi.delete({ where: { id } });
    if (existing.photoKey) await this.storage.remove(existing.photoKey);
    return { id, deleted: true };
  }

  /**
   * Admin-only: provision or reset login credentials for a fundi, turning the
   * directory record into a loginable account. This is the only way a fundi
   * gets a login (they never self-register).
   */
  async setAccount(id: string, dto: SetFundiAccountDto) {
    const existing = await this.prisma.fundi.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Fundi not found.');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    try {
      const fundi = await this.prisma.fundi.update({
        where: { id },
        data: { email: dto.email.toLowerCase().trim(), passwordHash },
      });
      return this.serialize(fundi);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('That email is already in use by another account.');
      }
      throw e;
    }
  }

  /** Admin-only: revoke a fundi's login without deleting the directory record. */
  async clearAccount(id: string) {
    const existing = await this.prisma.fundi.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Fundi not found.');
    if (!existing.email && !existing.passwordHash) {
      throw new BadRequestException('This fundi has no login to remove.');
    }
    const fundi = await this.prisma.fundi.update({
      where: { id },
      data: { email: null, passwordHash: null },
    });
    return this.serialize(fundi);
  }

  /** Self-service: a signed-in fundi edits their own limited profile fields. */
  async updateOwnProfile(id: string, dto: UpdateFundiProfileDto) {
    const existing = await this.prisma.fundi.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Fundi not found.');

    const fundi = await this.prisma.fundi.update({
      where: { id },
      data: {
        ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
        ...(dto.photoKey !== undefined ? { photoKey: dto.photoKey } : {}),
        ...(dto.services !== undefined
          ? { services: this.cleanServices(dto.services) }
          : {}),
      },
    });

    if (
      dto.photoKey !== undefined &&
      existing.photoKey &&
      existing.photoKey !== dto.photoKey
    ) {
      await this.storage.remove(existing.photoKey);
    }
    return this.serialize(fundi);
  }

  /**
   * The distinct services offered across verified fundis, each with how many
   * fundis provide it and which trades they span. Powers the service-first
   * browse in the mobile app. Sorted by popularity then name.
   */
  async listServices() {
    const fundis = await this.prisma.fundi.findMany({
      where: { verified: true },
      select: { services: true, trade: true },
    });

    const map = new Map<
      string,
      { name: string; count: number; trades: Set<Trade> }
    >();
    for (const f of fundis) {
      for (const raw of f.services) {
        const name = raw.trim();
        if (!name) continue;
        const key = name.toLowerCase();
        const entry = map.get(key) ?? { name, count: 0, trades: new Set() };
        entry.count += 1;
        entry.trades.add(f.trade);
        map.set(key, entry);
      }
    }

    return [...map.values()]
      .map((e) => ({ name: e.name, count: e.count, trades: [...e.trades] }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }

  /** Counts for the dashboard: total, verified, and a breakdown by trade. */
  async stats() {
    const grouped = await this.prisma.fundi.groupBy({
      by: ['trade'],
      _count: { _all: true },
    });
    const [total, verified] = await this.prisma.$transaction([
      this.prisma.fundi.count(),
      this.prisma.fundi.count({ where: { verified: true } }),
    ]);

    const byTrade = Object.fromEntries(
      Object.values(Trade).map((t) => [t, 0]),
    ) as Record<Trade, number>;
    for (const g of grouped) byTrade[g.trade] = g._count._all;

    return { total, verified, byTrade };
  }

  private serialize(fundi: Fundi) {
    return {
      id: fundi.id,
      name: fundi.name,
      trade: fundi.trade,
      area: fundi.area,
      phone: fundi.phone,
      photoKey: fundi.photoKey,
      photoUrl: fundi.photoKey ? this.storage.getPublicUrl(fundi.photoKey) : null,
      yearsExperience: fundi.yearsExperience,
      notes: fundi.notes,
      services: fundi.services,
      verified: fundi.verified,
      verifiedAt: fundi.verifiedAt,
      email: fundi.email,
      hasLogin: Boolean(fundi.email && fundi.passwordHash), // account provisioned?
      createdAt: fundi.createdAt,
      updatedAt: fundi.updatedAt,
    };
  }
}
