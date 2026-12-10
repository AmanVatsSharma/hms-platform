import { Controller, Post, Body, Get, Query, Param, Patch, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PatientManagementService } from '../services/patient-management.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Patient Management')
@ApiBearerAuth()
@Controller('patients')
@UseGuards(JwtAuthGuard)
export class PatientManagementController {
  constructor(private readonly service: PatientManagementService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  registerPatient(@Body() dto: any, @Req() req: any) {
    return this.service.create(dto, req.hospitalId);
  }

  @Get()
  search(@Query() query: any, @Req() req: any) {
    return this.service.findAll(query, req.hospitalId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.service.findById(id, req.hospitalId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    return this.service.update(id, dto, req.hospitalId);
  }
}
