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

@Entity('users')
@Index(['email'], { unique: true })
@Index(['hospitalId', 'roleId'])
@Index(['hospitalId', 'isActive'])
export class User extends BaseEntity {
  @Column({ length: 255, unique: true })
  email: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 100 })
  firstName: string;

  @Column({ length: 100 })
  lastName: string;

  @Column({ select: false })
  passwordHash: string;

  @Column({ type: 'uuid' })
  roleId: string;

  @Column({ type: 'uuid' })
  hospitalId: string;

  @Column({ nullable: true })
  employeeId: string;

  @Column({ type: 'jsonb', default: [] })
  permissions: string[];

  @Column({ nullable: true })
  mfaSecret: string;

  @Column({ default: false })
  mfaEnabled: boolean;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastLogin: Date;

  @Column({ type: 'boolean', default: false })
  emailVerified: boolean;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;
}
