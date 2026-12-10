
import { Controller, Post, Get, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { LaboratoryService } from '../services/laboratory.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Laboratory')
@ApiBearerAuth()
@Controller('lab/orders')
@UseGuards(JwtAuthGuard)
export class LaboratoryController {
  constructor(private readonly service: LaboratoryService) {}

  @Post() create(@Body() dto: any) { return this.service.createOrder(dto); }
  @Get() findAll(@Query() q: any) { return this.service.findAll(q); }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findById(id); }
  @Patch(':id/status') updateStatus(@Param('id') id: string, @Body() dto: any) { return this.service.updateStatus(id, dto.status); }
  @Patch(':id/result') uploadResult(@Param('id') id: string, @Body() dto: any) { return this.service.uploadResult(id, dto); }
}
