import { IsString, IsOptional, IsNumber, IsDateString, IsEnum, IsUUID, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class InventoryItem {
  id: string;
  tenantId: string;
  hospitalId: string;
  name: string;
  description?: string;
  category: 'medicine' | 'consumable' | 'equipment' | 'surgical' | 'diagnostic';
  sku?: string;
  quantity: number;
  unit: string;
  threshold: number;
  reorderLevel: number;
  unitCost: number;
  expiryDate?: string;
  supplierId?: string;
  supplierName?: string;
  location: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export class InventoryItemCreateDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(['medicine', 'consumable', 'equipment', 'surgical', 'diagnostic'])
  category: 'medicine' | 'consumable' | 'equipment' | 'surgical' | 'diagnostic';

  @IsOptional()
  @IsString()
  sku?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  quantity: number;

  @IsString()
  unit: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  threshold: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  reorderLevel: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  unitCost: number;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @IsOptional()
  @IsUUID()
  supplierId?: string;

  @IsString()
  location: string;
}

export class InventoryUpdateDto {
  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  quantity?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  unitCost?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  threshold?: number;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @IsOptional()
  @IsString()
  location?: string;
}
