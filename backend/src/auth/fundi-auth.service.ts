import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../uploads/storage.service';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtPayload, AuthPrincipal } from './strategies/jwt.strategy';

@Injectable()
export class FundiAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly storage: StorageService,
  ) {}

  /**
   * Fundi login. Fundis never self-register — an admin provisions credentials
   * on the directory record first (see FundisService.setAccount).
   */
  async login(dto: LoginDto) {
    const fundi = await this.prisma.fundi.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });
    const invalid = new UnauthorizedException('Invalid email or password.');
    if (!fundi || !fundi.passwordHash) throw invalid;

    const ok = await bcrypt.compare(dto.password, fundi.passwordHash);
    if (!ok) throw invalid;

    const payload: JwtPayload = {
      sub: fundi.id,
      email: fundi.email!,
      role: 'fundi',
    };
    const accessToken = await this.jwt.signAsync(payload);
    return { accessToken, user: this.serialize(fundi) };
  }

  me(principal: AuthPrincipal) {
    return this.getProfile(principal.id);
  }

  async getProfile(id: string) {
    const fundi = await this.prisma.fundi.findUnique({ where: { id } });
    if (!fundi) throw new UnauthorizedException('Session is no longer valid.');
    return this.serialize(fundi);
  }

  async changePassword(principal: AuthPrincipal, dto: ChangePasswordDto) {
    const record = await this.prisma.fundi.findUnique({
      where: { id: principal.id },
    });
    if (!record?.passwordHash) {
      throw new UnauthorizedException('Session is no longer valid.');
    }

    const ok = await bcrypt.compare(dto.currentPassword, record.passwordHash);
    if (!ok) throw new BadRequestException('Current password is incorrect.');
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'New password must be different from the current one.',
      );
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.fundi.update({
      where: { id: principal.id },
      data: { passwordHash },
    });
    return { success: true };
  }

  /** Public-safe fundi shape (never exposes the password hash). */
  private serialize(fundi: Prisma.FundiGetPayload<object>) {
    return {
      id: fundi.id,
      name: fundi.name,
      email: fundi.email,
      trade: fundi.trade,
      area: fundi.area,
      phone: fundi.phone,
      photoKey: fundi.photoKey,
      photoUrl: fundi.photoKey ? this.storage.getPublicUrl(fundi.photoKey) : null,
      yearsExperience: fundi.yearsExperience,
      notes: fundi.notes,
      verified: fundi.verified,
      verifiedAt: fundi.verifiedAt,
      role: 'fundi' as const,
      createdAt: fundi.createdAt,
      updatedAt: fundi.updatedAt,
    };
  }
}
