import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export type NotificationChannel = 'email' | 'sms' | 'in_app' | 'websocket';
export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

export class CreateNotificationDto {
  @ApiProperty({ enum: ['email', 'sms', 'in_app', 'websocket'] })
  @IsEnum(['email', 'sms', 'in_app', 'websocket'])
  channel: NotificationChannel;

  @ApiProperty()
  @IsString()
  recipientId: string;

  @ApiProperty({ enum: ['user', 'patient', 'doctor', 'staff'] })
  @IsEnum(['user', 'patient', 'doctor', 'staff'])
  recipientType: string;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  body: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  data?: Record<string, unknown>;

  @ApiProperty({ enum: ['low', 'normal', 'high', 'urgent'], required: false })
  @IsOptional()
  @IsEnum(['low', 'normal', 'high', 'urgent'])
  priority?: NotificationPriority;
}

export class SendBulkNotificationDto {
  @ApiProperty({ type: [CreateNotificationDto] })
  notifications: CreateNotificationDto[];
}
