import { IsString, IsOptional, IsNumber, IsEnum, IsUUID, Min } from 'class-validator';
import { WardType } from '@hms/ward-management/src/entities/ward.entity';
import { BedType } from '@hms/ward-management/src/entities/bed.entity';
import { BedStatus } from '@hms/ward-management/src/entities/bed.entity';

export class CreateWardDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsEnum(WardType)
  wardType: WardType;

  @IsNumber()
  @Min(1)
  floor: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  totalBeds?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  capacity?: number;
}

export class UpdateWardDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(WardType)
  wardType?: WardType;

  @IsOptional()
  @IsNumber()
  @Min(1)
  floor?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  totalBeds?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  capacity?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  availableBeds?: number;
}

export class CreateBedDto {
  @IsString()
  bedNumber: string;

  @IsUUID()
  wardId: string;

  @IsOptional()
  @IsEnum(BedType)
  bedType?: BedType;

  @IsOptional()
  @IsEnum(BedStatus)
  status?: BedStatus;
}

export class AssignBedDto {
  @IsUUID()
  bedId: string;

  @IsUUID()
  patientId: string;
}

export class WardStatsDto {
  wardId: string;
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  occupancyRate: number;
}
