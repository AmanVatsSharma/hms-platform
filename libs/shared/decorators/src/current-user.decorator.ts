import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface JwtPayload {
  sub: string;
  email: string;
  hospitalId: string;
  role: string;
  roles?: string[];
  permissions: string[];
}

export interface CurrentUserOptions {
  /** When true, throws if no user is present on the request. Defaults to true. */
  required?: boolean;
}

/**
 * Injects the authenticated user object (from JWT guard) into a route parameter.
 *
 * @example
 * @Get('profile')
 * getProfile(@CurrentUser() user: JwtPayload) {
 *   return user;
 * }
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): JwtPayload => {
    const request = ctx.switchToHttp().getRequest();
    const user = request['user'];

    if (!user) {
      throw new Error('No user found on request. Ensure JwtAuthGuard is applied.');
    }

    return user as JwtPayload;
  },
);
