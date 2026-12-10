import { IsString, IsOptional, IsDateString, IsEnum, IsUUID, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class RadiologyScan {
  id: string;
  tenantId: string;
  hospitalId: string;
  patientId: string;
  appointmentId?: string;
  visitId: string;
  scanType: 'xray' | 'ct' | 'mri' | 'ultrasound' | 'pet' | 'mammography';
  bodyPart: string;
  findings?: string;
  impression?: string;
  radiologistId?: string;
  reportUrl?: string;
  dicomUrl?: string;
  status: 'ordered' | 'in-progress' | 'completed' | 'cancelled';
  orderedAt: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export class RadiologyScanCreateDto {
  @IsUUID()
  patientId: string;

  @IsOptional()
  @IsUUID()
  appointmentId?: string;

  @IsString()
  visitId: string;

  @IsEnum(['xray', 'ct', 'mri', 'ultrasound', 'pet', 'mammography'])
  scanType: 'xray' | 'ct' | 'mri' | 'ultrasound' | 'pet' | 'mammography';

  @IsString()
  bodyPart: string;

  @IsOptional()
  @IsUUID()
  radiologistId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class RadiologyScanUpdateDto {
  @IsOptional()
  @IsEnum(['in-progress', 'completed', 'cancelled'])
  status?: string;

  @IsOptional()
  @IsString()
  findings?: string;

  @IsOptional()
  @IsString()
  impression?: string;

  @IsOptional()
  @IsUUID()
  radiologistId?: string;

  @IsOptional()
  @IsString()
  reportUrl?: string;

  @IsOptional()
  @IsString()
  dicomUrl?: string;
}
