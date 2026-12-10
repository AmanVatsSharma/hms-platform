
import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { TenantManagementService } from '@hms/tenant-management/src/services/tenant-management.service';
import { CreateHospitalDto } from '@hms/tenant-management/src/dto/hospital.dto';
import { JwtAuthGuard } from '../../auth';

@ApiTags('Platform')
@ApiBearerAuth()
@Controller('platform')
@UseGuards(JwtAuthGuard)
export class PlatformController {
  constructor(private readonly tenantManagementService: TenantManagementService) {}

  @Post('hospitals')
  @ApiOperation({ summary: 'Onboard a new hospital (Platform Admin only)' })
  async onboardHospital(@Body() dto: CreateHospitalDto) {
    return this.tenantManagementService.create(dto);
  }

  @Get('hospitals')
  @ApiOperation({ summary: 'Get all hospitals managed by the platform' })
  async getAllHospitals(@Req() req: any) {
    return this.tenantManagementService.findAll({ page: 1, limit: 50 });
  }
}
