import { Module } from '@nestjs/common';
import { RateLimitGuard } from './src/rate-limit.guard';
import { RateLimitInterceptor } from './src/rate-limit.interceptor';

@Module({
  providers: [RateLimitGuard, RateLimitInterceptor],
  exports: [RateLimitGuard, RateLimitInterceptor],
})
export class RateLimitModule {}
