import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';

/** The three principal kinds the API authenticates. */
export type UserRole = 'admin' | 'superadmin' | 'customer' | 'fundi';

export interface JwtPayload {
  sub: string; // subject id (admin / customer / fundi)
  email: string;
  role: string; // one of UserRole; older admin tokens may omit it
}

/**
 * The authenticated principal placed on `request.user`. The same shape is used
 * for admins, customers and fundis so downstream guards/decorators are uniform;
 * `role` discriminates which table it came from.
 */
export interface AuthPrincipal {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}

/** Back-compat alias for the many admin handlers that import this name. */
export type AuthenticatedAdmin = AuthPrincipal;

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('jwt.secret')!,
    });
  }

  /**
   * Runs on every protected request; rehydrates the principal from the token,
   * resolving the correct table by role. Tokens without a role (legacy admin
   * tokens) are treated as admin so existing sessions keep working.
   */
  async validate(payload: JwtPayload): Promise<AuthPrincipal> {
    const role = (payload.role ?? 'admin') as UserRole;
    const invalid = new UnauthorizedException('Session is no longer valid.');

    if (role === 'customer') {
      const customer = await this.prisma.customer.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, name: true, createdAt: true },
      });
      if (!customer) throw invalid;
      return { ...customer, role: 'customer' };
    }

    if (role === 'fundi') {
      const fundi = await this.prisma.fundi.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true, name: true, createdAt: true, passwordHash: true },
      });
      // A fundi login is only valid while the account is still provisioned.
      if (!fundi || !fundi.email || !fundi.passwordHash) throw invalid;
      return {
        id: fundi.id,
        email: fundi.email,
        name: fundi.name,
        role: 'fundi',
        createdAt: fundi.createdAt,
      };
    }

    const admin = await this.prisma.admin.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
    if (!admin) throw invalid;
    return { ...admin, role: admin.role as UserRole };
  }
}
