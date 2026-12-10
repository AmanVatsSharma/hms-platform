import { Module } from '@nestjs/common';
import { EmailProvider } from './src/email.provider';

@Module({
  providers: [EmailProvider],
  exports: [EmailProvider],
})
export class EmailModule {}
