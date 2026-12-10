
import { Module } from '@nestjs/common';
import { EmailService } from './services/email.service';
import { SesEmailProvider } from './providers/ses.provider';
import { SmtpEmailProvider } from './providers/smtp.provider';
@Module({ providers: [EmailService, SesEmailProvider, SmtpEmailProvider], exports: [EmailService] })
export class EmailModule {}
