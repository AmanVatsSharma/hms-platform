import { Controller, Post, Get, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { EmergencyRoomService } from '../services/emergency-room.service';
import { CreateEmergencyCaseDto, UpdateTriageLevelDto, UpdateEmergencyCaseDto } from '../dto/emergency.dto';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Emergency Room')
@ApiBearerAuth()
@Controller('emergency')
@UseGuards(JwtAuthGuard)
export class EmergencyRoomController {
  constructor(private readonly service: EmergencyRoomService) {}

  @Post('cases')
  @ApiOperation({ summary: 'Create a new emergency case' })
  createCase(@Body() dto: CreateEmergencyCaseDto) {
    return this.service.createCase(dto.hospitalId || 'default-hospital', dto);
  }

  @Get('cases/:id')
  @ApiOperation({ summary: 'Get emergency case details' })
  @ApiParam({ name: 'id', description: 'Case ID' })
  getCase(@Param('id') id: string) {
    return this.service.getCase(id);
  }

  @Get('cases')
  @ApiOperation({ summary: 'List all emergency cases' })
  @ApiQuery({ name: 'hospitalId', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getAllCases(@Query() query: any) {
    return this.service.getAllCases(query.hospitalId || 'default-hospital', query);
  }

  @Patch('cases/:id/triage')
  @ApiOperation({ summary: 'Update triage level' })
  @ApiParam({ name: 'id', description: 'Case ID' })
  updateTriage(@Param('id') id: string, @Body() dto: UpdateTriageLevelDto) {
    return this.service.updateTriage(id, dto.triageLevel);
  }

  @Patch('cases/:id/status')
  @ApiOperation({ summary: 'Update emergency case status' })
  @ApiParam({ name: 'id', description: 'Case ID' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateEmergencyCaseDto) {
    return this.service.updateStatus(id, dto.status);
  }

  @Get('stats/triage')
  @ApiOperation({ summary: 'Get triage level statistics' })
  @ApiQuery({ name: 'hospitalId', required: false })
  getTriageStats(@Query('hospitalId') hospitalId: string) {
    return this.service.getTriageStats(hospitalId);
  }

  @Get('waiting')
  @ApiOperation({ summary: 'Get waiting patients' })
  @ApiQuery({ name: 'hospitalId', required: false })
  getWaitingPatients(@Query('hospitalId') hospitalId: string) {
    return this.service.getWaitingPatients(hospitalId);
  }
}
