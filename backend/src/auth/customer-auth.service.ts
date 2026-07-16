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
import { RegisterCustomerDto } from './dto/register-customer.dto';
import { UpdateCustomerProfileDto } from './dto/update-customer-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtPayload, AuthPrincipal } from './strategies/jwt.strategy';

const CUSTOMER_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  createdAt: true,
} satisfies Prisma.CustomerSelect;

type CustomerProfile = Prisma.CustomerGetPayload<{ select: typeof CUSTOMER_SELECT }>;

@Injectable()
export class CustomerAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  /** Self-service customer registration → account + signed token. */
  async register(dto: RegisterCustomerDto) {
    const email = dto.email.toLowerCase().trim();
    const passwordHash = await bcrypt.hash(dto.password, 10);
    try {
      const customer = await this.prisma.customer.create({
        data: { name: dto.name.trim(), email, phone: dto.phone.trim(), passwordHash },
        select: CUSTOMER_SELECT,
      });
      return this.session(customer);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('An account with that email already exists.');
      }
      throw e;
    }
  }

  async login(dto: LoginDto) {
    const customer = await this.prisma.customer.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });
    // Same error for unknown email or wrong password — don't leak which.
    const invalid = new UnauthorizedException('Invalid email or password.');
    if (!customer) throw invalid;

    const ok = await bcrypt.compare(dto.password, customer.passwordHash);
    if (!ok) throw invalid;

    return this.session({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      createdAt: customer.createdAt,
    });
  }

  me(principal: AuthPrincipal) {
    return this.prisma.customer.findUnique({
      where: { id: principal.id },
      select: CUSTOMER_SELECT,
    });
  }

  async updateProfile(principal: AuthPrincipal, dto: UpdateCustomerProfileDto) {
    const data: Prisma.CustomerUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.phone !== undefined) data.phone = dto.phone.trim();

    return this.prisma.customer.update({
      where: { id: principal.id },
      data,
      select: CUSTOMER_SELECT,
    });
  }

  async changePassword(principal: AuthPrincipal, dto: ChangePasswordDto) {
    const record = await this.prisma.customer.findUnique({
      where: { id: principal.id },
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
    await this.prisma.customer.update({
      where: { id: principal.id },
      data: { passwordHash },
    });
    return { success: true };
  }

  private async session(customer: CustomerProfile) {
    const payload: JwtPayload = {
      sub: customer.id,
      email: customer.email,
      role: 'customer',
    };
    const accessToken = await this.jwt.signAsync(payload);
    return { accessToken, user: { ...customer, role: 'customer' as const } };
  }
}
