import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { InventoryItem } from './inventory.item.entity';

@Entity('inventory_stocks')
@Index(['hospitalId'])
@Index(['itemId'])
@Index(['batchNumber'])
@Index(['expiryDate'])
export class InventoryStock {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  hospitalId: string;

  @Column({ type: 'uuid' })
  itemId: string;

  @ManyToOne(() => InventoryItem)
  @JoinColumn({ name: 'itemId' })
  item: InventoryItem;

  @Column({ type: 'varchar', length: 100 })
  batchNumber: string;

  @Column({ type: 'integer', default: 0 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  costPrice: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  supplier: string;

  @Column({ type: 'date', nullable: true })
  expiryDate: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
}
