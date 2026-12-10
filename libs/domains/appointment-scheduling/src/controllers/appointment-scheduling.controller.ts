import { Controller, Post, Get, Patch, Delete, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AppointmentSchedulingService } from '../services/appointment-scheduling.service';
import { JwtAuthGuard } from '@hms/auth';

@ApiTags('Appointment Scheduling')
@ApiBearerAuth()
@Controller('appointments')
@UseGuards(JwtAuthGuard)
export class AppointmentSchedulingController {
  constructor(private readonly service: AppointmentSchedulingService) {}

  @Post() create(@Body() dto: any, @Req() req: any) {
    return this.service.create(dto, req.hospitalId, dto.doctorId);
  }
  @Get() findAll(@Query() q: any, @Req() req: any) {
    return this.service.findAll(q, req.hospitalId);
  }
  @Get(':id') findOne(@Param('id') id: string, @Req() req: any) {
    return this.service.findById(id, req.hospitalId);
  }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: any, @Req() req: any) {
    return this.service.update(id, dto, req.hospitalId);
  }
  @Delete(':id') cancel(@Param('id') id: string, @Req() req: any) {
    return this.service.cancel(id, req.hospitalId);
  }
}
