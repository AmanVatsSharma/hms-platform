/**
 * Rate limiting types and configuration
 */

/**
 * Configuration for rate limiting behaviour
 */
export interface RateLimitConfig {
  /**
   * Maximum number of requests allowed within the window
   */
  limit: number;

  /**
   * Window duration in milliseconds
   */
  windowMs: number;

  /**
   * Redis key prefix to avoid collisions across services
   */
  keyPrefix?: string;

  /**
   * Skip rate limiting when this returns true
   */
  skip?: (request: RateLimitRequestContext) => boolean;

  /**
   * Custom error message returned when rate limit is exceeded
   */
  errorMessage?: string;

  /**
   * Whether to include rate limit headers (X-RateLimit-*, Retry-After)
   */
  includeHeaders?: boolean;
}

/**
 * Context passed to skip() callbacks
 */
export interface RateLimitRequestContext {
  ip: string;
  method: string;
  route: string;
  userId?: string;
  userAgent?: string;
}

/**
 * Result of a rate limit check
 */
export interface RateLimitResult {
  /**
   * Whether the request is allowed through
   */
  allowed: boolean;

  /**
   * Number of remaining requests in the current window
   */
  remaining: number;

  /**
   * Time in milliseconds until the window resets
   */
  resetAfterMs: number;

  /**
   * Total limit for this key
   */
  limit: number;

  /**
   * The key used for this rate limit check
   */
  key: string;
}

/**
 * Sliding window entry stored in Redis
 */
export interface SlidingWindowEntry {
  timestamp: number;
  count: number;
}
