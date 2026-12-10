import { IsString, IsOptional, IsDateString, IsEnum, IsUUID, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class LabResult {
  id: string;
  tenantId: string;
  hospitalId: string;
  patientId: string;
  appointmentId?: string;
  visitId: string;
  testName: string;
  testCode: string;
  testCategory: string;
  result?: string;
  normalRange?: string;
  unit?: string;
  status: 'pending' | 'in-progress' | 'completed' | 'reviewed' | 'cancelled';
  performedBy?: string;
  reviewedBy?: string;
  reportUrl?: string;
  notes?: string;
  date: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export class LabResultCreateDto {
  @IsUUID()
  patientId: string;

  @IsOptional()
  @IsUUID()
  appointmentId?: string;

  @IsString()
  visitId: string;

  @IsString()
  testName: string;

  @IsString()
  testCode: string;

  @IsString()
  testCategory: string;

  @IsOptional()
  @IsEnum(['routine', 'urgent', 'stat'])
  urgency?: string;
}

export class LabResultUpdateDto {
  @IsOptional()
  @IsString()
  result?: string;

  @IsOptional()
  @IsString()
  normalRange?: string;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsEnum(['pending', 'in-progress', 'completed', 'reviewed', 'cancelled'])
  status?: string;

  @IsOptional()
  @IsUUID()
  reviewedBy?: string;

  @IsOptional()
  @IsString()
  reportUrl?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class LabSearchDto {
  @IsOptional()
  @IsUUID()
  patientId?: string;

  @IsOptional()
  @IsString()
  testCategory?: string;

  @IsOptional()
  @IsEnum(['pending', 'in-progress', 'completed', 'reviewed', 'cancelled'])
  status?: string;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;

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
