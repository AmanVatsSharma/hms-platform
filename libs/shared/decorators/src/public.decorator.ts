import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Mark a route as public, skipping authentication guards.
 *
 * @example
 * @Public()
 * @Post('auth/login')
 * login() {}
 */
export const Public = () =>
  SetMetadata(IS_PUBLIC_KEY, true);
