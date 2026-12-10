
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { InvoiceStatus } from '@hms/types';

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  hospitalId: string;

  @Column({ unique: true })
  invoiceNumber: string;

  @Column()
  patientId: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  subTotal: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  taxAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalAmount: number;

  @Column({ length: 3, default: 'INR' })
  currency: string;

  @Column({ type: 'varchar', default: InvoiceStatus.DRAFT })
  status: InvoiceStatus;

  @Column({ type: 'jsonb', nullable: true })
  lineItems: any[];

  @Column({ type: 'timestamp', nullable: true })
  paidAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
