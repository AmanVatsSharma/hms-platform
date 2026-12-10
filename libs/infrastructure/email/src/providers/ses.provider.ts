
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SesEmailProvider {
  constructor(private readonly config: ConfigService) {}

  async sendEmail(to: string, subject: string, html: string): Promise<{ messageId: string }> {
    // AWS SES implementation
    return { messageId: 'ses-placeholder' };
  }
}
