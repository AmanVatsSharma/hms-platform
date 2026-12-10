
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { TenantsService } from './services/tenants.service';
import { TenantsController } from './controllers/tenants.controller';
import { Hospital } from '@hms/tenant-management/src/entities/hospital.entity';
@Module({ imports: [TypeOrmModule.forFeature([Hospital]), BullModule.registerQueue({ name: 'tenant-management' })], controllers: [TenantsController], providers: [TenantsService], exports: [TenantsService] })
export class TenantManagementModule {}
