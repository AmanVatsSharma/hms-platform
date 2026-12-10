import { Controller, Get, Post, Body, Param, Query, Patch, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@hms/auth/src/guards/jwt-auth.guard';
import { RolesGuard } from '@hms/auth/src/guards/roles.guard';
import { TenantGuard } from '@hms/auth/src/guards/tenant.guard';
import { Roles } from '@hms/auth/src/decorators/roles.decorator';
import { CurrentHospital } from '@hms/auth/src/decorators/current-hospital.decorator';
import { CurrentUser } from '@hms/auth/src/decorators/current-user.decorator';
import { PatientsService } from './services/patients.service';
import { PatientCreateDto, PatientUpdateDto, PatientSearchDto } from './dto/patient.dto';

@ApiTags('Patients')
@ApiBearerAuth()
@Controller('patients')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @Roles('admin', 'receptionist')
  @ApiOperation({ summary: 'Register a new patient' })
  create(@Body() dto: PatientCreateDto, @CurrentHospital() hospitalId: string) {
    return this.patientsService.create(dto, hospitalId);
  }

  @Get()
  @Roles('*')
  @ApiOperation({ summary: 'Search and list patients' })
  findAll(@Query() search: PatientSearchDto, @CurrentHospital() hospitalId: string) {
    return this.patientsService.findAll(search, hospitalId);
  }

  @Get(':id')
  @Roles('*')
  @ApiOperation({ summary: 'Get patient by ID' })
  findOne(@Param('id') id: string, @CurrentHospital() hospitalId: string) {
    return this.patientsService.findOne(id, hospitalId);
  }

  @Patch(':id')
  @Roles('admin', 'doctor', 'nurse', 'receptionist')
  @ApiOperation({ summary: 'Update patient details' })
  update(@Param('id') id: string, @Body() dto: PatientUpdateDto, @CurrentHospital() hospitalId: string) {
    return this.patientsService.update(id, dto, hospitalId);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Soft-delete patient record' })
  remove(@Param('id') id: string, @CurrentHospital() hospitalId: string) {
    return this.patientsService.remove(id, hospitalId);
  }
}
