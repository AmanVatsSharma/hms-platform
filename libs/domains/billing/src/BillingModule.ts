
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BillingService } from './services/billing.service';
import { BillingController } from './controllers/billing.controller';
import { Invoice } from './entities/invoice.entity';
import { Payment } from './entities/payment.entity';

@Module({ imports: [TypeOrmModule.forFeature([Invoice, Payment])], controllers: [BillingController], providers: [BillingService], exports: [BillingService] })
export class BillingModule {}
