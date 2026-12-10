/**
 * Redis cache service abstraction.
 *
 * Implementations can use ioredis, redis v4, or any Redis client.
 */

export interface CacheService {
  /**
   * Get a value from cache
   */
  get<T>(key: string): Promise<T | null>;

  /**
   * Set a value in cache with optional TTL in seconds
   */
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;

  /**
   * Set a value only if the key doesn't exist
   */
  setnx(key: string, value: unknown, ttlSeconds?: number): Promise<boolean>;

  /**
   * Delete a key from cache
   */
  del(key: string): Promise<void>;

  /**
   * Delete multiple keys by pattern
   */
  delPattern(pattern: string): Promise<number>;

  /**
   * Check if a key exists
   */
  exists(key: string): Promise<boolean>;

  /**
   * Get TTL for a key in seconds
   */
  ttl(key: string): Promise<number>;

  /**
   * Set expiration on an existing key
   */
  expire(key: string, ttlSeconds: number): Promise<boolean>;

  /**
   * Increment a numeric value
   */
  increment(key: string, amount: number): Promise<number>;

  /**
   * Get multiple values by keys
   */
  mget<T>(keys: string[]): Promise<(T | null)[]>;

  /**
   * Set multiple key-value pairs
   */
  mset(keyValues: Record<string, unknown>, ttlSeconds?: number): Promise<void>;

  /**
   * Flush all cache data
   */
  flush(): Promise<void>;

  /**
   * Close the cache connection
   */
  disconnect(): Promise<void>;
}

/**
 * Rate limiter interface
 */
export interface RateLimiter {
  /**
   * Check if a request should be rate limited.
   * @returns the number of remaining requests, or 0 if limited
   */
  check(key: string, limit: number, windowMs: number): Promise<{ allowed: boolean; remaining: number; resetAt: Date }>;
}

/**
 * Session store interface for JWT tokens
 */
export interface SessionStore {
  /**
   * Store a session
   */
  store(sessionId: string, data: Record<string, unknown>, ttlSeconds: number): Promise<void>;

  /**
   * Retrieve a session
   */
  retrieve(sessionId: string): Promise<Record<string, unknown> | null>;

  /**
   * Delete a session
   */
  destroy(sessionId: string): Promise<void>;

  /**
   * Check if a session exists
   */
  exists(sessionId: string): Promise<boolean>;
}
