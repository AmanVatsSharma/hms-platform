
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmrService } from './services/emr.service';
import { EmrController } from './controllers/emr.controller';
import { Consultation } from './entities/consultation.entity';
import { Prescription } from './entities/prescription.entity';
import { Diagnosis } from './entities/diagnosis.entity';

@Module({ imports: [TypeOrmModule.forFeature([Consultation, Prescription, Diagnosis])], controllers: [EmrController], providers: [EmrService], exports: [EmrService] })
export class EmrModule {}
