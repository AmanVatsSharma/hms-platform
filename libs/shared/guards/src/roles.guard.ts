import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, PERMISSIONS_KEY } from '../decorators/index.js';

/**
 * Guard that reads @Roles() and @Permissions() metadata from handlers/controllers
 * and validates the authenticated user's role and permissions against the JWT payload.
 *
 * Usage (global or route-level):
 *   app.useGlobalGuards(new RolesGuard(reflector));
 *
 * @example
 * @UseGuards(RolesGuard)
 * @Roles('ADMIN', 'SUPER_ADMIN')
 * @Delete('users/:id')
 * remove() {}
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // No requirements set — allow access.
    if ((!requiredRoles || requiredRoles.length === 0) && (!requiredPermissions || requiredPermissions.length === 0)) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request['user'];

    if (!user) {
      throw new ForbiddenException('User context is required. Apply JwtAuthGuard before RolesGuard.');
    }

    // Role check — OR across roles.
    if (requiredRoles && requiredRoles.length > 0) {
      const hasRole =
        user.role && requiredRoles.includes(user.role) ||
        (Array.isArray(user.roles) && requiredRoles.some((r) => user.roles.includes(r)));

      if (!hasRole) {
        throw new ForbiddenException(`Access denied. Required role(s): ${requiredRoles.join(', ')}`);
      }
    }

    // Permission check — OR across permissions.
    if (requiredPermissions && requiredPermissions.length > 0) {
      const userPermissions: string[] = user.permissions ?? [];
      const hasPermission = requiredPermissions.some((p) => userPermissions.includes(p));

      if (!hasPermission) {
        throw new ForbiddenException(`Insufficient permissions. Required: ${requiredPermissions.join(', ')}`);
      }
    }

    return true;
  }
}
