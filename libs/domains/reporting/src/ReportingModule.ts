import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportingService } from './services/reporting.service';
import { ReportingController } from './controllers/reporting.controller';
import { Report } from './entities/report.entity';

@Module({ imports: [TypeOrmModule.forFeature([Report])], controllers: [ReportingController], providers: [ReportingService], exports: [ReportingService] })
export class ReportingModule {}
