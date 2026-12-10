
import { Controller, Post, Patch, Get, Param, Body, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { EmrService } from '../services/emr.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('EMR')
@ApiBearerAuth()
@Controller('consultations')
@UseGuards(JwtAuthGuard)
export class EmrController {
  constructor(private readonly service: EmrService) {}

  @Post() start(@Body() dto: any, @Req() req: any) {
    return this.service.createRecord(req.hospitalId, dto.patientId, dto.doctorId, dto);
  }
  @Patch(':id/complete') complete(@Param('id') id: string, @Req() req: any) {
    return this.service.completeConsultation(id, req.hospitalId);
  }
  @Get('patient/:patientId') findByPatient(@Param('patientId') patientId: string, @Query() q: any, @Req() req: any) {
    return this.service.findByPatient(patientId, req.hospitalId, q.page || 1, q.limit || 20);
  }
  @Get(':id') findOne(@Param('id') id: string, @Req() req: any) {
    return this.service.findById(id, req.hospitalId);
  }
}
