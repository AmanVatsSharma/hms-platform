import { IsString, IsOptional, IsNumber, IsDateString, IsEnum, IsUUID, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class InvoiceItem {
  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  category?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  quantity: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  unitPrice: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount: number;
}

export class Payment {
  @IsEnum(['cash', 'card', 'upi', 'netbanking', 'insurance'])
  method: 'cash' | 'card' | 'upi' | 'netbanking' | 'insurance';

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  amount: number;

  @IsOptional()
  @IsString()
  transactionId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class Invoice {
  id: string;
  tenantId: string;
  hospitalId: string;
  patientId: string;
  appointmentId?: string;
  invoiceNumber: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: 'draft' | 'pending' | 'partial' | 'paid' | 'overdue' | 'cancelled';
  payments: any[];
  paymentStatus: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export class InvoiceCreateDto {
  @IsUUID()
  patientId: string;

  @IsOptional()
  @IsUUID()
  appointmentId?: string;

  items: InvoiceItem[];

  @IsOptional()
  @Type(() => Number)
  @Min(0)
  discount?: number;

  @IsDateString()
  dueDate: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class PaymentDto {
  @IsEnum(['cash', 'card', 'upi', 'netbanking', 'insurance'])
  method: 'cash' | 'card' | 'upi' | 'netbanking' | 'insurance';

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  amount: number;

  @IsOptional()
  @IsString()
  transactionId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class InvoiceSearchDto {
  @IsOptional()
  @IsUUID()
  patientId?: string;

  @IsOptional()
  @IsEnum(['draft', 'pending', 'partial', 'paid', 'overdue', 'cancelled'])
  status?: string;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number;
}
