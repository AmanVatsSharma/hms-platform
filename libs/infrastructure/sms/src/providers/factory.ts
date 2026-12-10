/**
 * SMS Provider Factory
 *
 * Creates and returns the appropriate ISmsProvider instance based on
 * the provided configuration.
 */

import { ISmsProvider, SmsProviderConfig } from '../sms.provider.js';
import { TwilioSmsProvider } from './twilio.provider.js';
import { Msg91SmsProvider } from './msg91.provider.js';

/**
 * Unconfigured SMS provider — returns error results for all operations.
 * Used as a safe fallback when no provider is configured.
 */
class UnconfiguredSmsProvider implements ISmsProvider {
  readonly name = 'unconfigured';

  isConfigured(): boolean {
    return false;
  }

  async send(_to: string, _message: string): Promise<ReturnType<ISmsProvider['send']>> {
    return {
      success: false,
      provider: 'unconfigured',
      error: 'No SMS provider configured',
    };
  }

  async sendOtp(_phone: string, _code: string): Promise<ReturnType<ISmsProvider['sendOtp']>> {
    return {
      success: false,
      provider: 'unconfigured',
      error: 'No SMS provider configured',
    };
  }

  async sendBulk(_phoneNumbers: string[], _message: string): Promise<ReturnType<ISmsProvider['sendBulk']>> {
    return [];
  }

  async sendAppointmentReminder(
    _phone: string,
    _patientName: string,
    _appointmentDate: string,
  ): Promise<ReturnType<ISmsProvider['sendAppointmentReminder']>> {
    return {
      success: false,
      provider: 'unconfigured',
      error: 'No SMS provider configured',
    };
  }
}

/**
 * Create an ISmsProvider from config
 *
 * @throws {Error} if the provider type is unknown
 */
export function createSmsProvider(config: SmsProviderConfig): ISmsProvider {
  if (!config) {
    return new UnconfiguredSmsProvider();
  }

  switch (config.provider) {
    case 'twilio':
      return new TwilioSmsProvider(config);
    case 'msg91':
      return new Msg91SmsProvider(config);
    default:
      throw new Error(`Unsupported SMS provider: ${(config as { provider: string }).provider}`);
  }
}

export { UnconfiguredSmsProvider };
