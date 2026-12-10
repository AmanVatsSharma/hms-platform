import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

export enum BloodType {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
}

@Entity('blood_inventory')
export class BloodInventory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: BloodType })
  bloodType: BloodType;

  @Column({ type: 'integer', default: 0 })
  unitsAvailable: number;

  @Column({ type: 'integer', default: 0 })
  unitsReserved: number;

  @Column({ length: 100, nullable: true })
  donorName: string;

  @Column({ length: 20, nullable: true })
  donorContact: string;

  @Column({ type: 'timestamp', nullable: true })
  collectedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  expiryDate: Date;

  @Column()
  hospitalId: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  updatedAt: Date;
}
