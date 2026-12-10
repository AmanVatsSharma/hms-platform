import { Controller, Get, Post, Body, Param, Query, Patch, Delete, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@hms/auth/src/guards/jwt-auth.guard';
import { RolesGuard } from '@hms/auth/src/guards/roles.guard';
import { TenantGuard } from '@hms/auth/src/guards/tenant.guard';
import { Roles } from '@hms/auth/src/decorators/roles.decorator';
import { CurrentHospital } from '@hms/auth/src/decorators/current-hospital.decorator';
import { CurrentUser } from '@hms/auth/src/decorators/current-user.decorator';
import { AppointmentsService } from './services/appointments.service';
import { AppointmentCreateDto, AppointmentUpdateDto, AppointmentSearchDto } from './dto/appointment.dto';

@ApiTags('Appointments')
@ApiBearerAuth()
@Controller('appointments')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class AppointmentsController {
  constructor(private readonly service: AppointmentsService) {}

  @Post()
  @Roles('receptionist', 'admin', 'doctor')
  @ApiOperation({ summary: 'Book an appointment' })
  create(@Body() dto: AppointmentCreateDto, @CurrentHospital() hospitalId: string, @CurrentUser('userId') doctorId: string) {
    return this.service.create(dto, hospitalId, doctorId);
  }

  @Get()
  @Roles('*')
  @ApiOperation({ summary: 'List/search appointments' })
  findAll(@Query() search: AppointmentSearchDto, @CurrentHospital() hospitalId: string) {
    return this.service.findAll(search, hospitalId);
  }

  @Get(':id')
  @Roles('*')
  @ApiOperation({ summary: 'Get appointment by ID' })
  findOne(@Param('id') id: string, @CurrentHospital() hospitalId: string) {
    return this.service.findOne(id, hospitalId);
  }

  @Patch(':id')
  @Roles('doctor', 'receptionist', 'admin')
  @ApiOperation({ summary: 'Update appointment' })
  update(@Param('id') id: string, @Body() dto: AppointmentUpdateDto, @CurrentHospital() hospitalId: string) {
    return this.service.update(id, dto, hospitalId);
  }

  @Delete(':id')
  @Roles('receptionist', 'admin')
  @ApiOperation({ summary: 'Cancel appointment' })
  cancel(@Param('id') id: string, @CurrentHospital() hospitalId: string) {
    return this.service.cancel(id, hospitalId);
  }

  @Get('doctor/:doctorId/schedule')
  @Roles('*')
  @ApiOperation({ summary: "Get doctor's schedule for a date" })
  getSchedule(@Param('doctorId') doctorId: string, @Param('date') date: string, @CurrentHospital() hospitalId: string) {
    return this.service.getDoctorSchedule(doctorId, hospitalId, date);
  }

  @Get('upcoming')
  @Roles('*')
  @ApiOperation({ summary: 'Get upcoming appointments for today' })
  upcoming(@CurrentHospital() hospitalId: string) {
    return this.service.getUpcoming(hospitalId);
  }
}
