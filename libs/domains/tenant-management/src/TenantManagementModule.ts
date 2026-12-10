import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantManagementService } from './services/tenant-management.service';
import { TenantManagementController } from './controllers/tenant-management.controller';
import { Hospital } from '@hms/tenant-management/src/entities/hospital.entity';
import { HospitalSettings } from '@hms/settings/src/entities/hospital-settings.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Hospital, HospitalSettings])],
  controllers: [TenantManagementController],
  providers: [TenantManagementService],
  exports: [TenantManagementService],
})
export class TenantManagementModule {}
