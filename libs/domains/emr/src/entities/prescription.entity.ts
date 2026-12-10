
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('prescriptions')
export class Prescription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  hospitalId: string;

  @Column()
  consultationId: string;

  @Column()
  patientId: string;

  @Column()
  doctorId: string;

  @Column({ type: 'jsonb' })
  medications: any[];

  @Column({ type: 'text', nullable: true })
  instructions: string;

  @Column({ type: 'timestamp', nullable: true })
  issuedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  dispensedAt: Date;

  @Column({ default: false })
  isDispensed: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
