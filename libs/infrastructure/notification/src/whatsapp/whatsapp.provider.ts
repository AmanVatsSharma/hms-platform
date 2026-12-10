/**
 * WhatsApp provider interface and factory
 */

import { NotificationResult, SendWhatsAppDto } from '../dto/notification.dto.js';
import { WhatsAppProviderConfig, WHATSAPP_TEMPLATES } from '../email/email.provider.js';

/**
 * Abstract WhatsApp provider interface
 */
export interface WhatsAppProvider {
  readonly name: string;
  send(dto: SendWhatsAppDto): Promise<NotificationResult>;
  isConfigured(): boolean;
}

export namespace WhatsAppProvider {
  export function create(config: WhatsAppProviderConfig): WhatsAppProvider {
    return {
      name: config.provider,
      async send(_dto: SendWhatsAppDto): Promise<NotificationResult> {
        return { success: false, channel: 'whatsapp' as any, provider: config.provider, error: 'Not implemented' };
      },
      isConfigured(): boolean {
        return !!config.apiKey || !!config.accountSid;
      },
    };
  }
}

export { WHATSAPP_TEMPLATES };

export {};
