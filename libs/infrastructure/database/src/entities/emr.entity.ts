import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum VisitType {
  OUTPATIENT = 'outpatient',
  INPATIENT = 'inpatient',
  EMERGENCY = 'emergency',
  DAYCARE = 'daycare',
}

@Entity('emr_records')
@Index(['hospitalId'])
@Index(['patientId'])
@Index(['doctorId'])
@Index(['hospitalId', 'patientId'])
export class EmrRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  hospitalId: string;

  @Column({ type: 'uuid' })
  patientId: string;

  @Column({ type: 'uuid' })
  doctorId: string;

  @Column({
    type: 'enum',
    enum: VisitType,
    default: VisitType.OUTPATIENT,
  })
  visitType: VisitType;

  @Column({ type: 'json', default: [] })
  diagnosis: Array<{
    code: string;
    description: string;
    type: string;
  }>;

  @Column({ type: 'text', nullable: true })
  symptoms: string;

  @Column({ type: 'json', default: {} })
  vitals: {
    bp?: string;
    temp?: string;
    pulse?: number;
    spo2?: number;
    weight?: number;
    height?: number;
    bmi?: number;
  };

  @Column({ type: 'text', nullable: true })
  treatment: string;

  @Column({ type: 'json', default: [] })
  prescription: Array<{
    medicine: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions: string;
  }>;

  @Column({ type: 'json', default: [] })
  labTestsOrdered: string[];

  @Column({ type: 'json', default: [] })
  imagingOrdered: string[];

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'date', nullable: true })
  followUpDate: string;

  @Column({ type: 'json', default: [] })
  attachments: Array<{
    url: string;
    name: string;
    type: string;
    uploadedAt: string;
  }>;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
