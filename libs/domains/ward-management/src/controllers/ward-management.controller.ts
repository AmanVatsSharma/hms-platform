import { Controller, Post, Get, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { WardManagementService } from '../services/ward-management.service';
import { CreateWardDto, CreateBedDto, AssignBedDto } from '../dto/ward.dto';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Ward Management')
@ApiBearerAuth()
@Controller('wards')
@UseGuards(JwtAuthGuard)
export class WardManagementController {
  constructor(private readonly service: WardManagementService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new ward' })
  createWard(@Body() dto: CreateWardDto) {
    return this.service.createWard(dto.hospitalId || 'default-hospital', dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all wards' })
  @ApiQuery({ name: 'hospitalId', required: false })
  getAllWards(@Query('hospitalId') hospitalId: string) {
    return this.service.getAllWards(hospitalId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get ward details' })
  @ApiParam({ name: 'id', description: 'Ward ID' })
  getWard(@Param('id') id: string) {
    return this.service.getWard(id);
  }

  @Post(':wardId/beds')
  @ApiOperation({ summary: 'Add bed to ward' })
  @ApiParam({ name: 'wardId', description: 'Ward ID' })
  addBed(@Param('wardId') wardId: string, @Body() dto: CreateBedDto) {
    return this.service.addBed(dto.hospitalId || 'default-hospital', wardId, dto);
  }

  @Post('beds/:bedId/assign')
  @ApiOperation({ summary: 'Assign bed to patient' })
  @ApiParam({ name: 'bedId', description: 'Bed ID' })
  assignBed(@Param('bedId') bedId: string, @Body() dto: AssignBedDto) {
    return this.service.assignBed(bedId, dto.patientId);
  }

  @Post('beds/:bedId/discharge')
  @ApiOperation({ summary: 'Discharge patient from bed' })
  @ApiParam({ name: 'bedId', description: 'Bed ID' })
  dischargePatient(@Param('bedId') bedId: string) {
    return this.service.dischargePatient(bedId);
  }

  @Get(':wardId/stats')
  @ApiOperation({ summary: 'Get ward statistics' })
  @ApiParam({ name: 'wardId', description: 'Ward ID' })
  getWardStats(@Param('wardId') wardId: string) {
    return this.service.getWardStats(wardId);
  }

  @Get('beds/available')
  @ApiOperation({ summary: 'Get all available beds across wards' })
  @ApiQuery({ name: 'hospitalId', required: false })
  getAvailableBeds(@Query('hospitalId') hospitalId: string) {
    return this.service.getAvailableBeds(hospitalId);
  }
}
