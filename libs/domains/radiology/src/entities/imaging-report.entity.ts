
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('imaging_reports')
export class ImagingReport {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  radiologyOrderId: string;

  @Column({ length: 200 })
  radiologistId: string;

  @Column({ type: 'text' })
  findings: string;

  @Column({ type: 'text' })
  impression: string;

  @Column({ type: 'text', nullable: true })
  recommendations: string;

  @Column({ type: 'jsonb', nullable: true })
  images: string[];

  @CreateDateColumn()
  createdAt: Date;
}
