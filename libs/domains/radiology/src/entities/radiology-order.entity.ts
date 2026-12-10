
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { RadiologyOrderStatus } from '@hms/types';

@Entity('radiology_orders')
export class RadiologyOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  hospitalId: string;

  @Column()
  patientId: string;

  @Column()
  doctorId: string;

  @Column({ length: 200 })
  modality: string;

  @Column({ length: 500, nullable: true })
  bodyPart: string;

  @Column({ type: 'text', nullable: true })
  clinicalHistory: string;

  @Column({ type: 'varchar', default: RadiologyOrderStatus.PENDING })
  status: RadiologyOrderStatus;

  @Column({ type: 'timestamp', nullable: true })
  scheduledAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  scanCompletedAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  report: Record<string, any>;

  @Column({ type: 'timestamp', nullable: true })
  reportGeneratedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
