import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum LabOrderStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('lab_orders')
@Index(['hospitalId'])
@Index(['patientId'])
@Index(['doctorId'])
@Index(['emrId'])
@Index(['status'])
export class LabOrder {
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

  @Column({ type: 'json' })
  tests: Array<{
    testName: string;
    testCode: string;
    category: string;
    specimen: string;
    urgency: string;
  }>;

  @Column({
    type: 'enum',
    enum: LabOrderStatus,
    default: LabOrderStatus.PENDING,
  })
  status: LabOrderStatus;

  @Column({ type: 'json', nullable: true })
  results: Record<string, any>;

  @Column({ type: 'varchar', length: 500, nullable: true })
  reportUrl: string;

  @Column({ type: 'uuid', nullable: true })
  completedBy: string;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
