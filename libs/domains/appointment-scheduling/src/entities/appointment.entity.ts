
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { TenantEntity } from '@hms/types';

@Entity('appointments')
export class Appointment implements TenantEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  hospitalId: string;

  @Column()
  patientId: string;

  @Column()
  doctorId: string;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @Column({ type: 'date' })
  appointmentDate: Date;

  @Column({ length: 10 })
  startTime: string;

  @Column({ length: 10 })
  endTime: string;

  @Column({ length: 50 })
  type: string;

  @Column({ length: 50, default: 'scheduled' })
  status: string;

  @Column({ length: 20, default: 'routine' })
  priority: string;

  @Column({ type: 'text', nullable: true })
  reason: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;
}
