import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BloodBankService } from './services/blood-bank.service';
import { BloodBankController } from './controllers/blood-bank.controller';
import { BloodInventory } from './entities/blood-inventory.entity';
import { BloodDonor } from './entities/blood-donor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BloodInventory, BloodDonor])],
  controllers: [BloodBankController],
  providers: [BloodBankService],
  exports: [BloodBankService],
})
export class BloodBankModule {}
