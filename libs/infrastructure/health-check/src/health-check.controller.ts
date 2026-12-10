/**
 * Health check controller
 */

import { Controller, Get } from '@nestjs/common';
import { HealthCheckService, HealthStatus } from './health-check.service.js';

@Controller('health')
export class HealthCheckController {
  constructor(private readonly healthCheckService: HealthCheckService) {}

  @Get()
  async check() {
    return this.healthCheckService.runAllChecks();
  }

  @Get('live')
  async live() {
    return { status: HealthStatus.HEALTHY, timestamp: new Date().toISOString() };
  }

  @Get('ready')
  async ready() {
    return this.healthCheckService.runAllChecks();
  }
}
