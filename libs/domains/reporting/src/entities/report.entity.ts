
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('reports')
export class Report {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  hospitalId: string;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 50 })
  type: string;

  @Column({ length: 20, nullable: true })
  format: string;

  @Column({ type: 'jsonb', nullable: true })
  filters: Record<string, any>;

  @Column({ type: 'text', nullable: true })
  fileUrl: string;

  @Column({ type: 'varchar', default: 'queued' })
  status: string;

  @Column({ nullable: true })
  generatedBy: string;

  @CreateDateColumn()
  createdAt: Date;
}
