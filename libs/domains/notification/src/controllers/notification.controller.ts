import { Controller, Post, Body, UseGuards, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationService } from '../services/notification.service';
import { CreateNotificationDto, SendBulkNotificationDto } from '../dto/create-notification.dto';
import { JwtAuthGuard } from '../../../../infrastructure/auth/src/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../infrastructure/auth/src/guards/roles.guard';
import { Roles } from '../../../../infrastructure/auth/src/decorators/roles.decorator';

@ApiTags('Notifications')
@Controller('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  @Roles('admin', 'staff', 'doctor')
  @ApiOperation({ summary: 'Send a notification' })
  send(@Body() dto: CreateNotificationDto) {
    return this.notificationService.send(dto);
  }

  @Post('bulk')
  @Roles('admin')
  @ApiOperation({ summary: 'Send bulk notifications' })
  sendBulk(@Body() dto: SendBulkNotificationDto) {
    return this.notificationService.sendBulk(dto.notifications);
  }

  @Get()
  @Roles('admin', 'staff', 'doctor')
  @ApiOperation({ summary: 'Get notifications' })
  findAll(@Param('userId') userId: string, @Param('hospitalId') hospitalId: string) {
    return this.notificationService.findAll(userId, hospitalId);
  }
}
