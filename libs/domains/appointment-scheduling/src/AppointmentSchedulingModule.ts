import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppointmentSchedulingService } from './services/appointment-scheduling.service';
import { AppointmentSchedulingController } from './controllers/appointment-scheduling.controller';
import { AppointmentsService } from './services/appointments.service';
import { AppointmentsController } from './controllers/appointments.controller';
import { Appointment } from './entities/appointment.entity';
import { Patient } from '@hms/patient-management/src/entities/patient.entity';
import { User } from '@hms/database/src/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Appointment, Patient, User])],
  controllers: [AppointmentSchedulingController, AppointmentsController],
  providers: [AppointmentSchedulingService, AppointmentsService],
  exports: [AppointmentSchedulingService, AppointmentsService],
})
export class AppointmentSchedulingModule {}
