/**
 * Notification service — orchestrates multi-channel notifications.
 */

import {
  NotificationChannel,
  NotificationPriority,
  NotificationResult,
  SendNotificationDto,
} from './dto/notification.dto.js';
import { EmailProvider, EmailProviderConfig, SmsProviderConfig, WhatsAppProviderConfig, EMAIL_TEMPLATES } from './email/email.provider.js';
import { SmsProvider, SMS_TEMPLATES } from './sms/sms.provider.js';
import { WhatsAppProvider, WHATSAPP_TEMPLATES } from './whatsapp/whatsapp.provider.js';

export interface NotificationServiceOptions {
  email?: EmailProviderConfig;
  sms?: SmsProviderConfig;
  whatsapp?: WhatsAppProviderConfig;
}

export class NotificationService {
  private emailProvider?: EmailProvider;
  private smsProvider?: SmsProvider;
  private whatsappProvider?: WhatsAppProvider;

  constructor(options: NotificationServiceOptions = {}) {
    if (options.email) {
      this.emailProvider = this.createEmailProvider(options.email);
    }
    if (options.sms) {
      this.smsProvider = SmsProvider.create(options.sms);
    }
    if (options.whatsapp) {
      this.whatsappProvider = WhatsAppProvider.create(options.whatsapp);
    }
  }

  private createEmailProvider(config: EmailProviderConfig): EmailProvider {
    return {
      name: config.provider,
      async send(dto) {
        return { success: false, channel: NotificationChannel.EMAIL, provider: config.provider, error: 'Not implemented' } as NotificationResult;
      },
      async sendTemplate() {
        return { success: false, channel: NotificationChannel.EMAIL, provider: config.provider, error: 'Not implemented' } as NotificationResult;
      },
      isConfigured(): boolean {
        return true;
      },
    };
  }

  async send(dto: SendNotificationDto): Promise<NotificationResult[]> {
    const results: NotificationResult[] = [];

    switch (dto.channel) {
      case NotificationChannel.EMAIL:
        if (this.emailProvider) {
          results.push(await this.emailProvider.send({
            to: dto.to,
            subject: dto.subject || 'HMS Notification',
            body: dto.body,
          }));
        }
        break;

      case NotificationChannel.SMS:
        if (this.smsProvider) {
          results.push(await this.smsProvider.send({
            to: typeof dto.to === 'string' ? dto.to : dto.to[0],
            message: dto.body,
          }));
        }
        break;

      case NotificationChannel.WHATSAPP:
        if (this.whatsappProvider) {
          results.push(await this.whatsappProvider.send({
            to: typeof dto.to === 'string' ? dto.to : dto.to[0],
            message: dto.body,
          }));
        }
        break;

      default:
        results.push({
          success: false,
          channel: dto.channel,
          provider: 'unknown',
          error: `Unsupported channel: ${dto.channel}`,
        } as NotificationResult);
    }

    return results;
  }

  async sendEmail(dto: { to: string | string[]; subject: string; body: string; htmlBody?: string }): Promise<NotificationResult | null> {
    if (!this.emailProvider) return null;
    return this.emailProvider.send(dto);
  }

  async sendSms(dto: { to: string; message: string; templateId?: string }): Promise<NotificationResult | null> {
    if (!this.smsProvider) return null;
    return this.smsProvider.send(dto);
  }

  async sendWhatsApp(dto: { to: string; message: string; mediaUrl?: string }): Promise<NotificationResult | null> {
    if (!this.whatsappProvider) return null;
    return this.whatsappProvider.send(dto);
  }

  getTemplates(channel?: NotificationChannel) {
    switch (channel) {
      case NotificationChannel.EMAIL:
        return EMAIL_TEMPLATES;
      case NotificationChannel.SMS:
        return SMS_TEMPLATES;
      case NotificationChannel.WHATSAPP:
        return WHATSAPP_TEMPLATES;
      default:
        return { ...EMAIL_TEMPLATES, ...SMS_TEMPLATES, ...WHATSAPP_TEMPLATES };
    }
  }
}
