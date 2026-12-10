
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DepartmentManagementService } from './services/department-management.service';
import { DepartmentManagementController } from './controllers/department-management.controller';
import { Department } from './entities/department.entity';

@Module({ imports: [TypeOrmModule.forFeature([Department])], controllers: [DepartmentManagementController], providers: [DepartmentManagementService], exports: [DepartmentManagementService] })
export class DepartmentManagementModule {}
