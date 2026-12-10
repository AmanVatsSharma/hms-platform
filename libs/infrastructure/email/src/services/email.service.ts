
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface EmailOptions {
  to: string;
  subject: string;
  template?: string;
  data?: Record<string, any>;
  attachments?: { filename: string; content: Buffer }[];
}

@Injectable()
export class EmailService {
  constructor(private readonly config: ConfigService) {}

  async send(options: EmailOptions): Promise<{ messageId: string }> {
    // Provider-specific implementation
    return { messageId: 'placeholder-message-id' };
  }

  async sendOtp(email: string, otp: string, name: string): Promise<{ messageId: string }> {
    return this.send({
      to: email,
      subject: 'Your OTP for HMS Login',
      template: 'otp',
      data: { otp, name },
    });
  }
}
