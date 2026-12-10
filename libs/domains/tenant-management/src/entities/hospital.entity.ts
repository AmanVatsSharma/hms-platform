import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from 'typeorm';

@Entity('hospitals')
@Index(['subdomain'], { unique: true })
@Index(['registrationNumber'], { unique: true, where: '"registrationNumber" IS NOT NULL' })
export class Hospital {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 200, nullable: true })
  legalName: string;

  @Column({ length: 63, unique: true })
  subdomain: string;

  @Column({ length: 20, nullable: true })
  registrationNumber: string;

  @Column({ length: 50, nullable: true })
  taxId: string;

  @Column({ length: 20, nullable: true })
  gstNumber: string;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: string;

  @Column({ length: 200 })
  addressLine1: string;

  @Column({ length: 200, nullable: true })
  addressLine2: string;

  @Column({ length: 100 })
  city: string;

  @Column({ length: 100 })
  state: string;

  @Column({ length: 6 })
  pincode: string;

  @Column({ length: 15 })
  phone: string;

  @Column({ length: 255, nullable: true })
  email: string;

  @Column({ length: 200, nullable: true })
  website: string;

  @Column({ length: 100, nullable: true })
  timezone: string;

  @Column({ length: 10, default: 'INR' })
  currency: string;

  @Column({ length: 7, nullable: true })
  primaryColor: string;

  @Column({ nullable: true })
  logoUrl: string;

  @Column({ type: 'jsonb', nullable: true })
  settings: Record<string, any>;

  @Column({ nullable: true })
  createdBy: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}
