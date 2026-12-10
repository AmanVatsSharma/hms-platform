/**
 * SMS Provider Abstraction
 *
 * Provides a multi-provider interface for SMS delivery with support for
 * Twilio, MSG91 (India-focused), and extensible for additional gateways.
 */

/**
 * Result of an SMS send operation
 */
export interface SmsResult {
  success: boolean;
  messageId?: string;
  provider: string;
  error?: string;
}

/**
 * Configuration for a Twilio SMS provider
 */
export interface TwilioSmsConfig {
  provider: 'twilio';
  accountSid: string;
  authToken: string;
  fromNumber: string;
  messagingServiceSid?: string;
}

/**
 * Configuration for an MSG91 SMS provider (India-focused)
 */
export interface Msg91SmsConfig {
  provider: 'msg91';
  apiKey: string;
  senderId: string;
  templateId?: string;
  baseUrl?: string;
}

/**
 * Discriminated union of all SMS provider configs
 */
export type SmsProviderConfig = TwilioSmsConfig | Msg91SmsConfig;

/**
 * Abstract SMS provider interface
 *
 * Implementations deliver SMS messages through a specific gateway.
 */
export interface ISmsProvider {
  /**
   * Send a single SMS message
   */
  send(to: string, message: string): Promise<SmsResult>;

  /**
   * Send an OTP code
   */
  sendOtp(phone: string, code: string): Promise<SmsResult>;

  /**
   * Send bulk SMS to multiple phone numbers
   */
  sendBulk(phoneNumbers: string[], message: string): Promise<SmsResult[]>;

  /**
   * Send appointment reminder to a patient
   */
  sendAppointmentReminder(
    phone: string,
    patientName: string,
    appointmentDate: string,
  ): Promise<SmsResult>;

  /**
   * The provider name (e.g. 'twilio', 'msg91')
   */
  readonly name: string;

  /**
   * Whether this provider is fully configured and ready to use
   */
  isConfigured(): boolean;
}
