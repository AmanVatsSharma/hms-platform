import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '@hms/database';

@Entity('patients')
@Index(['hospitalId', 'mrn'], { unique: true })
@Index(['hospitalId'])
@Index(['firstName', 'lastName'])
export class Patient extends BaseEntity {
  @Column({ type: 'uuid' })
  hospitalId: string;

  @Column({ length: 50 })
  mrn: string;

  @Column({ length: 100 })
  firstName: string;

  @Column({ length: 100 })
  lastName: string;

  @Column({ type: 'date' })
  dateOfBirth: Date;

  @Column({ type: 'enum', enum: ['male', 'female', 'other'] })
  gender: string;

  @Column({
    type: 'enum',
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    nullable: true,
  })
  bloodGroup: string;

  @Column({ length: 255, nullable: true })
  email: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 500, nullable: true })
  address: string;

  @Column({ length: 100, nullable: true })
  city: string;

  @Column({ length: 100, nullable: true })
  state: string;

  @Column({ length: 10, nullable: true })
  pincode: string;

  @Column({ length: 100, nullable: true })
  emergencyContact: string;

  @Column({ length: 20, nullable: true })
  emergencyPhone: string;

  @Column({ length: 255, nullable: true })
  insuranceProvider: string;

  @Column({ length: 100, nullable: true })
  insuranceNumber: string;

  @Column({ type: 'jsonb', default: '[]' })
  allergies: string[];

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'text', nullable: true })
  photoUrl: string;
}
