import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WardManagementService } from './services/ward-management.service';
import { WardManagementController } from './controllers/ward-management.controller';
import { Ward } from './entities/ward.entity';
import { Bed } from './entities/bed.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Ward, Bed])],
  controllers: [WardManagementController],
  providers: [WardManagementService],
  exports: [WardManagementService],
})
export class WardManagementModule {}
