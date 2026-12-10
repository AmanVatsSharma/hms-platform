import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorManagementService } from './services/doctor-management.service';
import { DoctorManagementController } from './controllers/doctor-management.controller';
import { Doctor } from './entities/doctor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Doctor])],
  controllers: [DoctorManagementController],
  providers: [DoctorManagementService],
  exports: [DoctorManagementService],
})
export class DoctorManagementModule {}
