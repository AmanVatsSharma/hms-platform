
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('inventory_items')
export class InventoryItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  hospitalId: string;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 200, nullable: true })
  sku: string;

  @Column({ length: 200, nullable: true })
  category: string;

  @Column({ length: 200, nullable: true })
  unit: string;

  @Column({ type: 'integer', default: 0 })
  currentStock: number;

  @Column({ type: 'integer', default: 0 })
  minimumStockLevel: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  unitCost: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
