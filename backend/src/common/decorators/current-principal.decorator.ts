import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthPrincipal } from '../../auth/strategies/jwt.strategy';

/**
 * Injects the authenticated principal (admin / customer / fundi) set by
 * JwtStrategy.validate. `@CurrentCustomer()` / `@CurrentFundi()` are semantic
 * aliases used on role-scoped routes; they return the same object — the route's
 * RolesGuard has already guaranteed the role.
 */
const principal = (_data: unknown, ctx: ExecutionContext): AuthPrincipal =>
  ctx.switchToHttp().getRequest().user;

export const CurrentPrincipal = createParamDecorator(principal);
export const CurrentCustomer = createParamDecorator(principal);
export const CurrentFundi = createParamDecorator(principal);
