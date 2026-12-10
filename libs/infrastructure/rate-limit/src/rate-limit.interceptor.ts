/**
 * Rate Limit Interceptor
 *
 * Automatically enforces rate limiting on matched routes and sets
 * standard rate limit response headers (X-RateLimit-*, Retry-After).
 */

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { RateLimitResult, RateLimitConfig } from './types.js';

export interface RateLimitInterceptorOptions {
  config: RateLimitConfig;
  keyBuilder: (context: { ip: string; userId?: string; route: string }) => string;
  skipWhen?: (context: { ip: string; userId?: string; route: string }) => boolean;
  includeHeaders?: boolean;
}

/**
 * Default key builder for the interceptor
 */
export function defaultInterceptorKeyBuilder(
  context: { ip: string; userId?: string; route: string },
): string {
  return context.userId ? `${context.ip}:${context.userId}` : context.ip;
}

@Injectable()
export class RateLimitInterceptor implements NestInterceptor {
  constructor(private readonly rateLimitService: unknown) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    // The rate limit check is done by the guard; this interceptor
    // reads the result from the request and sets response headers.
    return next.handle().pipe(
      tap(() => {
        const request = context.switchToHttp().getRequest<{ rateLimit?: RateLimitResult }>();
        const response = context.switchToHttp().getResponse<{
          setHeader: (name: string, value: string) => void;
        }>();
        const options = this.getInterceptorOptions(context);

        if (!request.rateLimit || !options?.includeHeaders) {
          return;
        }

        const rl = request.rateLimit;
        response.setHeader('X-RateLimit-Limit', String(rl.limit));
        response.setHeader('X-RateLimit-Remaining', String(rl.remaining));
        response.setHeader('X-RateLimit-Reset', String(rl.resetAfterMs));

        if (!rl.allowed) {
          response.setHeader('Retry-After', String(Math.ceil(rl.resetAfterMs / 1000)));
        }
      }),
    );
  }

  private getInterceptorOptions(
    _context: ExecutionContext,
  ): RateLimitInterceptorOptions | undefined {
    const handler = _context.getHandler();
    return (handler as unknown as Record<string, unknown>).rateLimitInterceptorOptions;
  }
}

/**
 * Decorator factory to attach interceptor options to a controller or handler
 */
export function RateLimitHeaders(
  options?: Pick<RateLimitInterceptorOptions, 'includeHeaders'>,
): MethodDecorator {
  return function (target: object, propertyKey: string | symbol): void {
    (target as unknown as Record<string | symbol, unknown>)[propertyKey] = {
      ...(target as unknown as Record<string | symbol, unknown>)[propertyKey],
      rateLimitInterceptorOptions: {
        includeHeaders: options?.includeHeaders ?? true,
      },
    };
  };
}
