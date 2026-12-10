import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@hms/config';

export interface EmailMessage {
  to: string;
  subject: string;
  html?: string;
  text?: string;
  from?: string;
  replyTo?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType?: string;
  }>;
}

export interface IEmailProvider {
  send(message: EmailMessage): Promise<{ messageId: string }>;
  sendBatch(messages: EmailMessage[]): Promise<{ messageId: string }[]>;
}

export type EmailProviderType = 'smtp' | 'ses';

@Injectable()
export class EmailProvider implements IEmailProvider {
  private readonly logger = new Logger(EmailProvider.name);
  private provider: IEmailProvider;

  constructor(private readonly configService: ConfigService) {
    const providerType = this.configService.get<string>('EMAIL_PROVIDER', 'smtp');
    this.provider = providerType === 'ses'
      ? new SesEmailProvider(configService)
      : new SmtpEmailProvider(configService);
  }

  async send(message: EmailMessage): Promise<{ messageId: string }> {
    return this.provider.send(message);
  }

  async sendBatch(messages: EmailMessage[]): Promise<{ messageId: string }[]> {
    return this.provider.sendBatch(messages);
  }
}

@Injectable()
class SmtpEmailProvider implements IEmailProvider {
  private transporter: any;

  constructor(private readonly configService: ConfigService) {
    // Lazy init in send() to avoid config dependency at inject time
  }

  private getTransporter() {
    if (!this.transporter) {
      const nodemailer = require('nodemailer');
      this.transporter = nodemailer.createTransport({
        host: this.configService.get<string>('SMTP_HOST'),
        port: this.configService.get<number>('SMTP_PORT', 587),
        secure: false,
        auth: {
          user: this.configService.get<string>('SMTP_USER'),
          pass: this.configService.get<string>('SMTP_PASS'),
        },
      });
    }
    return this.transporter;
  }

  async send(message: EmailMessage): Promise<{ messageId: string }> {
    const transporter = this.getTransporter();
    const info = await transporter.sendMail({
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      from: message.from || this.configService.get<string>('SMTP_FROM', 'noreply@hms.local'),
      replyTo: message.replyTo,
      attachments: message.attachments,
    });
    return { messageId: info.messageId };
  }

  async sendBatch(messages: EmailMessage[]): Promise<{ messageId: string }[]> {
    return Promise.all(messages.map((m) => this.send(m)));
  }
}

@Injectable()
class SesEmailProvider implements IEmailProvider {
  private client: any;

  constructor(private readonly configService: ConfigService) {
    // Lazy init
  }

  private getClient() {
    if (!this.client) {
      const { SESClient, SendEmailCommand, SendRawEmailCommand } = require('@aws-sdk/client-ses');
      this.client = new SESClient({
        region: this.configService.get<string>('AWS_REGION', 'ap-south-1'),
        credentials: {
          accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY'),
          secretAccessKey: this.configService.get<string>('AWS_SECRET_KEY'),
        },
      });
    }
    return this.client;
  }

  async send(message: EmailMessage): Promise<{ messageId: string }> {
    const client = this.getClient();
    const params: any = {
      Source: message.from || this.configService.get<string>('SMTP_FROM', 'noreply@hms.local'),
      Destination: { ToAddresses: [message.to] },
      Message: {
        Subject: { Data: message.subject },
        Body: {
          Html: message.html ? { Data: message.html } : undefined,
          Text: message.text ? { Data: message.text } : undefined,
        },
      },
    };
    const result = await client.send(new SendEmailCommand(params));
    return { messageId: result.MessageId };
  }

  async sendBatch(messages: EmailMessage[]): Promise<{ messageId: string }[]> {
    return Promise.all(messages.map((m) => this.send(m)));
  }
}
