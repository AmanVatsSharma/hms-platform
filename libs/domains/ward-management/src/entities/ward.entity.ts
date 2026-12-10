import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

export enum WardType {
  GENERAL = 'general',
  ICU = 'icu',
  CCU = 'ccu',
  NICU = 'nicu',
  PICU = 'picu',
  OPERATION_THEATER = 'operation_theater',
  RECOVERY = 'recovery',
}

@Entity('wards')
export class Ward {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'enum', enum: WardType })
  wardType: WardType;

  @Column({ type: 'integer' })
  floor: number;

  @Column({ type: 'integer', default: 0 })
  totalBeds: number;

  @Column({ type: 'integer', default: 0 })
  availableBeds: number;

  @Column({ type: 'integer', default: 1 })
  capacity: number;

  @Column()
  hospitalId: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  updatedAt: Date;
}
