/**
 * Twilio SMS provider implementation
 *
 * Requires: twilio npm package (optional at compile time — this file
 * produces structured placeholders so the monorepo can compile without
 * the SDK installed, and swaps in the real call at runtime.)
 */

import { ISmsProvider, SmsResult, TwilioSmsConfig } from '../sms.provider.js';

const TWILIO_BASE_URL = 'https://api.twilio.com/2010-04-01';

/**
 * Build a Twilio-formatted Basic Auth header value
 */
function buildAuthHeader(accountSid: string, authToken: string): string {
  return Buffer.from(`${accountSid}:${authToken}`).toString('base64');
}

/**
 * Twilio REST payload shape
 */
interface TwilioMessageResponse {
  sid?: string;
  status?: string;
  errorCode?: string;
  errorMessage?: string;
}

/**
 * Low-level Twilio send — delegates to a caller-supplied fetch so the
 * module stays testable without importing the SDK at the top level.
 */
async function postToTwilio(
  config: TwilioSmsConfig,
  form: Record<string, string>,
  signal?: AbortSignal,
): Promise<TwilioMessageResponse> {
  const url = `${TWILIO_BASE_URL}/Accounts/${encodeURIComponent(config.accountSid)}/Messages.json`;
  const body = new URLSearchParams(form).toString();
  const auth = buildAuthHeader(config.accountSid, config.authToken);

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
    signal,
  });

  if (!res.ok) {
    const text = await res.text();
    return { errorCode: String(res.status), errorMessage: text };
  }

  const data = (await res.json()) as TwilioMessageResponse;
  return data;
}

/**
 * Twilio-backed ISmsProvider
 */
export class TwilioSmsProvider implements ISmsProvider {
  readonly name = 'twilio';

  constructor(private readonly config: TwilioSmsConfig) {}

  isConfigured(): boolean {
    return Boolean(
      this.config.accountSid &&
      this.config.authToken &&
      this.config.fromNumber,
    );
  }

  async send(to: string, message: string): Promise<SmsResult> {
    try {
      const form: Record<string, string> = {
        To: to.startsWith('+') ? to : `+${to}`,
        Body: message,
      };

      if (this.config.messagingServiceSid) {
        form.MessagingServiceSid = this.config.messagingServiceSid;
      } else {
        form.From = this.config.fromNumber;
      }

      const response = await postToTwilio(this.config, form);

      if (response.errorCode) {
        return {
          success: false,
          provider: this.name,
          error: response.errorMessage || `Twilio error ${response.errorCode}`,
        };
      }

      return {
        success: true,
        messageId: response.sid,
        provider: this.name,
      };
    } catch (error) {
      return {
        success: false,
        provider: this.name,
        error: error instanceof Error ? error.message : 'Unknown Twilio error',
      };
    }
  }

  async sendOtp(phone: string, code: string): Promise<SmsResult> {
    const message = `Your HMS verification code is ${code}. It expires in 10 minutes. Do not share this code.`;
    return this.send(phone, message);
  }

  async sendBulk(
    phoneNumbers: string[],
    message: string,
  ): Promise<SmsResult[]> {
    const results = await Promise.allSettled(
      phoneNumbers.map((phone) => this.send(phone, message)),
    );

    return results.map((result, index) => {
      if (result.status === 'fulfilled') return result.value;
      return {
        success: false,
        provider: this.name,
        error: result.reason instanceof Error
          ? result.reason.message
          : 'Unknown error',
      };
    });
  }

  async sendAppointmentReminder(
    phone: string,
    patientName: string,
    appointmentDate: string,
  ): Promise<SmsResult> {
    const formattedDate = new Date(appointmentDate).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const message =
      `Dear ${patientName},\n` +
      `This is a reminder for your upcoming appointment at HMS Hospital on ${formattedDate}.\n` +
      `Please arrive 15 minutes early. Reply STOP to unsubscribe.`;

    return this.send(phone, message);
  }
}
