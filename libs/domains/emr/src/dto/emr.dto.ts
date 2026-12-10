import { IsString, IsOptional, IsDateString, IsEnum, IsUUID, IsArray, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class VitalSigns {
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  @Max(300)
  bpSystolic?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  @Max(200)
  bpDiastolic?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  @Max(250)
  heartRate?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(30)
  @Max(45)
  temperature?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  @Max(100)
  respiratoryRate?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  @Max(100)
  spo2?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  @Max(300)
  height?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  @Max(500)
  weight?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  @Max(100)
  bmi?: number;
}

export class MedicalRecord {
  id: string;
  tenantId: string;
  hospitalId: string;
  patientId: string;
  appointmentId?: string;
  visitId: string;
  doctorId: string;
  diagnosis: string;
  symptoms: string[];
  vitalSigns: VitalSigns;
  icdCodes: string[];
  treatment: string;
  prescription: any[];
  notes: string;
  followUpDate?: string;
  attachments: string[];
  status: 'draft' | 'final' | 'amended';
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export class MedicalRecordCreateDto {
  @IsUUID()
  patientId: string;

  @IsUUID()
  appointmentId?: string;

  @IsString()
  visitId: string;

  @IsUUID()
  doctorId: string;

  @IsString()
  diagnosis: string;

  @IsArray()
  symptoms: string[];

  vitalSigns: VitalSigns;

  @IsOptional()
  @IsArray()
  icdCodes?: string[];

  @IsString()
  treatment: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsDateString()
  followUpDate?: string;
}

export class MedicalRecordUpdateDto {
  @IsOptional()
  @IsString()
  diagnosis?: string;

  @IsOptional()
  @IsArray()
  symptoms?: string[];

  @IsOptional()
  vitalSigns?: VitalSigns;

  @IsOptional()
  @IsArray()
  icdCodes?: string[];

  @IsOptional()
  @IsString()
  treatment?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsDateString()
  followUpDate?: string;
}
