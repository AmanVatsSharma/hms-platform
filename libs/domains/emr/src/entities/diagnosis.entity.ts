
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('diagnoses')
export class Diagnosis {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  consultationId: string;

  @Column({ length: 200 })
  icd10Code: string;

  @Column({ length: 500 })
  description: string;

  @Column({ type: 'varchar', default: 'primary' })
  type: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;
}
