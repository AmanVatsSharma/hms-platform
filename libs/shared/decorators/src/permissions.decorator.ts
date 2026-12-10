import { SetMetadata } from '@nestjs/common';

export const TENANT_KEY = 'tenant';

/**
 * Mark a route handler or controller as tenant-protected.
 * When combined with TenantGuard, ensures the request carries a valid hospital context.
 *
 * @example
 * @Tenant()
 * @Get('patients')
 * findAll() {}
 */
export const Tenant = () =>
  SetMetadata(TENANT_KEY, true);
