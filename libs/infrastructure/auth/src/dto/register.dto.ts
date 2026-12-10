import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'admin@hospital.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '+919876543210' })
  @IsString()
  @IsNotEmpty()
  phone!: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiProperty({ example: 'Admin User' })
  @IsString()
  @IsNotEmpty()
  fullName!: string;

  @ApiProperty({ required: false, example: 'hospital_001' })
  @IsOptional()
  @IsString()
  hospitalId?: string;

  @ApiProperty({ required: false, example: 'doctor' })
  @IsOptional()
  @IsString()
  role?: string;
}
