import { IsString, IsOptional, IsNumber, IsEnum, IsUUID, Min, IsDateString, MinLength } from 'class-validator';
import { BloodType } from '@hms/blood-bank/src/entities/blood-inventory.entity';

export class CreateBloodDonorDto {
  @IsString()
  @MinLength(2)
  firstName: string;

  @IsString()
  @MinLength(2)
  lastName: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsString()
  phone: string;

  @IsEnum(BloodType)
  bloodType: BloodType;

  @IsDateString()
  dateOfBirth: string;

  @IsString()
  gender: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsDateString()
  lastDonationDate?: string;

  @IsOptional()
  isEligible?: boolean;
}

export class UpdateBloodDonorDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  lastName?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEnum(BloodType)
  bloodType?: BloodType;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsDateString()
  lastDonationDate?: string;

  @IsOptional()
  isEligible?: boolean;
}

export class AddBloodUnitsDto {
  @IsEnum(BloodType)
  bloodType: BloodType;

  @IsNumber()
  @Min(1)
  units: number;

  @IsOptional()
  @IsString()
  donorName?: string;

  @IsOptional()
  @IsString()
  donorContact?: string;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}

export class IssueBloodUnitsDto {
  @IsEnum(BloodType)
  bloodType: BloodType;

  @IsNumber()
  @Min(1)
  units: number;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class BloodSearchDto {
  @IsOptional()
  @IsEnum(BloodType)
  bloodType?: BloodType;

  @IsOptional()
  @IsString()
  donorName?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  minUnits?: number;
}
