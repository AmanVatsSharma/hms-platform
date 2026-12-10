import { IsString, IsOptional, IsEnum, IsUUID, IsNumber, Min, IsDateString, IsArray, IsObject } from 'class-validator';
import { TriageLevel, EmergencyStatus } from '@hms/emergency-room/src/entities/emergency-case.entity';

export class CreateEmergencyCaseDto {
  @IsString()
  caseNumber: string;

  @IsUUID()
  patientId: string;

  @IsEnum(TriageLevel)
  triageLevel: TriageLevel;

  @IsString()
  chiefComplaint: string;

  @IsOptional()
  @IsObject()
  symptoms?: Record<string, any>;

  @IsOptional()
  @IsObject()
  vitals?: Record<string, any>;

  @IsOptional()
  @IsUUID()
  attendingDoctorId?: string;

  @IsOptional()
  @IsUUID()
  nurseId?: string;

  @IsOptional()
  @IsString()
  arrivalMethod?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateTriageLevelDto {
  @IsEnum(TriageLevel)
  triageLevel: TriageLevel;
}

export class UpdateEmergencyCaseDto {
  @IsOptional()
  @IsEnum(EmergencyStatus)
  status?: EmergencyStatus;

  @IsOptional()
  @IsEnum(TriageLevel)
  triageLevel?: TriageLevel;

  @IsOptional()
  @IsString()
  chiefComplaint?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsUUID()
  attendingDoctorId?: string;

  @IsOptional()
  @IsUUID()
  nurseId?: string;

  @IsOptional()
  @IsObject()
  vitals?: Record<string, any>;
}

export class TriageStatsDto {
  @IsEnum(TriageLevel)
  triageLevel: TriageLevel;

  @IsNumber()
  count: number;
}
