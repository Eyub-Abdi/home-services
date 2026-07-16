import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtPayload, AuthenticatedAdmin } from './strategies/jwt.strategy';

const ADMIN_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
} satisfies Prisma.AdminSelect;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const admin = await this.prisma.admin.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });

    // Same error whether the email is unknown or the password is wrong, so we
    // don't reveal which admin accounts exist.
    const invalid = new UnauthorizedException('Invalid email or password.');
    if (!admin) throw invalid;

    const ok = await bcrypt.compare(dto.password, admin.passwordHash);
    if (!ok) throw invalid;

    const payload: JwtPayload = {
      sub: admin.id,
      email: admin.email,
      role: admin.role,
    };
    const accessToken = await this.jwt.signAsync(payload);

    return {
      accessToken,
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        createdAt: admin.createdAt,
      } satisfies AuthenticatedAdmin,
    };
  }

  /** Returns the current admin profile (used by GET /auth/me). */
  me(admin: AuthenticatedAdmin) {
    return admin;
  }

  /** Update the signed-in admin's name and/or email. */
  async updateProfile(admin: AuthenticatedAdmin, dto: UpdateProfileDto) {
    const data: Prisma.AdminUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.email !== undefined) data.email = dto.email.toLowerCase().trim();

    try {
      return await this.prisma.admin.update({
        where: { id: admin.id },
        data,
        select: ADMIN_SELECT,
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException('That email is already in use.');
      }
      throw e;
    }
  }

  /** Change the signed-in admin's password after verifying the current one. */
  async changePassword(admin: AuthenticatedAdmin, dto: ChangePasswordDto) {
    const record = await this.prisma.admin.findUnique({
      where: { id: admin.id },
    });
    if (!record) throw new UnauthorizedException('Session is no longer valid.');

    const ok = await bcrypt.compare(dto.currentPassword, record.passwordHash);
    if (!ok) throw new BadRequestException('Current password is incorrect.');

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'New password must be different from the current one.',
      );
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.admin.update({
      where: { id: admin.id },
      data: { passwordHash },
    });
    return { success: true };
  }
}
