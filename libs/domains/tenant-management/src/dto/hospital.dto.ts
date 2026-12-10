import { IsString, IsOptional, IsUrl, Length, Matches, MinLength, MaxLength } from 'class-validator';

export class CreateHospitalDto {
  @IsString() @MinLength(2) @MaxLength(200) name: string;
  @IsString() @IsOptional() @MaxLength(200) legalName?: string;
  @IsString() @IsOptional() @Matches(/^[a-z0-9-]{3,63}$/) subdomain?: string;
  @IsString() @IsOptional() @MaxLength(20) registrationNumber?: string;
  @IsString() @IsOptional() taxId?: string;
  @IsString() @IsOptional() @MaxLength(20) gstNumber?: string;
  @IsString() @MaxLength(200) addressLine1: string;
  @IsString() @IsOptional() addressLine2?: string;
  @IsString() @MaxLength(100) city: string;
  @IsString() @MaxLength(100) state: string;
  @IsString() @Length(6, 6) pincode: string;
  @IsString() @Length(10, 15) phone: string;
  @IsOptional() @IsUrl() website?: string;
  @IsString() @IsOptional() email?: string;
}

export class UpdateHospitalDto {
  @IsString() @IsOptional() @MaxLength(200) name?: string;
  @IsString() @IsOptional() @MaxLength(200) legalName?: string;
  @IsString() @IsOptional() @MaxLength(20) registrationNumber?: string;
  @IsString() @IsOptional() taxId?: string;
  @IsString() @IsOptional() @MaxLength(20) gstNumber?: string;
  @IsString() @IsOptional() @MaxLength(200) addressLine1?: string;
  @IsString() @IsOptional() @MaxLength(100) city?: string;
  @IsString() @IsOptional() @MaxLength(100) state?: string;
  @IsString() @IsOptional() @Length(6, 6) pincode?: string;
  @IsString() @IsOptional() @Length(10, 15) phone?: string;
  @IsOptional() @IsUrl() website?: string;
  @IsString() @IsOptional() email?: string;
  @IsOptional() isActive?: boolean;
}
