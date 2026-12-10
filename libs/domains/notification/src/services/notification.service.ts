import { Injectable, Inject } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { NotificationChannelService } from '../interfaces/notification-channel.service';

export type NotificationChannel = 'email' | 'sms' | 'in_app' | 'websocket';
export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface NotificationPayload {
  recipientId: string;
  recipientType: 'user' | 'patient' | 'doctor' | 'staff';
  channel: NotificationChannel;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  priority?: NotificationPriority;
  hospitalId: string;
}

export interface NotificationResult {
  success: boolean;
  channel: NotificationChannel;
  messageId?: string;
  error?: string;
}

@Injectable()
export class NotificationService {
  private channelServices = new Map<string, NotificationChannelService>();

  constructor(private moduleRef: ModuleRef) {}

  registerChannel(name: string, service: NotificationChannelService): void {
    this.channelServices.set(name, service);
  }

  async send(payload: NotificationPayload): Promise<NotificationResult[]> {
    const service = this.channelServices.get(payload.channel);
    if (!service) {
      return [{ success: false, channel: payload.channel, error: `Channel ${payload.channel} not configured` }];
    }
    return [await service.send(payload)];
  }

  async sendMulti(payload: NotificationPayload & { channels: NotificationChannel[] }): Promise<NotificationResult[]> {
    const results: NotificationResult[] = [];
    for (const channel of payload.channels) {
      const service = this.channelServices.get(channel);
      if (service) {
        results.push(await service.send({ ...payload, channel }));
      }
    }
    return results;
  }

  async sendBulk(payloads: NotificationPayload[]): Promise<Map<string, NotificationResult[]>> {
    const results = new Map<string, NotificationResult[]>();
    for (const payload of payloads) {
      results.set(payload.recipientId, await this.send(payload));
    }
    return results;
  }
}
