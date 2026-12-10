
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

const ROLES_KEY = 'roles';
const PERMISSIONS_KEY = 'permissions';

export function Roles(...roles: string[]) {
  return (target: any, key?: any, descriptor?: any) => {
    const metaKey = ROLES_KEY;
    if (descriptor) {
      const existing = Reflect.getMetadata(metaKey, descriptor.value) || [];
      Reflect.defineMetadata(metaKey, [...existing, ...roles], descriptor.value);
    }
    return descriptor || target;
  };
}

export function Permissions(...permissions: string[]) {
  return (target: any, key?: any, descriptor?: any) => {
    const metaKey = PERMISSIONS_KEY;
    if (descriptor) {
      const existing = Reflect.getMetadata(metaKey, descriptor.value) || [];
      Reflect.defineMetadata(metaKey, [...existing, ...permissions], descriptor.value);
    }
    return descriptor || target;
  };
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user?.role) throw new ForbiddenException('No role assigned');

    const hasRole = requiredRoles.includes(user.role);
    if (!hasRole) throw new ForbiddenException(`Role ${user.role} is not authorized`);

    return true;
  }
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredPermissions || requiredPermissions.length === 0) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user?.permissions) throw new ForbiddenException('No permissions assigned');

    const hasPermission = requiredPermissions.some(p => user.permissions.includes(p));
    if (!hasPermission) throw new ForbiddenException(`Missing required permissions: ${requiredPermissions.join(', ')}`);

    return true;
  }
}
