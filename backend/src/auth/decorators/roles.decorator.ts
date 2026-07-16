import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../strategies/jwt.strategy';

export const ROLES_KEY = 'roles';

/**
 * Restrict a route to one or more principal roles. Use together with
 * `@UseGuards(JwtAuthGuard, RolesGuard)`. With no roles listed, any
 * authenticated principal is allowed.
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
