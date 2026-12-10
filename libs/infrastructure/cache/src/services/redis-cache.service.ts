
import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/common';

@Injectable()
export class RedisCacheService {
  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: any) {}

  async get<T>(key: string): Promise<T | undefined> {
    return this.cacheManager.get(key);
  }

  async set(key: string, value: any, ttl?: number): Promise<void> {
    await this.cacheManager.set(key, value, ttl);
  }

  async del(key: string): Promise<void> {
    await this.cacheManager.del(key);
  }

  async delPattern(pattern: string): Promise<void> {
    const keys = await this.cacheManager.store.keys(pattern);
    await Promise.all(keys.map((key: string) => this.cacheManager.del(key)));
  }

  async reset(): Promise<void> {
    await this.cacheManager.reset();
  }

  wrap<T>(fn: () => Promise<T>, key: string, ttl?: number): Promise<T> {
    return this.cacheManager.wrap(key, fn, ttl);
  }
}
