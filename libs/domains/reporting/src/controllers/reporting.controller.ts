import { Controller, Post, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ReportingService } from '../services/reporting.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Reporting')
@ApiBearerAuth()
@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportingController {
  constructor(private readonly service: ReportingService) {}
  @Post('generate') generate(@Body() dto: any) { return this.service.generateReport(dto.hospitalId, dto); }
  @Get() findAll(@Query() q: any) { return this.service.getReports(q.hospitalId, q); }
}
