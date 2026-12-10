import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TENANT_KEY } from '../decorators/index.js';

export const TENANT_KEY_GUARD = TENANT_KEY;

/**
 * Guard enforcing multi-tenant data isolation.
 *
 * Reads @Tenant() metadata and ensures the JWT payload contains a valid
 * hospitalId matching the requested tenant scope.
 *
 * On success, injects `request['hospitalId']` so downstream services and
 * repositories can scope queries without re-reading the token.
 *
 * @example
 * @UseGuards(JwtAuthGuard, TenantGuard)
 * @Tenant()
 * @Get('appointments')
 * findAll() {
 *   const hospitalId = request['hospitalId'];
 * }
 */
@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isTenantProtected = this.reflector.getAllAndOverride<boolean>(TENANT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!isTenantProtected) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request['user'];

    if (!user?.hospitalId) {
      throw new ForbiddenException('Hospital context is required.');
    }

    // Prevent cross-tenant access if the route also specifies a tenant ID.
    const requestedTenantId = request.params?.tenantId;
    if (requestedTenantId && requestedTenantId !== user.hospitalId) {
      throw new ForbiddenException('Cannot access data from another hospital.');
    }

    request['hospitalId'] = user.hospitalId;
    return true;
  }
}
