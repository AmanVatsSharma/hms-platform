import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { IsString, IsOptional, IsBoolean, IsArray } from 'class-validator';

export enum RoleScope {
  SYSTEM = 'system',
  HOSPITAL = 'hospital',
}

@Entity('roles')
@Index(['name', 'hospitalId'], { unique: true })
export class Role {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  @IsString()
  name!: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @Column({ type: 'uuid', nullable: true, name: 'hospital_id' })
  @IsOptional()
  hospitalId?: string;

  @Column({ type: 'simple-array', nullable: true })
  @IsOptional()
  @IsArray()
  permissions!: string[];

  @Column({ type: 'enum', enum: RoleScope, default: RoleScope.HOSPITAL })
  @IsOptional()
  scope!: RoleScope;

  @Column({ type: 'boolean', default: true })
  @IsOptional()
  isActive!: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_system' })
  @IsOptional()
  isSystem!: boolean;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt!: Date;

  // Relations
  @OneToMany('User', (u: any) => u.role)
  users?: any[];
}
