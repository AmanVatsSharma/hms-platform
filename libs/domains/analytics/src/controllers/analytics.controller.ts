import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from '../services/analytics.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Analytics')
@ApiBearerAuth()
@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) {}
  @Post('events') track(@Body() dto: any) { return this.service.trackEvent(dto.hospitalId, dto.eventType, dto.payload); }
  @Get('metrics') metrics(@Query() q: any) { return this.service.getMetrics(q.hospitalId, q); }
}
