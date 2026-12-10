import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PharmacyService } from './services/pharmacy.service';
import { PharmacyController } from './controllers/pharmacy.controller';
import { PharmacyPrescription } from '@hms/database';
import { MedicineStock } from '@hms/database';
import { Drug } from './entities/drug.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PharmacyPrescription, MedicineStock, Drug])],
  controllers: [PharmacyController],
  providers: [PharmacyService],
  exports: [PharmacyService],
})
export class PharmacyModule {}
