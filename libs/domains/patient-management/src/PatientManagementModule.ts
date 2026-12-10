import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PatientManagementService } from './services/patient-management.service';
import { PatientManagementController } from './controllers/patient-management.controller';
import { PatientsService } from './services/patients.service';
import { PatientsController } from './controllers/patients.controller';
import { Patient } from './entities/patient.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Patient])],
  controllers: [PatientManagementController, PatientsController],
  providers: [PatientManagementService, PatientsService],
  exports: [PatientManagementService, PatientsService],
})
export class PatientManagementModule {}
