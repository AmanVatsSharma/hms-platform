
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  hospitalId: string;

  @Column({ length: 100, unique: true })
  orderNumber: string;

  @Column({ length: 100 })
  customerName: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalAmount: number;

  @Column({ length: 20, default: 'pending' })
  status: string;

  @Column({ type: 'jsonb', nullable: true })
  items: any[];

  @Column({ type: 'jsonb', nullable: true })
  shippingAddress: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;
}
