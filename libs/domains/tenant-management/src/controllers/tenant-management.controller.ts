import { Controller, Post, Get, Put, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { TenantManagementService } from '@hms/tenant-management/src/services/tenant-management.service';
import { CreateHospitalDto, UpdateHospitalDto } from '@hms/tenant-management/src/dto/hospital.dto';
import { JwtAuthGuard } from '../../auth';

@ApiTags('Tenants')
@ApiBearerAuth()
@Controller('tenants')
@UseGuards(JwtAuthGuard)
export class TenantManagementController {
  constructor(private readonly service: TenantManagementService) {}

  @Post('hospitals') create(@Body() dto: CreateHospitalDto) { return this.service.create(dto); }
  @Get('hospitals') findAll(@Query() q: any) { return this.service.findAll(q); }
  @Get('hospitals/:id') findOne(@Param('id') id: string) { return this.service.findById(id); }
  @Put('hospitals/:id') update(@Param('id') id: string, @Body() dto: UpdateHospitalDto) { return this.service.update(id, dto); }
  @Delete('hospitals/:id') delete(@Param('id') id: string) { return this.service.delete(id); }
}
