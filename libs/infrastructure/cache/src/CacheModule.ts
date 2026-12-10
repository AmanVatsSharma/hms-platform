
import { Module, CacheInterceptor, CacheKey, Inject, CACHE_MANAGER } from '@nestjs/common';
import { CacheModule as NestCacheModule } from '@nestjs/common';
import * as redisStore from 'cache-manager-redis-store';
import { ConfigModule } from '@hms/config';
import { RedisCacheService } from './services/redis-cache.service';

@Module({
  imports: [
    NestCacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (cs: any) => ({
        store: redisStore,
        host: cs.redis.host,
        port: cs.redis.port,
        password: cs.redis.password,
        db: cs.redis.db,
        ttl: 300,
        max: 1000,
      }),
      inject: [ConfigModule],
    }),
  ],
  providers: [RedisCacheService],
  exports: [RedisCacheService],
})
export class CacheModule {}
