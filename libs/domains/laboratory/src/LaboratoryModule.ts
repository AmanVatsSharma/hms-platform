
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LaboratoryService } from './services/laboratory.service';
import { LaboratoryController } from './controllers/laboratory.controller';
import { LabOrder } from './entities/lab-order.entity';
import { LabTest } from './entities/lab-test.entity';

@Module({ imports: [TypeOrmModule.forFeature([LabOrder, LabTest])], controllers: [LaboratoryController], providers: [LaboratoryService], exports: [LaboratoryService] })
export class LaboratoryModule {}
