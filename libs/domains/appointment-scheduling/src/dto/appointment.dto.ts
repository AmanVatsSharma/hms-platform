import { IsString, IsOptional, IsDateString, IsEnum, IsUUID, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class Appointment {
  id: string;
  tenantId: string;
  hospitalId: string;
  patientId: string;
  doctorId: string;
  departmentId: string;
  appointmentDate: string;
  startTime: string;
  endTime?: string;
  duration: number;
  type: 'outpatient' | 'inpatient' | 'emergency' | 'follow-up';
  status: 'scheduled' | 'confirmed' | 'checked-in' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  reason?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export class AppointmentCreateDto {
  @IsUUID()
  patientId: string;

  @IsUUID()
  doctorId: string;

  @IsString()
  departmentId: string;

  @IsDateString()
  appointmentDate: string;

  @IsString()
  startTime: string;

  @IsOptional()
  @IsString()
  endTime?: string;

  @IsOptional()
  @Min(5)
  @Max(480)
  duration?: number;

  @IsEnum(['outpatient', 'inpatient', 'emergency', 'follow-up'])
  type: 'outpatient' | 'inpatient' | 'emergency' | 'follow-up';

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class AppointmentUpdateDto {
  @IsOptional()
  @IsDateString()
  appointmentDate?: string;

  @IsOptional()
  @IsString()
  startTime?: string;

  @IsOptional()
  @IsString()
  endTime?: string;

  @IsOptional()
  @IsEnum(['outpatient', 'inpatient', 'emergency', 'follow-up'])
  type?: string;

  @IsOptional()
  @IsEnum(['scheduled', 'confirmed', 'checked-in', 'in-progress', 'completed', 'cancelled', 'no-show'])
  status?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class AppointmentSearchDto {
  @IsOptional()
  @IsUUID()
  patientId?: string;

  @IsOptional()
  @IsUUID()
  doctorId?: string;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @IsOptional()
  @IsEnum(['scheduled', 'confirmed', 'checked-in', 'in-progress', 'completed', 'cancelled', 'no-show'])
  status?: string;

  @IsOptional()
  @IsEnum(['outpatient', 'inpatient', 'emergency', 'follow-up'])
  type?: string;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number;
}
