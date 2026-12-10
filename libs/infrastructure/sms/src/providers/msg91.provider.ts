/**
 * MSG91 SMS provider implementation (India-focused gateway)
 *
 * MSG91 is widely used in India for transactional and promotional SMS.
 * API docs: https://docs.msg91.com/
 */

import { ISmsProvider, SmsResult, Msg91SmsConfig } from '../sms.provider.js';

const MSG91_BASE_URL = 'https://api.msg91.com/api/v5';

/**
 * MSG91 flow-based send response
 */
interface Msg91FlowResponse {
  type?: string;
  message?: string;
  requestId?: string;
}

/**
 * MSG91 OTP send response
 */
interface Msg91OtpResponse {
  type?: string;
  message?: string;
}

/**
 * Low-level GET request to MSG91
 */
async function msg91Get<T>(
  url: string,
  headers: Record<string, string>,
): Promise<T> {
  const res = await fetch(url, { headers, method: 'GET' });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `MSG91 HTTP ${res.status}: ${text || res.statusText}`,
    );
  }
  return res.json();
}

/**
 * MSG91-backed ISmsProvider
 */
export class Msg91SmsProvider implements ISmsProvider {
  readonly name = 'msg91';

  private readonly baseUrl: string;
  private readonly authKey: string;

  constructor(private readonly config: Msg91SmsConfig) {
    this.baseUrl = config.baseUrl || MSG91_BASE_URL;
    this.authKey = config.apiKey;
  }

  isConfigured(): boolean {
    return Boolean(this.config.apiKey && this.config.senderId);
  }

  private headers(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      authkey: this.authKey,
    };
  }

  async send(to: string, message: string): Promise<SmsResult> {
    try {
      const mobile = to.replace(/^\+?91/, '').replace(/\D/g, '');
      if (!mobile) {
        return {
          success: false,
          provider: this.name,
          error: `Invalid phone number: ${to}`,
        };
      }

      const payload = {
        flow_id: this.config.templateId || undefined,
        sender: this.config.senderId,
        mobiles: mobile,
        message,
      };

      const res = await fetch(`${this.baseUrl}/flow/`, {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        return {
          success: false,
          provider: this.name,
          error: `MSG91 HTTP ${res.status}: ${text}`,
        };
      }

      const data = (await res.json()) as Msg91FlowResponse;
      if (data.type === 'error' || data.type === 'chaining') {
        return {
          success: false,
          provider: this.name,
          error: data.message || 'MSG91 flow error',
        };
      }

      return {
        success: true,
        messageId: data.requestId,
        provider: this.name,
      };
    } catch (error) {
      return {
        success: false,
        provider: this.name,
        error: error instanceof Error ? error.message : 'Unknown MSG91 error',
      };
    }
  }

  async sendOtp(phone: string, code: string): Promise<SmsResult> {
    try {
      const mobile = phone.replace(/^\+?91/, '').replace(/\D/g, '');

      const res = await fetch(
        `${this.baseUrl}/sendotp?template_id=${encodeURIComponent(this.config.templateId || '')}&mobile=91${mobile}&otp=${encodeURIComponent(code)}`,
        {
          method: 'GET',
          headers: { authkey: this.authKey },
        },
      );

      if (!res.ok) {
        const text = await res.text();
        return {
          success: false,
          provider: this.name,
          error: `MSG91 HTTP ${res.status}: ${text}`,
        };
      }

      const data = (await res.json()) as Msg91OtpResponse;
      return {
        success: data.type !== 'error',
        messageId: data.type !== 'error' ? 'otp-sent' : undefined,
        provider: this.name,
        error: data.type === 'error' ? data.message : undefined,
      };
    } catch (error) {
      return {
        success: false,
        provider: this.name,
        error: error instanceof Error ? error.message : 'Unknown MSG91 OTP error',
      };
    }
  }

  async sendBulk(
    phoneNumbers: string[],
    message: string,
  ): Promise<SmsResult[]> {
    const results = await Promise.allSettled(
      phoneNumbers.map((phone) => this.send(phone, message)),
    );

    return results.map((result) => {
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
      `Reminder: Your appointment at HMS Hospital is scheduled for ${formattedDate}.\n` +
      `Please arrive 15 minutes early.`;

    return this.send(phone, message);
  }
}
