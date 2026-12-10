import { IsString, IsOptional, IsNumber, IsDateString, IsEnum, IsUUID, IsArray, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class MedicationItem {
  @IsString()
  medication: string;

  @IsString()
  dosage: string;

  @IsString()
  frequency: string;

  @IsString()
  duration: string;

  @IsOptional()
  @IsString()
  instructions?: string;
}

export class Prescription {
  id: string;
  tenantId: string;
  hospitalId: string;
  patientId: string;
  doctorId: string;
  appointmentId?: string;
  visitId: string;
  emrId?: string;
  medications: MedicationItem[];
  notes?: string;
  status: 'pending' | 'dispensed' | 'partial' | 'cancelled';
  dispensedBy?: string;
  dispensedAt?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export class PrescriptionCreateDto {
  @IsUUID()
  patientId: string;

  @IsUUID()
  doctorId: string;

  @IsOptional()
  @IsUUID()
  appointmentId?: string;

  @IsString()
  visitId: string;

  @IsOptional()
  @IsUUID()
  emrId?: string;

  @IsArray()
  medications: MedicationItem[];

  @IsOptional()
  @IsString()
  notes?: string;
}

export class DispenseDto {
  @IsUUID()
  prescriptionId: string;

  @IsUUID()
  dispensedBy: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
