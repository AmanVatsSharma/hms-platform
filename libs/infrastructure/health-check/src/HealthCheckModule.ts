
import { Module } from '@nestjs/common';
import { HealthCheckService, HealthCheck, TerminusModule } from '@nestjs/terminus';
import { DatabaseModule } from '../database/DatabaseModule';
import { CacheModule } from '../cache/CacheModule';

@Module({
  imports: [TerminusModule, DatabaseModule, CacheModule],
  providers: [HealthCheckService],
  exports: [HealthCheckService],
})
export class HealthCheckModule {}
