import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

export enum BedType {
  GENERAL = 'general',
  OXYGEN = 'oxygen',
  VENTILATOR = 'ventilator',
  ISOLATION = 'isolation',
}

export enum BedStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  RESERVED = 'reserved',
  MAINTENANCE = 'maintenance',
}

@Entity('beds')
export class Bed {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 50 })
  bedNumber: string;

  @Column({ type: 'uuid' })
  wardId: string;

  @Column({ type: 'enum', enum: BedType, default: BedType.GENERAL })
  bedType: BedType;

  @Column({ type: 'enum', enum: BedStatus, default: BedStatus.AVAILABLE })
  status: BedStatus;

  @Column({ type: 'uuid', nullable: true })
  patientId: string;

  @Column({ type: 'timestamp', nullable: true })
  assignedAt: Date;

  @Column()
  hospitalId: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  updatedAt: Date;
}
