
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface TenantEntity extends BaseEntity {
  hospitalId: string;
  createdBy: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
  };
}

export type UserRole = 'super_admin' | 'hospital_admin' | 'doctor' | 'nurse' | 'receptionist' | 'pharmacist' | 'lab_technician' | 'radiologist' | 'billing_staff' | 'patient';
export type AppointmentStatus = 'scheduled' | 'confirmed' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
export type BillingStatus = 'draft' | 'pending' | 'paid' | 'partially_paid' | 'overdue' | 'cancelled' | 'refunded';
export type PaymentMethod = 'cash' | 'card' | 'upi' | 'net_banking' | 'wallet' | 'insurance';
export type Gender = 'male' | 'female' | 'other' | 'unknown';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type Priority = 'routine' | 'urgent' | 'stat' | 'emergency';
export type LabOrderStatus = 'ordered' | 'sample_collected' | 'processing' | 'completed' | 'cancelled';
export type RadiologyOrderStatus = 'ordered' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

export interface Hospital {
  id: string;
  name: string;
  code: string;
  email: string;
  phone: string;
  address: Address;
  settings: HospitalSettings;
  isActive: boolean;
  createdAt: Date;
}

export interface Address {
  street?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

export interface HospitalSettings {
  timezone: string;
  currency: string;
  dateFormat: string;
  timeFormat: string;
  appointmentDuration: number;
  workingHours: { start: string; end: string };
  features: Record<string, boolean>;
}

export interface AuditLog {
  id: string;
  hospitalId: string;
  userId: string;
  action: string;
  resource: string;
  resourceId: string;
  changes?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}
