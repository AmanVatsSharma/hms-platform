
import { Controller, Post, Get, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { RadiologyService } from '../services/radiology.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Radiology')
@ApiBearerAuth()
@Controller('radiology/orders')
@UseGuards(JwtAuthGuard)
export class RadiologyController {
  constructor(private readonly service: RadiologyService) {}

  @Post() create(@Body() dto: any) { return this.service.createOrder(dto); }
  @Get() findAll(@Query() q: any) { return this.service.findAll(q); }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findById(id); }
  @Patch(':id/report') uploadReport(@Param('id') id: string, @Body() dto: any) { return this.service.uploadReport(id, dto); }
}
