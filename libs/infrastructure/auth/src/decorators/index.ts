import { SetMetadata, createParamDecorator, ExecutionContext } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    return ctx.switchToHttp().getRequest().user;
  },
);

export const Tenant = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    return ctx.switchToHttp().getRequest().hospitalId;
  },
);

export const ROLES_KEY = 'roles';
export const ROLES_KEY_SYM = Symbol(ROLES_KEY);
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

export const PERMISSIONS_KEY = 'permissions';
export const PERMISSIONS_KEY_SYM = Symbol(PERMISSIONS_KEY);
export const Permissions = (...perms: string[]) => SetMetadata(PERMISSIONS_KEY, perms);
