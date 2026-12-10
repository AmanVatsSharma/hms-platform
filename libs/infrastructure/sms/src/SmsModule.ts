
import { Module } from '@nestjs/common';
import { SmsService } from './services/sms.service';
import { TwilioProvider } from './providers/twilio.provider';
import { Msg91Provider } from './providers/msg91.provider';
@Module({ providers: [SmsService, TwilioProvider, Msg91Provider], exports: [SmsService] })
export class SmsModule {}
