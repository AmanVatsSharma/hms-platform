
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { PaymentStatus, PaymentMethod } from '@hms/types';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  hospitalId: string;

  @Column()
  invoiceId: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ length: 3, default: 'INR' })
  currency: string;

  @Column({ type: 'varchar', default: PaymentMethod.CASH })
  method: PaymentMethod;

  @Column({ type: 'varchar', default: PaymentStatus.COMPLETED })
  status: PaymentStatus;

  @Column({ type: 'jsonb', nullable: true })
  gatewayResponse: Record<string, any>;

  @Column({ type: 'timestamp', nullable: true })
  paidAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
