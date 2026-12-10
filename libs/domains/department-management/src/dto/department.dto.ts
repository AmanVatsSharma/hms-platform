
import { IsString, IsNumber, IsOptional, Min, Max, Matches } from 'class-validator';

export class CreateDepartmentDto {
  @IsString()
  @Matches(/^[A-Z_]+$/)
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  headDoctorId?: string;
}

export class UpdateDepartmentDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  headDoctorId?: string;

  @IsOptional()
  isActive?: boolean;
}
