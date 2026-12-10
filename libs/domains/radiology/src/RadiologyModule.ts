
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RadiologyService } from './services/radiology.service';
import { RadiologyController } from './controllers/radiology.controller';
import { RadiologyOrder } from './entities/radiology-order.entity';
import { ImagingReport } from './entities/imaging-report.entity';

@Module({ imports: [TypeOrmModule.forFeature([RadiologyOrder, ImagingReport])], controllers: [RadiologyController], providers: [RadiologyService], exports: [RadiologyService] })
export class RadiologyModule {}
