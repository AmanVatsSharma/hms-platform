/**
 * Rate Limit Service
 *
 * Provides distributed rate limiting using Redis with a sliding window
 * algorithm. Designed for use in multi-instance NestJS deployments.
 */

import { RateLimitConfig, RateLimitResult, RateLimitRequestContext } from './types.js';

export interface RateLimitService {
  check(key: string, config: RateLimitConfig): Promise<RateLimitResult>;
}

/**
 * Redis-backed sliding window rate limiter
 *
 * Uses sorted set entries with timestamps to achieve O(log N) scoring
 * while maintaining accurate per-user/per-IP limits across instances.
 */
/**
 * Minimal client interface for the operations we actually use.
 * Kept simple so the service stays framework-agnostic.
 */
interface RedisClientLike {
  zRemRangeByScore(key: string, min: number, max: number): Promise<number>;
  zAdd(key: string, score: number, member: string): Promise<number>;
  zCard(key: string): Promise<number>;
  expire(key: string, ttl: number): Promise<boolean>;
}

export class SlidingWindowRateLimiter implements RateLimitService {
  private readonly client: RedisClientLike;

  constructor(client: RedisClientLike) {
    this.client = client;
  }

  async check(key: string, config: RateLimitConfig): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const prefix = config.keyPrefix || 'hms:ratelimit';
    const redisKey = `${prefix}:${key}`;

    // Remove stale entries (older than window start)
    await this.client.zRemRangeByScore(redisKey, 0, windowStart);

    // Count current requests
    const count = await this.client.zCard(redisKey);

    const remaining = Math.max(0, config.limit - count);
    const resetAfterMs = config.windowMs;

    if (count >= config.limit) {
      // Set TTL on the key for cleanup even if no new requests arrive
      await this.client.expire(redisKey, Math.ceil(config.windowMs / 1000) + 1);

      return {
        allowed: false,
        remaining: 0,
        resetAfterMs,
        limit: config.limit,
        key,
      };
    }

    // Record this request
    const member = `${now}:${Math.random().toString(36).slice(2, 10)}`;
    await this.client.zAdd(redisKey, now, member);

    // Set TTL to slightly exceed the window
    await this.client.expire(redisKey, Math.ceil(config.windowMs / 1000) + 10);

    return {
      allowed: true,
      remaining: remaining - 1,
      resetAfterMs,
      limit: config.limit,
      key,
    };
  }

  /**
   * Build a rate limit key from request context
   */
  buildKey(context: RateLimitRequestContext, suffix?: string): string {
    const parts = [context.ip];
    if (context.userId) parts.push(`uid:${context.userId}`);
    if (suffix) parts.push(suffix);
    return parts.join(':');
  }
}

/**
 * In-memory rate limiter for testing and single-instance deployments.
 * Not suitable for multi-instance environments.
 */
export class InMemoryRateLimiter implements RateLimitService {
  private readonly windows = new Map<string, { count: number; resetAt: number }>();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    // Periodic cleanup of expired windows every 60 seconds
    this.cleanupInterval = setInterval(() => this.cleanup(), 60_000);
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.windows.entries()) {
      if (entry.resetAt <= now) {
        this.windows.delete(key);
      }
    }
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  async check(key: string, config: RateLimitConfig): Promise<RateLimitResult> {
    const now = Date.now();
    const existing = this.windows.get(key);

    if (existing && existing.resetAt > now) {
      // Window is still active
      if (existing.count >= config.limit) {
        return {
          allowed: false,
          remaining: 0,
          resetAfterMs: existing.resetAt - now,
          limit: config.limit,
          key,
        };
      }
      existing.count++;
      return {
        allowed: true,
        remaining: config.limit - existing.count,
        resetAfterMs: existing.resetAt - now,
        limit: config.limit,
        key,
      };
    }

    // New window
    this.windows.set(key, {
      count: 1,
      resetAt: now + config.windowMs,
    });

    return {
      allowed: true,
      remaining: config.limit - 1,
      resetAfterMs: config.windowMs,
      limit: config.limit,
      key,
    };
  }

  buildKey(context: RateLimitRequestContext, suffix?: string): string {
    const parts = [context.ip];
    if (context.userId) parts.push(`uid:${context.userId}`);
    if (suffix) parts.push(suffix);
    return parts.join(':');
  }
}
