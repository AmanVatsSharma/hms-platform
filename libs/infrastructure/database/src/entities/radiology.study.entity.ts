import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum StudyType {
  XRAY = 'xray',
  CT = 'ct',
  MRI = 'mri',
  ULTRASOUND = 'ultrasound',
  MAMMOGRAPHY = 'mammography',
  PET = 'pet',
}

export enum RadiologyStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('radiology_studies')
@Index(['hospitalId'])
@Index(['patientId'])
@Index(['doctorId'])
@Index(['emrId'])
@Index(['status'])
@Index(['studyType'])
export class RadiologyStudy {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  hospitalId: string;

  @Column({ type: 'uuid' })
  patientId: string;

  @Column({ type: 'uuid' })
  doctorId: string;

  @Column({ type: 'uuid' })
  emrId: string;

  @Column({
    type: 'enum',
    enum: StudyType,
  })
  studyType: StudyType;

  @Column({ type: 'varchar', length: 100 })
  bodyPart: string;

  @Column({ type: 'text', nullable: true })
  findings: string;

  @Column({ type: 'text', nullable: true })
  impression: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  reportUrl: string;

  @Column({ type: 'uuid', nullable: true })
  radiologistId: string;

  @Column({
    type: 'enum',
    enum: RadiologyStatus,
    default: RadiologyStatus.PENDING,
  })
  status: RadiologyStatus;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
