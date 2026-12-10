/**
 * SMS provider interface and factory
 */

import { SmsProviderConfig, SMS_TEMPLATES } from '../email/email.provider.js';
import { NotificationResult, SendSmsDto } from '../dto/notification.dto.js';

/**
 * Abstract SMS provider interface
 */
export interface SmsProvider {
  readonly name: string;
  send(dto: SendSmsDto): Promise<NotificationResult>;
  isConfigured(): boolean;
}

export namespace SmsProvider {
  export function create(config: SmsProviderConfig): SmsProvider {
    switch (config.provider) {
      case 'twilio':
        return createTwilioSmsProvider(config);
      case 'msg91':
        return createMsg91SmsProvider(config);
      case 'exotel':
        return createExotelSmsProvider(config);
      default:
        throw new Error(`Unknown SMS provider: ${config.provider}`);
    }
  }
}

function createTwilioSmsProvider(_config: SmsProviderConfig): SmsProvider {
  return {
    name: 'twilio',
    async send(_dto: SendSmsDto): Promise<NotificationResult> {
      return { success: false, channel: 'sms' as any, provider: 'twilio', error: 'Not implemented' };
    },
    isConfigured(): boolean {
      return !!_config.accountSid && !!_config.authToken;
    },
  };
}

function createMsg91SmsProvider(_config: SmsProviderConfig): SmsProvider {
  return {
    name: 'msg91',
    async send(_dto: SendSmsDto): Promise<NotificationResult> {
      return { success: false, channel: 'sms' as any, provider: 'msg91', error: 'Not implemented' };
    },
    isConfigured(): boolean {
      return !!_config.apiKey;
    },
  };
}

function createExotelSmsProvider(_config: SmsProviderConfig): SmsProvider {
  return {
    name: 'exotel',
    async send(_dto: SendSmsDto): Promise<NotificationResult> {
      return { success: false, channel: 'sms' as any, provider: 'exotel', error: 'Not implemented' };
    },
    isConfigured(): boolean {
      return !!_config.apiKey && !!_config.apiSecret;
    },
  };
}

export { SMS_TEMPLATES, SmsProviderConfig } from '../email/email.provider.js';
export {};
