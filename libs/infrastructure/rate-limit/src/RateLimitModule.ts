
import { Module } from '@nestjs/common';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ConfigModule } from '@hms/config';

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (cs: any) => ({
        ttl: cs.getNumber('RATE_LIMIT_WINDOW_MS', 60000) / 1000,
        limit: cs.getNumber('RATE_LIMIT_MAX_REQUESTS', 100),
      }),
      inject: [ConfigModule],
    }),
  ],
  exports: [ThrottlerModule],
})
export class RateLimitModule {}
