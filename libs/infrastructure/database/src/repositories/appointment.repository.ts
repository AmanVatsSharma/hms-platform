import { DataSource } from 'typeorm';
import { BaseRepository } from './base.repository';
import { Appointment, AppointmentStatus } from '../entities/appointment.entity';

export interface AppointmentRepository extends BaseRepository<Appointment> {
  findByDateRange(hospitalId: string, startDate: string, endDate: string): Promise<Appointment[]>;
  getDoctorSchedule(doctorId: string, date: string): Promise<Appointment[]>;
  getPatientAppointments(patientId: string): Promise<Appointment[]>;
  getUpcomingAppointments(hospitalId: string): Promise<Appointment[]>;
}

export class AppointmentRepositoryImpl extends BaseRepository<Appointment> implements AppointmentRepository {
  constructor(dataSource: DataSource) {
    super(dataSource, Appointment);
  }

  async findByDateRange(hospitalId: string, startDate: string, endDate: string): Promise<Appointment[]> {
    return this.getRepo().find({
      where: {
        hospitalId,
        appointmentDate: (startDate as unknown as Appointment['appointmentDate']),
        isDeleted: false,
      } as any,
    });
  }

  async getDoctorSchedule(doctorId: string, date: string): Promise<Appointment[]> {
    return this.getRepo().find({
      where: {
        doctorId,
        appointmentDate: date as unknown as Appointment['appointmentDate'],
        status: AppointmentStatus.SCHEDULED,
        isDeleted: false,
      } as any,
      order: { appointmentTime: 'ASC' },
    });
  }

  async getPatientAppointments(patientId: string): Promise<Appointment[]> {
    return this.getRepo().find({
      where: { patientId, isDeleted: false } as any,
      order: { appointmentDate: 'DESC', appointmentTime: 'DESC' },
    });
  }

  async getUpcomingAppointments(hospitalId: string): Promise<Appointment[]> {
    const today = new Date().toISOString().split('T')[0];
    return this.getRepo().find({
      where: {
        hospitalId,
        appointmentDate: today as unknown as Appointment['appointmentDate'],
        status: AppointmentStatus.SCHEDULED,
        isDeleted: false,
      } as any,
      order: { appointmentTime: 'ASC' },
    });
  }
}
