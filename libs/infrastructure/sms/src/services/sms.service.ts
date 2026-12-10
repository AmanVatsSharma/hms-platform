
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SmsService {
  constructor(private readonly config: ConfigService) {}

  async sendOtp(phone: string, code: string): Promise<{ success: boolean }> {
    return { success: true };
  }

  async sendBulk(phones: string[], message: string): Promise<{ success: boolean }> {
    return { success: true };
  }

  async sendAppointmentReminder(phone: string, patientName: string, date: string): Promise<{ success: boolean }> {
    return { success: true };
  }
}
