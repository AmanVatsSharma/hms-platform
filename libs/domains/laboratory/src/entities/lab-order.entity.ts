
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { LabOrderStatus } from '@hms/types';

@Entity('lab_orders')
export class LabOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  hospitalId: string;

  @Column()
  patientId: string;

  @Column()
  doctorId: string;

  @Column({ type: 'jsonb' })
  tests: any[];

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'varchar', default: LabOrderStatus.PENDING })
  status: LabOrderStatus;

  @Column({ type: 'timestamp', nullable: true })
  collectedAt: Date;

  @Column({ nullable: true })
  collectedBy: string;

  @Column({ type: 'jsonb', nullable: true })
  result: Record<string, any>;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
