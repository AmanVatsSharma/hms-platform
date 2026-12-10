import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const PERMISSIONS_KEY = 'permissions';

/**
 * Set required roles for a route handler or controller class.
 * Supports multiple roles (OR logic) and optional inheritance.
 *
 * @example
 * @Roles('ADMIN', 'DOCTOR')
 * @Get('patients')
 * findAll() {}
 */
export const Roles = (...roles: string[]) =>
  SetMetadata(ROLES_KEY, roles);

/**
 * Set required permissions for a route handler or controller class.
 *
 * @example
 * @Permissions('patients:read', 'patients:write')
 * @Get('patients/:id')
 * findOne() {}
 */
export const Permissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
