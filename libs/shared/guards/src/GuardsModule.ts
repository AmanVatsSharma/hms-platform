import { Module } from '@nestjs/common';
import { RolesGuard } from './roles.guard.js';
import { PermissionsGuard } from './permissions.guard.js';
import { TenantGuard } from './tenant.guard.js';
import { EntityAccessGuard } from './entity-access.guard.js';

@Module({
  providers: [RolesGuard, PermissionsGuard, TenantGuard, EntityAccessGuard],
  exports: [RolesGuard, PermissionsGuard, TenantGuard, EntityAccessGuard],
})
export class GuardsModule {}
