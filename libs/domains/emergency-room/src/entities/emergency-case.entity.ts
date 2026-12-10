import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

export enum TriageLevel {
  RESUSCITATION = 'resuscitation',
  EMERGENT = 'emergent',
  URGENT = 'urgent',
  LESS_URGENT = 'less_urgent',
  NON_URGENT = 'non_urgent',
}

export enum EmergencyStatus {
  WAITING = 'waiting',
  IN_TREATMENT = 'in_treatment',
  ADMITTED = 'admitted',
  DISCHARGED = 'discharged',
  TRANSFERRED = 'transferred',
}

@Entity('emergency_cases')
export class EmergencyCase {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50, unique: true })
  caseNumber: string;

  @Column()
  patientId: string;

  @Column({ type: 'enum', enum: TriageLevel })
  triageLevel: TriageLevel;

  @Column({ type: 'text' })
  chiefComplaint: string;

  @Column({ type: 'jsonb', nullable: true })
  symptoms: Record<string, any>;

  @Column({ type: 'jsonb', nullable: true })
  vitals: Record<string, any>;

  @Column({ type: 'uuid', nullable: true })
  attendingDoctorId: string;

  @Column({ type: 'uuid', nullable: true })
  nurseId: string;

  @Column({ type: 'enum', enum: EmergencyStatus, default: EmergencyStatus.WAITING })
  status: EmergencyStatus;

  @Column({ length: 50, nullable: true })
  arrivalMethod: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column()
  hospitalId: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  updatedAt: Date;
}
