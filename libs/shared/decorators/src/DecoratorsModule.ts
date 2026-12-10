import { Module } from '@nestjs/common';
import { Roles } from './roles.decorator.js';
import { Tenant } from './permissions.decorator.js';
import { CurrentUser } from './current-user.decorator.js';
import { Public } from './public.decorator.js';
import { EntityReference } from './entity.decorator.js';
import { ApiSecurity, Trim } from './validate.decorator.js';

@Module({
  imports: [],
  providers: [Roles, Tenant, CurrentUser, Public, EntityReference, ApiSecurity, Trim],
  exports: [Roles, Tenant, CurrentUser, Public, EntityReference, ApiSecurity, Trim],
})
export class DecoratorsModule {}
