import { Injectable } from '@nestjs/common';
import { NotificationService } from '../services/notification.service';

export interface NotificationChannelService {
  send(
    payload: Parameters<NotificationService['send']>[0],
  ): Promise<{ success: boolean; messageId?: string; error?: string }>;
}
