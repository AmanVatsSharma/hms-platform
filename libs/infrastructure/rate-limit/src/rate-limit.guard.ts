/**
 * Rate Limit Guard
 *
 * NestJS guard that enforces rate limiting per route. Uses the injected
 * RateLimitService to perform sliding window checks.
 */

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { RateLimitConfig, RateLimitResult, RateLimitRequestContext } from './types.js';
import { RateLimitService } from './rate-limit.service.js';

export interface RateLimitGuardOptions {
  config: RateLimitConfig;
  keyBuilder: (context: RateLimitRequestContext) => string;
  skipWhen?: (context: RateLimitRequestContext) => boolean;
}

/**
 * Build a rate limit guard options object from a config
 */
export function createRateLimitGuardOptions(
  config: RateLimitConfig,
  options?: Pick<RateLimitGuardOptions, 'keyBuilder' | 'skipWhen'>,
): RateLimitGuardOptions {
  return {
    config,
    keyBuilder: options?.keyBuilder || defaultKeyBuilder,
    skipWhen: options?.skipWhen,
  };
}

/**
 * Default key builder — uses IP address and optional user ID
 */
export function defaultKeyBuilder(context: RateLimitRequestContext): string {
  return context.userId ? `${context.ip}:${context.userId}` : context.ip;
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly rateLimitService: RateLimitService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const options = this.getGuardOptions(context);

    const request = context.switchToHttp().getRequest<{
      ip: string;
      method: string;
      route?: { path?: string };
      user?: { id?: string };
      headers: Record<string, string | undefined>;
    }>();

    const rateLimitContext: RateLimitRequestContext = {
      ip: request.ip || request.connection?.remoteAddress || '0.0.0.0',
      method: request.method,
      route: request.route?.path || request.url,
      userId: request.user?.id,
      userAgent: request.headers['user-agent'],
    };

    // Check skip condition
    if (options.skipWhen && options.skipWhen(rateLimitContext)) {
      return true;
    }

    const key = options.keyBuilder(rateLimitContext);
    const result = await this.rateLimitService.check(key, options.config);

    // Attach rate limit info to request for interceptor/header use
    (request as unknown as Record<string, RateLimitResult>).rateLimit = result;

    if (!result.allowed) {
      throw new UnauthorizedException(
        options.config.errorMessage ||
          `Rate limit exceeded. Try again in ${Math.ceil(result.resetAfterMs / 1000)}s`,
      );
    }

    return true;
  }

  private getGuardOptions(_context: ExecutionContext): RateLimitGuardOptions {
    const handler = _context.getHandler();
    const guardOptions: RateLimitGuardOptions | undefined = (handler as unknown as Record<string, unknown>).rateLimitOptions;
    if (!guardOptions) {
      throw new UnauthorizedException('RateLimitGuard applied without options — use @RateLimit() decorator or apply with explicit options.');
    }
    return guardOptions;
  }
}

/**
 * Decorator factory to attach rate limit options to a route handler
 */
export function RateLimit(config: RateLimitConfig): MethodDecorator {
  return function (target: object, propertyKey: string | symbol): void {
    const guardOptions: RateLimitGuardOptions = {
      config,
      keyBuilder: defaultKeyBuilder,
    };
    (target as unknown as Record<string | symbol, unknown>)[propertyKey] = {
      ...(target as unknown as Record<string | symbol, unknown>)[propertyKey],
      rateLimitOptions: guardOptions,
    };
  };
}
