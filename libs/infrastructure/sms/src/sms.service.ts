/**
 * SMS Service
 *
 * Facade consumed by the rest of the application.
 * Uses createSmsProvider() to resolve the active provider from config,
 * then delegates all operations. Adds retry logic on top.
 */

import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { ISmsProvider, SmsProviderConfig, SmsResult } from './sms.provider.js';
import { createSmsProvider, UnconfiguredSmsProvider } from './providers/factory.js';

@Injectable()
export class SmsService {
  private readonly retryAttempts: number;
  private readonly retryDelayMs: number;
  private provider: ISmsProvider;

  constructor(
    @Inject('SMS_OPTIONS') private readonly options: SmsProviderConfig,
  ) {
    this.provider = createSmsProvider(options);
    this.retryAttempts = (options as any).retryAttempts ?? 2;
    this.retryDelayMs = (options as any).retryDelayMs ?? 1000;
  }

  getActiveProvider(): string {
    return this.provider.name;
  }

  isConfigured(): boolean {
    return this.provider.isConfigured();
  }

  async send(to: string, message: string): Promise<SmsResult> {
    return this.withRetry(() => this.provider.send(to, message));
  }

  async sendOtp(phone: string, code: string): Promise<SmsResult> {
    return this.withRetry(() => this.provider.sendOtp(phone, code));
  }

  async sendBulk(phoneNumbers: string[], message: string): Promise<SmsResult[]> {
    const results = await Promise.allSettled(
      phoneNumbers.map(phone => this.withRetry(() => this.provider.send(phone, message))),
    );

    return results.map(result => {
      if (result.status === 'fulfilled') return result.value;
      return {
        success: false,
        provider: this.provider.name,
        error: result.reason instanceof Error ? result.reason.message : 'Unknown error',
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

  private async withRetry<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= this.retryAttempts; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err as Error;
        if (this.isPermanentFailure(err)) throw err;
        if (attempt < this.retryAttempts) {
          await this.sleep(this.retryDelayMs * (attempt + 1));
        }
      }
    }

    throw lastError;
  }

  private isPermanentFailure(err: unknown): boolean {
    const code = (err as any)?.code;
    return code === 21211 || code === 'PERMANENT_FAILURE';
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
